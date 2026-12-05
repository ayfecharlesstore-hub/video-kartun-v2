// "Ibuku Dijemput Tiap Malam": tokoh dan benda per waktu (kartu 2D).
import { Pen, bodyFront, fxContact, Outfit, FrontOpts } from "../bridge/toon";
import type { Place, FxPlace } from "../bridge/cast";
import { idle, blinkAt, talkAt, nod, walk, ease, ramp } from "../../kit/motion";
import { shotAt, SAY, IKUT, OXA, OXB, OXC, Cam } from "./story";

export const AKU: Outfit = { jacket: "#74b6dc", pants: "#35608f", boots: "#5a3b2a", shorts: "#35608f", hat: "hair", hair: "#1e1816", buttons: "#f4f1ea", skin: "#e6b085", build: "kid" };
const AKU_JAKET: Outfit = { ...AKU, jacket: "#2f8a4a", buttons: "#f4d23a", belt: "#f4d23a" };
export const IBU: Outfit = { jacket: "#c9607a", pants: "#4a3d36", boots: "#5a3b2a", dress: "#8a5aa0", pattern: "#f0d9a0", hat: "urai", hair: "#231a1e", skin: "#e6b085" };
const IBU_KERJA: Outfit = { ...IBU, hat: "kuncir", apron: "#e8e4d8" };
export const UJANG: Outfit = { jacket: "#2f8a4a", pants: "#2f3440", boots: "#2a2420", hat: "helm", cap: "#2f8a4a", moustache: "#241a14", belt: "#f4d23a", skin: "#c08a5c" };
export const TINI: Outfit = { jacket: "#d88a2a", pants: "#4a3d36", boots: "#3a2a22", dress: "#2f7a7a", pattern: "#f4d23a", hat: "kerudung", cap: "#b8452f", skin: "#d9a070", build: "stout" };
export const MANDOR: Outfit = { jacket: "#e8e2d0", pants: "#4a4238", boots: "#2a2420", hat: "peci", cap: "#1f1f24", beard: "#6a6460", apron: "#4a6a8a", glasses: "#33262e", skin: "#b87d52", build: "stout" };

const SU = 0.00216;
export type Person = Place & { alpha?: number };
export type Stage = { places: Person[]; ghost: Person | null; fx: FxPlace[] };
const q = (v: number, n = 100) => Math.round(v * n) / n;
const key = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
const res = (cam: Cam, x: number, y: number, z: number): [number, number, number] => {
  const d = Math.hypot(cam.p[0] - x, cam.p[1] - y - 1.0, cam.p[2] - z);
  const ppu = (SU * 1920) / (2 * d * Math.tan((cam.fov * Math.PI) / 360));
  const k = Math.max(1, Math.min(3, Math.ceil(ppu * 0.75 * 2) / 2));
  return [600 * k, 1000 * k, k];
};
const person = (cam: Cam, who: string, o: Outfit, x: number, z: number, fo: FrontOpts, seed: number, t: number, y = 0): Person => {
  const id = idle(t, seed);
  const opts: FrontOpts = { mode: "stand", seed, light: -Math.PI * 0.3, ...fo, tilt: id.tilt * 0.4 + (fo.tilt ?? 0), headTilt: id.headTilt + (fo.headTilt ?? 0), blink: blinkAt(t, seed) };
  const yy = y + id.bob * (y ? 0.4 : 1.6), size = res(cam, x, yy, z);
  return { key: `${who}|${o.jacket}${o.hat}|${size[2]}|${key(opts)}`, draw: (p: Pen) => bodyFront(p, o, opts), x, y: yy, z, size };
};
const say = (t: number, k: string, open: FrontOpts["expr"], shut: FrontOpts["expr"]) => talkAt(t, SAY[k].map(([s, e]) => ({ s, e })), open, shut, 6);

