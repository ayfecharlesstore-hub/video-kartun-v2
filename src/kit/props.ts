// Properti Indonesia v2: pohon kelapa, rumpun pisang, pagar bambu, warung, jemuran. Rendah poligon, dibatch.
// Semuanya menerima Batch dan material dari pemanggil, jadi cocok dengan lam()/ctex() yang sudah dipakai.
import * as THREE from "three";
import { Batch } from "../videos/bridge/build";

export type Mats = { batang: THREE.Material; daun: THREE.Material; kayu: THREE.Material; bambu: THREE.Material; atap: THREE.Material; kain?: THREE.Material; buah?: THREE.Material };
const cylG = new THREE.CylinderGeometry(1, 1, 1, 8);
const ballG = new THREE.SphereGeometry(1, 10, 8);
const M4 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s: [number, number, number] = [1, 1, 1]) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(...s));
/** pelepah: lembar sempit melengkung ke bawah, dibuat dari kipas segitiga */
const frondG = (() => {
  const g = new THREE.BufferGeometry(), pts: number[] = [], n = 7;
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n, f = (u: number) => [u, -0.35 * u * u, 0], w = (u: number) => 0.16 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.05));
    const A = f(a), B = f(b), wa = w(a), wb = w(b);
    pts.push(A[0], A[1], -wa, B[0], B[1], -wb, B[0], B[1], wb, A[0], A[1], -wa, B[0], B[1], wb, A[0], A[1], wa);
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return g;
})();

/** pohon kelapa: batang miring melengkung, 9 pelepah, 3 buah. h = tinggi (m), lean = arah condong (rad) */
export const kelapa = (b: Batch, m: Mats, x: number, z: number, h = 7, lean = 0.2, seed = 1) => {
  const segs = 6; let px = x, py = 0, pz = z;
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs, t1 = (i + 1) / segs, dx = Math.sin(lean) * h * 0.18 * (t1 * t1 - t0 * t0), dy = (h / segs) * (1 - 0.05 * t1);
    const r0 = 0.2 - 0.09 * t0;
    b.add(cylG, m.batang, M4(px + dx / 2, py + dy / 2, pz, 0, 0, -Math.atan2(dx, dy), [r0, Math.hypot(dx, dy), r0]));
    px += dx; py += dy;
  }
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2 + seed, s = 1.5 + 0.3 * Math.sin(k * 2.3 + seed);
    b.add(frondG, m.daun, M4(px, py, pz, 0, a, 0, [s, s, s]));
  }
  if (m.buah) for (let k = 0; k < 3; k++) b.add(ballG, m.buah, M4(px + Math.cos(k * 2.1 + seed) * 0.22, py - 0.2, pz + Math.sin(k * 2.1 + seed) * 0.22, 0, 0, 0, [0.14, 0.17, 0.14]));
};

/** rumpun pisang: 3 batang semu pendek, daun lebar terkulai */
export const pisang = (b: Batch, m: Mats, x: number, z: number, s = 1, seed = 1) => {
  for (let i = 0; i < 3; i++) {
    const a = seed + i * 2.1, bx = x + Math.cos(a) * 0.35 * s, bz = z + Math.sin(a) * 0.35 * s, hh = (1.6 + 0.4 * i) * s;
    b.add(cylG, m.batang, M4(bx, hh / 2, bz, 0, 0, 0, [0.09 * s, hh, 0.09 * s]));
    for (let k = 0; k < 4; k++) b.add(frondG, m.daun, M4(bx, hh, bz, 0, a + k * 1.6, 0, [1.5 * s, 1.5 * s, 2.6 * s]));
  }
};

/** pagar bambu: tiang tegak rapat dengan dua palang, dari (x0,z) ke (x1,z) */
export const pagarBambu = (b: Batch, m: Mats, x0: number, x1: number, z: number, h = 1.1) => {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 0.14)), dx = (x1 - x0) / (n - 1);
  for (let i = 0; i < n; i++) b.add(cylG, m.bambu, M4(x0 + i * dx, h / 2 + 0.02 * ((i * 7) % 3), z, 0, 0, 0, [0.04, h + 0.06 * ((i * 5) % 3), 0.04]));
  for (const y of [h * 0.3, h * 0.75]) b.add(cylG, m.bambu, M4((x0 + x1) / 2, y, z + 0.05, 0, 0, Math.PI / 2, [0.035, Math.abs(x1 - x0), 0.035]));
};

/** warung kecil: dinding papan, atap seng miring, meja saji dan tiang depan; lebar w, kedalaman d */
export const warung = (b: Batch, m: Mats, x: number, z: number, w = 3, d = 2.2, h = 2.2) => {
  const box = (cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, mat: THREE.Material) => b.add(new THREE.BoxGeometry(1, 1, 1), mat, M4(cx, cy, cz, 0, 0, 0, [sx, sy, sz]));
  box(x, h / 2, z - d / 2, w, h, 0.08, m.kayu);
  box(x - w / 2, h / 2, z, 0.08, h, d, m.kayu); box(x + w / 2, h / 2, z, 0.08, h, d, m.kayu);
  b.add(new THREE.BoxGeometry(1, 1, 1), m.atap, M4(x, h + 0.2, z + 0.1, -0.18, 0, 0, [w + 0.6, 0.05, d + 0.9]));
  box(x, 0.85, z + d / 2 - 0.2, w, 0.08, 0.6, m.kayu);
  for (const sx of [-1, 1]) box(x + sx * (w / 2 + 0.2), (h - 0.1) / 2, z + d / 2 + 0.3, 0.07, h - 0.1, 0.07, m.kayu);
};

/** jemuran: tali dan 3 helai kain bergelantung */
export const jemuran = (b: Batch, m: Mats, x0: number, x1: number, z: number, y = 2.0) => {
  const L = Math.abs(x1 - x0);
  for (const x of [x0, x1]) b.add(cylG, m.bambu, M4(x, y / 2 + 0.1, z, 0, 0, 0, [0.04, y + 0.2, 0.04]));
  b.add(cylG, m.bambu, M4((x0 + x1) / 2, y, z, 0, 0, Math.PI / 2, [0.01, L, 0.01]));
  if (m.kain) for (let i = 0; i < 3; i++) b.add(new THREE.BoxGeometry(1, 1, 1), m.kain, M4(x0 + L * (0.25 + i * 0.25), y - 0.35, z, 0, 0, 0, [0.4, 0.7, 0.01]));
};
