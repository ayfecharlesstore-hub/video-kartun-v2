// Tokoh 3D (dari kartun-v2, diport ke mesin v3). Badan, lengan, kaki bersendi dari bentuk three.js.
// Garis tinta datang dari pasca-proses dunia (normal+kedalaman), jadi tidak ada cangkang garis sendiri.
// Hadap tokoh = +z lokal. Satuan meter, telapak kaki y = 0. Mulut mengikuti r.mouth (0..1) bila diisi.
import * as THREE from './lib/three.module.js';

const BUILD = { adult: { h: 1.5, torso: 1.05, legs: 0.95, w: 0.8 }, stout: { h: 1.45, torso: 1.1, legs: 0.9, w: 0.95 }, kid: { h: 1.1, torso: 0.85, legs: 0.7, w: 0.72 } };
const INKC = '#241726';
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const MATS = new Map();
const mat = (c, extra = {}) => { const k = c + '|' + JSON.stringify(extra); let m = MATS.get(k); if (!m) { m = new THREE.MeshToonMaterial({ gradientMap: grad, color: c, ...extra }); MATS.set(k, m); } return m; };
const flat = (c) => { const k = 'f|' + c; let m = MATS.get(k); if (!m) { m = new THREE.MeshToonMaterial({ gradientMap: grad, color: c }); MATS.set(k, m); } return m; };
const sph = (m, rx, ry = rx, rz = rx, seg = 20) => { const g = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), m); g.scale.set(rx, ry, rz); g.castShadow = true; g.receiveShadow = true; return g; };
const cap = (m, r, len) => { const g = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 6, 14), m); g.castShadow = true; g.receiveShadow = true; return g; };
const dark = (c, k = 0.55) => { const o = new THREE.Color(c); o.multiplyScalar(k); return '#' + o.getHexString(); };

// ekspresi: open mulut 0-1, smile -1..1, brow naik, ang alis miring, eye terbuka 0-1
const FACE = {
  neutral: { open: 0, smile: 0, brow: 0, ang: 0, eye: 1 }, stern: { open: 0, smile: -0.3, brow: -0.2, ang: 0.35, eye: 0.85 },
  grin: { open: 0.55, smile: 1, brow: 0.3, ang: 0, eye: 0.85 }, laugh: { open: 1, smile: 1, brow: 0.5, ang: 0, eye: 0.35 },
  nervous: { open: 0.15, smile: -0.25, brow: 0.6, ang: -0.35, eye: 1 }, shock: { open: 0.85, smile: 0, brow: 1, ang: 0, eye: 1.25, round: true },
  relief: { open: 0, smile: 0.5, brow: 0.2, ang: -0.2, eye: 0.7 }, dazed: { open: 0.25, smile: 0, brow: 0.1, ang: 0, eye: 0.7 },
  pained: { open: 0.1, smile: -0.5, brow: 0.4, ang: -0.45, eye: 0.6 }, smile: { open: 0.15, smile: 0.8, brow: 0.2, ang: 0, eye: 0.85 },
  tender: { open: 0, smile: 0.55, brow: 0.2, ang: -0.25, eye: 0.75 }, wistful: { open: 0, smile: 0.1, brow: 0.35, ang: -0.35, eye: 0.8 },
  whisper: { open: 0.25, smile: 0, brow: 0.1, ang: 0, eye: 0.95 }, snore: { open: 0.4, smile: 0, brow: 0, ang: 0, eye: 0.05, round: true },
  stubborn: { open: 0, smile: -0.55, brow: -0.2, ang: 0.45, eye: 0.8 }, squint: { open: 0, smile: -0.1, brow: -0.1, ang: 0.25, eye: 0.45 },
  proud: { open: 0, smile: 0.6, brow: 0.3, ang: 0, eye: 0.85 },
};
const HAPPY = ['smile', 'grin', 'laugh', 'proud', 'tender', 'relief'];
const SKIN = '#e6b085';

