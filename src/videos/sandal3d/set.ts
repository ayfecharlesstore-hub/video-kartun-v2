// Tiga tempat dalam satu dunia: bengkel tambal ban (x = 0), kebun pisang (x = 60), jalan depan bengkel (x = 120). Satuan meter.
// Memakai tekstur dan properti v2 (src/kit/paint.ts, props.ts).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, quad } from "../bridge/build";
import { grassHD } from "../bridge/paint";
import { aspal } from "../teh/paint";
import { seng, bataMerah, kayuLapuk, tanahMerah, plester, batik } from "../../kit/paint";
import * as K from "../../kit/props";
import { VM, lingkungan } from "../../kit/village";
import { terpal } from "../payung/paint";
import { OXA, OXB, OXC, V3 } from "./story";

const M = {
  grass: () => VM.rumput(),
  tanah: () => VM.tanah(),
  aspal: () => lam("sdAspal3", () => ({ color: "#c9b48a" })),
  bata: () => VM.anyam(),
  seng: () => VM.atap(),
  plester: () => VM.anyam(),
  kayu: () => lam("sdKayu", () => ({ map: kayuLapuk("#8a6a46") })),
  kayuTua: () => lam("sdKayuTua", () => ({ map: kayuLapuk("#5a4026") })),
  beton: () => lam("sdBeton", () => ({ color: "#d9d0bc" })),
  ban: () => lam("sdBan", () => ({ color: "#26242a" })),
  merah: () => lam("sdMerah", () => ({ color: "#c0453c" })),
  besi: () => lam("sdBesi", () => ({ color: "#7d848c" })),
  batang: () => lam("sdBatang", () => ({ color: "#8a6a48" })),
  daun: () => lam("sdDaun", () => ({ color: "#3f8a3a", side: THREE.DoubleSide })),
  daunTua: () => lam("sdDaunTua", () => ({ color: "#5a8a3a", side: THREE.DoubleSide })),
  bambu: () => lam("sdBambu", () => ({ color: "#c8b25a" })),
  buah: () => lam("sdBuah", () => ({ color: "#6a8a3a" })),
  pisang: () => lam("sdPisang", () => ({ color: "#f2d24a" })),
  kain: () => lam("sdKain", () => ({ map: batik(), side: THREE.DoubleSide })),
  hijauHill: () => lam("sdHill", () => ({ color: "#6f8f78" })),
  biruHill: () => lam("sdHill2", () => ({ color: "#7f93a0" })),
  kursi: () => lam("sdKursi", () => ({ color: "#2f6fb0" })),
  oli: () => lam("sdOli", () => ({ color: "#e6b420" })),
};
const tarp = (a: string, b: string) => lam("sdT" + a + b, () => ({ map: terpal(a, b), side: THREE.DoubleSide }));
const KM: K.Mats = { batang: M.batang(), daun: M.daun(), kayu: M.kayu(), bambu: M.bambu(), atap: M.seng(), kain: M.kain(), buah: M.buah() };

const box = (b: Batch, mat: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tile = 1) =>
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, true), mat);
const mtx = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), V(...s));
const flat = (x0: number, x1: number, z0: number, z1: number, y: number, tile: number) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / tile, (z1 - z0) / tile);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16);
const ball = new THREE.SphereGeometry(1, 12, 8);
const torus = new THREE.TorusGeometry(1, 0.32, 10, 22);

const farWorld = (far: Batch, ox: number) => { far.add(flat(ox - 120, ox + 120, -120, 120, -0.012, 3), M.grass()); };
/** bukit jauh: hanya di z <= -70 supaya tidak menembus kamera lokasi lain (lihat jebakan Payung Hijau) */
const hills = (far: Batch, ox: number) => {
  const hill = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [x, z, rx, ry, m] of [[-45, -85, 32, 10, 0], [10, -110, 48, 9, 1], [58, -78, 28, 9, 0]])
    far.add(hill, m ? M.biruHill() : M.hijauHill(), mtx(ox + x, -0.5, z, 0, 0, 0, [rx, ry, rx * 0.7]));
};

