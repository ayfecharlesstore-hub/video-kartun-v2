// Pratinjau dunia v2 di browser: node scripts/preview-world.mjs  -> out/preview-world.png
import * as THREE from "three";
import { Batch, lam } from "../videos/bridge/build";
import * as P from "./paint";
import * as K from "./props";

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setSize(1600, 900); document.body.appendChild(R.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color("#bcd0dc");
sc.add(new THREE.HemisphereLight("#ffffff", "#8a7a68", 1.1));
const sun = new THREE.DirectionalLight("#fff2d8", 1.6); sun.position.set(-4, 8, 6); sc.add(sun);
const mat = (k: string, map: THREE.Texture, extra = {}) => lam(k, () => ({ map, ...extra }));
const swatches: [string, THREE.Texture][] = [["seng", P.seng()], ["bata", P.bataMerah()], ["batik", P.batik()], ["kayu lapuk", P.kayuLapuk()], ["tanah", P.tanahMerah()], ["plester", P.plester()]];
swatches.forEach(([n, t], i) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat("pv" + n, t)); m.position.set(-5.5 + i * 2.2, 6.6, -8); sc.add(m);
});
const lm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshLambertMaterial({ map: P.lumut(), transparent: true })); lm.position.set(7.7, 6.6, -8); sc.add(lm);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), mat("pvG", P.tanahMerah())); ground.rotation.x = -Math.PI / 2; ground.position.z = -4; sc.add(ground);
const M: K.Mats = {
  batang: lam("pvB", () => ({ color: "#8a6a48" })), daun: lam("pvD", () => ({ color: "#3f8a3a", side: THREE.DoubleSide })),
  kayu: mat("pvK", P.kayuLapuk("#8a6a46")), bambu: lam("pvBam", () => ({ color: "#c8b25a" })),
  atap: mat("pvA", P.seng(), { side: THREE.DoubleSide }), kain: mat("pvKain", P.batik()), buah: lam("pvBu", () => ({ color: "#6a8a3a" })),
};
const b = new Batch();
K.kelapa(b, M, -5, -2, 7, 0.25, 1); K.kelapa(b, M, 8, -3, 6, -0.2, 2);
K.pisang(b, M, -2, -1, 1, 1); K.pisang(b, M, 5.2, -1.2, 1.1, 3);
K.warung(b, M, 1.2, -2.5); K.pagarBambu(b, M, -8, -3, 0.5); K.jemuran(b, M, 3.8, 6.8, 0.3);
const g = new THREE.Group(); sc.add(g); b.build(g);
const cam = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100); cam.position.set(1, 3.6, 15); cam.lookAt(1, 3.6, 0);
R.render(sc, cam); (window as any).done = true;