/** pakaian v3 (OUTFITS) -> pakaian tokoh 3D */
export const outfit3d = (O) => {
  const o = { jacket: O.tunic, sleeve: O.sleeve || O.tunic, pants: O.pants || (O.shorts ? O.skin : dark(O.tunic, 0.5)), boots: O.boots || '#3a2a22', skin: O.skin || SKIN, hair: O.hair || '#2a1e1a', dress: O.dress || undefined, glasses: O.glasses ? '#2a2a2a' : undefined, beard: O.beard || undefined, moustache: O.moustache || undefined, build: O.stout ? 'stout' : O.kid ? 'kid' : 'adult', apron: O.apron || undefined, shorts: !!O.shorts };
  const cc = (v, d) => (typeof v === 'string' ? v : d);
  if (O.veil) { o.hat = 'kerudung'; o.cap = cc(O.veil, '#2e6f8a'); }
  else if (O.peci) { o.hat = 'peci'; o.cap = cc(O.peci, '#1f1f24'); }
  else if (O.hardhat) { o.hat = 'cap'; o.cap = cc(O.hardhat, '#e8c030'); }
  else if (O.cap) { o.hat = 'cap'; o.cap = cc(O.cap, '#c0453c'); }
  else if (O.caping) { o.hat = 'caping'; o.cap = cc(O.caping, '#d8be7a'); }
  else if (O.bun) o.hat = 'sanggul';
  else if (O.hairStyle) o.hat = O.hairStyle;
  return o;
};
const ARM = { tunjuk: 'tunjuk', dada: 'peluk', perut: 'peluk', pangku: 'peluk', pegang: 'salam', hormat: 'salam', siap: 'salam', dadah: 'angkat', lebar: 'pinggang', pinggang: 'pinggang', salam: 'salam', peluk: 'peluk', angkat: 'angkat' };
export const armsOf = (pose, side = 1) => {
  const p = ARM[pose]; if (!p) return {};
  if (pose === 'pegang' || pose === 'perut' || pose === 'pangku' || pose === 'dada' || pose === 'lebar') return { L: p, R: p };
  return side === -1 ? { L: p } : { R: p };
};

