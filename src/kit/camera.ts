// Kamera v2: kunci dengan spline, napas pelan (creep), guncangan, dan rig yang mengikuti tokoh.
// Diadaptasi dari cartoon-short-kit (camFromKeys) + aturan framing dari revisi "Payung Hijau".
import { ease, lerp, lerp3, spline, ramp, clamp01, type V3, type EaseName } from "./motion";

export type Cam = { p: V3; l: V3; fov: number; roll?: number };
export type CamKey = {
  /** detik */ t: number; p: V3; l: V3; fov: number; roll?: number;
  /** easing menuju kunci ini (default smooth) */ ease?: EaseName;
  /** titik singgah untuk gerak melengkung antara kunci sebelumnya dan ini */ path?: V3[];
};
export type Kick = { t: number; a: number };

/**
 * Kamera dari daftar kunci. Di antara dua kunci meluncur dengan easing; 3+ titik (path) memakai spline tanpa sudut.
 * creep: tiap tahanan tetap mendorong pelan (fov mengecil sedikit) agar tidak pernah beku. Maksimal ~10% selama 10 detik.
 */
export const camFromKeys = (K: CamKey[], t: number, o: { creep?: number; kicks?: Kick[] } = {}): Cam => {
  const { creep = 0.0012, kicks = [] } = o;
  let c: Cam;
  if (t <= K[0].t) c = { p: K[0].p, l: K[0].l, fov: K[0].fov, roll: K[0].roll };
  else if (t >= K[K.length - 1].t) { const e = K[K.length - 1]; c = { p: e.p, l: e.l, fov: e.fov, roll: e.roll }; }
  else {
    const i = K.findIndex((k, j) => t >= k.t && t <= K[j + 1].t), a = K[i], b = K[i + 1];
    const u = ease[b.ease ?? "smooth"]((t - a.t) / (b.t - a.t));
    c = {
      p: b.path ? spline([a.p, ...b.path, b.p], u) : lerp3(a.p, b.p, u),
      l: lerp3(a.l, b.l, u), fov: lerp(a.fov, b.fov, u), roll: lerp(a.roll ?? 0, b.roll ?? 0, u),
    };
  }
  c = { ...c, fov: c.fov * (1 - creep * Math.max(0, (t - K[0].t) * 30) * 0.15) };
  for (const k of kicks) {
    const d = (t - k.t) * 30;
    if (d >= 0 && d < 7) { const s = (Math.floor(d) % 2 ? -1 : 1) * k.a * (1 - d / 7); c = { ...c, l: [c.l[0], c.l[1] + s * 3, c.l[2] + s * 2], roll: (c.roll ?? 0) + s * 20 }; }
  }
  return c;
};

/** Jarak kamera (m) agar lebar W (m) mengisi `fill` (0..1) lebar frame 9:16 pada fov vertikal. */
export const distForWidth = (W: number, fovDeg: number, fill = 0.8, aspect = 9 / 16) =>
  W / (fill * 2 * Math.tan((fovDeg * Math.PI) / 360) * aspect);
/** Lebar (m) yang terlihat pada jarak d. */
export const widthAt = (d: number, fovDeg: number, aspect = 9 / 16) => 2 * d * Math.tan((fovDeg * Math.PI) / 360) * aspect;

/**
 * Rig yang mengikuti tokoh atau kelompok: kamera tetap di depan titik tengahnya, menatap lurus.
 * center(t) = posisi tengah KELOMPOK (sertakan payung/properti lebar lewat `width`). Jarak otomatis dari lebar.
 * dolly: dorongan pelan 0..0.1 (fraksi jarak) selama durasi shot.
 */
export const followRig = (center: (t: number) => V3, o: { width: number; fov?: number; fill?: number; height?: number; lookY?: number; t0: number; t1: number; dolly?: number; sway?: number }) => {
  const { width, fov = 38, fill = 0.78, height = 1.45, lookY = 1.35, t0, t1, dolly = 0.06, sway = 0.01 } = o;
  const d0 = distForWidth(width, fov, fill);
  return (t: number): Cam => {
    const c = center(t), d = d0 * (1 - dolly * ramp(t, t0, t1));
    return { p: [c[0] + sway * Math.sin(t * 1.3), height, c[2] + d], l: [c[0], lookY, c[2]], fov };
  };
};
export { clamp01 };

/**
 * Orbit v2 (gaya kamera yang tidak pernah diam): kamera berputar pelan mengitari titik c sambil mendekat atau menjauh,
 * sehingga latar bergeser (paralaks). Sudut a dalam radian dari sumbu +z ke arah +x. u = 0..1 sepanjang shot (sudah di-ease di sini).
 */
export const camOrbit = (o: { c: V3; r0: number; r1?: number; h0: number; h1?: number; a0: number; a1: number; fov?: number; lookY?: number; ease?: EaseName }) => (u: number): Cam => {
  const e = ease[o.ease ?? "smooth"](clamp01(u)), a = lerp(o.a0, o.a1, e), r = lerp(o.r0, o.r1 ?? o.r0, e), h = lerp(o.h0, o.h1 ?? o.h0, e);
  return { p: [o.c[0] + Math.sin(a) * r, h, o.c[2] + Math.cos(a) * r], l: [o.c[0], o.lookY ?? o.c[1], o.c[2]], fov: o.fov ?? 36 };
};
/**
 * Over-the-shoulder: kamera di belakang tokoh depan f (yang terpotong di tepi layar sebagai bingkai), menatap tokoh s.
 * side: geser ke kanan(+)/kiri(-) bahu; back: jarak di belakang f; up: tinggi lensa.
 */
export const camOTS = (f: V3, s: V3, o: { back?: number; side?: number; up?: number; fov?: number; lookY?: number } = {}): Cam => {
  const { back = 1.4, side = 0.45, up = 1.25, fov = 34, lookY = 1.2 } = o;
  const dx = f[0] - s[0], dz = f[2] - s[2], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
  return { p: [f[0] + ux * back - uz * side, up, f[2] + uz * back + ux * side], l: [s[0], lookY, s[2]], fov };
};
