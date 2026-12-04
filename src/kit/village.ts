// Set desa 3D v2: rumah anyaman beratap oranye, semak, bambu, kelapa, tiang listrik berkabel, awan gembung, kolam.
// Semua bentuk 3D sungguhan (bukan kartu), bahan lam() agar ikut cahaya dunia dan garis tinta.
// Cara pakai: const g = new THREE.Group(); desa(g, { seed: 1 }); lalu g ditambahkan ke dunia.
import * as THREE from "three";
import { lam } from "../videos/bridge/build";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { NOINK } from "../videos/bridge/ink";

const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; void key; return t;
};
export const VM = {
  anyam: () => lam("vAnyam", () => ({ map: tex("a", 256, 256, (g) => {
    g.fillStyle = "#c9a35e"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) { g.fillStyle = (i + j) % 2 ? "#c9a360" : "#dcbb7c"; g.fillRect(i * 6.4 + 0.5, j * 6.4 + 0.5, 5.6, 5.6); }
  }, [2, 1.5]) })),
  atap: () => lam("vAtap", () => ({ color: "#e4532a", side: THREE.DoubleSide })), atapGelap: () => lam("vAtapG", () => ({ color: "#b8431f" })),
  kayu: () => lam("vKayu", () => ({ color: "#6a4a30" })), biru: () => lam("vBiru", () => ({ color: "#2f6fd0" })), kaca: () => lam("vKaca", () => ({ color: "#3a2a22" })),
  daun: () => lam("vDaun", () => ({ color: "#3f9a3e" })), daun2: () => lam("vDaun2", () => ({ color: "#6fc455" })), batang: () => lam("vBatang", () => ({ color: "#8a6a48" })),
  bambu: () => lam("vBambu", () => ({ color: "#9bbf4a" })), tiang: () => lam("vTiang", () => ({ color: "#5a4a3a" })), kabel: () => lam("vKabel", () => ({ color: "#1c1622" })),
  awan: () => new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }),
  tanah: () => lam("vTanah", () => ({ map: tex("t", 256, 256, (g) => {
    g.fillStyle = "#dcc395"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 220; i++) { g.fillStyle = Math.random() > 0.5 ? "rgba(190,160,110,.35)" : "rgba(240,225,190,.4)"; g.beginPath(); g.ellipse(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 9, 2 + Math.random() * 4, Math.random() * 3, 0, 7); g.fill(); }
  }, [4, 20]) })),
  rumput: () => lam("vRumput", () => ({ map: tex("r", 512, 512, (g) => {
    g.fillStyle = "#6fb83a"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { g.fillStyle = Math.random() > 0.5 ? "rgba(140,205,80,.22)" : "rgba(60,135,45,.2)"; g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 512, 26 + Math.random() * 40, 16 + Math.random() * 22, Math.random() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 2600; i++) { const x = Math.random() * 512, y = Math.random() * 512, l = 5 + Math.random() * 9; g.strokeStyle = Math.random() > 0.5 ? "rgba(48,120,40,.55)" : "rgba(150,215,90,.55)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 5, y - l); g.stroke(); }
  }, [60, 60]) })),
  air: () => lam("vAir", () => ({ color: "#5fb98a", transparent: true, opacity: 0.92 })), tepi: () => lam("vTepi", () => ({ color: "#7a5236" })),
  abu: () => lam("vAbu", () => ({ color: "#b9bcc2" })), putih: () => lam("vPutih", () => ({ color: "#f3f1ea" })),
};
const M = VM;
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
export const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
export const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** rumah panggung kecil: dinding anyaman, atap pelana oranye, pintu, jendela berdaun biru. Depan = +z lokal. */
export const rumah = (w = 3.2, d = 2.6, h = 1.9) => {
  const r = new THREE.Group();
  r.add(at(mesh(new THREE.BoxGeometry(w, h, d), M.anyam()), 0, h / 2 + 0.25, 0));
  r.add(at(mesh(new THREE.BoxGeometry(w + 0.5, 0.25, d + 0.5), M.kayu()), 0, 0.12, 0));
  // atap pelana: prisma segitiga
  const rh = 1.05, hw = (w + 0.9) / 2, hd = (d + 0.9) / 2, y0 = h + 0.25;
  const sh = new THREE.Shape(); sh.moveTo(-hw * 0.92, 0); sh.lineTo(hw * 0.92, 0); sh.lineTo(0, rh * 0.96); sh.closePath();
  for (const sz of [-1, 1]) { const gb = mesh(new THREE.ShapeGeometry(sh), M.anyam()); gb.material = (gb.material as THREE.Material); gb.position.set(0, y0, sz * (hd - 0.45)); if (sz < 0) gb.rotation.y = Math.PI; r.add(gb); }
  const slope = Math.hypot(hw, rh), ang = Math.atan2(rh, hw);
  for (const sx of [-1, 1]) {
    const p = mesh(new THREE.BoxGeometry(slope + 0.05, 0.08, d + 1.0), M.atap()); p.rotation.z = -sx * ang; p.position.set(sx * hw / 2, y0 + rh / 2 + 0.05, 0); r.add(p);
  }
  { const ev = mesh(new THREE.BoxGeometry(w + 1.3, 0.1, 1.1), M.atap()); ev.position.set(0, h + 0.2, d / 2 + 0.5); ev.rotation.x = 0.22; r.add(ev); const bn = mesh(new THREE.BoxGeometry(1.4, 0.08, 0.4), M.kayu()); bn.position.set(-w * 0.25, 0.55, d / 2 + 0.55); r.add(bn); }
  // pintu dan jendela di sisi depan
  r.add(at(mesh(new THREE.BoxGeometry(0.6, 1.25, 0.06), M.kaca()), 0.45, 0.25 + 0.62, d / 2 + 0.02));
  for (const sx of [-0.9, 1.25]) {
    r.add(at(mesh(new THREE.BoxGeometry(0.75, 0.62, 0.05), M.kaca()), sx, 1.4, d / 2 + 0.02));
    for (const dx of [-0.46, 0.46]) r.add(at(mesh(new THREE.BoxGeometry(0.14, 0.62, 0.06), M.biru()), sx + dx, 1.4, d / 2 + 0.04));
  }
  return r;
};
/** semak bulat: tiga bola hijau gepeng */
const lump = (r0: number, seed: number) => {
  let g = mergeVertices(new THREE.IcosahedronGeometry(r0, 4)); const p = g.attributes.position, R = rnd(seed);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.11 * Math.sin(x * 9 + seed) * Math.cos(z * 8 + y * 5) + (R() - 0.5) * 0.04; p.setXYZ(i, x * n, y * n, z * n); }
  g.computeVertexNormals(); return g;
};
export const semak = (s = 1, seed = 1) => {
  const g = new THREE.Group(), R = rnd(seed + 3);
  for (let i = 0; i < 14; i++) { const r0 = (0.42 + R() * 0.42) * s, o = mesh(lump(r0, seed * 7 + i), i % 3 ? M.daun() : M.daun2()); o.scale.y = 0.82; o.position.set((R() - 0.5) * 2.4 * s, r0 * 0.72, (R() - 0.5) * 1.2 * s); g.add(o); }
  return g;
};
/** rumpun bambu: batang tinggi dengan cakram daun berlapis */
export const bambu = (n = 7, h = 6, seed = 1) => {
  const g = new THREE.Group(), R = rnd(seed + 9);
  for (let i = 0; i < n; i++) {
    const hh = h * (0.7 + R() * 0.5), x = (R() - 0.5) * 1.2, z = (R() - 0.5) * 1.2, lean = (R() - 0.5) * 0.18;
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.z = lean; g.add(p);
    p.add(at(mesh(new THREE.CylinderGeometry(0.05, 0.07, hh, 8), M.bambu()), 0, hh / 2, 0));
    for (let k = 0; k < 10; k++) { const d = mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.07, 12), M.daun()); d.scale.set(1, 1, 0.6); d.position.set((R() - 0.5) * 0.3, hh * (0.38 + k * 0.062), 0); d.rotation.y = R() * 3; p.add(d); }
  }
  return g;
};
/** kelapa: batang melengkung, pelepah tebal */
export const kelapa = (h = 6.5, lean = 0.25, seed = 1) => {
  const g = new THREE.Group(), R = rnd(seed + 5);
  for (let i = 0; i < 6; i++) {
    const t = i / 6, seg = mesh(new THREE.CylinderGeometry(0.17 - t * 0.05, 0.2 - t * 0.05, h / 6 + 0.04, 8), M.batang());
    seg.position.set(Math.sin(t * 1.6) * lean * h * 0.4, (i + 0.5) * (h / 6), 0); seg.rotation.z = -lean * (0.6 + t); g.add(seg);
  }
  const top = new THREE.Vector3(Math.sin(1.6) * lean * h * 0.4, h, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + R() * 0.3, len = 3.0, dir = new THREE.Vector3(Math.cos(a), 0.55 - (i % 3) * 0.35, Math.sin(a)).normalize();
    const f = mesh(new THREE.ConeGeometry(0.3, len, 4), i % 2 ? M.daun() : M.daun2()); f.scale.set(1, 1, 0.12);
    f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); f.position.set(top.x, top.y - 0.15, 0).addScaledVector(dir, len / 2); g.add(f);
  }
  for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.17, 8, 6), M.batang()); b.position.set(top.x + (i - 1) * 0.22, top.y - 0.3, 0.2); g.add(b); }
  return g;
};
/** tiang listrik dengan palang dan kabel ke tiang berikutnya (b = posisi tiang berikutnya relatif) */
export const tiangListrik = (to?: THREE.Vector3, h = 6.5) => {
  const g = new THREE.Group();
  g.add(at(mesh(new THREE.CylinderGeometry(0.09, 0.12, h, 8), M.tiang()), 0, h / 2, 0));
  g.add(at(mesh(new THREE.BoxGeometry(1.5, 0.08, 0.08), M.tiang()), 0, h - 0.4, 0));
  if (to) for (const dx of [-0.6, 0, 0.6]) {
    const a = new THREE.Vector3(dx, h - 0.35, 0), b = new THREE.Vector3(to.x + dx, h - 0.35 + to.y, to.z), pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector3().lerpVectors(a, b, u).add(new THREE.Vector3(0, -Math.sin(u * Math.PI) * 0.35, 0))); }
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.015, 4), M.kabel(), false));
  }
  return g;
};
/** awan gembung: gugus bola putih besar, tinggi di langit */
export const awan = (s = 1, seed = 1) => {
  const g = new THREE.Group(), R = rnd(seed + 11);
  for (let i = 0; i < 7; i++) { const o = mesh(new THREE.SphereGeometry(4 * s * (0.6 + R() * 0.6), 16, 12), M.awan(), false); o.position.set((i - 3) * 4.2 * s + (R() - 0.5) * 2, (R() - 0.5) * 2 + (3 - Math.abs(i - 3)) * 0.9, (R() - 0.5) * 3); o.scale.y = 0.7; g.add(o); }
  return g;
};
/** kolam persegi: air hijau, tepi tanah */
export const kolam = (w = 14, d = 9) => {
  const g = new THREE.Group();
  { const wp = mesh(new THREE.PlaneGeometry(w, d), M.air(), false); wp.rotation.x = -Math.PI / 2; wp.position.set(0, 0.03, 0); g.add(wp); }
  for (const [x, z, bw, bd] of [[0, d / 2 + 0.2, w + 0.8, 0.5], [0, -d / 2 - 0.2, w + 0.8, 0.5], [w / 2 + 0.2, 0, 0.5, d], [-w / 2 - 0.2, 0, 0.5, d]] as number[][])
    g.add(at(mesh(new THREE.BoxGeometry(bw, 0.3, bd), M.tepi()), x, 0.1, z));
  return g;
};
/** rumpun helai rumput gelap: gugus 5 helai tipis */
export const rumpun = (n = 40, r = 12, seed = 1) => {
  const g = new THREE.Group(), R = rnd(seed + 17), m = lam("vHelai", () => ({ color: "#2f7d2c", side: THREE.DoubleSide }));
  for (let i = 0; i < n; i++) {
    const t = new THREE.Group(); t.position.set((R() - 0.5) * 2 * r, 0, (R() - 0.5) * 2 * r);
    for (let k = 0; k < 6; k++) { const bl = mesh(new THREE.ConeGeometry(0.022, 0.16 + R() * 0.14, 3), m, false); bl.position.set((R() - 0.5) * 0.2, 0.09, (R() - 0.5) * 0.2); bl.rotation.set((R() - 0.5) * 0.5, 0, (R() - 0.5) * 0.7); t.add(bl); }
    g.add(t);
  }
  return g;
};

