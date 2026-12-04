// Tokoh 3D sungguhan (v2): kepala bulat besar, badan, lengan dan kaki bersendi dari bentuk three.js.
// Menggantikan kartu 2D. Pakai bahan lam() (dua nada, ikut cahaya dunia) sehingga garis tinta pasca mengikuti bentuknya.
// Hadap tokoh = +z lokal; pemanggil mengatur yaw. Satuan meter, telapak kaki di y = 0.
import * as THREE from "three";
import { lam } from "../videos/bridge/build";
import type { Outfit, Expr } from "../videos/bridge/toon";

export type ArmPose = "pinggang" | "salam" | "tunjuk" | "peluk" | "angkat";
export type PoseMix = { a?: ArmPose; b?: ArmPose; k: number };
export type Rig = {
  o: Outfit; mode: "stand" | "stroll" | "march"; phase: number; lift: number; expr: Expr; look: number; blink: boolean | number;
  poseL?: ArmPose | PoseMix; poseR?: ArmPose | PoseMix; headTilt: number; tilt: number; seed: number;
};

const BUILD = { adult: { h: 1.5, torso: 1.05, legs: 0.95, w: 0.8 }, stout: { h: 1.45, torso: 1.1, legs: 0.9, w: 0.95 }, kid: { h: 1.1, torso: 0.85, legs: 0.7, w: 0.72 } } as const;
const INKC = "#241726";
const flat = (c: string) => { const k = "f|" + c; let m = FLAT.get(k); if (!m) { m = new THREE.MeshBasicMaterial({ color: c }); FLAT.set(k, m); } return m; };
const FLAT = new Map<string, THREE.MeshBasicMaterial>();
const mat = (c: string, extra: Record<string, unknown> = {}) => lam("c3|" + c + "|" + Object.keys(extra).join(), () => ({ color: c, ...extra }));
const sph = (m: THREE.Material, rx: number, ry = rx, rz = rx, seg = 20) => { const g = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), m); g.scale.set(rx, ry, rz); g.castShadow = true; g.receiveShadow = true; return g; };
const cap = (m: THREE.Material, r: number, len: number) => { const g = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 6, 14), m); g.castShadow = true; g.receiveShadow = true; return g; };

