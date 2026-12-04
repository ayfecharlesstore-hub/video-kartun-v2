// Benda 3D sungguhan untuk cerita (menggantikan kartu datar): sepeda, mobil kecil, sandal jepit.
// Kerangka lokal: depan = +x (sepeda dan mobil), sandal digambar di bidang XY dengan jari kaki di +y (sama dengan kartu).
import * as THREE from "three";
import { lam } from "../videos/bridge/build";

const mat = (c: string, extra: Record<string, unknown> = {}) => lam("p3|" + c + "|" + Object.keys(extra).join(), () => ({ color: c, ...extra }));
const mk = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const tube = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
  const d = new THREE.Vector3().subVectors(b, a), o = mk(new THREE.CylinderGeometry(r, r, d.length(), 8), m);
  o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o;
};
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/** sepeda panjang 1,15 m, tinggi 0,79 m, dasar di y = 0; ban belakang (kiri) kempis */
export const sepeda3d = () => {
  const g = new THREE.Group(), ban = mat("#26242a"), rangka = mat("#c0453c"), besi = mat("#d8d8dd"), pelek = mat("#8a8a92");
  const wheel = (x: number, r: number, sy: number) => { const w = new THREE.Group(); const t = mk(new THREE.TorusGeometry(r, 0.03, 8, 28), ban); t.scale.y = sy; w.add(t); const p = mk(new THREE.TorusGeometry(r - 0.035, 0.008, 6, 24), pelek); p.scale.y = sy; w.add(p); w.position.set(x, r * sy + 0.03, 0); g.add(w); return r * sy + 0.03; };
  const yb = wheel(-0.42, 0.3, 1), yf = wheel(0.5, 0.3, 0.74);
  const rb = V(-0.42, yb), rf = V(0.5, yf), bb = V(-0.05, 0.3), st = V(-0.2, 0.62), ht = V(0.38, 0.62);
  for (const [a, b] of [[rb, st], [st, ht], [rb, bb], [bb, st], [bb, ht], [ht, rf]] as [THREE.Vector3, THREE.Vector3][]) g.add(tube(a, b, 0.018, rangka));
  g.add(tube(V(0.38, 0.62), V(0.42, 0.74), 0.016, besi)); g.add(tube(V(0.36, 0.76, -0.2), V(0.36, 0.76, 0.2), 0.016, besi));
  const sd = mk(new THREE.SphereGeometry(1, 12, 8), mat("#241726")); sd.scale.set(0.1, 0.03, 0.05); sd.position.set(-0.2, 0.68, 0); g.add(sd);
  return g;
};

/** mobil kecil putih kebiruan: panjang 3,4 m, tinggi 1,5 m, dasar roda di y = 0, depan = +x */
export const mobil3d = () => {
  const g = new THREE.Group(), cat = mat("#d9e4ee"), kaca = mat("#7fa0c0"), ban = mat("#241726"), velg = mat("#9a98a4");
  const bawah = mk(new THREE.BoxGeometry(3.4, 0.62, 1.5), cat); bawah.position.set(0, 0.62, 0); g.add(bawah);
  const kab = mk(new THREE.BoxGeometry(1.9, 0.6, 1.4), cat); kab.position.set(-0.15, 1.2, 0); g.add(kab);
  for (const sz of [-1, 1]) { const k = mk(new THREE.BoxGeometry(1.5, 0.42, 0.02), kaca); k.position.set(-0.1, 1.2, sz * 0.71); g.add(k); }
  const dep = mk(new THREE.BoxGeometry(0.02, 0.4, 1.1), kaca); dep.position.set(0.8, 1.2, 0); dep.rotation.z = 0.5; g.add(dep);
  for (const sz of [-1, 1]) { const l = mk(new THREE.SphereGeometry(0.1, 10, 8), mat("#f4efe4")); l.position.set(1.7, 0.72, sz * 0.5); g.add(l); const r = mk(new THREE.BoxGeometry(0.05, 0.14, 0.2), mat("#c0453c")); r.position.set(-1.7, 0.72, sz * 0.55); g.add(r); }
  for (const [x, z] of [[-1.05, 0.72], [1.05, 0.72], [-1.05, -0.72], [1.05, -0.72]]) {
    const w = new THREE.Group(); const t = mk(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 20), ban); t.rotation.x = Math.PI / 2; w.add(t);
    const v = mk(new THREE.CylinderGeometry(0.17, 0.17, 0.24, 14), velg); v.rotation.x = Math.PI / 2; w.add(v); w.position.set(x, 0.32, z); g.add(w);
  }
  return g;
};

/** sandal jepit 1 satuan (jari kaki di +y, lebar 1, panjang 1): ekstrusi tipis + tali V. Skala ke (w, h, tebal) oleh pemanggil. */
export const sandal3d = (g0 = 0) => {
  const px = (x: number) => (x - 128) / 256, py = (y: number) => (320 - y) / 640, g = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(px(130), py(28));
  for (const [a, b, c, d, e, f] of [[207, 26, 233, 112, 222, 212], [215, 292, 194, 362, 198, 452], [202, 542, 178, 616, 128, 616], [78, 616, 54, 542, 60, 452], [64, 362, 40, 292, 34, 212], [24, 112, 52, 24, 130, 28]])
    sh.bezierCurveTo(px(a), py(b), px(c), py(d), px(e), py(f));
  const sole = mk(new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 16 }), mat("#43b35e")); sole.position.z = -0.5; g.add(sole);
  const strap = mat("#f4efe4"), top = 0.52;
  for (const [x1, y1] of [[76, 318], [184, 318]]) { const a = V(px(128), py(168), top), b = V(px(x1), py(y1), top), d = new THREE.Vector3().subVectors(b, a), o = mk(new THREE.BoxGeometry(0.06, d.length(), 0.25), strap); o.position.copy(a).addScaledVector(d, 0.5); o.rotation.z = Math.atan2(d.x, -d.y) * -1 + Math.PI; g.add(o); }
  const knot = mk(new THREE.SphereGeometry(0.045, 8, 6), strap); knot.position.set(px(128), py(168), top); g.add(knot);
  void g0; return g;
};