/** satu desa utuh di sekitar titik asal. Rumah menghadap +z; kolam di depan-kiri. */
export const desa = (root: THREE.Object3D, o: { seed?: number } = {}) => {
  const seed = o.seed ?? 1, R = rnd(seed);
  const tanah = mesh(new THREE.PlaneGeometry(400, 400), M.rumput(), false); tanah.rotation.x = -Math.PI / 2; root.add(tanah);
  const jalan = mesh(new THREE.PlaneGeometry(3, 80), M.tanah(), false); jalan.rotation.x = -Math.PI / 2; jalan.position.set(2, 0.01, -14); root.add(jalan);
  const put = <T extends THREE.Object3D>(o3: T, x: number, z: number, yaw = 0) => { o3.position.set(x, 0, z); o3.rotation.y = yaw; root.add(o3); return o3; };
  put(rumah(5.6, 4.0, 2.6), -3.2, -8, 0.06); put(rumah(5.2, 3.8, 2.5), 7.5, -11.5, -0.18); put(rumah(3.6, 3, 2.0), -17, -19, 0.3); put(rumah(4, 3.2, 2.1), 19, -24, -0.4);
  put(kolam(), -14, -1);
  for (let i = 0; i < 16; i++) put(semak(0.9 + R() * 0.9, i), -16 + R() * 34, -5 - R() * 12);
  for (let i = 0; i < 4; i++) put(bambu(6, 6 + R() * 2, i), 11 + i * 1.6 + R(), -14 - R() * 4);
  put(kelapa(7, 0.2, 1), -9, -13); put(kelapa(8, -0.18, 2), 9.5, -9); put(kelapa(6.5, 0.15, 3), 15, -16); put(kelapa(7.5, -0.2, 4), -20, -12);
  const pohon = (x: number, z: number, k = 1) => { const t = new THREE.Group(); t.add(at(mesh(new THREE.CylinderGeometry(0.1 * k, 0.14 * k, 2.2 * k, 8), M.batang()), 0, 1.1 * k, 0)); for (const [dx, dy, dz, rr] of [[0, 2.7, 0, 1.2], [0.8, 2.4, 0.3, 0.9], [-0.8, 2.5, -0.2, 0.95]] as number[][]) t.add(at(mesh(new THREE.SphereGeometry(rr * k, 18, 12), M.daun()), dx * k, dy * k, dz * k)); put(t, x, z); };
  pohon(-9, -15, 1.3); pohon(1, -17, 1.2); pohon(14, -18, 1.4); pohon(-22, -14, 1.2);
  put(at(mesh(new THREE.BoxGeometry(1.5, 1.0, 1.2), M.abu()), 0, 0.5, 0), 5, -3.5, 0.3);
  for (const [bx, by] of [[-6.5, 6.3], [-3.2, 6.15], [-1, 6.1]] as number[][]) { const bd = mesh(new THREE.SphereGeometry(0.09, 8, 6), M.kabel(), false); bd.scale.set(1.6, 0.9, 0.8); bd.position.set(bx, by + 0.04, -3); root.add(bd); }
  { const w = new THREE.Group(); w.add(at(mesh(new THREE.BoxGeometry(3.0, 1.0, 1.0), M.kayu()), 0, 0.5, 0)); w.add(at(mesh(new THREE.BoxGeometry(3.4, 0.08, 1.6), M.atap()), 0, 2.2, 0.2)); for (const dx of [-1.6, 1.6]) w.add(at(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), M.kayu()), dx, 1.1, 0.8)); w.add(at(mesh(new THREE.BoxGeometry(1.2, 0.4, 0.06), M.putih()), 0, 1.7, 0.82)); put(w, -9.5, -4.5, 0.2); }
  { const b = new THREE.Group(); b.add(at(mesh(new THREE.BoxGeometry(1.6, 0.08, 0.4), M.kayu()), 0, 0.45, 0)); for (const dx of [-0.7, 0.7]) b.add(at(mesh(new THREE.BoxGeometry(0.08, 0.45, 0.35), M.kayu()), dx, 0.22, 0)); put(b, 3.2, -9.2, -0.1); }
  const t1 = tiangListrik(new THREE.Vector3(12, 0, -2)); put(t1, -8, -3); const t2 = tiangListrik(new THREE.Vector3(12, 0, -2)); put(t2, 5.5, -5); put(tiangListrik(), 14, -7);
  root.add(at(rumpun(300, 24, 1), 0, 0, -6));
  // tumbuhan tanpa garis tinta (seperti di referensi: tepi lembut)
  const veg = new Set<THREE.Material>([M.daun(), M.daun2(), M.bambu(), M.batang(), lam("vHelai", () => ({ color: "#2f7d2c", side: THREE.DoubleSide }))]);
  root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && veg.has(m.material as THREE.Material)) m.layers.set(NOINK); });
};