const OLM = new Map<number, THREE.MeshBasicMaterial>();
const olMat = (t: number) => { let m = OLM.get(t); if (!m) { m = new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide, fog: false }); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = position + normal * ${t.toFixed(5)};`); }; m.customProgramCacheKey = () => "ol" + t; OLM.set(t, m); } return m; };
/** garis tinta tebal: cangkang terbalik yang membesar di sepanjang normal (t = pecahan jari-jari untuk bola, satuan lokal untuk kapsul) */
const ol = <T extends THREE.Mesh>(m: T, t: number): T => { const o = new THREE.Mesh(m.geometry, olMat(t)); o.castShadow = false; o.receiveShadow = false; m.add(o); return m; };

// ekspresi: mouth open 0-1, smile -1..1, brow naik (-1..1), ang (alis miring: + = ujung dalam turun/marah), eye terbuka 0-1
type Face = { open: number; smile: number; brow: number; ang: number; eye: number; round?: boolean };
const FACE: Record<string, Face> = {
  neutral: { open: 0, smile: 0, brow: 0, ang: 0, eye: 1 }, stern: { open: 0, smile: -0.3, brow: -0.2, ang: 0.35, eye: 0.85 },
  grin: { open: 0.55, smile: 1, brow: 0.3, ang: 0, eye: 0.85 }, laugh: { open: 1, smile: 1, brow: 0.5, ang: 0, eye: 0.35 },
  whistle: { open: 0.35, smile: 0, brow: 0.2, ang: 0, eye: 1, round: true }, nervous: { open: 0.15, smile: -0.25, brow: 0.6, ang: -0.35, eye: 1 },
  shock: { open: 0.85, smile: 0, brow: 1, ang: 0, eye: 1.25, round: true }, relief: { open: 0, smile: 0.5, brow: 0.2, ang: -0.2, eye: 0.7 },
  relief_open: { open: 0.5, smile: 0.5, brow: 0.2, ang: -0.2, eye: 0.7 }, dazed: { open: 0.25, smile: 0, brow: 0.1, ang: 0, eye: 0.7 },
  pained: { open: 0.1, smile: -0.5, brow: 0.4, ang: -0.45, eye: 0.6 }, smile: { open: 0.15, smile: 0.8, brow: 0.2, ang: 0, eye: 0.85 },
  smile_closed: { open: 0, smile: 0.7, brow: 0.15, ang: 0, eye: 0.9 }, lick: { open: 0.3, smile: 0.5, brow: 0.2, ang: 0, eye: 0.9 },
  tender: { open: 0, smile: 0.55, brow: 0.2, ang: -0.25, eye: 0.75 }, wistful: { open: 0, smile: 0.1, brow: 0.35, ang: -0.35, eye: 0.8 },
  whisper: { open: 0.25, smile: 0, brow: 0.1, ang: 0, eye: 0.95 }, snore: { open: 0.4, smile: 0, brow: 0, ang: 0, eye: 0.05, round: true },
  stubborn: { open: 0, smile: -0.55, brow: -0.2, ang: 0.45, eye: 0.8 }, squint: { open: 0, smile: -0.1, brow: -0.1, ang: 0.25, eye: 0.45 },
  proud: { open: 0, smile: 0.6, brow: 0.3, ang: 0, eye: 0.85 },
};

const SKIN = "#e6b085";
type Arm = { sh: THREE.Group; el: THREE.Group };
type Leg = { hip: THREE.Group; kn: THREE.Group };

export class Puppet {
  root = new THREE.Group(); private key = "";
  private body!: THREE.Group; private chest!: THREE.Group; private head!: THREE.Group;
  private arms: Arm[] = []; private legs: Leg[] = [];
  private eyes: THREE.Mesh[] = []; private pupils: THREE.Mesh[] = []; private brows: THREE.Mesh[] = [];
  private arcs: THREE.Mesh[] = []; private mouthOpen!: THREE.Mesh; private mouthLine!: THREE.Mesh;
  private s = 1; private legLen = 0; private torsoLen = 0; private sw = 0.2; private hr = 0.25;
  constructor(parent: THREE.Object3D) { parent.add(this.root); this.root.visible = false; }

  private build(o: Outfit) {
    while (this.root.children.length) this.root.remove(this.root.children[0]);
    this.arms = []; this.legs = []; this.eyes = []; this.pupils = []; this.brows = []; this.arcs = [];
    const B = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN;
    const HH = B.h / (1 + B.torso + B.legs); this.s = HH / 0.46;
    const s = this.s, legLen = B.legs * HH, torsoLen = B.torso * HH; this.legLen = legLen; this.torsoLen = torsoLen;
    const tw = 0.34 * B.w * s;                // setengah lebar badan
    this.sw = tw; this.hr = 0.36 * s;
    const mInk = mat("#33200f"), mSkin = flat(skin), mTop = mat(o.jacket), mPants = mat(o.pants), mShoe = mat(o.boots);
    const R = this.root;
    this.body = new THREE.Group(); this.body.position.y = legLen; R.add(this.body);
    // ---- kaki ----
    const dress = !!o.dress;
    for (const sx of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(sx * tw * 0.5, legLen, 0); R.add(hip);
      const th = legLen * 0.52, sh = legLen * 0.48, rr = 0.02 * s;
      const thigh = cap(mInk, rr, th - rr * 2); thigh.position.y = -th / 2; hip.add(thigh);
      const kn = new THREE.Group(); kn.position.y = -th; hip.add(kn);
      const shin = cap(mInk, rr, sh - rr * 2.4); shin.position.y = -sh / 2 + 0.02 * s; kn.add(shin);
      const shoe = sph(mInk, rr * 1.7, rr * 1.1, rr * 3.2); shoe.position.set(0, -sh + rr * 0.9, rr * 1.8); kn.add(shoe);
      this.legs.push({ hip, kn });
    }
    // ---- badan (di atas pinggul) ----
    this.chest = new THREE.Group(); this.body.add(this.chest);
    const torso = cap(mTop, tw * 0.95, torsoLen - tw * 1.6); torso.position.y = torsoLen / 2; torso.scale.z = 0.8; ol(torso, 0.02 * s); this.chest.add(torso);
    for (let i = 0; i < 3; i++) { const bt = sph(mat("#f4efe4"), 0.016 * s); bt.position.set(0, torsoLen * (0.3 + i * 0.2), tw * 0.77); this.chest.add(bt); }
    if (dress) {
      const sk = new THREE.Mesh(new THREE.CylinderGeometry(tw * 0.95, tw * 1.65, legLen * 0.62, 18, 1, true), mat(o.dress!, { side: THREE.DoubleSide }));
      sk.position.y = -legLen * 0.2; sk.castShadow = true; sk.receiveShadow = true; this.body.add(sk);
      const tb = cap(mat(o.dress!), tw * 0.98, torsoLen * 0.5 - tw); tb.position.y = torsoLen * 0.3; tb.scale.z = 0.82; this.chest.add(tb);
    }
    if (o.apron && (false as boolean)) { const ap = new THREE.Mesh(new THREE.CylinderGeometry(tw * 1.0, tw * 1.0, torsoLen * 0.78, 18, 1, true, -Math.PI * 0.42, Math.PI * 0.84), mat(o.apron, { side: THREE.DoubleSide })); ap.position.y = torsoLen * 0.46; ap.scale.z = 0.84; ap.castShadow = true; this.chest.add(ap); }
    if (o.belt) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(tw * 1.0, tw * 1.0, 0.04 * s, 16), mat(o.belt)); bt.position.y = 0.04 * s; bt.scale.z = 0.82; this.chest.add(bt); }
    // ---- lengan ----
    for (const sx of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(sx * (tw * 1.0 + 0.02 * s), torsoLen - 0.09 * s, 0); this.chest.add(sh);
      const ul = 0.28 * s, fl = 0.27 * s, ra = 0.024 * s;
      const up = cap(mInk, ra, ul - ra * 2); up.position.y = -ul / 2; sh.add(up);
      const el = new THREE.Group(); el.position.y = -ul; sh.add(el);
      const lo = cap(mInk, ra, fl - ra * 2); lo.position.y = -fl / 2; el.add(lo);
      const hand = sph(mInk, ra * 1.15); hand.position.y = -fl - ra * 0.4; el.add(hand);
      this.arms.push({ sh, el });
    }
    // ---- kepala ----
    this.head = new THREE.Group(); this.head.position.y = torsoLen - this.hr * 0.12; this.chest.add(this.head);
    const hr = this.hr, hy = hr * 0.95;
    const skull = ol(sph(mSkin, hr * 1.04, hr, hr * 0.96, 28), 0.04); skull.position.y = hy; this.head.add(skull);
    const mWhite = mat("#fbf7ee"), mPup = mat(INKC);
    const mBlush = mat("#f2a3a0", { transparent: true, opacity: 0.75 });
    for (const sx of [-1, 1]) {
      const e = ol(sph(mWhite, hr * 0.16, hr * 0.18, hr * 0.07), 0.2); e.position.set(sx * hr * 0.38, hy - hr * 0.02, hr * 0.86); e.rotation.y = sx * 0.3; this.head.add(e); this.eyes.push(e);
      const p = sph(mPup, hr * 0.095, hr * 0.12, hr * 0.045); p.position.set(sx * hr * 0.38, hy - hr * 0.02, hr * 0.95); this.head.add(p); this.pupils.push(p);
      const ar = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.14, hr * 0.03, 6, 14, Math.PI), mat(INKC)); ar.position.set(sx * hr * 0.38, hy - hr * 0.06, hr * 0.93); ar.visible = false; this.head.add(ar); this.arcs.push(ar);
      const br = new THREE.Mesh(new THREE.BoxGeometry(hr * 0.4, hr * 0.085, hr * 0.06), mat(INKC)); br.position.set(sx * hr * 0.38, hy + hr * 0.3, hr * 0.88); br.castShadow = false; this.head.add(br); this.brows.push(br);
      const bl = sph(mBlush, hr * 0.15, hr * 0.09, hr * 0.012); bl.position.set(sx * hr * 0.6, hy - hr * 0.2, hr * 0.755); bl.rotation.y = sx * 0.6; bl.castShadow = false; this.head.add(bl);
    }
    const mm = mat("#6a2430");
    this.mouthOpen = sph(mm, hr * 0.17, hr * 0.12, hr * 0.012); this.mouthOpen.position.set(0, hy - hr * 0.42, hr * 0.93); this.head.add(this.mouthOpen);
    this.mouthLine = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.17, hr * 0.028, 6, 18, Math.PI), mat(INKC)); this.mouthLine.position.set(0, hy - hr * 0.38, hr * 0.93); this.head.add(this.mouthLine);
    if (o.moustache) { const m1 = sph(mat(o.moustache), hr * 0.27, hr * 0.06, hr * 0.07); m1.position.set(0, hy - hr * 0.26, hr * 0.93); this.head.add(m1); }
    if (o.beard) { const b = sph(mat(o.beard), hr * 0.3, hr * 0.14, hr * 0.2); b.position.set(0, hy - hr * 0.86, hr * 0.6); this.head.add(b); }
    if (o.glasses) for (const sx of [-1, 1]) { const g = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.22, hr * 0.03, 6, 20), mat(o.glasses)); g.position.set(sx * hr * 0.36, hy + hr * 0.08, hr * 0.97); this.head.add(g); }
    this.hat(o, hy, hr);
  }

  private hat(o: Outfit, hy: number, hr: number) {
    const H = this.head, h = o.hat, hair = o.hair ?? "#2a1e1a";
    const hairCap = (c: string, k = 1.08) => {
      const g = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 18, 0, Math.PI * 2, 0, 1.28), flat(c)); g.scale.set(hr * 1.07 * k, hr * 1.05 * k, hr * 1.04 * k); g.position.set(0, hy + hr * 0.02, -hr * 0.04); g.rotation.set(-0.3, 0, 0.14); ol(g, 0.04); H.add(g);
      const fr = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), flat(c)); fr.scale.set(hr * 0.62, hr * 0.2, hr * 0.5); fr.position.set(-hr * 0.42, hy + hr * 0.7, hr * 0.62); fr.rotation.z = 0.32; ol(fr, 0.05); H.add(fr);
      return g;
    };
    if (!h || h === "hair" || h === "bonnet" || h === "tophat" || h === "shako" || h === "shako_tall") hairCap(hair);
    else if (h === "cap") {
      const d = ol(sph(mat(o.cap ?? "#c0453c"), hr * 1.1, hr * 0.7, hr * 1.04, 24), 0.04); d.position.set(0, hy + hr * 0.66, -hr * 0.06); H.add(d);
      const br = new THREE.Mesh(new THREE.CylinderGeometry(hr * 0.8, hr * 0.8, hr * 0.06, 20, 1, false, -Math.PI * 0.5, Math.PI), mat(o.cap ?? "#c0453c")); br.position.set(0, hy + hr * 0.62, hr * 0.7); br.scale.set(1, 1, 1); br.castShadow = true; H.add(br);
    } else if (h === "peci") {
      const p = ol(new THREE.Mesh(new THREE.CylinderGeometry(hr * 0.78, hr * 0.92, hr * 0.5, 22), mat(o.cap ?? "#1f1f24")), 0.025 * hr); p.position.set(0, hy + hr * 0.78, -hr * 0.05); p.castShadow = true; H.add(p);
    } else if (h === "caping") {
      const c = new THREE.Mesh(new THREE.ConeGeometry(hr * 1.9, hr * 0.7, 28, 1, true), mat(o.cap ?? "#d8be7a", { side: THREE.DoubleSide })); c.position.set(0, hy + hr * 0.82, 0); c.castShadow = true; H.add(c);
    } else if (h === "kerudung") {
      const k = ol(sph(mat(o.cap ?? "#2e6f8a"), hr * 1.2, hr * 1.12, hr * 1.1, 26), 0.04); k.position.set(0, hy + hr * 0.1, -hr * 0.2); H.add(k);
      const dr = new THREE.Mesh(new THREE.CylinderGeometry(hr * 0.75, hr * 0.95, hr * 0.7, 22, 1, true), mat(o.cap ?? "#2e6f8a", { side: THREE.DoubleSide })); dr.position.set(0, hy - hr * 0.85, -hr * 0.3); dr.castShadow = true; H.add(dr);
    } else if (h === "sanggul") { hairCap(hair); const b = sph(mat(hair), hr * 0.45); b.position.set(0, hy + hr * 0.55, -hr * 0.95); H.add(b); }
    else if (h === "kuncir") { hairCap(hair); const t = cap(mat(hair), hr * 0.2, hr * 0.9); t.position.set(0, hy + hr * 0.1, -hr * 1.15); t.rotation.x = -0.5; H.add(t); }
    else if (h === "panjang") { hairCap(hair); const t = cap(mat(hair), hr * 0.85, hr * 0.9); t.position.set(0, hy - hr * 0.5, -hr * 0.55); t.scale.z = 0.5; H.add(t); }
    else if (h === "keriting") { hairCap(hair, 1.15); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, b = sph(mat(hair), hr * 0.32); b.position.set(Math.cos(a) * hr * 1.02, hy + hr * 0.55 + Math.sin(a * 2) * hr * 0.1, Math.sin(a) * hr * 0.9 - hr * 0.1); H.add(b); } }
  }

  /** satu pose penuh dari satu fungsi waktu (tanpa status): dipanggil tiap frame */
  set(r: Rig, x: number, y: number, z: number, yaw: number) {
    const k = JSON.stringify(r.o);
    if (k !== this.key) { this.key = k; this.build(r.o); }
    const R = this.root; R.visible = true; R.position.set(x, y, z); R.rotation.set(0, yaw, r.tilt * 0.02);
    const sc = this.s, walking = r.mode !== "stand", ph = r.phase * Math.PI * 2;
    const sw = walking ? Math.sin(ph) : 0, amp = walking ? 0.55 : 0;
    // kaki: ayun berlawanan, lutut menekuk saat kaki terangkat
    this.legs.forEach((lg, i) => {
      const side = i === 0 ? 1 : -1, a = sw * side;
      lg.hip.rotation.x = a * amp * (r.mode === "march" ? 1.2 : 1); lg.kn.rotation.x = walking ? Math.max(0, -a) * 0.9 : 0.02;
    });
    // badan naik-turun dua kali per langkah, condong sedikit
    const bob = walking ? Math.abs(Math.cos(ph)) * 0.035 * sc : 0;
    this.body.position.y = this.legLen + bob; this.body.rotation.x = walking ? 0.06 : 0; this.body.rotation.y = walking ? sw * 0.12 : 0;
    // lengan
    const pose = [r.poseL, r.poseR];
    this.arms.forEach((a, i) => {
      const sx = i === 0 ? -1 : 1, p = pose[i];
      const P = (q: ArmPose | undefined) => {
        let out = 0.1, fwd = 0, elb = 0.15, elbSide = 0;
        if (!q && walking) { fwd = -sw * sx * amp * 0.9 * (r.mode === "march" ? 1.2 : 1); elb = 0.2 + Math.max(0, fwd) * 0.5; }
        if (q === "pinggang") { out = 0.85; elb = 0; elbSide = -1.45; }
        else if (q === "salam") { out = -0.1; fwd = -0.75; elb = -1.15; }
        else if (q === "tunjuk") { out = 0.35; fwd = -1.45; elb = -0.05; }
        else if (q === "peluk") { out = -0.1; fwd = -0.55; elb = -1.5; elbSide = -0.9; }
        else if (q === "angkat") { out = 2.65; fwd = 0; elb = 0.15; }
        return [out, fwd, elb, elbSide];
      };
      const mix = typeof p === "object" && p !== null ? p as PoseMix : null;
      const A = P(mix ? mix.a : (p as ArmPose | undefined)), B = mix ? P(mix.b) : A, kk = mix ? Math.min(1, Math.max(0, mix.k)) : 0, e = kk * kk * (3 - 2 * kk);
      const [out, fwd, elb, elbSide] = A.map((v, j) => v + (B[j] - v) * e);
      a.sh.rotation.set(fwd, 0, out * sx);
      a.el.rotation.set(elb, 0, elbSide * sx);
    });
    // kepala: toleh sesuai arah pandang, miring, napas
    this.head.rotation.set(0.02, r.look * 0.45, r.headTilt * 0.018);
    this.chest.scale.y = 1 + (walking ? 0 : Math.sin(r.seed * 3 + y * 0) * 0.0);
    // wajah
    const f = FACE[r.expr] ?? FACE.neutral, bl = typeof r.blink === "number" ? r.blink : r.blink ? 1 : 0;
    const eyeK = Math.max(0.04, f.eye * (1 - 0.95 * Math.min(1, bl)));
    this.eyes.forEach((e, i) => { const sx = i === 0 ? -1 : 1; e.scale.y = this.hr * 0.17 * eyeK; e.scale.x = this.hr * 0.15; const happy = ["smile", "grin", "laugh", "proud", "tender", "smile_closed", "relief", "relief_open"].includes(r.expr) && bl < 0.5; this.arcs[i].visible = happy || eyeK <= 0.2; if (happy) { e.visible = false; } else e.visible = true; const pu = this.pupils[i]; pu.visible = eyeK > 0.2 && !happy; pu.position.x = sx * this.hr * 0.38 + r.look * this.hr * 0.07; pu.scale.y = this.hr * 0.12 * Math.min(1, eyeK * 1.1); });
    this.brows.forEach((b, i) => { const sx = i === 0 ? -1 : 1; b.position.y = this.hr * (0.95 + 0.08 + 0.3 + f.brow * 0.12); b.rotation.z = sx * f.ang * 0.5; });
    const open = f.open > 0.12;
    this.mouthOpen.visible = open; this.mouthLine.visible = !open;
    if (open) { this.mouthOpen.scale.set(this.hr * (f.round ? 0.1 : 0.17) * (0.7 + f.open * 0.5), this.hr * (0.04 + 0.13 * f.open), this.hr * 0.012); }
    else { this.mouthLine.rotation.z = f.smile >= 0 ? Math.PI : 0; this.mouthLine.scale.set(1, Math.max(0.05, Math.abs(f.smile)) * 1.1, 1); this.mouthLine.position.y = this.hr * 0.95 - this.hr * (f.smile >= 0 ? 0.34 : 0.46); }
  }
  hide() { this.root.visible = false; }
}
