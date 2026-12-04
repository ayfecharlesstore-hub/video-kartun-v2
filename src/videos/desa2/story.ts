// Video 2 (dibangun dari nol, gaya video referensi): dunia desa 3D, cerita Sandal 15 detik pertama, 9:16.
import { camOrbit, camOTS, type Cam } from "../../kit/camera";
import type { Rig } from "../../kit/char3d";
import { OUTFITS } from "../../kit/outfits";
import { clamp01, ramp, ease, talkAt, walk } from "../../kit/motion";
export type V3 = [number, number, number];
export { clamp01 };
export const FPS = 30, SECONDS = 15, TOTAL = SECONDS * FPS;
export const SENT: [number, number][] = [[0.14, 4.3], [5.22, 6.02], [6.88, 10.92], [12.14, 15.04]];

export type Shot = { id: string; t0: number; t1: number; light: "siang"; blur?: number; focus?: V3; sun?: V3; disc?: boolean };
export const SHOTS: Shot[] = [
  { id: "orbit", t0: 0, t1: 5.1, light: "siang", blur: 0.5 },
  { id: "dekat", t0: 5.1, t1: 6.8, light: "siang", blur: 0.9 },
  { id: "rendah", t0: 6.8, t1: 12.05, light: "siang", blur: 0.4 },
  { id: "ots", t0: 12.05, t1: 15.01, light: "siang", blur: 0.6 },
];
export const shotAt = (t: number) => { const s = SHOTS.find((x) => t >= x.t0 && t < x.t1) ?? SHOTS[SHOTS.length - 1]; return { s, u: clamp01((t - s.t0) / (s.t1 - s.t0)) }; };

export const DARTO_POS: V3 = [0, 0, 0];
export const SHELF = { y: 1.95, z: -0.9, x0: -0.95, x1: 0.95, sandalX: 0.45 };
const dimasX = (t: number) => 2.6 - 1.4 * ease.out(ramp(t, 12.05, 13.5));
const orb = camOrbit({ c: [0, 1.35, 0], r0: 5.2, r1: 4.4, h0: 1.2, h1: 1.5, a0: -0.5, a1: 0.35, fov: 38 });
export const camAt = (t: number): Cam => {
  const { s, u } = shotAt(t);
  if (s.id === "orbit") return orb(u);
  if (s.id === "dekat") return { p: [0.15 + u * 0.1, 2.3, 1.1 - u * 0.15], l: [SHELF.sandalX, 2.0, SHELF.z], fov: 30 };
  if (s.id === "rendah") return { p: [-0.6 + u * 0.5, 0.45, 6.4 - u * 0.5], l: [0, 1.65, 0], fov: 40 };
  return camOTS([dimasX(t), 0, 0.25], DARTO_POS, { back: 4.2, side: 1.0 + 0.3 * u, up: 1.35, fov: 38, lookY: 1.25 });
};

const darto = { ...({ jacket: "#6f8fb0", pants: "#3a3f52", boots: "#2a2420", hat: "cap", cap: "#c0453c", moustache: "#2a201a", beard: "#8a8a8a", skin: "#c99067", build: "stout" } as const) };
const dimas = OUTFITS.ojol;
const base = { mode: "stand" as const, phase: 0, lift: 0, blink: false, headTilt: 0, tilt: 0 };
export type Placed = { x: number; z: number; face: number; rig: Rig };
const say = (t: number, i: number, open: Rig["expr"], shut: Rig["expr"]) => talkAt(t, [{ s: SENT[i][0], e: SENT[i][1] }], open, shut, 5);
export const stage = (t: number): Placed[] => {
  const d: Placed = { x: DARTO_POS[0], z: DARTO_POS[2], face: 0.2, rig: { ...base, o: darto, seed: 3, expr: t < 5 ? say(t, 0, "stubborn", "squint") : "squint", look: 0, poseL: "peluk", poseR: "peluk", headTilt: Math.sin(t * 1.3) * 2 } as Rig };
  if (t < 12.05) return [d];
  const w = walk(t, 12.05, 1.2), moving = t < 13.5;
  const m: Placed = { x: dimasX(t), z: 0.25, face: -0.9, rig: { ...base, o: dimas, seed: 7, expr: say(t, 3, "smile", "squint"), look: -0.6, ...(moving ? { mode: "stroll" as const, phase: w.phase, lift: 40 } : { poseR: "tunjuk" as const }) } as Rig };
  return [d, m];
};
