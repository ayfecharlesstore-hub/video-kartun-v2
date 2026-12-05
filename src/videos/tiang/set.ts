// Dunia dari rencana bersama, dibangun dengan bahan kartun-v2.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "../bridge/build";
import { grassHD, roofHD } from "../bridge/paint";
import { tanahMerah, kayuLapuk } from "../../kit/paint";
import { buildWorld } from "./spec";

const col = (c: string) => lam("tg" + c, () => ({ color: c }));
const textured: Record<string, () => THREE.Material> = {
  grass: () => lam("tgGrass", () => ({ map: grassHD(), color: "#d8e0c8" })),
  dirt: () => lam("tgDirt", () => ({ map: tanahMerah(), color: "#fff0d8" })),
  plank: () => lam("tgPlank", () => ({ map: kayuLapuk("#a87a4c") })),
};
const atap = (c: string) => lam("tgAtap" + c, () => ({ map: roofHD(c), side: THREE.DoubleSide }));
const ballG = new THREE.SphereGeometry(1, 24, 16);
const M = (p: [number, number, number], s: [number, number, number] = [1, 1, 1], ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz)), V(...s));
type G = { b: Batch; far: Batch; g: THREE.Group };

export const buildSet = (root: THREE.Object3D): Record<string, THREE.Group> => {
  const list: G[] = [], groups: Record<string, THREE.Group> = {};
  buildWorld({
    group: (n: string) => { const g = new THREE.Group(); root.add(g); groups[n] = g; const x = { b: new Batch(), far: new Batch(), g }; list.push(x); return x; },
    box: (g: G, c: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => g.b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), 1, true), col(c)),
    flat: (g: G, c: string, x0: number, x1: number, z0: number, z1: number, y: number, kind: string) => {
      const t = kind === "plank" ? 2 : 3;
      g.far.add(quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / t, (z1 - z0) / t), textured[kind]?.() ?? col(c));
    },
    cyl: (g: G, c: string, x: number, y: number, z: number, r0: number, r1: number, h: number) => g.b.add(new THREE.CylinderGeometry(r0, r1, h, 18), col(c), M([x, y, z])),
    ball: (g: G, c: string, x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0, rz = 0) => (Math.max(sx, sz) > 8 ? g.far : g.b).add(ballG.clone(), col(c), M([x, y, z], [sx, sy, sz], ry, rz)),
    cone: (g: G, c: string, x: number, y: number, z: number, r: number, h: number, n: number) => g.far.add(new THREE.ConeGeometry(r, h, n), col(c), M([x, y, z])),
    roof: (g: G, c: string, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const x0 = x - w / 2, x1 = x + w / 2;
      g.b.add(quad(V(x0, y, z + d / 2), V(x1, y, z + d / 2), V(x1, y + h, z), V(x0, y + h, z), w / 1.2, 1.6), atap(c));
      g.b.add(quad(V(x1, y, z - d / 2), V(x0, y, z - d / 2), V(x0, y + h, z), V(x1, y + h, z), w / 1.2, 1.6), atap(c));
    },
  });
  for (const x of list) { x.b.build(x.g); x.far.build(x.g, false); }
  return groups;
};
