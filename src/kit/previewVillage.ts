// Pratinjau desa 3D + tokoh + kamera orbit. node scripts/preview-village.mjs
import * as THREE from "three";
import { desa } from "./village";
import { Puppet } from "./char3d";
import { camOrbit, camOTS, type Cam } from "./camera";

const W = 540, H = 960;
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H); R.shadowMap.enabled = true; document.body.appendChild(R.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color("#7ec2f0"); sc.fog = new THREE.Fog("#cfe8f6", 40, 200);
sc.add(new THREE.HemisphereLight("#ffffff", "#8fbf6a", 1.5));
const sun = new THREE.DirectionalLight("#fff4dc", 2.2); sun.position.set(12, 22, 10); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 }); sc.add(sun);
const world = new THREE.Group(); sc.add(world); desa(world, { seed: 3 });
const A = new Puppet(world), B = new Puppet(world);
const juragan = { jacket: "#2a9d7a", pants: "#2a2630", boots: "#1c1622", hat: "hair", hair: "#3a2418", skin: "#f6e3c0", build: "adult" as const };
const haji = { jacket: "#d8941f", pants: "#3a2a22", boots: "#1c1622", hat: "peci", cap: "#1c1622", moustache: "#2a2018", skin: "#f6e3c0", build: "stout" as const };
const base = { mode: "stand" as const, phase: 0, lift: 0, look: 0, blink: false, headTilt: 0, tilt: 0, seed: 1 };
const shot = (cam: Cam) => {
  const c = new THREE.PerspectiveCamera(cam.fov, W / H, 0.1, 500); c.position.set(...cam.p); c.lookAt(...cam.l); c.updateProjectionMatrix();
  R.render(sc, c);
};
const out: string[] = [];
const snap = () => out.push(R.domElement.toDataURL("image/jpeg", 0.9));
const pa: [number, number, number] = [0, 0, 0], pb: [number, number, number] = [1.3, 0, 0.2];
A.set({ ...base, o: juragan, expr: "smile", poseL: "pinggang" }, ...pa, 0.5);
B.set({ ...base, o: haji, expr: "neutral", poseR: "tunjuk", look: -0.5 }, ...pb, -0.9);
const orb = camOrbit({ c: [0.6, 1.0, 0.1], r0: 4.2, r1: 3.4, h0: 1.0, h1: 1.5, a0: -0.7, a1: 0.7, fov: 36 });
for (const u of [0, 0.5, 1]) { shot(orb(u)); snap(); }
shot(camOTS(pb, pa, { back: 1.5, side: 0.5, up: 1.3 })); snap();
shot({ p: [3.5, 0.45, 5.5], l: [0, 1.5, 0], fov: 40 }); snap(); // sudut rendah
shot({ p: [-6, 9, 8], l: [-3, 0, -2], fov: 40 }); snap(); // dari atas
(window as any).shots = out; (window as any).done = true;
