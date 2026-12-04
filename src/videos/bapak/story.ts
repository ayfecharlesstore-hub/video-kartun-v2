// "Jangan Panggil Aku Bapak": linimasa gambar mengikuti voice/words.json (67,5 dtk). Kamera: kit v2.
import { camFromKeys, followRig, type Cam, type CamKey } from "../../kit/camera";
import { ease, ramp, clamp01, lerp, type EaseName, type V3 } from "../../kit/motion";

export const FPS = 30;
export const SECONDS = 67.5;
export const TOTAL = 2025;
export type { V3, Cam };
export type LightName = "siang" | "kenang" | "sore";
export type Shot = { id: string; t: number; a: Cam; b?: Cam; ease?: EaseName; rig?: (t: number) => Cam; light: LightName; sun?: V3; disc?: boolean; blur?: number; focus?: V3 };

/** pusat lokasi: dapur rumah, lorong pasar, depan gudang beras */
export const OXA = 0, OXB = 60, OXC = 120;

/** awal dan akhir ucapan (detik) per tokoh yang membuka mulut */
export const SAY = { abang: [[3.86, 5.56]], bos: [[24.57, 25.11]], sinta: [[29.5, 31.52]], teriak: [[51.79, 52.17]], bangga: [[56.31, 57.03], [59.28, 60.48]] } as Record<string, [number, number][]>;

/** posisi Sinta dan aku saat berjalan di pasar */
export const JALAN = (t: number) => OXB - 1.5 + 0.55 * Math.max(0, t - 15.5);
/** posisi kuli memanggul karung */
export const KULI = (t: number) => OXC - 0.9 + 0.9 * ease.out(ramp(t, 20.5, 24.3));

const c = (p: V3, l: V3, fov: number): Cam => ({ p, l, fov });
const B = OXB, C = OXC;

