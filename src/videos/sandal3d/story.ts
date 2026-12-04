// "Sandal Jepit Kiri Sebelah": linimasa gambar. Waktu (detik) mengikuti voice/words.json (65,07 dtk). Kamera: kit v2 (camFromKeys, followRig).
import { camFromKeys, followRig, camOTS, type Cam, type CamKey, type Kick } from "../../kit/camera";
import { ease, ramp, clamp01, lerp, type EaseName, type V3 } from "../../kit/motion";

export const FPS = 30;
export const SECONDS = 65.07;
export const TOTAL = 1953;
export type { V3, Cam };
export type LightName = "siang" | "kenang" | "sore";
export type Shot = {
  id: string; t: number; a: Cam; b?: Cam; ease?: EaseName; path?: V3[]; rig?: (t: number) => Cam; light: LightName;
  sun?: V3; disc?: boolean; blur?: number; focus?: V3;
};

/** pusat tiap lokasi di dunia: bengkel, kebun pisang, jalan depan bengkel */
export const OXA = 0, OXB = 60, OXC = 120;

/** awal dan akhir tiap kalimat narasi (detik) dari words.json */
export const SENT: [number, number][] = [[0.14, 4.3], [5.22, 6.02], [6.88, 10.92], [12.14, 15.04], [16.19, 19.03], [20.35, 23.43], [24.51, 29.81], [30.92, 34.58], [35.3, 39.22], [40.18, 41.42], [42.56, 44.82], [45.9, 49.34], [50.11, 53.19], [54.45, 57.01], [58.29, 61.31], [62.27, 64.97]];

const c = (p: V3, l: V3, fov: number): Cam => ({ p, l, fov });
/** gerak Lastri kecil berlari di kebun (m) */
export const LASTRI_RUN = (t: number) => OXB - 1.4 + 5.6 * ramp(t, 37.3, 40.1);

export const SHOTS: Shot[] = [
  // 1. Pak Darto menjaga sandal (sandal tampak di atas kepalanya)
  { id: "darto", t: 0, a: c([-0.9, 1.45, 1.6], [-1.0, 1.3, -1.8], 36), b: c([-0.95, 1.45, 1.3], [-1.0, 1.3, -1.8], 36), ease: "lin", light: "siang", blur: 8 },
  // 2. close-up sandal kiri di rak
  { id: "kiri", t: 5.1, a: c([-1.0, 2.2, -1.4], [-1.25, 2.06, -2.95], 30), b: c([-1.15, 2.17, -1.43], [-1.25, 2.06, -2.95], 30), ease: "lin", light: "siang", blur: 9 },
  // 3. bengkel dan rak, Pak Darto berjaga
  { id: "rak", t: 6.8, a: c([-0.3, 0.75, 5.8], [-0.9, 1.75, -2.0], 40), b: c([-0.5, 0.85, 5.3], [-0.9, 1.75, -2.0], 40), ease: "lin", light: "siang", blur: 6 },
  // 4. Dimas datang, penasaran
  { id: "dimas", t: 12.05, a: c([-0.3, 1.45, 6.1], [-0.3, 1.3, -1.7], 40), b: c([-0.3, 1.45, 5.7], [-0.3, 1.3, -1.7], 40), ease: "lin", light: "siang", blur: 8 },
  // 5. Dimas: "buang saja"
  { id: "buang", t: 16.1, a: c([0.3, 1.5, 2.0], [0.3, 1.3, -1.7], 36), rig: (t) => camOTS([OXA - 1.0, 0, -1.8], [OXA + 0.3, 0, -1.7], { back: 4.2, side: 1.2 + 0.3 * clamp01((t - 16.1) / 4.15), up: 1.35, fov: 38, lookY: 1.2 }), light: "siang", blur: 9 },
  // 6. Pak Darto tersenyum, mengelap
  { id: "lap", t: 20.25, a: c([-0.9, 1.45, 1.6], [-1.0, 1.3, -1.8], 36), b: c([-0.95, 1.45, 1.3], [-1.0, 1.3, -1.8], 36), ease: "lin", light: "siang", blur: 9 },
  // 7. Bu Sri berbisik pada Dimas di warung pisang
  { id: "bisik", t: 24.4, a: c([4.4, 1.45, 4.9], [4.4, 1.3, -1.7], 40), b: c([4.4, 1.45, 4.6], [4.4, 1.3, -1.7], 40), ease: "lin", light: "siang", blur: 8 },
  // 8. kilas balik: anak menangis mendorong sepeda
  { id: "kilas", t: 30.8, a: c([0.4, 1.35, 4.5], [0.4, 1.1, -1.6], 38), b: c([0.4, 1.35, 4.15], [0.4, 1.1, -1.6], 38), ease: "lin", light: "kenang", blur: 8 },
  // 9. ban ditambal
  { id: "tambal", t: 35.25, a: c([0.15, 1.4, 3.9], [0.15, 1.15, -1.6], 38), b: c([0.15, 1.4, 3.6], [0.15, 1.15, -1.6], 38), ease: "lin", light: "kenang", blur: 8 },
  // 10. berlari di kebun pisang (kamera mengikuti)
  { id: "kebun", t: 37.0, a: c([0, 0, 0], [0, 0, 0], 38), rig: followRig((t) => [LASTRI_RUN(t) + 0.0, 0, -1.8], { width: 0.9, fov: 38, fill: 0.6, height: 1.05, lookY: 0.95, t0: 37.0, t1: 40.15, dolly: 0.0, sway: 0.01 }), light: "kenang", blur: 7 },
  // 11. sandal kiri tertinggal di tanah
  { id: "sendal", t: 40.15, a: c([63.6, 1.0, -0.1], [63.4, 0.03, -1.2], 32), b: c([63.5, 0.95, -0.15], [63.4, 0.03, -1.2], 32), ease: "lin", light: "kenang", blur: 9 },
  // 12. Pak Darto menunggu
  { id: "tunggu", t: 42.5, a: c([1.0, 1.45, 1.5], [1.0, 1.3, -1.8], 36), b: c([1.0, 1.45, 1.2], [1.0, 1.3, -1.8], 36), ease: "lin", light: "siang", blur: 9 },
  // 13. sore: mobil tiba, Lastri turun
  { id: "turun", t: 45.85, a: c([119.9, 0.8, 7.6], [119.9, 1.45, -1.6], 40), b: c([119.9, 0.85, 7.2], [119.9, 1.45, -1.6], 40), ease: "lin", light: "sore", blur: 6 },
  // 14. Lastri memegang sandal kanan
  { id: "pegang", t: 50.05, a: c([120.9, 1.45, 2.0], [120.8, 1.3, -1.7], 36), b: c([120.9, 1.45, 1.8], [120.8, 1.3, -1.7], 36), ease: "lin", light: "sore", blur: 9 },
  // 15. Lastri dan Pak Darto
  { id: "lastri", t: 54.4, a: c([122.0, 1.45, 5.4], [122.0, 1.3, -1.7], 36), rig: (t) => camOTS([OXC + 1.4, 0, -1.7], [OXC + 2.6, 0, -1.7], { back: 4.2, side: -1.2 - 0.3 * clamp01((t - 54.4) / 3.85), up: 1.35, fov: 38, lookY: 1.2 }), light: "sore", blur: 9 },
  // 16. dua sandal bertemu di rak
  { id: "pasang", t: 58.25, a: c([-1.15, 2.2, -1.3], [-1.23, 2.07, -2.95], 30), b: c([-1.2, 2.17, -1.46], [-1.23, 2.07, -2.95], 30), ease: "lin", light: "sore", blur: 9 },
  // 17. keduanya di rak
  { id: "akhir", t: 62.2, a: c([-0.95, 1.7, 4.0], [-0.95, 1.5, -1.8], 38), b: c([-0.95, 1.75, 4.3], [-0.95, 1.5, -1.8], 38), ease: "lin", light: "sore", blur: 7 },
];