/** pohon bertajuk bulat */
export const pohon = (k = 1) => { const t = new THREE.Group(); t.add(at(mesh(new THREE.CylinderGeometry(0.1 * k, 0.14 * k, 2.2 * k, 8), M.batang()), 0, 1.1 * k, 0)); for (const [dx, dy, dz, rr] of [[0, 2.7, 0, 1.2], [0.8, 2.4, 0.3, 0.9], [-0.8, 2.5, -0.2, 0.95]] as number[][]) t.add(at(mesh(lump(rr * k, 5 + dx * 3), M.daun()), dx * k, dy * k, dz * k)); t.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.material === M.daun()) m.layers.set(NOINK); }); return t; };

/** hiasan lingkungan di belakang lokasi (z < -5): semak, pohon, kelapa, rumah jauh, tiang listrik, rumput helai. Tidak menaruh apa pun di jalur kamera (z > -4). */
export const lingkungan = (root: THREE.Object3D, ox: number, o: { seed?: number; rumah?: boolean } = {}) => {
  const R = rnd((o.seed ?? 1) * 13 + 7), put = <T extends THREE.Object3D>(o3: T, x: number, z: number, yaw = 0) => { o3.position.set(ox + x, 0, z); o3.rotation.y = yaw; root.add(o3); return o3; };
  if (o.rumah !== false) { put(rumah(5.4, 3.8, 2.5), -17, -22, 0.2); put(rumah(5, 3.6, 2.4), 16, -26, -0.25); }
  for (let i = 0; i < 14; i++) put(semak(0.9 + R() * 0.9, i + 3), -26 + R() * 52, -8 - R() * 16);
  for (const [x, z, k] of [[-11, -12, 1.3], [9, -13, 1.2], [-24, -16, 1.4], [24, -15, 1.3]] as number[][]) put(pohon(k), x, z);
  for (const [x, z, h, l] of [[-7, -14, 7.5, 0.2], [13, -16, 8, -0.2], [-19, -12, 7, 0.15]] as number[][]) put(kelapa(h, l, Math.round(x + 5)), x, z);
  for (let i = 0; i < 3; i++) put(bambu(7, 6.5, i + 2), 18 + i * 1.7, -9 - R() * 3);
  const tp = (x: number, z: number, to?: THREE.Vector3) => put(tiangListrik(to), x, z);
  tp(-14, -7, new THREE.Vector3(14, 0, 0)); tp(0, -7, new THREE.Vector3(14, 0, 0)); tp(14, -7);
  root.add(at(rumpun(260, 26, (o.seed ?? 1) + 5), ox, 0, -14));
  root.traverse((o3) => { const m = o3 as THREE.Mesh; if (m.isMesh && [M.daun(), M.daun2(), M.bambu(), M.batang()].includes(m.material as THREE.MeshLambertMaterial)) m.layers.set(NOINK); });
};