export const SHOTS: Shot[] = [
  { id: "larang", t: 0, a: c([B, 1.35, 3.1], [B, 0.98, -1.7], 38), b: c([B, 1.33, 2.8], [B, 0.98, -1.7], 38), light: "siang", blur: 8 },
  { id: "abang", t: 3.7, a: c([B + 0.05, 1.32, 2.35], [B + 0.05, 1.02, -1.7], 36), b: c([B + 0.05, 1.3, 2.2], [B + 0.05, 1.02, -1.7], 36), light: "siang", blur: 9 },
  { id: "kira", t: 7.55, a: c([B - 0.42, 1.55, 0.95], [B - 0.42, 0.9, -1.5], 36), b: c([B - 0.42, 1.52, 0.75], [B - 0.42, 0.9, -1.5], 36), light: "siang", blur: 10 },
  { id: "rumah", t: 11.45, a: c([0, 1.45, 3.4], [0, 0.98, -1.7], 38), b: c([0, 1.43, 3.15], [0, 0.98, -1.7], 38), light: "kenang", blur: 6 },
  { id: "jalan", t: 15.45, a: c([0, 0, 0], [0, 0, 0], 38), rig: followRig((t) => [JALAN(t), 0, -1.5], { width: 1.6, fov: 38, fill: 0.74, height: 1.3, lookY: 0.9, t0: 15.45, t1: 20.45, dolly: 0.03, sway: 0.01 }), light: "siang", blur: 6 },
  { id: "kuli", t: 20.45, a: c([0, 0, 0], [0, 0, 0], 38), rig: followRig((t) => [KULI(t) - 0.05, 0, -1.7], { width: 1.5, fov: 38, fill: 0.72, height: 1.35, lookY: 1.05, t0: 20.45, t1: 24.45, dolly: 0.02, sway: 0.008 }), light: "siang", blur: 7 },
  { id: "bentak", t: 24.45, a: c([C + 0.55, 1.42, 3.7], [C + 0.55, 1.02, -1.7], 38), b: c([C + 0.55, 1.4, 3.45], [C + 0.55, 1.02, -1.7], 38), light: "siang", blur: 8 },
  { id: "kasihan", t: 27.75, a: c([C - 2.55, 1.17, 2.8], [C - 2.55, 0.86, -1.2], 36), b: c([C - 2.55, 1.15, 2.65], [C - 2.55, 0.86, -1.2], 36), light: "siang", blur: 9 },
  { id: "muka", t: 32.75, a: c([C, 1.35, 1.6], [C, 1.17, -1.7], 34), b: c([C, 1.35, 1.42], [C, 1.17, -1.7], 34), light: "siang", blur: 10 },
  { id: "bapak", t: 35.05, a: c([C - 2.25, 1.05, 1.2], [C - 2.25, 0.9, -1.2], 34), b: c([C - 2.25, 1.04, 1.13], [C - 2.25, 0.9, -1.2], 34), light: "siang", blur: 10 },
  { id: "tunduk", t: 36.55, a: c([C, 1.35, 1.2], [C, 1.12, -1.7], 36), b: c([C, 1.32, 1.4], [C, 1.1, -1.7], 36), light: "siang", blur: 10 },
  { id: "ngerti", t: 41.7, a: c([C - 2.25, 1.08, 1.3], [C - 2.25, 0.9, -1.2], 34), b: c([C - 2.25, 1.05, 1.15], [C - 2.25, 0.9, -1.2], 34), light: "kenang", blur: 10 },
  { id: "bukan", t: 43.7, a: c([C - 0.75, 1.55, 4.6], [C - 0.75, 0.95, -1.6], 38), b: c([C - 0.75, 1.52, 4.35], [C - 0.75, 0.95, -1.6], 38), light: "kenang", blur: 7 },
  { id: "takut", t: 46.95, a: c([C + 0.05, 1.35, 1.35], [C, 1.1, -1.7], 36), b: c([C + 0.05, 1.33, 1.05], [C, 1.1, -1.7], 36), light: "kenang", blur: 10 },
  { id: "teriak", t: 51.65, a: c([C - 1.7, 1.1, 1.25], [C - 1.7, 0.95, -1.2], 36), b: c([C - 1.7, 1.09, 1.1], [C - 1.7, 0.95, -1.2], 36), light: "kenang", blur: 9 },
  { id: "menoleh", t: 53.9, a: c([C - 0.1, 2.0, 5.9], [C - 0.1, 0.85, -1.8], 38), b: c([C - 0.1, 1.95, 5.65], [C - 0.1, 0.85, -1.8], 38), light: "kenang", blur: 4 },
  { id: "bangga", t: 56.2, a: c([C - 0.65, 1.37, 3.9], [C - 0.65, 0.95, -1.4], 38), b: c([C - 0.65, 1.35, 3.7], [C - 0.65, 0.95, -1.4], 38), light: "kenang", blur: 8 },
  { id: "kelilipan", t: 61.7, a: c([C, 1.38, 1.35], [C, 1.18, -1.7], 36), b: c([C, 1.37, 1.15], [C, 1.18, -1.7], 36), light: "sore", blur: 10 },
  { id: "akhir", t: 64.8, a: c([C - 0.15, 1.35, 3.05], [C - 0.15, 0.95, -1.7], 38), b: c([C - 0.15, 1.4, 3.35], [C - 0.15, 0.95, -1.7], 38), ease: "out", light: "sore", blur: 8 },
];

export const shotAt = (t: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t - 1e-4) i++;
  return { s: SHOTS[i], end: SHOTS[i + 1]?.t ?? SECONDS };
};
export const camAt = (t: number): Cam => {
  const { s, end } = shotAt(t);
  if (s.rig) return s.rig(t);
  const keys: CamKey[] = [{ t: s.t, ...s.a }, { t: end, ...(s.b ?? s.a), ease: s.ease }];
  const k = camFromKeys(keys, t, { creep: 0.0002 });
  return { ...k, p: [k.p[0] + 0.006 * Math.sin(t * 1.3), k.p[1] + 0.004 * Math.sin(t * 1.9 + 1), k.p[2]] };
};
export { ease, ramp, clamp01, lerp };