export const shotAt = (t: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t - 1e-4) i++;
  return { s: SHOTS[i], end: SHOTS[i + 1]?.t ?? SECONDS };
};
/** sentakan kamera: dua sandal bertemu */
export const KICKS: Kick[] = [{ t: 59.55, a: 0.014 }];

/** sapuan orbit (radian) selama shot; tanda = arah putar */
const ZOOM: Record<string, number> = { kiri: 1, sendal: 1, pasang: 1 };
const SWEEP: Record<string, number> = { darto: 0.5, kiri: 0.14, rak: -0.4, dimas: 0.45, buang: -0.5, lap: 0.5, bisik: -0.45, kilas: 0.45, tambal: -0.45, sendal: 0.14, tunggu: 0.5, turun: -0.4, pegang: 0.5, lastri: -0.45, pasang: 0.14, akhir: 0.4 };
export const camAt = (t: number): Cam => {
  const { s, end } = shotAt(t);
  if (s.rig) return s.rig(t);
  const keys: CamKey[] = [{ t: s.t, ...s.a }, { t: end, ...(s.b ?? s.a), ease: s.ease, path: s.path }];
  const k0 = camFromKeys(keys, t, { creep: 0.0006, kicks: KICKS });
  // gaya referensi: kamera tidak pernah diam, mengorbit pelan mengitari titik tatap (latar bergeser = paralaks)
  const sw = SWEEP[s.id] ?? 0.25, u = clamp01((t - s.t) / Math.max(0.01, end - s.t)), th = sw * (u - 0.5);
  // ukuran dari video referensi: zoom masuk/keluar ~7%/dtk, miring ~1.6 derajat/dtk
  const mid = (s.t + end) / 2, dir = (SHOTS.indexOf(s) % 2 ? -1 : 1), zf = 1 + Math.max(-0.08, Math.min(0.08, -dir * 0.02 * (t - mid)));
  const Z = (ZOOM[s.id] ?? 1.3) * zf, dx = (k0.p[0] - k0.l[0]) * Z, dz = (k0.p[2] - k0.l[2]) * Z, cs = Math.cos(th), sn = Math.sin(th);
  const k = { ...k0, p: [k0.l[0] + dx * cs + dz * sn, k0.p[1] + 0.12 * Math.sin(u * Math.PI) * (sw < 0 ? -1 : 1), k0.l[2] - dx * sn + dz * cs] as V3 };
  // napas pelan: kamera tidak pernah beku
  return { ...k, roll: -dir * 0.028 * (t - mid), p: [k.p[0] + 0.006 * Math.sin(t * 1.3), k.p[1] + 0.004 * Math.sin(t * 1.9 + 1), k.p[2]] };
};
export { ease, ramp, clamp01, lerp };
