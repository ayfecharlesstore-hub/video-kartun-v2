// Tiga tempat: dapur rumah (x=0), lorong pasar (x=60), depan gudang beras (x=120). Satuan meter.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "../bridge/build";
import { grassHD } from "../bridge/paint";
import { seng, bataMerah, kayuLapuk, tanahMerah, plester } from "../../kit/paint";
import * as K from "../../kit/props";
import { terpal, ubin, dindingDapur, paving } from "../payung/paint";
import { OXA, OXB, OXC, V3 } from "./story";

const col = (name: string, c: string) => lam("bpk" + name, () => ({ color: c }));
const M = {
  grass: () => lam("bpkGrass", () => ({ map: grassHD() })),
  tanah: () => lam("bpkTanah", () => ({ map: tanahMerah() })),
  paving: () => lam("bpkPaving", () => ({ map: paving() })),
  ubin: () => lam("bpkUbin", () => ({ map: ubin() })),
  dapur: () => lam("bpkDapur", () => ({ map: dindingDapur() })),
  bata: () => lam("bpkBata", () => ({ map: bataMerah() })),
  seng: () => lam("bpkSeng", () => ({ map: seng(), side: THREE.DoubleSide })),
  plester: () => lam("bpkPlester", () => ({ map: plester() })),
  kayu: () => lam("bpkKayu", () => ({ map: kayuLapuk("#8a6a46") })),
  kayuTua: () => lam("bpkKayuTua", () => ({ map: kayuLapuk("#5a4026") })),
  karung: () => col("Karung", "#d8c79a"), karung2: () => col("Karung2", "#c9b684"), ikat: () => col("Ikat", "#8a5a34"),
  daun: () => lam("bpkDaun", () => ({ color: "#3f8a3a", side: THREE.DoubleSide })),
  hijau: () => col("Sayur", "#5a9a3a"), tomat: () => col("Tomat", "#d8452f"), cabai: () => col("Cabai", "#b8262a"), kuning: () => col("Kuning", "#f2c23a"), ungu: () => col("Ungu", "#6a3f7a"), oranye: () => col("Oranye", "#e8862a"),
  besi: () => col("Besi", "#7d848c"), panci: () => col("Panci", "#c8ccd2"), gelap: () => col("Gelap", "#33262e"),
  batang: () => col("Batang", "#8a6a48"), bambu: () => col("Bambu", "#c8b25a"),
  hill: () => col("Hill", "#6f8f78"), hill2: () => col("Hill2", "#7f93a0"),
};
const tarp = (a: string, b: string) => lam("bpkT" + a + b, () => ({ map: terpal(a, b), side: THREE.DoubleSide }));
const KM: K.Mats = { batang: M.batang(), daun: M.daun(), kayu: M.kayu(), bambu: M.bambu(), atap: M.seng() };

const box = (b: Batch, mat: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tile = 1) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, true), mat);
const mtx = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), V(...s));
const flat = (x0: number, x1: number, z0: number, z1: number, y: number, tile: number) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tile, (z1 - z0) / tile);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
const ball = new THREE.SphereGeometry(1, 14, 10);

