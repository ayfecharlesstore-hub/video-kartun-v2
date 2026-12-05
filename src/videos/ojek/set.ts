// Tiga tempat: kamar (x=0), gang depan rumah (x=60), pabrik tahu (x=120). Satuan meter.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "../bridge/build";
import { grassHD } from "../bridge/paint";
import { bataMerah, kayuLapuk, tanahMerah, plester, seng } from "../../kit/paint";
import * as K from "../../kit/props";
import { ubin } from "../payung/paint";
import { OXA, OXB, OXC, V3 } from "./story";

const col = (name: string, c: string) => lam("ojk" + name, () => ({ color: c }));
const M = {
  grass: () => lam("ojkGrass", () => ({ map: grassHD() })),
  tanah: () => lam("ojkTanah", () => ({ map: tanahMerah() })),
  ubin: () => lam("ojkUbin", () => ({ map: ubin() })),
  bata: () => lam("ojkBata", () => ({ map: bataMerah() })),
  plester: () => lam("ojkPlester", () => ({ map: plester() })),
  seng: () => lam("ojkSeng", () => ({ map: seng(), side: THREE.DoubleSide })),
  kayu: () => lam("ojkKayu", () => ({ map: kayuLapuk("#8a6a46") })),
  kayuTua: () => lam("ojkKayuTua", () => ({ map: kayuLapuk("#5a4026") })),
  kamar: () => col("Kamar", "#7fa6b8"), kamar2: () => col("Kamar2", "#5f8498"), hijau: () => col("Pintu", "#3f8a7a"), cahaya: () => col("Cahaya", "#ffe3a0"),
  gelap: () => col("Gelap", "#2a2230"), tahu: () => col("Tahu", "#f2ead0"), drum: () => col("Drum", "#a8b0b8"), api: () => col("Api", "#d8662f"),
  daun: () => lam("ojkDaun", () => ({ color: "#3f8a3a", side: THREE.DoubleSide })), batang: () => col("Batang", "#8a6a48"), bambu: () => col("Bambu", "#c8b25a"),
};
const KM: K.Mats = { batang: M.batang(), daun: M.daun(), kayu: M.kayu(), bambu: M.bambu(), atap: M.seng() };
const box = (b: Batch, mat: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tile = 1) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, true), mat);
const mtx = (x: number, y: number, z: number, s: V3 = [1, 1, 1]) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(...s));
const flat = (x0: number, x1: number, z0: number, z1: number, y: number, tile: number) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tile, (z1 - z0) / tile);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
const base = (far: Batch, ox: number) => far.add(flat(ox - 28, ox + 28, -120, 40, -0.012, 3), M.grass());

