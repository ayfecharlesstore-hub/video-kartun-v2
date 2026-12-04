// "Sandal Jepit Kiri Sebelah". Tokoh dan efek gambar per waktu: stage(t) mengembalikan kartu tokoh dan efek.
// Gerak tokoh v2: idle, blinkAt, walk, talkAt, nod dari src/kit/motion.ts; pose lengan bernama; pakaian dari tabel.
import { Pen, bodyFront, fxContact, fxBurst, Outfit, FrontOpts } from "../bridge/toon";
import type { Place, FxPlace } from "../bridge/cast";
import { OUTFITS } from "../../kit/outfits";
import type { Rig } from "../../kit/char3d";
import { idle, blinkAt, talkAt, nod, walk, ease, ramp } from "../../kit/motion";
import { shotAt, SENT, LASTRI_RUN, OXA, OXC, Cam } from "./story";
import { RAK } from "./set";

const DARTO: Outfit = { jacket: "#6f8fb0", pants: "#3a3f52", boots: "#2a2420", hat: "cap", cap: "#c0453c", moustache: "#2a201a", beard: "#8a8a8a", apron: "#6a4a32", skin: "#c99067", build: "stout" };
const DARTO_MUDA: Outfit = { ...DARTO, beard: undefined, moustache: "#1e1814" };
const DIMAS: Outfit = OUTFITS.ojol;
const BUSRI: Outfit = { jacket: "#e07a2c", pants: "#4a3d36", boots: "#3a2a22", dress: "#4aa08a", pattern: "#f0e6cc", hat: "kerudung", cap: "#2e6f8a", skin: "#c99067" };
const LASTRI_KECIL: Outfit = { jacket: "#e0544c", pants: "#3a5ea8", boots: "#e8e0d0", dress: "#e8708a", pattern: "#fff3d6", hat: "kuncir", hair: "#1e1620", skin: "#e6b085", build: "kid" };
const LASTRI: Outfit = { jacket: "#2e7f6a", pants: "#4a3d36", boots: "#3a2a22", dress: "#b8602a", pattern: "#f0d9a0", hat: "kerudung", cap: "#8a4a2a", skin: "#e6b085" };

const SU = 0.00216;
export type Person = Place & { alpha?: number; rig?: Rig; face?: number };
export type Stage = { places: Person[]; ghost: Person | null; fx: FxPlace[] };
const q = (v: number, n = 100) => Math.round(v * n) / n;
const key = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

const res = (cam: Cam, x: number, y: number, z: number): [number, number, number] => {
  const d = Math.hypot(cam.p[0] - x, cam.p[1] - y - 1.2, cam.p[2] - z);
  const ppu = (SU * 1920) / (2 * d * Math.tan((cam.fov * Math.PI) / 360));
  const k = Math.max(1, Math.min(3, Math.ceil(ppu * 0.75 * 2) / 2));
  return [600 * k, 1000 * k, k];
};
/** satu tokoh: napas (idle), kedip (blinkAt) dan goyang kepala ikut waktu; fo menimpa */
const person = (cam: Cam, who: string, o: Outfit, x: number, z: number, fo: FrontOpts, seed: number, t: number, y = 0): Person => {
  const id = idle(t, seed);
  const opts: FrontOpts = { mode: "stand", seed, light: -Math.PI * 0.3, tilt: id.tilt * 0.4, ...fo, headTilt: id.headTilt + (fo.headTilt ?? 0), blink: blinkAt(t, seed) };
  const yy = y + id.bob * 1.6, size = res(cam, x, yy, z);
  const rig: Rig = { o: { ...o, skin: "#f8e6c4" }, mode: opts.mode === "stroll" || opts.mode === "march" ? opts.mode : "stand", phase: opts.phase ?? 0, lift: opts.lift ?? 60, expr: opts.expr ?? "neutral", look: opts.look ?? 0, blink: opts.blink ?? false, poseL: opts.poseL, poseR: opts.poseR, headTilt: opts.headTilt ?? 0, tilt: opts.tilt ?? 0, seed };
  return { key: `${who}|${size[2]}|${key(opts)}`, draw: (p: Pen) => bodyFront(p, o, opts), x, y: yy, z, size, rig, face: opts.facing ?? 0 };
};
const say = (t: number, i: number, open: FrontOpts["expr"], shut: FrontOpts["expr"]) => talkAt(t, [{ s: SENT[i][0], e: SENT[i][1] }], open, shut, 5);

