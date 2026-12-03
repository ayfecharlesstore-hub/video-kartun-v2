// QA framing otomatis (v2): proyeksikan kotak tiap tokoh lewat kamera dan tandai tokoh terpotong, terlalu dekat,
// tertutup caption, atau zoom terlalu besar. Tanpa render, jalan dalam hitungan detik untuk seluruh video.
import type { Cam } from "./camera";

export type Body = { halfW: number; h: number };
/** ukuran kasar tokoh (m): halfW = setengah lebar termasuk kerudung/lengan, h = tinggi */
export const BODY = { adult: { halfW: 0.34, h: 1.62 }, stout: { halfW: 0.42, h: 1.55 }, kid: { halfW: 0.3, h: 1.15 } } satisfies Record<string, Body>;
export type Subject = { name: string; x: number; y: number; z: number; body: Body; /** sisa lebar properti (payung, tas) di kiri/kanan */ extra?: [number, number] };

export type Issue = { t: number; who: string; kind: "terpotong-kiri" | "terpotong-kanan" | "kepala-terpotong" | "terlalu-dekat" | "wajah-di-caption" | "di-belakang-kamera" | "zoom-besar" | "tenggelam" | "melayang"; value: number };
/** properti yang berdiri di tanah: bottom = dasar benda (m), 0 = permukaan tanah */
export type Prop = { name: string; bottom: number; grounded: boolean };
export type Opts = { aspect?: number; margin?: number; maxFill?: number; /** pita caption dalam NDC y */ caption?: [number, number]; faceFrac?: number };

const sub = (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: number[]) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** NDC (-1..1) titik dunia untuk kamera cam */
export const project = (cam: Cam, P: [number, number, number], aspect = 9 / 16) => {
  const f = norm(sub(cam.l, cam.p)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), v = sub(P, cam.p);
  const z = dot(v, f), th = Math.tan((cam.fov * Math.PI) / 360);
  return { x: dot(v, r) / (z * th * aspect), y: dot(v, u) / (z * th), z };
};

/** Periksa satu waktu: kembalikan masalah dan pengisian (fraksi frame) tiap tokoh. */
export const checkAt = (t: number, cam: Cam, subjects: Subject[], o: Opts = {}) => {
  const { aspect = 9 / 16, margin = 0.04, maxFill = 0.92, caption = [-0.66, -0.38], faceFrac = 0.9 } = o;
  const issues: Issue[] = [], fills: Record<string, { w: number; h: number }> = {};
  for (const s of subjects) {
    const x0 = s.x - s.body.halfW - (s.extra?.[0] ?? 0), x1 = s.x + s.body.halfW + (s.extra?.[1] ?? 0);
    const pts: [number, number, number][] = [[x0, s.y, s.z], [x1, s.y, s.z], [x0, s.y + s.body.h, s.z], [x1, s.y + s.body.h, s.z]];
    const pr = pts.map((P) => project(cam, P, aspect));
    if (pr.some((q) => q.z <= 0.05)) { issues.push({ t, who: s.name, kind: "di-belakang-kamera", value: 0 }); continue; }
    const L = Math.min(...pr.map((q) => q.x)), R = Math.max(...pr.map((q) => q.x)), B = Math.min(...pr.map((q) => q.y)), T = Math.max(...pr.map((q) => q.y));
    fills[s.name] = { w: (R - L) / 2, h: (T - B) / 2 };
    // tokoh yang titik tengahnya di luar frame (masuk/keluar, siluet latar depan) sengaja tidak dinilai
    if ((L + R) / 2 < -1 || (L + R) / 2 > 1) continue;
    if (L < -1 + margin) issues.push({ t, who: s.name, kind: "terpotong-kiri", value: +(L + 1).toFixed(3) });
    if (R > 1 - margin) issues.push({ t, who: s.name, kind: "terpotong-kanan", value: +(1 - R).toFixed(3) });
    if (T > 1 - margin * 0.5) issues.push({ t, who: s.name, kind: "kepala-terpotong", value: +(1 - T).toFixed(3) });
    if (Math.max((R - L) / 2, (T - B) / 2) > maxFill) issues.push({ t, who: s.name, kind: "terlalu-dekat", value: +Math.max((R - L) / 2, (T - B) / 2).toFixed(3) });
    const face = project(cam, [s.x, s.y + s.body.h * faceFrac, s.z], aspect);
    if (face.x > -1 && face.x < 1 && face.y > caption[0] && face.y < caption[1]) issues.push({ t, who: s.name, kind: "wajah-di-caption", value: +face.y.toFixed(3) });
  }
  return { issues, fills };
};

/** Periksa seluruh durasi; stageAt memberi tokoh pada waktu t dengan kamera cam. */
export const checkAll = (total: number, camAt: (t: number) => Cam, stageAt: (t: number, cam: Cam) => Subject[], o: Opts & { step?: number; zoomMax?: number; propsAt?: (t: number, cam: Cam) => Prop[] } = {}) => {
  const step = o.step ?? 0.25, zoomMax = o.zoomMax ?? 0.12, issues: Issue[] = [];
  // "ukuran tampak" = jarak x tan(fov/2): turun berarti zoom-in. Dinilai hanya di gerak menerus (bukan potong keras).
  const win: { t: number; s: number }[] = [];
  for (let t = 0; t <= total + 1e-9; t += step) {
    const cam = camAt(t);
    issues.push(...checkAt(t, cam, stageAt(t, cam), o).issues);
    // benda yang berdiri di tanah: dasar harus di permukaan (toleransi 4 cm turun, 6 cm naik)
    for (const p of o.propsAt?.(t, cam) ?? []) {
      if (!p.grounded) continue;
      if (p.bottom < -0.04) issues.push({ t, who: p.name, kind: "tenggelam", value: +p.bottom.toFixed(3) });
      else if (p.bottom > 0.06) issues.push({ t, who: p.name, kind: "melayang", value: +p.bottom.toFixed(3) });
    }
    const s = Math.hypot(cam.p[0] - cam.l[0], cam.p[1] - cam.l[1], cam.p[2] - cam.l[2]) * Math.tan((cam.fov * Math.PI) / 360);
    const last = win[win.length - 1];
    if (last && Math.abs(s - last.s) / last.s > 0.08) win.length = 0; // potong keras: mulai jendela baru
    win.push({ t, s });
    while (win.length && t - win[0].t > 3) win.shift();
    const first = win[0];
    if (first && t - first.t >= 1 && Math.abs(s - first.s) / first.s > zoomMax * ((t - first.t) / 3))
      issues.push({ t, who: "kamera", kind: "zoom-besar", value: +((s - first.s) / first.s).toFixed(3) });
  }
  return issues;
};

/** Ringkas: gabungkan masalah beruntun yang sama jadi rentang waktu. */
export const summarize = (issues: Issue[], step = 0.25) => {
  const out: { who: string; kind: Issue["kind"]; from: number; to: number; worst: number }[] = [];
  for (const i of issues) {
    const last = out.find((o) => o.who === i.who && o.kind === i.kind && i.t - o.to <= step * 1.5 + 1e-9);
    if (last) { last.to = i.t; last.worst = Math.abs(i.value) > Math.abs(last.worst) ? i.value : last.worst; }
    else out.push({ who: i.who, kind: i.kind, from: i.t, to: i.t, worst: i.value });
  }
  return out;
};
