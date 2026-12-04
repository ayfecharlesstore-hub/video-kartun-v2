// "Jangan Panggil Aku Bapak": tokoh dan benda per waktu (kartu 2D). Gerak: idle, blinkAt, walk, talkAt, nod.
import { Pen, bodyFront, fxContact, Outfit, FrontOpts } from "../bridge/toon";
import type { Place, FxPlace } from "../bridge/cast";
import { idle, blinkAt, talkAt, nod, walk, ease, ramp } from "../../kit/motion";
import { shotAt, SAY, JALAN, KULI, OXA, OXB, OXC, Cam } from "./story";

export const AKU: Outfit = { jacket: "#f4f1ea", pants: "#c0343c", boots: "#2a2420", shorts: "#c0343c", tie: "#c0343c", hat: "cap", cap: "#c0343c", skin: "#e6b085", build: "kid" };
export const SINTA: Outfit = { jacket: "#f4f1ea", pants: "#c0343c", boots: "#2a2420", dress: "#c0343c", hat: "keriting", hair: "#5a321e", glasses: "#2f5fa0", skin: "#f5c9a0", build: "kid" };
export const BAPAK: Outfit = { jacket: "#5f7f96", pants: "#4a4238", boots: "#5a3b2a", hat: "hair", hair: "#1e1816", moustache: "#241a14", beard: "#4a4240", towel: "#e8b83c", skin: "#b87d52" };
export const JURAGAN: Outfit = { jacket: "#7a3f6a", pants: "#2f2c3a", boots: "#1e1a1a", hat: "peci", cap: "#1f1f24", moustache: "#1e1814", buttons: "#e8c45a", sash: "#e8c45a", skin: "#d9a070", build: "stout" };
export const IBU: Outfit = { jacket: "#d9783a", pants: "#4a3d36", boots: "#3a2a22", dress: "#3f8a6a", pattern: "#f0e6cc", hat: "kerudung", cap: "#c25a7a", apron: "#e8d29a", skin: "#c99067", build: "stout" };

const SU = 0.00216;
export type Person = Place & { alpha?: number };
export type Stage = { places: Person[]; ghost: Person | null; fx: FxPlace[] };
const q = (v: number, n = 100) => Math.round(v * n) / n;
const key = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

const res = (cam: Cam, x: number, y: number, z: number): [number, number, number] => {
  const d = Math.hypot(cam.p[0] - x, cam.p[1] - y - 1.2, cam.p[2] - z);
  const ppu = (SU * 1920) / (2 * d * Math.tan((cam.fov * Math.PI) / 360));
  const k = Math.max(1, Math.min(3, Math.ceil(ppu * 0.75 * 2) / 2));
  return [600 * k, 1000 * k, k];
};
const person = (cam: Cam, who: string, o: Outfit, x: number, z: number, fo: FrontOpts, seed: number, t: number, y = 0): Person => {
  const id = idle(t, seed);
  const opts: FrontOpts = { mode: "stand", seed, light: -Math.PI * 0.3, ...fo, tilt: id.tilt * 0.4 + (fo.tilt ?? 0), headTilt: id.headTilt + (fo.headTilt ?? 0), blink: blinkAt(t, seed) };
  const yy = y + id.bob * 1.6, size = res(cam, x, yy, z);
  return { key: `${who}|${o.tears ? "t" : ""}|${size[2]}|${key(opts)}`, draw: (p: Pen) => bodyFront(p, o, opts), x, y: yy, z, size };
};
const say = (t: number, k: string, open: FrontOpts["expr"], shut: FrontOpts["expr"]) => talkAt(t, SAY[k].map(([s, e]) => ({ s, e })), open, shut, 6);