/** ban: satu ban berdiri menghadap z */
const ban = (b: Batch, x: number, y: number, z: number, r = 0.33) => b.add(torus, M.ban(), mtx(x, y, z, 0, 0, 0, [r, r, r * 0.95]));
const banTumpuk = (b: Batch, x: number, z: number, n: number) => { for (let i = 0; i < n; i++) b.add(torus, M.ban(), mtx(x, 0.11 + i * 0.2, z, Math.PI / 2, 0, 0, [0.33, 0.33, 0.6])); };

// ---------------- A. BENGKEL TAMBAL BAN ----------------
/** rak: x -1.9..-0.5, papan di y 1.95, dinding belakang z -3.1 */
export const RAK: V3 = [-1.25, 2.0, -2.9];

// papan nama 3D: kotak kayu + pelat biru bertulisan (tekstur kanvas), tebal 6 cm
let signTex: THREE.CanvasTexture | null = null;
const papan3d = (root: THREE.Object3D, x: number, y: number, z: number, w: number) => {
  if (!signTex) {
    const cv = document.createElement("canvas"); cv.width = 640; cv.height = 200; const g = cv.getContext("2d")!;
    g.fillStyle = "#2f5fa0"; g.fillRect(0, 0, 640, 200);
    g.fillStyle = "#f6efd6"; g.font = "900 96px 'Arial Black','DejaVu Sans',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TAMBAL BAN", 320, 84);
    g.font = "700 34px 'DejaVu Sans',sans-serif"; g.fillStyle = "#ffd84a"; g.fillText("PAK DARTO  \u2022  BUKA SETIAP HARI", 320, 158);
    signTex = new THREE.CanvasTexture(cv); signTex.colorSpace = THREE.SRGBColorSpace; signTex.anisotropy = 8;
  }
  const h = w * 0.3125, grp = new THREE.Group(); grp.position.set(x, y, z);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.07), new THREE.MeshLambertMaterial({ color: "#4a3a2e" }));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: signTex })); pl.position.z = 0.04;
  fr.castShadow = true; grp.add(fr, pl); grp.traverse((o) => { o.layers.enable(0); }); root.add(grp);
};
const buildBengkel = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXA; root.add(g);
  const b = new Batch(), far = new Batch();
  farWorld(far, OXA); lingkungan(root, OXA, { seed: 1 });
  // lantai beton di bawah atap, halaman tanah merah, jalan aspal di depan
  b.add(flat(-5, 8, -3.1, 0.9, 0.004, 2), M.beton());
  b.add(flat(-16, 16, -9, -3.1, 0.002, 3), M.tanah()); b.add(flat(-16, -5, -3.1, 0.9, 0.002, 3), M.tanah()); b.add(flat(8, 16, -3.1, 0.9, 0.002, 3), M.tanah());
  b.add(flat(-40, 40, 0.9, 1.8, 0.003, 3), M.tanah());
  b.add(flat(-40, 40, 1.8, 7.6, 0.005, 3), M.aspal());
  // dinding belakang bata, dinding samping plester
  b.add(quad(V(-5, 0, -3.1), V(5.2, 0, -3.1), V(5.2, 3.3, -3.1), V(-5, 3.3, -3.1), 4, 1.3), M.bata());
  b.add(quad(V(-5, 0, 0.5), V(-5, 0, -3.1), V(-5, 3.3, -3.1), V(-5, 3.3, 0.5), 2, 1.3), M.plester());
  // atap seng miring dengan tiang kayu
  b.add(quad(V(-5.4, 3.0, 1.3), V(5.6, 3.0, 1.3), V(5.6, 3.45, -3.4), V(-5.4, 3.45, -3.4), 6, 3), M.seng());
  for (const x of [-5.2, -3.1, 2.7]) box(b, M.kayuTua(), x - 0.06, x + 0.06, 0, 3.05, 1.15, 1.27, 0.5);
  box(b, M.kayuTua(), -5.4, 5.6, 2.98, 3.08, 1.15, 1.27, 1);
  box(b, M.kayu(), -5.5, 5.7, 2.72, 3.02, 1.28, 1.36, 1); // papan tepi atap (eave)
  for (const x of [-5.5, 5.7]) box(b, M.kayu(), x - 0.04, x + 0.04, 2.72, 3.45, -3.4, 1.36, 1);
  papan3d(g, 1.7, 2.45, -3.05, 1.7);
  // rak di dinding, di atas kompresor
  box(b, M.kayu(), -1.95, -0.45, 1.93, 1.97, -3.1, -2.7, 0.5);
  for (const x of [-1.8, -0.6]) box(b, M.kayuTua(), x - 0.025, x + 0.025, 1.58, 1.93, -3.1, -2.8, 0.4);
  // kompresor merah dan selang
  b.add(cyl, M.merah(), mtx(-1.2, 0.62, -2.65, 0, 0, Math.PI / 2, [0.28, 0.95, 0.28]));
  for (const x of [-1.55, -0.85]) box(b, M.besi(), x - 0.03, x + 0.03, 0, 0.38, -2.8, -2.5, 0.3);
  b.add(cyl, M.besi(), mtx(-1.2, 0.92, -2.65, 0, 0, 0, [0.04, 0.12, 0.04]));
  // ban: gantung di dinding, tumpukan, ban dalam di bak
  ban(b, 0.55, 1.25, -3.0); ban(b, 1.15, 1.2, -3.0); ban(b, 1.8, 1.3, -3.0);
  banTumpuk(b, 2.9, -2.5, 4); banTumpuk(b, 3.6, -2.6, 3);
  b.add(cyl, M.besi(), mtx(1.3, 0.2, -2.3, 0, 0, 0, [0.4, 0.4, 0.4]));
  // kursi plastik dan kaleng oli
  box(b, M.kursi(), 2.2, 2.7, 0.4, 0.46, -1.5, -1.0, 0.5); box(b, M.kursi(), 2.2, 2.7, 0.46, 0.9, -1.55, -1.5, 0.5);
  for (const x of [2.25, 2.65]) for (const z of [-1.45, -1.05]) box(b, M.besi(), x - 0.015, x + 0.015, 0, 0.4, z - 0.015, z + 0.015, 0.3);
  for (let i = 0; i < 3; i++) b.add(cyl, M.oli(), mtx(-3.2 + i * 0.35, 0.18, -2.7, 0, 0, 0, [0.12, 0.18, 0.12]));
  // warung pisang Bu Sri di kanan: meja, terpal, tandan pisang
  box(b, M.kayu(), 3.8, 6.4, 0, 0.8, -3.2, -2.5, 1);
  box(b, M.kayuTua(), 3.7, 6.5, 0.8, 0.86, -3.3, -2.4, 1);
  for (const x of [3.7, 6.5]) for (const z of [-3.3, -2.4]) box(b, M.kayuTua(), x - 0.04, x + 0.04, 0, 2.3, z - 0.04, z + 0.04, 0.5);
  b.add(quad(V(3.5, 2.3, -2.2), V(6.7, 2.3, -2.2), V(6.7, 2.0, -3.4), V(3.5, 2.0, -3.4), 3, 1), tarp("#e0a02e", "#f6e9c0"));
  for (let i = 0; i < 7; i++) { const x = 4.0 + i * 0.4; for (let k = 0; k < 4; k++) b.add(ball, M.pisang(), mtx(x + (k % 2) * 0.06, 0.95 + k * 0.05, -2.85 + (k > 1 ? 0.08 : 0), 0.4, 0, 0.3, [0.05, 0.14, 0.05])); }
  for (let i = 0; i < 4; i++) { b.add(cyl, M.bambu(), mtx(4.3 + i * 0.7, 1.95, -2.5, 0, 0, 0, [0.008, 0.3, 0.008])); for (let k = 0; k < 4; k++) b.add(ball, M.pisang(), mtx(4.3 + i * 0.7 + (k % 2) * 0.05, 1.7 - k * 0.04, -2.5, 0.2, 0, 0.3, [0.04, 0.13, 0.04])); }
  // pagar bambu, pohon di belakang
  K.pagarBambu(b, KM, 7.2, 14, -3.4, 1.1);
  K.pisang(far, KM, 7.5, -5.5, 1.1, 1); K.pisang(far, KM, 10.5, -5.0, 1.0, 3);
  K.kelapa(far, KM, -8, -9, 8, 0.2, 1); K.kelapa(far, KM, 11, -10, 7, -0.2, 2); K.kelapa(far, KM, -13, -7, 7.5, 0.15, 3);
  K.warung(far, KM, 12, 4, 3, 2.2, 2.2);
  b.build(g); far.build(g, false);
};

