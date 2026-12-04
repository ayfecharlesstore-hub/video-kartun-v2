// Dunia desa 3D (uji gaya referensi). update(f, kamera) menata semuanya sebagai fungsi murni dari frame.
import * as THREE from "three";
import { cloudHD } from "../bridge/paint";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Puppet } from "../../kit/char3d";
import { FPS, shotAt, camAt, V3, stage } from "./story";
import { LIGHTS } from "./lights";
import { desa } from "../../kit/village";
import { sandal3d } from "../../kit/props3d";
import { SHELF } from "./story";

const SUN_DEF: V3 = [0.35, 0.8, 0.5]; // langit mendung: cahaya lembut dari atas

const discTex = () => {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.13, "rgba(255,250,235,1)"); gr.addColorStop(0.16, "rgba(255,235,200,.55)");
  gr.addColorStop(0.45, "rgba(255,210,150,.18)"); gr.addColorStop(1, "rgba(255,200,130,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

export class World {
  root = new THREE.Group();
  private puppets: Puppet[] = [];
  private sun = new THREE.DirectionalLight("#ffffff", 3);
  private skyMat: THREE.ShaderMaterial; private sky: THREE.Mesh;
  private disc: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private fog = new THREE.Fog("#ffffff", 20, 200);

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.4, 1.9, 1.3), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.disc.frustumCulled = false; this.disc.layers.set(NOINK); this.disc.renderOrder = -0.5;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.sky, this.disc, this.sun, this.sun.target);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.2, d = 420 + (i % 3) * 40, w = 110 + (i % 4) * 26;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 55, Math.sin(a) * d); m.scale.set(w * 2.2, w * 1.1, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    desa(R, { seed: 3 });
    // rak kayu terbuka dengan satu sandal jepit hijau di papan paling atas
    const wood = new THREE.MeshLambertMaterial({ color: "#7a5636" });
    const plank = new THREE.Mesh(new THREE.BoxGeometry(SHELF.x1 - SHELF.x0, 0.05, 0.4), wood); plank.position.set(0, SHELF.y - 0.025, SHELF.z); plank.castShadow = true;
    R.add(plank);
    for (const x of [SHELF.x0 + 0.08, SHELF.x1 - 0.08]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, SHELF.y, 0.07), wood); post.position.set(x, SHELF.y / 2, SHELF.z); post.castShadow = true; R.add(post); }
    const sd = sandal3d(); sd.position.set(SHELF.sandalX, SHELF.y + 0.015, SHELF.z); sd.rotation.set(-Math.PI / 2, 0, 0.15); sd.scale.set(0.13, 0.32, 0.03); R.add(sd);
  }

  private puppet(i: number) { while (this.puppets.length <= i) this.puppets.push(new Puppet(this.root)); return this.puppets[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, { s } = shotAt(t), L = LIGHTS[s.light], c = camAt(t);
    cam.position.set(...c.p); cam.up.set(0, 1, 0); cam.lookAt(...c.l);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 1000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...c.l), dist = cam.position.distanceTo(focus);
    // ---- cahaya ----
    const dir = new THREE.Vector3(...(s.sun ?? SUN_DEF)).normalize();
    const Rr = THREE.MathUtils.clamp(dist * 1.1 + 5, 7, 22);
    this.sun.position.copy(focus).addScaledVector(dir, 60); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 5; sc.far = 130; sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.018;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...L.bounce); TONE.uSat.value = L.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    L.sky.forEach((h, i) => untone(h, su["c" + i].value));
    const e = L.e.map((d) => THREE.MathUtils.degToRad(d));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    this.disc.visible = !!s.disc;
    if (s.disc) {
      // matahari terlihat sedikit di atas bukit, searah cahaya
      const flatDir = new THREE.Vector3(dir.x, 0.12, dir.z).normalize();
      this.disc.position.copy(cam.position).addScaledVector(flatDir, 600); this.disc.scale.setScalar(260);
      (this.disc.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.7);
    }
    const clouds = cloudsFor(s.light, L.cloud);
    this.clouds.forEach((m, i) => {
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      const mat = m.material as THREE.MeshBasicMaterial; mat.map = clouds[i % 4];
    });
    // ---- tokoh ----
    const st = stage(t);
    st.forEach((p, i) => { const face = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); this.puppet(i).set(p.rig, p.x, 0, p.z, face + p.face); });
    for (let i = st.length; i < this.puppets.length; i++) this.puppets[i].hide();
    return focus;
  }
}

const cloudCache = new Map<string, THREE.Texture[]>();
const cloudsFor = (key: string, pal: { lit: string; mid: string; shade: string }) => {
  let l = cloudCache.get(key);
  if (!l) { l = [0, 1, 2, 3].map((k) => cloudHD(k, pal)); cloudCache.set(key, l); }
  return l;
};
