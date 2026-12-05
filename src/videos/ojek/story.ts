// "Ibuku Dijemput Tiap Malam": linimasa gambar mengikuti voice/words.json (55,5 dtk).
import { camFromKeys, type Cam, type CamKey } from "../../kit/camera";
import { ease, ramp, clamp01, lerp, type EaseName, type V3 } from "../../kit/motion";

export const FPS = 30;
export const SECONDS = 55.5;
export const TOTAL = 1665;
export type { V3, Cam };
export type LightName = "malam" | "lampu" | "subuh";
export type Shot = { id: string; t: number; a: Cam; b?: Cam; ease?: EaseName; rig?: (t: number) => Cam; light: LightName; sun?: V3; disc?: boolean; blur?: number; focus?: V3 };

/** kamar, gang depan rumah, pabrik tahu */
export const OXA = 0, OXB = 60, OXC = 120;
export const SAY = { tini: [[10.72, 12.5]], ujang: [[37.18, 39.6], [40.78, 42.28]] } as Record<string, [number, number][]>;
/** aku mengendap-endap */
export const IKUT = (t: number) => OXB - 1.4 + 0.35 * Math.max(0, t - 17.45);

const c = (p: V3, l: V3, fov: number): Cam => ({ p, l, fov });
const A = OXA, B = OXB, C = OXC;
/** kamera depan: x, z kamera awal dan akhir, tinggi lensa, titik pandang y, z tokoh, fov */
const dolly = (x: number, z0: number, z1: number, h: number, ly: number, z: number, fov = 36) => ({ a: c([x, h, z0], [x, ly, z], fov), b: c([x, h - 0.02, z1], [x, ly, z], fov) });

export const SHOTS: Shot[] = [
  { id: "jemput", t: 0, ...dolly(B - 0.05, 5.6, 5.25, 1.5, 0.9, -1.6, 38), light: "malam", blur: 5 },
  { id: "diatas", t: 3.6, ...dolly(B + 0.62, 1.6, 1.4, 1.25, 1.02, -1.6), light: "malam", blur: 9 },
  { id: "klakson", t: 5.8, ...dolly(B - 0.1, 5.3, 5.0, 1.5, 0.95, -1.6, 38), light: "malam", blur: 5 },
  { id: "bisik", t: 8.8, ...dolly(B - 1.0, 3.9, 3.78, 1.45, 0.95, -1.7, 38), light: "malam", blur: 7 },
  { id: "kata", t: 10.6, ...dolly(B - 1.7, 1.35, 1.1, 1.3, 1.05, -1.5), light: "malam", blur: 10 },
  { id: "tidur", t: 14.0, ...dolly(A - 0.18, 2.0, 1.78, 1.35, 0.72, -1.7), light: "malam", blur: 6 },
  { id: "ikut", t: 17.45, ...dolly(B - 0.6, 5.4, 5.15, 1.5, 0.9, -1.9, 38), light: "malam", blur: 6 },
  { id: "pabrik", t: 20.5, ...dolly(C - 1.07, 6.0, 5.7, 1.65, 1.05, -1.8, 38), light: "malam", blur: 4 },
  { id: "ikat", t: 23.3, ...dolly(C, 1.45, 1.3, 1.35, 1.12, -1.7), light: "lampu", blur: 9 },
  { id: "ember", t: 25.8, ...dolly(C + 0.35, 2.9, 2.6, 1.35, 0.95, -1.7, 38), light: "lampu", blur: 7 },
  { id: "tunggu", t: 30.85, ...dolly(C - 3.18, 2.45, 2.35, 1.35, 0.95, -1.6, 38), light: "malam", blur: 8 },
  { id: "jaket", t: 33.1, ...dolly(C - 3.45, 3.05, 2.9, 1.35, 0.9, -1.5, 38), light: "malam", blur: 8 },
  { id: "bilang", t: 37.05, ...dolly(C - 3.0, 1.45, 1.2, 1.35, 1.14, -1.6), light: "malam", blur: 10 },
  { id: "uang", t: 40.65, ...dolly(C - 3.95, 1.0, 0.86, 1.0, 0.9, -1.4, 34), light: "malam", blur: 10 },
  { id: "pulang", t: 43.2, ...dolly(A - 0.18, 1.85, 2.1, 1.35, 0.72, -1.7), light: "malam", blur: 6 },
  { id: "kening", t: 46.8, ...dolly(A - 0.5, 2.17, 2.1, 1.35, 0.85, -1.7), light: "subuh", blur: 7 },
  { id: "bau", t: 49.35, ...dolly(A - 0.48, 0.85, 0.75, 1.15, 0.86, -1.65), light: "subuh", blur: 10 },
  { id: "suka", t: 51.2, ...dolly(A + 0.07, 2.2, 2.4, 1.3, 0.92, -1.4, 38), light: "subuh", blur: 7 },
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