// ---------------- B. KEBUN PISANG (kilas balik) ----------------
const buildKebun = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXB; root.add(g);
  const b = new Batch(), far = new Batch();
  farWorld(far, OXB); lingkungan(root, OXB, { seed: 2, rumah: false });
  b.add(flat(-16, 16, -3.4, 0.6, 0.004, 2.5), M.tanah());
  K.pagarBambu(b, KM, -9, 9, -3.2, 1.1);
  // rumpun pisang rapat di belakang pagar dan beberapa di depan
  for (let i = 0; i < 16; i++) K.pisang(b, KM, -13 + i * 1.7, -4.2 - (i % 3) * 0.8, 1.15 + 0.1 * (i % 2), i + 1);
  for (const x of [-9, -3.2, 5.5, 9.5]) K.pisang(b, KM, x, 1.4 + (x > 0 ? 0.3 : 0), 1.0, Math.round(x));
  K.kelapa(far, KM, -7, -11, 8, 0.2, 1); K.kelapa(far, KM, 4, -12, 9, -0.25, 2); K.kelapa(far, KM, 12, -10, 7.5, 0.15, 3); K.kelapa(far, KM, -14, -9, 8, -0.1, 4);
  b.build(g); far.build(g, false);
};

// ---------------- C. JALAN DEPAN BENGKEL (sore) ----------------
const buildJalan = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.position.x = OXC; root.add(g);
  const b = new Batch(), far = new Batch();
  farWorld(far, OXC); lingkungan(root, OXC, { seed: 3 });
  b.add(flat(-20, 20, -4.4, 0.2, 0.004, 3), M.tanah());
  b.add(flat(-30, 30, 0.2, 5.4, 0.006, 3), M.aspal());
  // fasad bengkel: dinding bata dengan bukaan, atap seng
  box(b, M.bata(), 1.2, 8.0, 0, 3.0, -4.6, -4.4, 2);
  box(b, M.plester(), 1.2, 1.5, 0, 3.0, -4.6, -3.2, 2); box(b, M.plester(), 7.7, 8.0, 0, 3.0, -4.6, -3.2, 2);
  b.add(quad(V(1.0, 3.0, -2.6), V(8.2, 3.0, -2.6), V(8.2, 3.5, -4.8), V(1.0, 3.5, -4.8), 5, 2), M.seng());
  for (const x of [3.9, 7.9]) box(b, M.kayuTua(), x - 0.06, x + 0.06, 0, 3.05, -2.75, -2.65, 0.5);
  banTumpuk(b, 2.0, -3.8, 4); ban(b, 6.9, 1.3, -4.3);
  papan3d(g, 4.6, 2.2, -4.25, 2.0);
  K.pagarBambu(b, KM, -12, -2, -3.8, 1.1);
  K.pisang(b, KM, -4, -4.6, 1.2, 2); K.pisang(b, KM, -9, -5.5, 1.1, 5);
  K.kelapa(far, KM, -7, -9, 8, 0.2, 1); K.kelapa(far, KM, 12, -9, 8.5, -0.2, 2); K.kelapa(far, KM, 4, -14, 9, 0.1, 3);
  b.build(g); far.build(g, false);
};

export const buildSet = (root: THREE.Object3D) => { buildBengkel(root); buildKebun(root); buildJalan(root); };