const base = (far: Batch, ox: number) => {
  far.add(flat(ox - 28, ox + 28, -120, 40, -0.012, 3), M.grass());
  const hill = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [x, z, rx, ry] of [[-14, -85, 14, 9], [12, -100, 15, 8]]) far.add(hill, x < 0 ? M.hill() : M.hill2(), mtx(ox + x, -0.5, z, 0, 0, 0, [rx, ry, rx * 0.7]));
};
/** karung beras berdiri/rebah */
const karung = (b: Batch, x: number, y: number, z: number, k = 1, m = 0) => {
  b.add(ball, m ? M.karung2() : M.karung(), mtx(x, y + 0.17 * k, z, 0, 0, 0, [0.38 * k, 0.19 * k, 0.28 * k]));
  b.add(cyl, M.ikat(), mtx(x + 0.37 * k, y + 0.2 * k, z, 0, 0, Math.PI / 2, [0.035 * k, 0.07 * k, 0.035 * k]));
};
/** keranjang berisi sayur atau buah */
const keranjang = (b: Batch, x: number, y: number, z: number, m: THREE.Material, r = 0.22) => {
  b.add(cyl, M.bambu(), mtx(x, y + 0.08, z, 0, 0, 0, [r, 0.16, r]));
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = r * 0.65 * Math.sqrt(i / 9); b.add(ball, m, mtx(x + Math.cos(a) * d, y + 0.18 + 0.05 * (1 - i / 9), z + Math.sin(a) * d, 0, 0, 0, [0.075, 0.065, 0.075])); }
};
/** lapak pasar dengan terpal */
const lapak = (b: Batch, x: number, z: number, a: string, c: string, isi: THREE.Material[]) => {
  box(b, M.kayu(), x - 0.85, x + 0.85, 0.62, 0.72, z - 0.35, z + 0.35, 0.8);
  box(b, M.kayuTua(), x - 0.8, x + 0.8, 0, 0.62, z - 0.3, z - 0.24, 0.8);
  for (const sx of [-0.85, 0.85]) for (const sz of [-0.38, 0.38]) box(b, M.kayuTua(), x + sx - 0.035, x + sx + 0.035, 0, sz < 0 ? 2.15 : 1.95, z + sz - 0.035, z + sz + 0.035, 0.5);
  b.add(quad(V(x - 1.0, 1.95, z + 0.55), V(x + 1.0, 1.95, z + 0.55), V(x + 1.0, 2.25, z - 0.55), V(x - 1.0, 2.25, z - 0.55), 2, 1), tarp(a, c));
  isi.forEach((m, i) => keranjang(b, x - 0.55 + i * 0.55, 0.72, z, m));
};

const buildDapur = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXA; root.add(g);
  const b = new Batch(), far = new Batch();
  base(far, OXA);
  b.add(flat(-5, 5, -3.2, 5, 0.004, 1.6), M.ubin());
  b.add(quad(V(-5, 0, -3.2), V(5, 0, -3.2), V(5, 3.6, -3.2), V(-5, 3.6, -3.2), 2, 1), M.dapur());
  // jendela berbingkai kayu
  box(b, M.kayuTua(), -0.5, 0.9, 1.45, 2.5, -3.19, -3.12, 0.5);
  box(b, col("Langit", "#ffe3b0"), -0.42, 0.82, 1.53, 2.42, -3.12, -3.1, 1);
  box(b, M.kayuTua(), 0.17, 0.23, 1.5, 2.45, -3.11, -3.08, 0.5);
  // meja dapur, panci, kompor
  box(b, M.kayu(), -1.35, -0.15, 0.72, 0.8, -3.1, -2.4, 0.8);
  for (const x of [-1.3, -0.2]) for (const z of [-3.05, -2.45]) box(b, M.kayuTua(), x - 0.04, x + 0.04, 0, 0.72, z - 0.04, z + 0.04, 0.5);
  b.add(cyl, M.panci(), mtx(-1.0, 0.95, -2.75, 0, 0, 0, [0.22, 0.28, 0.22]));
  b.add(cyl, M.gelap(), mtx(-1.0, 1.12, -2.75, 0, 0, 0, [0.23, 0.05, 0.23]));
  keranjang(b, -0.45, 0.8, -2.75, M.tomat(), 0.2);
  // rak piring
  box(b, M.kayu(), -1.35, -0.55, 1.75, 1.81, -3.2, -2.9, 0.5);
  for (let i = 0; i < 4; i++) b.add(cyl, M.panci(), mtx(-1.22 + i * 0.18, 1.96, -3.05, Math.PI / 2, 0, 0, [0.11, 0.03, 0.11]));
  b.add(cyl, col("Gentong", "#a8603a"), mtx(1.0, 0.4, -2.75, 0, 0, 0, [0.32, 0.8, 0.32]));
  b.build(g); far.build(g, false);
};

