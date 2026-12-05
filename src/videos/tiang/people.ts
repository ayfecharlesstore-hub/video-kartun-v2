// Tokoh (kartu kartun-v2) dan benda 2D dari rencana bersama.
import { Pen, bodyFront, fxContact, Outfit, FrontOpts } from "../bridge/toon";
import type { Place, FxPlace } from "../bridge/cast";
import { actorsAt, fxAt, drawFx, drawProp, FXSIZE } from "./spec";
import { shotAt, Cam } from "./story";

const OUT: Record<string, Outfit> = {
  kakek: { jacket: "#e9e4d4", pants: "#7a4a32", boots: "#5a3b2a", dress: "#5d7a4a", hat: "peci", cap: "#2a2630", janggut: "#f4f1ea", skin: "#d6a074" },
  muda: { jacket: "#e9e4d4", pants: "#5a4a3a", boots: "#5a3b2a", shorts: "#5d7a4a", hat: "peci", cap: "#2a2630", moustache: "#241a18", skin: "#d6a074" },
  aku: { jacket: "#e8463c", pants: "#2f5f94", boots: "#5a3b2a", shorts: "#2f5f94", hat: "hair", hair: "#241a18", skin: "#f0bd90", build: "kid" },
  teman1: { jacket: "#e6b13a", pants: "#5d4a8a", boots: "#5a3b2a", shorts: "#5d4a8a", hat: "hair", hair: "#2b1e18", skin: "#c99067", build: "kid" },
  teman2: { jacket: "#4f9a6a", pants: "#6a4a32", boots: "#5a3b2a", shorts: "#6a4a32", hat: "cap", cap: "#d2542f", skin: "#e8b488", build: "kid" },
  nenek: { jacket: "#b84a6a", pants: "#4a3d36", boots: "#5a3b2a", dress: "#6b4a8c", hat: "sanggul", hair: "#2b201c", skin: "#e8b488" },
  petugas: { jacket: "#3a6ea8", pants: "#33405a", boots: "#2a2420", hat: "helm", cap: "#ffd23a", moustache: "#241a18", skin: "#c99067" },
};
/** posisi tangan per pose, dalam satuan desain kartu (600 x 1000), tokoh menghadap kanan */
const POSE: Record<string, Record<string, { L?: number[]; R?: number[] }>> = {
  adult: { tuang: { R: [470, 570] }, dua: { L: [272, 620], R: [328, 620] }, tepuk: { R: [478, 475] }, tunjuk: { R: [492, 440] }, kapak: { L: [346, 640], R: [396, 618] }, gendong: { L: [270, 565], R: [362, 572] } },
  kid: { tuang: { R: [450, 665] }, dua: { L: [276, 720], R: [324, 720] }, tunjuk: { R: [458, 590] } },
};
export type Person = Place & { alpha?: number; name: string };
export type Stage = { places: Person[]; ghost: Person | null; fx: FxPlace[] };
const SU = 0.00216;
const res = (cam: Cam, x: number, y: number, z: number): [number, number, number] => {
  const d = Math.hypot(cam.p[0] - x, cam.p[1] - y - 1.0, cam.p[2] - z);
  const ppu = (SU * 1920) / (2 * d * Math.tan((cam.fov * Math.PI) / 360));
  const k = Math.max(1, Math.min(3, Math.ceil(ppu * 0.75 * 2) / 2));
  return [600 * k, 1000 * k, k];
};
const mirror = (p?: number[]) => (p ? [600 - p[0], p[1]] : undefined);
const person = (cam: Cam, a: any): Person => {
  const o = OUT[a.who], P = POSE[o.build === "kid" ? "kid" : "adult"][a.pose] ?? {}, side = a.side ?? 1;
  let L = P.L, R = P.R;
  if (side === -1) [L, R] = [mirror(P.R), mirror(P.L)];
  if (a.pose === "tepuk" && R) R = [R[0] - 16 * (a.pat || 0), R[1] + 6 * (a.pat || 0)];
  const opts: FrontOpts = {
    mode: a.walk ? "stroll" : "stand", phase: a.walk || 0, lift: 45, expr: a.expr, blink: a.blink, look: a.look, facing: a.facing, seed: a.seed,
    tilt: a.tilt, headTilt: a.headTilt, light: -Math.PI * 0.3, armL: L as [number, number] | undefined, armR: R as [number, number] | undefined,
  };
  const draw = (p: Pen) => {
    bodyFront(p, o, opts);
    if (a.prop) {
      const two = ["dua", "gendong", "kapak"].includes(a.pose);
      const h = two ? [(L![0] + R![0]) / 2, (L![1] + R![1]) / 2] : side === -1 ? L! : R!;
      drawProp(p, a.prop, h[0], h[1], side, a);
    }
  };
  const y = a.y + a.bob, size = res(cam, a.x, y, a.z);
  const { x: _x, y: _y, z: _z, bob: _b, ...pose } = a;
  return { name: a.who, key: `${a.who}|${size[2]}|${JSON.stringify(pose)}`, draw, x: a.x, y, z: a.z, size };
};
const contact = (x: number, z: number, w: number): FxPlace => ({ key: "c|blob|", cw: 128, ch: 128, draw: (p) => fxContact(p, "#5a4a6c"), x, y: 0.008, z, w, h: w * 0.45, flat: true });

export const stage = (t: number, cam: Cam): Stage => {
  const out: Stage = { places: [], ghost: null, fx: [] };
  for (const a of actorsAt(t) as any[]) {
    out.places.push(person(cam, a));
    out.fx.push(contact(a.x, a.z, OUT[a.who].build === "kid" ? 0.55 : 0.8));
  }
  for (const f of fxAt(t) as any[]) {
    const [cw, ch] = (FXSIZE as any)[f.kind];
    const base = (p: Pen) => {
      if (f.w < 0) { p.g.save(); p.g.translate(cw, 0); p.g.scale(-1, 1); drawFx(p, f); p.g.restore(); } else drawFx(p, f);
    };
    out.fx.push({ key: `fx|${f.kind}|${f.frame ?? ""}|${f.a ?? ""}|${f.w < 0}`, cw, ch, draw: base, x: f.x, y: f.y, z: f.z, w: Math.abs(f.w), h: f.h, soft: f.kind === "glow" });
  }
  return out;
};