// ---------------- kartu gambar ----------------
/** motor bebek tampak samping, menghadap kiri (640 x 400, dasar roda di y = 392) */
const motor = (p: Pen) => {
  const g = p.g; g.lineJoin = "round"; g.lineCap = "round";
  const body = new Path2D("M120 150 L190 140 L250 235 L330 245 L360 190 C400 175 500 175 560 190 L590 235 L520 300 L430 330 L240 330 L170 270 Z");
  g.strokeStyle = "#241726"; g.lineWidth = 24; g.stroke(body); g.fillStyle = "#c8402f"; g.fill(body);
  g.fillStyle = "#241726"; g.beginPath(); g.roundRect(340, 160, 220, 40, 18); g.fill();
  const line = (a: number[], b: number[], w: number, col: string) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  line([120, 310], [160, 120], 30, "#241726"); line([120, 310], [160, 120], 14, "#c8ccd2"); line([140, 112], [215, 96], 20, "#241726");
  g.fillStyle = "#fff2b0"; g.strokeStyle = "#241726"; g.lineWidth = 10; g.beginPath(); g.ellipse(128, 150, 26, 30, 0, 0, 7); g.fill(); g.stroke();
  line([330, 335], [560, 345], 26, "#241726"); line([340, 335], [550, 345], 12, "#9aa0a8");
  for (const x of [120, 520]) {
    g.fillStyle = "#241726"; g.beginPath(); g.arc(x, 310, 82, 0, 7); g.fill();
    g.fillStyle = "#6a6672"; g.beginPath(); g.arc(x, 310, 48, 0, 7); g.fill(); g.fillStyle = "#c8c8d0"; g.beginPath(); g.arc(x, 310, 16, 0, 7); g.fill();
  }
};
/** ember berisi kedelai (200 x 200) */
const ember = (p: Pen) => {
  const g = p.g; g.lineJoin = "round";
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.beginPath(); g.arc(100, 72, 70, Math.PI, 0); g.stroke();
  const b = new Path2D("M28 70 L172 70 L154 186 L46 186 Z");
  g.lineWidth = 14; g.stroke(b); g.fillStyle = "#3a78b8"; g.fill(b);
  g.fillStyle = "#e8d08a"; g.lineWidth = 8; g.beginPath(); g.ellipse(100, 70, 72, 20, 0, 0, 7); g.fill(); g.stroke();
};
/** selimut (640 x 240) */
const selimut = (p: Pen) => {
  const g = p.g; const b = new Path2D("M30 70 C120 30 220 60 320 52 C440 40 540 60 612 90 L620 220 L22 220 Z");
  g.lineJoin = "round"; g.strokeStyle = "#241726"; g.lineWidth = 16; g.stroke(b); g.fillStyle = "#d86a55"; g.fill(b);
  g.save(); g.clip(b); g.strokeStyle = "#f2c9a0"; g.lineWidth = 12; for (let x = -40; x < 660; x += 90) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 70, 230); g.stroke(); }
  g.fillStyle = "#f4efe4"; g.fillRect(0, 60, 70, 180); g.restore();
};
const tulisan = (teks: string, warna: string) => (p: Pen) => {
  const g = p.g; g.font = "900 78px 'Arial Black','DejaVu Sans',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineJoin = "round"; g.strokeStyle = "#241726"; g.lineWidth = 18; g.strokeText(teks, 192, 64); g.fillStyle = warna; g.fillText(teks, 192, 64);
};
const papan = (judul: string, sub: string, warna: string) => (p: Pen) => {
  const g = p.g; g.fillStyle = "#241726"; g.fillRect(0, 0, 640, 200); g.fillStyle = warna; g.fillRect(12, 12, 616, 176);
  g.fillStyle = "#f6efd6"; g.font = "900 82px 'Arial Black','DejaVu Sans',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(judul, 320, 82, 580); g.font = "700 36px 'DejaVu Sans',sans-serif"; g.fillStyle = "#ffd84a"; g.fillText(sub, 320, 154, 580);
};
const glow = (rgb: string, a: number) => (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.4, `rgba(${rgb},${a * 0.4})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};
const contact = (x: number, z: number, w: number): FxPlace => ({ key: "c|blob|", cw: 128, ch: 128, draw: (p) => fxContact(p, "#5a4a6c"), x, y: 0.008, z, w, h: w * 0.45, flat: true });

// ---------------- panggung ----------------
export const stage = (t: number, cam: Cam): Stage => {
  const out: Stage = { places: [], ghost: null, fx: [] };
  const { s } = shotAt(t), id = s.id;
  const add = (p: Person, shadow = 0.7) => { out.places.push(p); if (shadow) out.fx.push(contact(p.x, p.z, shadow)); };
  const card = (k: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false, rot = 0) =>
    out.fx.push({ key: k, cw, ch, draw, x, y, z, w, h, soft, rot });
  const A = OXA, B = OXB, C = OXC;
  /** motor: x = tengah, dasar roda di tanah */
  const bike = (x: number, z: number) => { card("motor", 640, 400, motor, x, 0.45, z, 1.44, 0.9); out.fx.push(contact(x, z, 1.4)); };
  const ujangNaik = (x: number, z: number, fo: FrontOpts) => add(person(cam, "ujang", UJANG, x + 0.08, z - 0.12, { mode: "chair", ...fo }, 9, t, 0.12), 0);

  const bonceng = (x: number, z: number) => add(person(cam, "ibu", IBU, x - 0.38, z - 0.16, { mode: "chair", expr: "sad", facing: 1, look: 1 }, 5, t, 0.14), 0);
  // ----- gang depan rumah -----
  if (id === "jemput") {
    const x = B + 0.95 - 0.5 * ease.out(ramp(t, 0.0, 1.6));
    ujangNaik(x, -1.6, { expr: "sad", facing: -1, look: -1 }); bike(x, -1.6);
    add(person(cam, "ibu", IBU, B - 0.9, -1.8, { expr: "sad", facing: 1, look: 1 }, 5, t));
  }
  if (id === "diatas") {
    ujangNaik(B + 0.62, -1.6, { expr: "sad", facing: -1, look: -1, headTilt: nod(t, 4.4, 4, 1.4, 2) }); bike(B + 0.62, -1.6);
  }
  if (id === "klakson") {
    ujangNaik(B + 0.48, -1.6, { expr: "smile", facing: -1, look: -1 }); bike(B + 0.48, -1.6);
    for (const [t0, dx, dy] of [[6.0, 0.0, 1.72], [6.4, 0.45, 1.95]]) if (t > t0 && t < t0 + 1.0) card("tin", 384, 128, tulisan("TIN!", "#ffd84a"), B + dx, dy, -1.4, 0.7, 0.233);
    if (t > 6.9) {
      const w = ease.out(ramp(t, 6.9, 8.4));
      add(person(cam, "ibu", IBU, B - 1.05 + 0.5 * w, -1.8 + 0.1 * w, w < 1 ? { mode: "stroll", phase: walk(t, 6.9, 0.45).phase, lift: 40, expr: "sad", facing: 1, look: 1 } : { expr: "sad", facing: 1, look: 1 }, 5, t));
    }
  }
  if (id === "bisik") {
    const x = B - 0.4 + 0.55 * Math.max(0, t - 8.8);
    bonceng(x, -2.7); ujangNaik(x, -2.7, { expr: "sad", facing: 1, look: 1 }); bike(x, -2.7);
    add(person(cam, "tini", TINI, B - 1.5, -1.5, { expr: "squint", facing: 1, look: 1, poseL: "pinggang", tilt: 5 }, 7, t), 0.85);
  }
  if (id === "kata") {
    add(person(cam, "tini", TINI, B - 1.7, -1.5, { expr: say(t, "tini", "whisper", "squint"), poseR: "salam", facing: 0, look: 1, headTilt: nod(t, 11.2, 5, 1.5, 1.5) }, 7, t), 0.85);
  }
  if (id === "ikut") {
    const x = IKUT(t);
    add(person(cam, "aku", AKU, x, -1.2, { mode: "stroll", phase: walk(t, 17.45, 0.5, 0.4).phase, lift: 60, expr: "nervous", facing: 1, look: 1, tilt: 9 }, 11, t), 0.55);
    const mx = B + 0.05 + 0.15 * Math.max(0, t - 17.45);
    bonceng(mx, -3.0); ujangNaik(mx, -3.0, { expr: "sad", facing: 1, look: 1 }); bike(mx, -3.0);
  }
  // ----- pabrik tahu -----
  const asap = () => { for (const [x, y, k] of [[1.35, 1.35, 0], [2.1, 1.55, 1], [1.7, 1.9, 2]]) { const f = (t * 0.25 + k / 3) % 1; card("uap" + k, 256, 256, glow("255,244,230", 0.28), C + x, y + 0.5 * f, -2.7, 0.7 + 0.4 * f, 0.7 + 0.4 * f, true); } };
  if (id === "pabrik") {
    bike(C - 1.75, -1.5);
    add(person(cam, "ujang", UJANG, C - 2.15, -2.0, { expr: "sad", facing: 1, look: 1 }, 9, t));
    const w = ramp(t, 20.7, 23.2);
    add(person(cam, "ibu", IBU, C - 0.8 + 0.75 * w, -1.9 - 0.2 * w, { mode: "stroll", phase: walk(t, 20.7, 0.34).phase, lift: 40, expr: "sad", facing: 1, look: 1 }, 5, t));
  }
  if (id === "ikat") {
    const tied = t > 24.45;
    add(person(cam, "ibu", tied ? IBU_KERJA : IBU, C, -1.7, { expr: tied ? "smile_closed" : "sad", poseL: "angkat", poseR: tied ? "pinggang" : "angkat", facing: 0, look: 0, headTilt: tied ? 0 : 7 }, 5, t));
    asap();
  }
  if (id === "ember") {
    const lift = Math.abs(Math.sin((t - 25.8) * 2.1)), shake = t > 28.4 ? 0.012 * Math.sin(t * 38) : 0;
    const hy = 640 - 60 * lift;
    add(person(cam, "ibu", IBU_KERJA, C, -1.7, { expr: t > 28.4 ? "pained" : "sad", armL: [262 + shake * 300, hy], armR: [338 + shake * 300, hy], facing: 0, look: 0, tilt: 3, headTilt: t > 28.4 ? 7 : 0 }, 5, t));
    card("ember", 200, 200, ember, C + shake, (975 - hy) * 0.00216 - 0.17, -1.62, 0.4, 0.4);
    card("ember", 200, 200, ember, C - 0.52, 0.2, -1.75, 0.4, 0.4);
    add(person(cam, "mandor", MANDOR, C + 0.84, -2.4, { expr: "stern", poseL: "pinggang", poseR: "pinggang", facing: -1, look: -1 }, 3, t), 0.85);
    asap();
  }
  if (id === "tunggu") {
    bike(C - 2.7, -1.75);
    add(person(cam, "ujang", UJANG, C - 3.45, -1.5, { expr: "wistful", poseL: "peluk", poseR: "peluk", facing: 1, look: 1, headTilt: -3 }, 9, t));
  }
  if (id === "jaket") {
    const on = t > 34.7;
    bike(C - 2.2, -2.3);
    add(person(cam, "ujang", UJANG, C - 3.0, -1.6, { expr: t < 34.0 ? "shock" : "tender", poseL: t > 34.2 && t < 36.2 ? "tunjuk" : undefined, facing: -1, look: -1, tilt: on ? -5 : -3 }, 9, t));
    add(person(cam, "aku", on ? AKU_JAKET : AKU, C - 3.9, -1.4, { expr: t < 34.0 ? "shock" : "sad", facing: 1, look: 1 }, 11, t), 0.55);
  }
  if (id === "bilang") {
    add(person(cam, "ujang", UJANG, C - 3.0, -1.6, { expr: say(t, "ujang", "whisper", "tender"), facing: -1, look: -1, headTilt: -5 }, 9, t));
  }
  if (id === "uang") {
    add(person(cam, "aku", AKU_JAKET, C - 3.95, -1.4, { expr: "sad", facing: 0, look: 1, headTilt: nod(t, 42.0, 5, 1.2, 2) }, 11, t), 0.55);
  }
  // ----- kamar -----
  /** aku berbaring: kartu diputar, kepala di kiri; selimut menutup badan */
  const tidur = (expr: FrontOpts["expr"]) => {
    const p = person(cam, "tidur", AKU, A + 0.5, -1.7, { expr, facing: 0, look: 0, armL: [285, 760], armR: [315, 760] }, 11, 0);
    p.y = 0.74 + 0.006 * Math.sin(t * 2); p.roll = Math.PI / 2;
    if (expr !== "squint") p.key += "|z";
    out.places.push(p);
    card("selimut", 640, 240, selimut, A + 0.27, 0.66 + 0.006 * Math.sin(t * 2), -1.55, 1.34, 0.6);
  };
  if (id === "tidur") tidur("squint");
  if (id === "pulang") tidur("smile_closed");
  if (id === "kening" || id === "bau") {
    const w = ease.smooth(ramp(t, 46.9, 48.0));
    add(person(cam, "ibu", IBU_KERJA, A - 0.9 + 0.1 * w, -2.45, { expr: "tender", poseR: "tunjuk", facing: 1, look: 1, tilt: 6 + 12 * w, headTilt: 8 * w }, 5, t), 0);
    tidur("smile_closed");
  }
  if (id === "suka") {
    add(person(cam, "ibu", IBU_KERJA, A + 0.38, -1.5, { expr: "tender", armL: [150, 560], facing: -1, look: -1, tilt: -9, headTilt: -6 }, 5, t));
    add(person(cam, "aku", AKU, A - 0.22, -1.3, { expr: "smile_closed", armL: [300, 660], armR: [330, 650], facing: 1, look: 1, tilt: 7, headTilt: 6 }, 11, t), 0.55);
    card("hangat", 256, 256, glow("255,220,170", 0.4), A + 0.05, 0.95, -2.2, 2.4, 2.4, true);
  }
  // lampu dan papan
  if (s.t >= 0 && ["jemput", "diatas", "klakson", "bisik", "kata", "ikut"].includes(id)) {
    card("jendela", 256, 256, glow("255,214,120", 0.75), B - 1.9, 1.45, -3.1, 1.3, 1.3, true);
    card("lampujalan", 256, 256, glow("255,232,170", 0.9), B + 2.0, 2.45, -2.9, 1.1, 1.1, true);
  }
  if (["pabrik", "tunggu", "jaket", "bilang", "uang"].includes(id)) {
    card("papan", 640, 200, papan("PABRIK TAHU", "PAK HAJI SOLEH", "#8a5a2a"), C - 2.3, 2.45, -3.55, 2.2, 0.69);
    card("lampupabrik", 256, 256, glow("255,222,150", 0.8), C - 0.6, 2.1, -3.2, 1.2, 1.2, true);
  }
  if (["tidur", "pulang"].includes(id)) card("lampukamar", 256, 256, glow("190,210,255", 0.3), A + 0.7, 1.55, -2.9, 1.6, 1.6, true);
  return out;
};