export class Puppet {
  constructor(parent) { this.root = new THREE.Group(); this.key = ''; this.arms = []; this.legs = []; this.eyes = []; this.pupils = []; this.brows = []; this.arcs = []; this.s = 1; parent.add(this.root); this.root.visible = false; }
  build(o) {
    while (this.root.children.length) this.root.remove(this.root.children[0]);
    this.arms = []; this.legs = []; this.eyes = []; this.pupils = []; this.brows = []; this.arcs = [];
    const B = BUILD[o.build || 'adult'], skin = o.skin || SKIN;
    const HH = B.h / (1 + B.torso + B.legs); this.s = HH / 0.46;
    const s = this.s, legLen = B.legs * HH, torsoLen = B.torso * HH; this.legLen = legLen; this.torsoLen = torsoLen;
    const tw = 0.34 * B.w * s; this.sw = tw; this.hr = 0.31 * s;
    const mSkin = flat(skin), mTop = mat(o.jacket), mSleeve = mat(o.sleeve || o.jacket), mPants = mat(o.pants), mShoe = mat(o.boots);
    const R = this.root;
    this.body = new THREE.Group(); this.body.position.y = legLen; R.add(this.body);
    const dress = !!o.dress;
    for (const sx of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(sx * tw * 0.5, legLen, 0); R.add(hip);
      const th = legLen * 0.52, sh = legLen * 0.48, rr = 0.03 * s;
      const thigh = cap(mPants, rr, th - rr * 2); thigh.position.y = -th / 2; hip.add(thigh);
      const kn = new THREE.Group(); kn.position.y = -th; hip.add(kn);
      const shin = cap(o.shorts ? mSkin : mPants, rr, sh - rr * 2.4); shin.position.y = -sh / 2 + 0.02 * s; kn.add(shin);
      const shoe = sph(mShoe, rr * 1.7, rr * 1.1, rr * 3.2); shoe.position.set(0, -sh + rr * 0.9, rr * 1.8); kn.add(shoe);
      this.legs.push({ hip, kn });
    }
    this.chest = new THREE.Group(); this.body.add(this.chest);
    const torso = cap(mTop, tw * 0.95, torsoLen - tw * 1.6); torso.position.y = torsoLen / 2; torso.scale.z = 0.8; this.chest.add(torso);
    if (dress) {
      const sk = new THREE.Mesh(new THREE.CylinderGeometry(tw * 0.95, tw * 1.65, legLen * 0.62, 18, 1, true), mat(o.dress, { side: THREE.DoubleSide }));
      sk.position.y = -legLen * 0.2; sk.castShadow = true; sk.receiveShadow = true; this.body.add(sk);
      const tb = cap(mat(o.dress), tw * 0.98, torsoLen * 0.5 - tw); tb.position.y = torsoLen * 0.3; tb.scale.z = 0.82; this.chest.add(tb);
    }
    if (o.apron) { const ap = new THREE.Mesh(new THREE.CylinderGeometry(tw * 1.0, tw * 1.0, torsoLen * 0.7, 18, 1, true, -Math.PI * 0.42, Math.PI * 0.84), mat(o.apron, { side: THREE.DoubleSide })); ap.position.y = torsoLen * 0.46; ap.scale.z = 0.84; ap.castShadow = true; this.chest.add(ap); }
    for (const sx of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(sx * (tw * 1.0 + 0.02 * s), torsoLen - 0.09 * s, 0); this.chest.add(sh);
      const ul = 0.28 * s, fl = 0.27 * s, ra = 0.034 * s;
      const up = cap(mSleeve, ra, ul - ra * 2); up.position.y = -ul / 2; sh.add(up);
      const el = new THREE.Group(); el.position.y = -ul; sh.add(el);
      const lo = cap(mSleeve, ra * 0.95, fl - ra * 2); lo.position.y = -fl / 2; el.add(lo);
      const hand = sph(mSkin, ra * 1.3); hand.position.y = -fl - ra * 0.4; el.add(hand);
      const hold = new THREE.Group(); hold.position.y = -fl - ra * 0.4; el.add(hold);
      this.arms.push({ sh, el, hold });
    }
    this.head = new THREE.Group(); this.head.position.y = torsoLen - this.hr * 0.12; this.chest.add(this.head);
    const hr = this.hr, hy = hr * 0.95;
    const skull = sph(mSkin, hr * 1.04, hr, hr * 0.96, 28); skull.position.y = hy; this.head.add(skull);
    const mWhite = mat('#fbf7ee'), mPup = mat(INKC), mBlush = mat('#f2a3a0', { transparent: true, opacity: 0.75 });
    for (const sx of [-1, 1]) {
      const e = sph(mWhite, hr * 0.16, hr * 0.18, hr * 0.07); e.position.set(sx * hr * 0.38, hy - hr * 0.02, hr * 0.86); e.rotation.y = sx * 0.3; this.head.add(e); this.eyes.push(e);
      const p = sph(mPup, hr * 0.095, hr * 0.12, hr * 0.045); p.position.set(sx * hr * 0.38, hy - hr * 0.02, hr * 0.95); this.head.add(p); this.pupils.push(p);
      const ar = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.14, hr * 0.03, 6, 14, Math.PI), mat(INKC)); ar.position.set(sx * hr * 0.38, hy - hr * 0.06, hr * 0.93); ar.visible = false; this.head.add(ar); this.arcs.push(ar);
      const br = new THREE.Mesh(new THREE.BoxGeometry(hr * 0.4, hr * 0.085, hr * 0.06), mat(INKC)); br.position.set(sx * hr * 0.38, hy + hr * 0.3, hr * 0.88); this.head.add(br); this.brows.push(br);
      const bl = sph(mBlush, hr * 0.15, hr * 0.09, hr * 0.012); bl.position.set(sx * hr * 0.6, hy - hr * 0.2, hr * 0.755); bl.rotation.y = sx * 0.6; this.head.add(bl);
    }
    const mm = mat('#6a2430');
    this.mouthOpen = sph(mm, hr * 0.17, hr * 0.12, hr * 0.012); this.mouthOpen.position.set(0, hy - hr * 0.42, hr * 0.93); this.head.add(this.mouthOpen);
    this.mouthLine = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.17, hr * 0.028, 6, 18, Math.PI), mat(INKC)); this.mouthLine.position.set(0, hy - hr * 0.38, hr * 0.93); this.head.add(this.mouthLine);
    if (o.moustache) { const m1 = sph(mat(o.moustache), hr * 0.27, hr * 0.06, hr * 0.07); m1.position.set(0, hy - hr * 0.26, hr * 0.93); this.head.add(m1); }
    if (o.beard) { const b = sph(mat(o.beard), hr * 0.3, hr * 0.14, hr * 0.2); b.position.set(0, hy - hr * 0.86, hr * 0.6); this.head.add(b); }
    if (o.glasses) for (const sx of [-1, 1]) { const g = new THREE.Mesh(new THREE.TorusGeometry(hr * 0.22, hr * 0.03, 6, 20), mat(o.glasses)); g.position.set(sx * hr * 0.36, hy + hr * 0.08, hr * 0.97); this.head.add(g); }
    this.hat(o, hy, hr);
  }
  hat(o, hy, hr) {
    const H = this.head, h = o.hat, hair = o.hair || '#2a1e1a';
    const hairCap = (c, k = 1.08) => {
      const g = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 18, 0, Math.PI * 2, 0, 1.28), flat(c)); g.scale.set(hr * 1.07 * k, hr * 1.05 * k, hr * 1.04 * k); g.position.set(0, hy + hr * 0.02, -hr * 0.04); g.rotation.set(-0.3, 0, 0.14); H.add(g);
      const fr = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), flat(c)); fr.scale.set(hr * 0.62, hr * 0.2, hr * 0.5); fr.position.set(-hr * 0.42, hy + hr * 0.7, hr * 0.62); fr.rotation.z = 0.32; H.add(fr);
    };
    if (!h || h === 'hair') hairCap(hair);
    else if (h === 'cap') {
      const d = sph(mat(o.cap), hr * 1.1, hr * 0.7, hr * 1.04, 24); d.position.set(0, hy + hr * 0.66, -hr * 0.06); H.add(d);
      const br = new THREE.Mesh(new THREE.CylinderGeometry(hr * 0.8, hr * 0.8, hr * 0.12, 20, 1, false, -Math.PI * 0.5, Math.PI), mat(o.cap)); br.position.set(0, hy + hr * 0.6, hr * 0.7); br.castShadow = true; H.add(br);
    } else if (h === 'peci') {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(hr * 0.78, hr * 0.92, hr * 0.5, 22), mat(o.cap)); p.position.set(0, hy + hr * 0.78, -hr * 0.05); p.castShadow = true; H.add(p); hairCap(hair, 0.98);
    } else if (h === 'caping') {
      const c = new THREE.Mesh(new THREE.ConeGeometry(hr * 1.9, hr * 0.7, 28, 1, true), mat(o.cap, { side: THREE.DoubleSide })); c.position.set(0, hy + hr * 0.82, 0); c.castShadow = true; H.add(c);
    } else if (h === 'kerudung') {
      const k = sph(mat(o.cap), hr * 1.2, hr * 1.12, hr * 1.1, 26); k.position.set(0, hy + hr * 0.1, -hr * 0.2); H.add(k);
      const dr = new THREE.Mesh(new THREE.CylinderGeometry(hr * 0.75, hr * 0.95, hr * 0.7, 22, 1, true), mat(o.cap, { side: THREE.DoubleSide })); dr.position.set(0, hy - hr * 0.85, -hr * 0.3); dr.castShadow = true; H.add(dr);
    } else if (h === 'sanggul') { hairCap(hair); const b = sph(mat(hair), hr * 0.45); b.position.set(0, hy + hr * 0.55, -hr * 0.95); H.add(b); }
    else if (h === 'kuncir') { hairCap(hair); const t = cap(mat(hair), hr * 0.2, hr * 0.9); t.position.set(0, hy + hr * 0.1, -hr * 1.15); t.rotation.x = -0.5; H.add(t); }
    else if (h === 'panjang') { hairCap(hair); const t = cap(mat(hair), hr * 0.85, hr * 0.9); t.position.set(0, hy - hr * 0.5, -hr * 0.55); t.scale.z = 0.5; H.add(t); }
    else if (h === 'keriting') { hairCap(hair, 1.15); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, b = sph(mat(hair), hr * 0.32); b.position.set(Math.cos(a) * hr * 1.02, hy + hr * 0.55 + Math.sin(a * 2) * hr * 0.1, Math.sin(a) * hr * 0.9 - hr * 0.1); H.add(b); } }
    else hairCap(hair);
  }
  /** benda di tangan: kunci -> mesh kecil (tulis ulang lewat window.PROP3D bila perlu) */
  setProp(kind) {
    if (kind === this.prop) return; this.prop = kind;
    this.arms.forEach((a) => { while (a.hold.children.length) a.hold.remove(a.hold.children[0]); });
    if (!kind) return;
    const mk = (window.PROP3D && window.PROP3D(THREE, kind, mat)) || (() => { const g = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.02), mat(kind === 'surat' ? '#fffaf0' : '#b8a070')); g.rotation.x = -0.4; return g; })();
    this.arms[1].hold.add(mk);
  }
  /** r: {o,mode,phase,expr,look,blink,poseL,poseR,headTilt,tilt,mouth,prop} */
  set(r, x, y, z, yaw, scale = 1) {
    const k = JSON.stringify(r.o);
    if (k !== this.key) { this.key = k; this.build(r.o); }
    const R = this.root; R.visible = true; R.position.set(x, y, z); R.rotation.set(0, yaw, r.tilt * 0.02); R.scale.setScalar(scale);
    const sc = this.s, walking = r.mode !== 'stand', ph = r.phase * Math.PI * 2;
    const sw = walking ? Math.sin(ph) : 0, amp = walking ? 0.55 : 0;
    this.legs.forEach((lg, i) => { const side = i === 0 ? 1 : -1, a = sw * side; lg.hip.rotation.x = a * amp; lg.kn.rotation.x = walking ? Math.max(0, -a) * 0.9 : 0.02; });
    const bob = walking ? Math.abs(Math.cos(ph)) * 0.035 * sc : 0;
    this.body.position.y = this.legLen + bob + (r.bob || 0); this.body.rotation.x = walking ? 0.06 : 0; this.body.rotation.y = walking ? sw * 0.12 : 0;
    const pose = [r.poseL, r.poseR], sh = r.shake || 0;
    this.arms.forEach((a, i) => {
      const sx = i === 0 ? -1 : 1, q = pose[i];
      let out = 0.1, fwd = 0, elb = 0.15, elbSide = 0;
      if (!q && walking) { fwd = -sw * sx * amp * 0.9; elb = 0.2 + Math.max(0, fwd) * 0.5; }
      if (!q && !walking) { fwd = 0.04 * Math.sin(r.seed + (r.t || 0) * 1.6 + i); }
      if (q === 'pinggang') { out = 0.85; elb = 0; elbSide = -1.45; }
      else if (q === 'salam') { out = -0.1; fwd = -0.75; elb = -1.15; }
      else if (q === 'tunjuk') { out = 0.35; fwd = -1.45; elb = -0.05; }
      else if (q === 'peluk') { out = -0.1; fwd = -0.55; elb = -1.5; elbSide = -0.9; }
      else if (q === 'angkat') { out = 2.65; fwd = 0; elb = 0.15; }
      if (q) { elb += sh * 0.25; fwd += sh * 0.12; }
      a.sh.rotation.set(fwd, 0, out * sx); a.el.rotation.set(elb, 0, elbSide * sx);
    });
    this.head.rotation.set(0.02, r.look * 0.45, r.headTilt * 0.018);
    const f0 = FACE[r.expr] || FACE.neutral, f = { ...f0 };
    if (r.mouth != null) { f.open = Math.max(r.mouth, 0); f.round = false; if (r.mouth > 0.12 && f.smile < 0) f.smile = 0; }
    const bl = typeof r.blink === 'number' ? r.blink : r.blink ? 1 : 0;
    const eyeK = Math.max(0.04, f.eye * (1 - 0.95 * Math.min(1, bl)));
    const happy = HAPPY.includes(r.expr) && bl < 0.5 && !(r.mouth > 0.3);
    this.eyes.forEach((e, i) => { const sx = i === 0 ? -1 : 1; e.scale.y = this.hr * 0.17 * eyeK; e.scale.x = this.hr * 0.15; this.arcs[i].visible = happy || eyeK <= 0.2; e.visible = !happy; const pu = this.pupils[i]; pu.visible = eyeK > 0.2 && !happy; pu.position.x = sx * this.hr * 0.38 + r.look * this.hr * 0.07; pu.scale.y = this.hr * 0.12 * Math.min(1, eyeK * 1.1); });
    this.brows.forEach((b, i) => { const sx = i === 0 ? -1 : 1; b.position.y = this.hr * (0.95 + 0.08 + 0.3 + f.brow * 0.12); b.rotation.z = sx * f.ang * 0.5; });
    const open = f.open > 0.12;
    this.mouthOpen.visible = open; this.mouthLine.visible = !open;
    if (open) this.mouthOpen.scale.set(this.hr * (f.round ? 0.1 : 0.17) * (0.7 + f.open * 0.5), this.hr * (0.04 + 0.13 * f.open), this.hr * 0.012);
    else { this.mouthLine.rotation.z = f.smile >= 0 ? Math.PI : 0; this.mouthLine.scale.set(1, Math.max(0.05, Math.abs(f.smile)) * 1.1, 1); this.mouthLine.position.y = this.hr * 0.95 - this.hr * (f.smile >= 0 ? 0.34 : 0.46); }
    this.setProp(r.prop);
  }
  hide() { this.root.visible = false; }
}

