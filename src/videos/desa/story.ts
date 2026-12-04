// Uji gaya referensi: dunia desa 3D, dua tokoh, kamera orbit / over-the-shoulder / sudut rendah. 16:9.
import { camOrbit, camOTS, type Cam } from "../../kit/camera";
import type { Rig } from "../../kit/char3d";
import { clamp01 } from "../../kit/motion";
export type V3 = [number, number, number];
export { clamp01 };
export const FPS = 30, SECONDS = 8, TOTAL = SECONDS * FPS;

export type Shot = { id: string; t0: number; t1: number; light: "siang"; blur?: number; focus?: V3; sun?: V3; disc?: boolean };
export const SHOTS: Shot[] = [
  { id: "cocok", t0: 0, t1: 3, light: "siang", blur: 0.5 },
  { id: "orbit", t0: 3, t1: 5, light: "siang", blur: 0.5 },
  { id: "ots", t0: 5, t1: 6.5, light: "siang", blur: 0.6 },
  { id: "rendah", t0: 6.5, t1: 8.01, light: "siang", blur: 0.4 },
];
export const shotAt = (t: number) => { const s = SHOTS.find((x) => t >= x.t0 && t < x.t1) ?? SHOTS[SHOTS.length - 1]; return { s, u: clamp01((t - s.t0) / (s.t1 - s.t0)) }; };

const A: V3 = [0, 0, 0], B: V3 = [1.5, 0, 0.3];
const orb = camOrbit({ c: [0.7, 1.0, 0.1], r0: 4.8, r1: 4.0, h0: 1.1, h1: 1.35, a0: -0.55, a1: 0.35, fov: 34 });
export const camAt = (t: number): Cam => {
  const { s, u } = shotAt(t);
  if (s.id === "cocok") return { p: [0.95 + u * 0.12, 1.15, 2.85 - u * 0.2], l: [-0.1, 1.1, -3], fov: 38 };
  if (s.id === "orbit") return orb(u);
  if (s.id === "ots") { const c = camOTS(B, A, { back: 1.3, side: 0.5 - u * 0.2, up: 1.2 + u * 0.1, fov: 34 }); return c; }
  return { p: [-0.5 + u * 0.6, 0.35, 4.6 - u * 0.5], l: [0.7, 1.5, 0], fov: 38 };
};

const juragan = { jacket: "#2a9d7a", pants: "#2a2630", boots: "#1c1622", hat: "hair" as const, hair: "#3a2418", skin: "#f8e6c4", build: "adult" as const };
const haji = { jacket: "#d8941f", pants: "#3a2a22", boots: "#1c1622", hat: "peci" as const, cap: "#1c1622", moustache: "#2a2018", skin: "#f8e6c4", build: "stout" as const };
const base = { mode: "stand" as const, phase: 0, lift: 0, blink: false, headTilt: 0, tilt: 0 };
export type Placed = { x: number; z: number; face: number; rig: Rig };
export const stage = (t: number): Placed[] => {
  if (t < 3) return [
    { x: -0.75, z: 1.1, face: 0.35, rig: { ...base, o: haji, seed: 2, expr: "shock", look: 0.3 } as Rig },
    { x: 0.9, z: 0.3, face: -0.7, rig: { ...base, o: juragan, seed: 1, expr: "grin", look: -0.5, poseR: "tunjuk" } as Rig },
  ];
  const talk = Math.sin(t * 9) > 0.1;
  return [
    { x: A[0], z: A[2], face: 0.5, rig: { ...base, o: juragan, seed: 1, expr: talk ? "grin" : "smile", look: 0, poseL: "pinggang", headTilt: Math.sin(t * 1.3) * 2 } as Rig },
    { x: B[0], z: B[2], face: -0.9, rig: { ...base, o: haji, seed: 2, expr: "neutral", look: -0.5, poseR: "tunjuk" } as Rig },
  ];
};