// ---------------- kartu gambar ----------------
/** karung beras (320 x 240) */
const karung = (p: Pen) => {
  const g = p.g; g.lineJoin = "round";
  const bag = new Path2D("M40 70 C60 34 120 30 170 34 C240 30 288 46 292 84 C306 128 300 178 276 204 C220 226 100 228 46 206 C20 170 24 112 40 70 Z");
  g.strokeStyle = "#241726"; g.lineWidth = 16; g.stroke(bag); g.fillStyle = "#e6d6ac"; g.fill(bag);
  g.save(); g.clip(bag); g.fillStyle = "rgba(120,90,40,.22)"; g.fillRect(0, 150, 320, 90);
  g.strokeStyle = "rgba(120,90,40,.35)"; g.lineWidth = 3; for (let x = 40; x < 300; x += 24) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 8, 220); g.stroke(); }
  g.restore();
  g.fillStyle = "#2f6f4a"; g.font = "900 52px 'DejaVu Sans',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BERAS", 164, 112);
  g.font = "700 30px 'DejaVu Sans',sans-serif"; g.fillText("50 KG", 164, 158);
  g.strokeStyle = "#8a5a34"; g.lineWidth = 9; g.beginPath(); g.moveTo(46, 64); g.lineTo(18, 40); g.moveTo(46, 64); g.lineTo(20, 84); g.stroke();
};
const papan = (judul: string, sub: string, warna: string) => (p: Pen) => {
  const g = p.g; g.fillStyle = "#241726"; g.fillRect(0, 0, 640, 200); g.fillStyle = warna; g.fillRect(12, 12, 616, 176);
  g.fillStyle = "#f6efd6"; g.font = "900 82px 'Arial Black','DejaVu Sans',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(judul, 320, 82, 580); g.font = "700 36px 'DejaVu Sans',sans-serif"; g.fillStyle = "#ffd84a"; g.fillText(sub, 320, 154, 580);
};
const glow = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,236,180,.55)"); gr.addColorStop(0.5, "rgba(255,214,140,.22)"); gr.addColorStop(1, "rgba(255,200,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};
const contact = (x: number, y: number, z: number, w: number): FxPlace => ({ key: "c|blob|", cw: 128, ch: 128, draw: (p) => fxContact(p, "#7a6a7c"), x, y: y + 0.008, z, w, h: w * 0.45, flat: true });