const buildKamar = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXA; root.add(g);
  const b = new Batch(), far = new Batch(); base(far, OXA);
  b.add(flat(-5, 5, -3.2, 5, 0.004, 1.6), M.ubin());
  box(b, M.kamar(), -5, 5, 0, 3.6, -3.3, -3.2, 2);
  box(b, M.kamar2(), -5, 5, 0, 0.9, -3.2, -3.18, 2);
  // jendela malam
  box(b, M.kayuTua(), 0.15, 1.15, 1.2, 2.15, -3.2, -3.14, 0.5); box(b, col("LangitMalam", "#2a3a68"), 0.22, 1.08, 1.27, 2.08, -3.14, -3.12, 1); box(b, M.kayuTua(), 0.62, 0.68, 1.22, 2.12, -3.12, -3.1, 0.5);
  // dipan dan kasur
  box(b, M.kayu(), -1.05, 1.0, 0.12, 0.38, -2.25, -1.62, 0.8); box(b, col("Kasur", "#d8d4e0"), -1.0, 0.95, 0.38, 0.5, -2.2, -1.65, 1);
  box(b, M.kayuTua(), -1.13, -1.03, 0, 0.85, -2.28, -1.6, 0.5); box(b, M.kayuTua(), 0.98, 1.08, 0, 0.62, -2.28, -1.6, 0.5);
  box(b, col("Bantal", "#f4efe4"), -0.97, -0.28, 0.5, 0.64, -2.4, -2.3, 1);
  b.build(g); far.build(g, false);
};
const rumah = (b: Batch, x: number, wall: THREE.Material, z = -3.4) => {
  box(b, wall, x - 1.5, x + 1.5, 0, 2.5, z - 0.3, z, 2);
  b.add(quad(V(x - 1.75, 2.35, z + 0.6), V(x + 1.75, 2.35, z + 0.6), V(x + 1.75, 3.05, z - 0.5), V(x - 1.75, 3.05, z - 0.5), 3, 1.2), M.seng());
  box(b, M.kayuTua(), x - 0.45, x + 0.45, 0, 1.9, z, z + 0.05, 0.5); box(b, M.hijau(), x - 0.38, x + 0.38, 0, 1.82, z + 0.05, z + 0.07, 1);
  for (const s of [-1, 1]) { box(b, M.kayuTua(), x + s * 1.0 - 0.33, x + s * 1.0 + 0.33, 0.95, 1.7, z, z + 0.05, 0.5); box(b, M.cahaya(), x + s * 1.0 - 0.27, x + s * 1.0 + 0.27, 1.01, 1.64, z + 0.05, z + 0.07, 1); }
};
const buildGang = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXB; root.add(g);
  const b = new Batch(), far = new Batch(); base(far, OXB);
  b.add(flat(-14, 14, -3.4, 6, 0.004, 2.5), M.tanah());
  rumah(b, -1.2, M.plester()); rumah(b, 3.0, M.bata()); rumah(b, -5.2, M.bata()); rumah(b, 6.6, M.plester());
  box(b, M.kayuTua(), 1.95, 2.05, 0, 2.5, -3.0, -2.9, 0.5); box(b, M.cahaya(), 1.86, 2.14, 2.38, 2.55, -3.02, -2.88, 1);
  K.pisang(far, KM, 0.9, -5.5, 1.2, 3); K.kelapa(far, KM, -4, -8, 8, 0.2, 1); K.kelapa(far, KM, 5, -9, 8.5, -0.2, 2);
  b.build(g); far.build(g, false);
};
const buildPabrik = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXC; root.add(g);
  const b = new Batch(), far = new Batch(); base(far, OXC);
  b.add(flat(-14, 14, -4.4, 6, 0.004, 2.5), M.tanah());
  // dinding luar bata di kiri, ruang kerja berdinding plester di kanan
  box(b, M.bata(), -8, -1.0, 0, 3.0, -4.0, -3.7, 2);
  box(b, M.plester(), -1.0, 5.5, 0, 3.0, -4.0, -3.7, 2);
  box(b, M.kayuTua(), -1.1, -0.98, 0, 2.9, -3.72, -3.6, 0.5);
  b.add(quad(V(-8, 2.9, -3.0), V(5.8, 2.9, -3.0), V(5.8, 3.4, -4.4), V(-8, 3.4, -4.4), 9, 1.5), M.seng());
  // tungku dan drum perebus
  for (const x of [1.35, 2.1]) { box(b, M.bata(), x - 0.36, x + 0.36, 0, 0.42, -3.4, -2.75, 0.5); box(b, M.api(), x - 0.15, x + 0.15, 0.05, 0.25, -2.75, -2.73, 1); b.add(cyl, M.drum(), mtx(x, 0.78, -3.1, [0.34, 0.72, 0.34])); b.add(cyl, M.gelap(), mtx(x, 1.15, -3.1, [0.36, 0.05, 0.36])); }
  // meja dengan cetakan tahu
  box(b, M.kayu(), -0.95, 0.25, 0.7, 0.8, -3.4, -2.8, 0.8);
  for (const x of [-0.9, 0.2]) box(b, M.kayuTua(), x - 0.04, x + 0.04, 0, 0.7, -3.2, -3.12, 0.5);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) box(b, M.tahu(), -0.88 + i * 0.22, -0.7 + i * 0.22, 0.8 + r * 0.14, 0.92 + r * 0.14, -3.25, -3.05, 0.3);
  K.pagarBambu(b, KM, -12, -7, -3.2, 1.1);
  K.kelapa(far, KM, -7, -9, 8, 0.2, 1); K.kelapa(far, KM, 7, -10, 7.5, -0.15, 2);
  b.build(g); far.build(g, false);
};
export const buildSet = (root: THREE.Object3D) => { buildKamar(root); buildGang(root); buildPabrik(root); };