/** Dipanggil dari story.js actorsAt (bila spec.MODEL3D): ubah aktor spec -> aktor 3D.
 *  a = aktor dari spec, b = aktor + idle, id = idle(f), f = frame, mouth = detik -> 0..1, OUT = T.OUTFITS */
export const to3d = (a, b, id, f, FPS, OUT, mouth, s) => {
  const t = f / FPS, say = a.say && t >= a.say[0] && t <= a.say[1], arms = armsOf(a.pose, a.side);
  const hold = a.pose === 'pegang' || a.pose === 'tunjuk' || a.pose === 'dada';
  return { m3d: { o: outfit3d(OUT[a.who]), mode: b.walk ? 'stroll' : 'stand', phase: b.walk || 0, expr: a.expr, look: a.look || 0, blink: a.blink ? 1 : 0, poseL: arms.L, poseR: arms.R, headTilt: b.headTilt, tilt: b.tilt, seed: a.seed || 1, shake: a.shake || 0, bob: id.bob, prop: hold ? a.prop : undefined, mouth: say ? mouth(t) : undefined, t }, facing: a.facing || 0, x: a.x, y: a.gy ?? a.y, z: a.z, s, ground: a.gy, key: 'm3d' };
};

/** kamera dekat untuk tokoh 3D (kepala lebih besar dari kartu): mundurkan kamera dari titik pandang: jarak < 4,5 m x1,75; < 6,5 m x1,25 */
export const wide3d = (c) => {
  const d = Math.hypot(...c.pos.map((v, i) => v - c.look[i])), k = d < 4.5 ? 1.75 : 1.25;
  if (d >= 6.5) return c;
  c.pos = c.pos.map((v, i) => c.look[i] + (v - c.look[i]) * k);
  return c;
};