// ---------------- panggung ----------------
export const stage = (t: number, cam: Cam): Stage => {
  const out: Stage = { places: [], ghost: null, fx: [] };
  const { s } = shotAt(t), id = s.id;
  const add = (p: Person, shadow = 0.7) => { out.places.push(p); out.fx.push(contact(p.x, 0, p.z, shadow)); };
  const card = (k: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false, rot = 0) =>
    out.fx.push({ key: k, cw, ch, draw, x, y, z, w, h, soft, rot });
  const sack = (x: number, y: number, z: number, rot = 0, k = 1) => card("karung", 320, 240, karung, x, y, z, 0.7 * k, 0.525 * k, false, rot);
  const A = OXA, B = OXB, C = OXC;

  // ----- lorong pasar -----
  if (id === "larang") {
    add(person(cam, "bapak", BAPAK, B + 0.32, -1.7, { expr: "nervous", poseR: "salam", facing: -1, look: -1, tilt: -7, headTilt: -5 }, 3, t));
    add(person(cam, "aku", AKU, B - 0.4, -1.5, { expr: t < 1.4 ? "smile" : "shock", facing: 1, look: 1 }, 11, t), 0.55);
    add(person(cam, "ibu", IBU, B + 1.5, -2.9, { expr: "smile", poseL: "pinggang", facing: -1, look: -1 }, 5, t));
  }
  if (id === "abang") {
    add(person(cam, "bapak", BAPAK, B + 0.38, -1.75, { expr: say(t, "abang", "whisper", "nervous"), poseR: "salam", facing: -1, look: -1, tilt: -14, headTilt: -4 }, 3, t));
    add(person(cam, "aku", AKU, B - 0.28, -1.55, { expr: "sad", facing: 1, look: 1 }, 11, t), 0.55);
  }
  if (id === "kira") {
    const w = ramp(t, 7.55, 11.4);
    add(person(cam, "aku", AKU, B - 0.47, -1.5, { expr: "sad", facing: 0, look: 0, headTilt: -5 }, 11, t), 0.55);
    add(person(cam, "bapak", BAPAK, B - 0.32 + 0.18 * w, -3.4, { mode: "stroll", phase: walk(t, 7.55, 0.5).phase, lift: 35, expr: "neutral", facing: 1, look: 1, tilt: 8 }, 3, t));
  }
  // ----- dapur rumah -----
  if (id === "rumah") {
    add(person(cam, "bapak", BAPAK, A - 0.4, -1.8, { expr: Math.floor(t * 5) % 2 ? "whisper" : "stubborn", poseL: "pinggang", poseR: "angkat", facing: t < 13.2 ? -1 : 1, look: t < 13.2 ? -1 : 1 }, 3, t));
    add(person(cam, "aku", AKU, A + 0.45, -1.2, { expr: t < 13.2 ? "smile" : "grin", poseR: "salam", facing: -1, look: -1 }, 11, t), 0.55);
  }
  if (id === "jalan") {
    const x = JALAN(t), ph = walk(t, 15.45, 0.55, 0.45).phase;
    add(person(cam, "aku", AKU, x - 0.38, -1.5, { mode: "stroll", phase: ph, lift: 55, expr: "smile", facing: 1, look: 1 }, 11, t), 0.55);
    add(person(cam, "sinta", SINTA, x + 0.38, -1.5, { mode: "stroll", phase: ph + 0.3, lift: 55, expr: t > 17.8 ? "grin" : "smile", facing: -1, look: -1 }, 7, t), 0.55);
  }
  // ----- depan gudang beras -----
  if (id === "kuli") {
    const x = KULI(t), moving = t < 24.2;
    add(person(cam, "bapak", BAPAK, x, -1.7, { mode: moving ? "stroll" : "stand", phase: walk(t, 20.45, 0.5).phase, lift: 35, expr: "pained", poseL: "angkat", facing: 1, look: 1, tilt: 13, headTilt: 12 }, 3, t));
    sack(x + 0.17, 1.46, -1.55, -0.18, 1.12); // karung menutupi wajah: identitas belum terbuka
  }
  if (id === "bentak") {
    add(person(cam, "bapak", BAPAK, C, -1.7, { expr: "pained", poseL: "angkat", facing: 1, look: 1, tilt: 13, headTilt: 12 }, 3, t));
    sack(C + 0.17, 1.46, -1.55, -0.18, 1.12);
    add(person(cam, "juragan", JURAGAN, C + 1.04, -1.7, { expr: say(t, "bos", "laugh", "stern"), poseL: "tunjuk", poseR: "pinggang", facing: -1, look: -1 }, 9, t), 0.85);
  }
  if (id === "kasihan") {
    add(person(cam, "aku", AKU, C - 2.9, -1.2, { expr: "sad", facing: 1, look: 1 }, 11, t), 0.55);
    add(person(cam, "sinta", SINTA, C - 2.2, -1.2, { expr: say(t, "sinta", "whisper", "sad"), poseL: "salam", facing: -1, look: -1, tilt: -6 }, 7, t), 0.55);
  }
  if (id === "muka") {
    const w = ease.smooth(ramp(t, 33.2, 34.2));
    add(person(cam, "bapak", BAPAK, C, -1.7, { expr: t < 33.9 ? "pained" : "sad", poseL: "angkat", facing: 0, look: 0, tilt: 8 * (1 - w), headTilt: 12 * (1 - w) }, 3, t));
    sack(C + 0.17 - 0.55 * w, 1.46 - 0.3 * w, -1.55 - 0.5 * w, -0.18 + 0.4 * w, 1.12 - 0.37 * w);
  }
  if (id === "bapak") {
    add(person(cam, "aku", AKU, C - 2.25, -1.2, { expr: "shock", facing: 0, look: 1 }, 11, t), 0.55);
  }
  if (id === "tunduk") {
    const down = ease.smooth(ramp(t, 37.9, 39.0));
    add(person(cam, "bapak", BAPAK, C, -1.7, { expr: t < 37.9 ? "shock" : "sad", poseL: "angkat", facing: -1, look: -1, tilt: 6 * down, headTilt: 13 * down }, 3, t));
    sack(C - 0.38, 1.16, -2.05, 0.22, 0.75);
  }
  if (id === "ngerti") {
    add(person(cam, "aku", AKU, C - 2.25, -1.2, { expr: t < 42.7 ? "sad" : "tender", facing: 0, look: 1, headTilt: nod(t, 42.7, 5, 1.6, 2.5) }, 11, t), 0.55);
  }
  if (id === "bukan") {
    add(person(cam, "aku", AKU, C - 1.45, -1.2, { expr: "sad", facing: 1, look: 1 }, 11, t), 0.55);
    add(person(cam, "bapak", BAPAK, C, -1.8, { expr: "sad", facing: -1, look: -1, tilt: 6, headTilt: 13 }, 3, t));
    sack(C - 0.55, 0.24, -2.1, 0, 0.9); // karung diturunkan di tanah
  }
  if (id === "takut") {
    add(person(cam, "bapak", BAPAK, C, -1.7, { expr: "sad", poseR: "salam", facing: -1, look: -1, headTilt: 10 }, 3, t));
  }
  if (id === "teriak") {
    add(person(cam, "aku", AKU, C - 1.7, -1.2, { expr: t < 52.3 ? "laugh" : "grin", armL: [222, 600], armR: [378, 600], facing: 1, look: 1 }, 11, t), 0.55);
  }
  if (id === "menoleh") {
    const turn = t > 54.4;
    add(person(cam, "bapak", BAPAK, C + 0.2, -1.8, { expr: "shock", facing: -1, look: -1 }, 3, t));
    add(person(cam, "aku", AKU, C - 0.45, -0.9, { expr: "grin", poseR: "tunjuk", facing: 1, look: 1 }, 11, t), 0.55);
    add(person(cam, "sinta", SINTA, C - 1.1, -1.4, { expr: "shock", facing: 1, look: 1 }, 7, t), 0.55);
    add(person(cam, "juragan", JURAGAN, C + 0.95, -2.5, { expr: turn ? "shock" : "stern", facing: turn ? -1 : 1, look: turn ? -1 : 1 }, 9, t), 0.85);
    add(person(cam, "ibu", IBU, C - 0.6, -3.2, { expr: turn ? "shock" : "neutral", facing: turn ? 1 : -1, look: turn ? 1 : -1 }, 5, t));
  }
  if (id === "bangga") {
    add(person(cam, "sinta", SINTA, C - 1.28, -1.4, { expr: t > 59.3 ? "grin" : "shock", facing: 1, look: 1 }, 7, t), 0.55);
    add(person(cam, "aku", AKU, C - 0.65, -1.1, { expr: say(t, "bangga", "grin", "proud"), poseR: "tunjuk", poseL: "pinggang", facing: -1, look: -1 }, 11, t), 0.55);
    add(person(cam, "bapak", BAPAK, C - 0.05, -1.8, { expr: t > 59.3 ? "tender" : "shock", facing: -1, look: -1 }, 3, t));
  }
  if (id === "kelilipan") {
    const wipe = ease.smooth(ramp(t, 61.8, 62.5));
    add(person(cam, "bapak", { ...BAPAK, tears: true }, C, -1.7, { expr: t < 63.2 ? "relief" : "tender", armR: [400 - 28 * wipe + 5 * Math.sin(t * 9), 520 - 180 * wipe], facing: 0, look: 0, headTilt: 3 }, 3, t));
  }
  if (id === "akhir") {
    card("glow", 256, 256, glow, C - 0.1, 0.9, -2.1, 2.6, 2.6, true);
    add(person(cam, "bapak", { ...BAPAK, tears: true }, C + 0.12, -1.75, { expr: "smile_closed", armL: [170, 540], facing: -1, look: -1, tilt: -6, headTilt: -5 }, 3, t));
    add(person(cam, "aku", AKU, C - 0.5, -1.55, { expr: "smile_closed", poseR: "peluk", facing: 1, look: 1, tilt: 6, headTilt: 5 }, 11, t), 0.55);
  }

  // papan nama
  if (s.t >= 20.4) card("papanGudang", 640, 200, papan("GUDANG BERAS", "HAJI MAMAT", "#2f6f4a"), C + 0.1, 2.55, -3.55, 2.4, 0.75);
  else if (id !== "rumah" && id !== "larang" && id !== "abang") card("papanPasar", 640, 200, papan("PASAR PAGI", "SAYUR  •  IKAN  •  BUMBU", "#b8453c"), B - 0.2, 2.65, -3.55, 2.4, 0.75);
  return out;
};