// ---------------- kartu gambar ----------------
/** sandal jepit hijau, tampak atas, ujung jari di atas; kiri bila mirror=false */
const sandal = (mirror: boolean) => (p: Pen) => {
  const g = p.g; g.save(); g.scale(1.5, 1.5);
  if (mirror) { g.translate(256, 0); g.scale(-1, 1); }
  g.lineJoin = "round"; g.lineCap = "round";
  const sole = () => { g.beginPath(); g.moveTo(130, 28); g.bezierCurveTo(207, 26, 233, 112, 222, 212); g.bezierCurveTo(215, 292, 194, 362, 198, 452); g.bezierCurveTo(202, 542, 178, 616, 128, 616); g.bezierCurveTo(78, 616, 54, 542, 60, 452); g.bezierCurveTo(64, 362, 40, 292, 34, 212); g.bezierCurveTo(24, 112, 52, 24, 130, 28); g.closePath(); };
  sole(); g.fillStyle = "#241726"; g.lineWidth = 22; g.strokeStyle = "#241726"; g.stroke(); g.fill();
  sole(); g.fillStyle = "#43b35e"; g.fill();
  g.save(); sole(); g.clip();
  g.fillStyle = "rgba(20,90,40,.22)"; g.fillRect(0, 0, 256, 640);
  g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.ellipse(100, 150, 46, 74, -0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(132, 520, 60, 52, 0, 0, 7); g.fill(); // bagian yang pudar dipakai
  g.strokeStyle = "rgba(20,70,30,.35)"; g.lineWidth = 5; for (let y = 290; y < 600; y += 22) { g.beginPath(); g.moveTo(70, y); g.lineTo(190, y + 6); g.stroke(); }
  g.restore();
  g.lineWidth = 22; g.strokeStyle = "#241726"; g.beginPath(); g.moveTo(128, 168); g.lineTo(76, 318); g.moveTo(128, 168); g.lineTo(184, 318); g.stroke();
  g.lineWidth = 12; g.strokeStyle = "#f4efe4"; g.beginPath(); g.moveTo(128, 168); g.lineTo(76, 318); g.moveTo(128, 168); g.lineTo(184, 318); g.stroke();
  g.fillStyle = "#241726"; g.beginPath(); g.arc(128, 168, 17, 0, 7); g.fill(); g.fillStyle = "#f4efe4"; g.beginPath(); g.arc(128, 168, 10, 0, 7); g.fill();
  g.restore();
};
/** sepeda dengan ban belakang kempis */
const sepeda = (p: Pen) => {
  const g = p.g; g.lineJoin = "round"; g.lineCap = "round";
  const ring = (cx: number, cy: number, rx: number, ry: number) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); };
  g.lineWidth = 30; g.strokeStyle = "#241726"; ring(150, 310, 112, 112); g.stroke(); ring(490, 330, 112, 82); g.stroke();
  g.lineWidth = 16; g.strokeStyle = "#5a5560"; ring(150, 310, 112, 112); g.stroke(); ring(490, 330, 112, 82); g.stroke();
  g.lineWidth = 3; g.strokeStyle = "rgba(230,230,235,.7)"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(150, 310); g.lineTo(150 + Math.cos(a) * 104, 310 + Math.sin(a) * 104); g.stroke(); }
  const fr = (pts: number[][], w: number, c: string) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  for (const [w, c] of [[24, "#241726"], [13, "#c0453c"]] as const) {
    fr([[150, 310], [250, 170], [420, 170], [490, 330]], w, c); fr([[150, 310], [250, 170]], w, c); fr([[250, 170], [330, 310], [490, 330]], w, c); fr([[330, 310], [150, 310]], w, c);
    fr([[250, 170], [240, 110]], w, c); fr([[200, 105], [290, 105]], w, c);
  }
  fr([[420, 170], [430, 128]], 22, "#241726"); fr([[395, 125], [470, 125]], 22, "#241726"); fr([[395, 125], [470, 125]], 11, "#d8d8dd");
  g.fillStyle = "#241726"; g.beginPath(); g.ellipse(430, 120, 34, 12, 0, 0, 7); g.fill();
  g.fillStyle = "rgba(255,255,255,.55)"; for (const dx of [-14, 14]) { g.beginPath(); g.ellipse(560 + dx, 380, 5, 12, 0, 0, 7); g.fill(); } // sisa angin
};
/** mobil kecil (tampak samping), putih kebiruan */
const mobil = (p: Pen) => {
  const g = p.g; g.lineJoin = "round";
  const body = new Path2D("M40 250 C40 210 70 200 120 196 L220 120 C240 104 270 98 300 98 L520 98 C560 98 590 118 618 168 L720 190 C770 196 790 220 790 260 L790 292 L40 292 Z");
  g.fillStyle = "#241726"; g.lineWidth = 26; g.strokeStyle = "#241726"; g.stroke(body); g.fill(body);
  g.fillStyle = "#d9e4ee"; g.fill(body);
  g.fillStyle = "#7fa0c0"; g.strokeStyle = "#241726"; g.lineWidth = 10;
  for (const d of ["M242 132 L338 112 L338 190 L186 190 Z", "M366 112 L520 112 L576 170 L366 190 Z"]) { const w = new Path2D(d); g.fill(w); g.stroke(w); }
  g.fillStyle = "#f4efe4"; g.beginPath(); g.ellipse(764, 236, 18, 14, 0, 0, 7); g.fill(); g.fillStyle = "#c0453c"; g.fillRect(44, 244, 26, 24);
  for (const x of [190, 640]) { g.fillStyle = "#241726"; g.beginPath(); g.arc(x, 292, 56, 0, 7); g.fill(); g.fillStyle = "#6a6672"; g.beginPath(); g.arc(x, 292, 30, 0, 7); g.fill(); g.fillStyle = "#c8c8d0"; g.beginPath(); g.arc(x, 292, 11, 0, 7); g.fill(); }
};
/** papan nama bengkel */
const papan = (p: Pen) => {
  const g = p.g; g.fillStyle = "#241726"; g.fillRect(0, 0, 640, 200); g.fillStyle = "#2f5fa0"; g.fillRect(12, 12, 616, 176);
  g.fillStyle = "#f6efd6"; g.font = "900 96px 'Arial Black','DejaVu Sans',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("TAMBAL BAN", 320, 84); g.font = "700 34px 'DejaVu Sans',sans-serif"; g.fillStyle = "#ffd84a"; g.fillText("PAK DARTO  •  BUKA SETIAP HARI", 320, 158);
};
const glow = (a: number) => (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, `rgba(255,236,180,${0.8 * a})`); gr.addColorStop(0.45, `rgba(255,214,140,${0.35 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};
const contact = (x: number, y: number, z: number, w: number): FxPlace => ({ key: "c|blob|", cw: 128, ch: 128, draw: (p) => fxContact(p, "#7a6a7c"), x, y: y + 0.006, z, w, h: w * 0.45, flat: true });

// ---------------- panggung ----------------
export const SANDAL_W = 0.115, SANDAL_H = 0.29;
export const stage = (t: number, cam: Cam): Stage => {
  const out: Stage = { places: [], ghost: null, fx: [] };
  const id = shotAt(t).s.id;
  const add = (p: Person, shadow = 0) => { out.places.push(p); if (shadow && (globalThis as { __CHAR2D?: boolean }).__CHAR2D === true) out.fx.push(contact(p.x, p.y, p.z, shadow)); };
  const card = (k: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false, flatMode = false, rot = 0) =>
    out.fx.push({ key: k, cw, ch, draw, x, y, z, w, h, soft, flat: flatMode, rot });
  const rak = (x: number, mirror = false, a = 0) => card(`sandal|${mirror ? "r" : "l"}`, 384, 960, sandal(mirror), OXA + x, RAK[1] + SANDAL_H / 2 + 0.0, RAK[2], SANDAL_W, SANDAL_H);
  const ax = OXA; // bengkel
  const DX = ax - 1.0;

  // sandal kiri selalu di rak pada masa kini
  if (["darto", "kiri", "rak", "dimas", "buang", "lap", "tunggu"].includes(id)) rak(RAK[0]);

  if (id === "darto") {
    const e = t < 2.6 ? "stubborn" : "squint";
    add(person(cam, "darto", DARTO, DX, -1.8, { expr: e, poseL: "peluk", poseR: "peluk", facing: 0, look: 0, headTilt: nod(t, 2.6, 4, 2, 3) }, 3, t), 0.8);
  }
  if (id === "rak") {
    add(person(cam, "darto", DARTO, DX, -1.8, { expr: say(t, 2, "stubborn", "squint"), poseL: "pinggang", poseR: { a: "pinggang", b: "angkat", k: ramp(t, 8.5, 8.9) } as never, facing: 0, look: 0 }, 3, t), 0.8);
  }
  if (id === "dimas") {
    const w = ease.out(ramp(t, 12.05, 13.6)), x = ax + 1.3 - 1.0 * w, moving = t < 13.6;
    add(person(cam, "darto", DARTO, DX, -1.8, { expr: "neutral", poseL: "pinggang", poseR: "pinggang", facing: 1, look: 1 }, 3, t), 0.8);
    add(person(cam, "dimas", DIMAS, x, -1.7, moving ? { mode: "stroll", phase: walk(t, 12.05, 1.2).phase, lift: 40, facing: -1, look: -1, expr: "smile" } : { expr: "squint", poseL: "tunjuk", poseR: "pinggang", facing: -1, look: -1, headTilt: nod(t, 13.8, 5, 2, 3) }, 7, t), 0.7);
  }
  if (id === "buang") {
    add(person(cam, "darto", DARTO, DX, -1.8, { expr: "squint", poseL: "peluk", poseR: "peluk", facing: 1, look: 1 }, 3, t), 0.8);
    add(person(cam, "dimas", DIMAS, ax + 0.3, -1.7, { expr: say(t, 4, "grin", "smile"), poseL: "pinggang", poseR: { a: "pinggang", b: "angkat", k: ramp(t, 16.6, 17.0) } as never, facing: -1, look: -1, headTilt: 2 }, 7, t), 0.7);
  }
  if (id === "lap") {
    add(person(cam, "darto", DARTO, DX, -1.8, { prop: "cloth", expr: t > 22.5 ? "smile_closed" : "tender", poseR: "pinggang", facing: 0, look: 0, headTilt: nod(t, 20.6, 5, 2, 3) }, 3, t), 0.8);
  }
  if (id === "bisik") {
    add(person(cam, "dimas", DIMAS, ax + 3.8, -1.7, { expr: t > 28.9 ? "shock" : "squint", poseL: "pinggang", poseR: "pinggang", facing: 1, look: 1, headTilt: nod(t, 25.2, 4, 2, 3) }, 7, t), 0.7);
    add(person(cam, "busri", BUSRI, ax + 5.0, -1.7, { expr: say(t, 6, "whisper", "tender"), poseL: "angkat", poseR: "pinggang", facing: -1, look: -1 }, 5, t), 0.7);
  }
  if (id === "kilas") {
    const cry = Math.sin(t * 9) * 0.5 + 0.5;
    add(person(cam, "lastri", LASTRI_KECIL, ax, -1.6, { expr: "pained", poseL: { a: "peluk", b: "angkat", k: cry } as never, poseR: "tunjuk", facing: 1, look: 1, headTilt: 3 * Math.sin(t * 9) }, 11, t), 0.6);
    card("sepeda", 640, 440, sepeda, ax + 0.72, 0.385, -1.7, 1.15, 0.79); // y = titik tengah kartu: naikkan setengah tinggi agar roda menapak tanah
  }
  if (id === "tambal") {
    add(person(cam, "darto_muda", DARTO_MUDA, ax - 0.3, -1.6, { prop: ["hammer", 0.5 + 0.5 * Math.sin(t * 7)], expr: "smile_closed", facing: 1, look: 1 }, 3, t), 0.8);
    add(person(cam, "lastri", LASTRI_KECIL, ax + 0.6, -1.6, { expr: t < 36.4 ? "nervous" : "grin", poseR: "angkat", facing: -1, look: -1, headTilt: nod(t, 36.0, 6, 2, 3) }, 11, t), 0.6);
  }
  if (id === "kebun") {
    const x = LASTRI_RUN(t), ph = walk(t, 37.3, 2.4).dist * 0.55;
    add(person(cam, "lastri", LASTRI_KECIL, x, -1.8, { mode: "stroll", phase: ph, lift: 90, expr: "grin", poseL: "angkat", poseR: "angkat", facing: 1, look: 1, tilt: 5 }, 11, t, 0.02 * Math.abs(Math.sin(ph * 6.28))), 0.6);
  }
  if (id === "sendal") {
    card("sandal|ground", 384, 960, sandal(false), LASTRI_RUN(40.2) + 0.2 - 1.0 + 0.0, 0.02, -1.2, SANDAL_W, SANDAL_H, false, true, 0.6);
  }
  if (id === "tunggu") {
    add(person(cam, "darto", DARTO, ax + 1.0, -1.8, { prop: "cloth", expr: "wistful", facing: 1, look: 1, headTilt: -3, poseR: "pinggang" }, 3, t), 0.8);
  }
  if (id === "turun") {
    const cx = 112 + 6.6 * ease.out(ramp(t, 45.85, 48.3)) + OXC - 120 + 0;
    card("mobil", 820, 360, mobil, cx, 0.70, 0.9, 3.4, 1.495); // kanvas 360 agar roda (sampai y=348) tidak terpotong; y = tengah kartu
    if (t > 47.7) { const w = ease.out(ramp(t, 47.7, 48.6)); add(person(cam, "lastri_d", LASTRI, OXC + 0.3 + 0.5 * w, -1.7, t < 48.6 ? { mode: "stroll", phase: walk(t, 47.7, 0.9).phase, lift: 40, expr: "tender", facing: 1, look: 1 } : { expr: "tender", facing: 1, look: 1, poseL: "pinggang" }, 13, t), 0.7); }
  }
  if (id === "pegang") {
    add(person(cam, "lastri_d", LASTRI, OXC + 0.8, -1.7, { expr: t > 52.7 ? "smile_closed" : "tender", poseR: "angkat", poseL: "pinggang", facing: 0, look: 0, headTilt: -2 }, 13, t), 0.7);
    card("sandal|r", 384, 960, sandal(true), OXC + 0.8 + 0.34, 1.2, -1.62, SANDAL_W, SANDAL_H);
  }
  if (id === "lastri") {
    add(person(cam, "lastri_d", LASTRI, OXC + 1.4, -1.7, { expr: say(t, 13, "smile", "smile_closed"), poseR: "angkat", poseL: "pinggang", facing: 1, look: 1, headTilt: nod(t, 54.6, 4, 2, 3) }, 13, t), 0.7);
    add(person(cam, "darto", DARTO, OXC + 2.6, -1.7, { expr: t < 55.4 ? "shock" : "tender", poseL: "peluk", poseR: "peluk", facing: -1, look: -1 }, 3, t), 0.8);
    card("sandal|r", 384, 960, sandal(true), OXC + 1.4 + 0.34, 1.2, -1.62, SANDAL_W, SANDAL_H);
  }
  if (id === "pasang" || id === "akhir") {
    const w = ease.back(ramp(t, 58.4, 59.6)), rx = RAK[0] + 0.7 - 0.62 * w;
    rak(RAK[0] - 0.05);
    card("sandal|r", 384, 960, sandal(true), ax + rx - 0.05, RAK[1] + SANDAL_H / 2, RAK[2], SANDAL_W, SANDAL_H);
    if (t > 59.4 && t < 60.4) card(`glow|${q(ramp(t, 59.4, 60.4), 10)}`, 256, 256, glow(1 - ramp(t, 59.4, 60.4)), ax + RAK[0] + 0.0, RAK[1] + 0.15, RAK[2] + 0.05, 0.9, 0.9, true);
    if (t > 59.45 && t < 59.95) card(`burst|${q(ramp(t, 59.45, 59.95), 10)}`, 256, 256, (p) => fxBurst(p, ramp(t, 59.45, 59.95), "#fff3b0", 10, 20, 120), ax + RAK[0] + 0.0, RAK[1] + 0.15, RAK[2] + 0.08, 0.7, 0.7);
  }
  if (id === "akhir") {
    add(person(cam, "darto", DARTO, ax - 1.45, -1.8, { expr: "tender", poseL: "peluk", poseR: "peluk", facing: 1, look: 1 }, 3, t), 0.8);
    add(person(cam, "lastri_d", LASTRI, ax - 0.45, -1.8, { expr: "smile_closed", poseL: "pinggang", poseR: "pinggang", facing: -1, look: -1, headTilt: 2 }, 13, t), 0.7);
  }
  // papan nama di dinding bengkel (tampak pada adegan bengkel dan fasad jalan)
  return out;
};