const buildPasar = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXB; root.add(g);
  const b = new Batch(), far = new Batch();
  base(far, OXB);
  b.add(flat(-14, 14, -5, 6, 0.004, 2), M.paving());
  lapak(b, -2.1, -3.1, "#c0453c", "#f6e9c0", [M.hijau(), M.tomat(), M.hijau()]);
  lapak(b, 0.05, -3.35, "#2f7fa0", "#f6e9c0", [M.cabai(), M.kuning(), M.ungu()]);
  lapak(b, 2.2, -3.1, "#e0a02e", "#f6e9c0", [M.oranye(), M.hijau(), M.cabai()]);
  lapak(b, -4.4, -3.0, "#3f8a5a", "#f6e9c0", [M.kuning(), M.tomat(), M.ungu()]);
  lapak(b, 4.5, -3.0, "#8a4a8a", "#f6e9c0", [M.tomat(), M.oranye(), M.hijau()]);
  for (const [x, z] of [[-1.15, -2.6], [1.15, -2.55], [-3.3, -2.4], [3.3, -2.4]]) { keranjang(b, x, 0, z, x < 0 ? M.kuning() : M.hijau(), 0.28); karung(b, x + 0.1, 0, z - 0.5); }
  box(b, M.bata(), -9, 9, 0, 2.6, -5.2, -5.0, 2);
  b.add(quad(V(-9, 2.6, -4.4), V(9, 2.6, -4.4), V(9, 3.2, -5.6), V(-9, 3.2, -5.6), 9, 1), M.seng());
  K.kelapa(far, KM, -6, -10, 8, 0.2, 1); K.kelapa(far, KM, 7, -11, 8.5, -0.2, 2); K.pisang(far, KM, 3, -7, 1.2, 3);
  b.build(g); far.build(g, false);
};

const buildGudang = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXC; root.add(g);
  const b = new Batch(), far = new Batch();
  base(far, OXC);
  b.add(flat(-14, 14, -4.4, 6, 0.004, 2.5), M.tanah());
  // dinding gudang dengan pintu geser gelap dan atap seng
  box(b, M.plester(), -5.5, -1.0, 0, 3.1, -4.0, -3.75, 2);
  box(b, M.plester(), 1.3, 5.5, 0, 3.1, -4.0, -3.75, 2);
  box(b, M.plester(), -1.0, 1.3, 2.1, 3.1, -4.0, -3.75, 2);
  box(b, M.gelap(), -1.0, 1.3, 0, 2.1, -4.3, -4.2, 2);
  box(b, M.kayuTua(), -1.08, -0.96, 0, 2.16, -3.76, -3.7, 0.5); box(b, M.kayuTua(), 1.26, 1.38, 0, 2.16, -3.76, -3.7, 0.5);
  b.add(quad(V(-5.8, 3.0, -3.0), V(5.8, 3.0, -3.0), V(5.8, 3.5, -4.4), V(-5.8, 3.5, -4.4), 7, 1.5), M.seng());
  // tumpukan karung
  for (const [ox, n] of [[-1.9, 4], [2.35, 4]] as const) for (let r = 0; r < n; r++) for (let i = 0; i < 3 - Math.floor(r / 2); i++)
    karung(b, ox - 0.72 + i * 0.72 + (r % 2) * 0.18, r * 0.3, -3.35, 1, (i + r) % 2);
  for (let r = 0; r < 3; r++) karung(b, 0.15 + (r % 2) * 0.1, r * 0.3, -4.0, 1, r % 2);
  // lapak sayur di kiri dan gerobak karung di kanan
  lapak(b, -4.2, -2.9, "#c0453c", "#f6e9c0", [M.hijau(), M.tomat(), M.kuning()]);
  box(b, M.kayu(), 3.2, 4.6, 0.4, 0.5, -2.9, -2.2, 0.8);
  for (const x of [3.45, 4.35]) b.add(cyl, M.gelap(), mtx(x, 0.24, -2.18, Math.PI / 2, 0, 0, [0.24, 0.08, 0.24]));
  karung(b, 3.6, 0.5, -2.55); karung(b, 4.2, 0.5, -2.55, 1, 1); karung(b, 3.9, 0.8, -2.55);
  K.kelapa(far, KM, -8, -9, 8, 0.2, 1); K.kelapa(far, KM, 8, -10, 7.5, -0.15, 2); K.kelapa(far, KM, 2, -14, 9, 0.1, 3);
  b.build(g); far.build(g, false);
};

export const buildSet = (root: THREE.Object3D) => { buildDapur(root); buildPasar(root); buildGudang(root); };
