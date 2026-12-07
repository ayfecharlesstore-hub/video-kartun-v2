// "Tukang Pos Itu Mengantar Surat ke Pohon Mangga". Satuan meter, waktu detik.
import { beat, emph, nod, step, talkEnv } from './motion.js';
export const MODEL3D = true;
export const FPS = 30, SECONDS = 72.2, TOTAL = 2166, ROOM = 200;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const q = (x, n = 100) => Math.round(x * n) / n;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const S = (id, t, light) => ({ id, t, light });
export const SHOTS = [
  S("hook", 0, "sore"), S("nama", 5.2, "sore"), S("bisik", 14.7, "sore"), S("tanya", 20.6, "sore"), S("jawab", 27.2, "sore"),
  S("lubang", 35.7, "sore"), S("sedih", 40.6, "senja"), S("terdiam", 49.5, "senja"), S("datang", 53.2, "senja"),
  S("buka", 57.2, "senja"), S("komen", 63.4, "senja"), S("cta", 68.4, "senja"),
];
export const shotAt = (t) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t - 1e-4) i++; return { s: SHOTS[i], end: i + 1 < SHOTS.length ? SHOTS[i + 1].t : SECONDS }; };
export const flagsAt = (t) => ({});
const blink = (t, seed) => { const f = Math.floor(t * 30), per = 70 + (seed * 17) % 41, ph = (f + seed * 13) % per; return ph < 3; };
const talk = talkEnv;
const SEED = { hasan: 7, aku: 5, pemuda: 3, ibuT: 11, bapakT: 13 };
export const DECK = 0.05;
export const TX = 2.4, TZ = -0.2;                 // pohon mangga
export const HOLE = { x: TX, y: 1.3, z: 0.1 };      // lubang di batang
export const HX = 1.3, HZ = 0.7;                  // posisi Pak Hasan di pohon

const pemudaAt = (t) => ({ x: step(t, 53.6, 56.4, -7.5, 3.0), walking: t > 53.6 && t < 56.4 });

export const actorsAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  const A = (who, x, z, o) => { const seed = SEED[who]; out.push({ who, x: q(x, 1000), y: DECK, gy: DECK, z, expr: "neutral", pose: "hang", facing: 1, look: 1, tilt: 0, headTilt: q(1.4 * Math.sin(t * 1.1 + seed), 2), blink: blink(t, seed), bob: 0.004 * Math.sin(t * 3 + seed), seed, ...o }); };
  const H = (o = {}, x = HX, z = HZ) => A("hasan", x, z, { expr: "smile", ...o });
  const K = (o = {}, x = -0.1, z = 1.2) => A("aku", x, z, { facing: 1, look: 1, ...o });
  if (id === "hook") H({ pose: beat(t, [[0.4, 1.8, "pegang"], [1.8, 3.6, "tunjuk"]]), prop: t >= 0.4 && t < 1.8 ? "surat" : undefined, expr: talk(t, 0.5, 3.6, "smile", "neutral"), say: [0.5, 3.6], shake: emph(t, 0.5, 3.6, 1.8), headTilt: q(nod(t, 3.2, 4.6, "angguk"), 2) });
  if (id === "nama") {
    const k = ramp(t, 5.6, 9.0), x = step(t, 5.6, 9.0, -2.4, HX);
    H({ pose: beat(t, [[9.0, 11.2, "tunjuk"], [11.2, 13.4, "pegang"]]), prop: t >= 11.2 && t < 13.0 ? "surat" : undefined, walk: k > 0 && k < 1 ? q((t * 1.4) % 1, 20) || 0.01 : 0, facing: 1, look: 1, shake: emph(t, 5.6, 8.0, 1.5), expr: talk(t, 5.4, 8.7, "smile", "neutral"), say: [5.4, 8.7] }, x);
  }
  if (id === "bisik") {
    H({ pose: "hang", expr: "wistful", facing: 1, look: 1, headTilt: q(nod(t, 17.2, 19.0, "geleng"), 2) });
    const k = ramp(t, 14.7, 20.5), x1 = -4.6 + 8.2 * k;
    A("bapakT", x1, 2.4, { look: -1, expr: talk(t, 15.0, 18.2, "whisper", "stern"), say: [15.0, 18.2], walk: q((t * 1.5) % 1, 20) || 0.01, headTilt: -5 });
    A("ibuT", x1 - 0.95, 2.5, { look: -1, expr: "shock", walk: q((t * 1.5 + 0.5) % 1, 20) || 0.01, headTilt: 5 });
  }
  if (id === "tanya") {
    const x = step(t, 20.6, 22.4, 2.9, 0.1);
    H({ expr: "neutral", pose: beat(t, [[22.4, 24.8, "dada"]]), facing: -1, look: -1 });
    K({ expr: talk(t, 22.8, 25.6, "smile", "neutral"), say: [22.8, 25.6], pose: beat(t, [[23.2, 25.4, "tunjuk"]]), shake: emph(t, 23.2, 25.4, 2), walk: t < 22.4 ? (q((t * 1.5) % 1, 20) || 0.01) : 0, headTilt: q(nod(t, 25.0, 26.2, "angguk") * 0.6, 2) }, x, 1.2);
  }
  if (id === "jawab") { H({ expr: talk(t, 27.5, 34.0, "smile", "tender"), say: [27.5, 34.0], pose: beat(t, [[30.5, 32.6, "tunjuk"], [32.8, 34.6, "dada"]]), shake: emph(t, 30.5, 34.0, 2.2), facing: -1, look: -1, headTilt: q(nod(t, 28.0, 29.4, "angguk"), 2) }); K({ expr: "neutral", facing: 1, look: 1 }, 0.1, 1.2); }
  if (id === "lubang") { H({ expr: "tender", facing: 1, look: 1 }); K({ expr: t < 37.4 ? "shock" : "wistful", pose: beat(t, [[36.0, 37.6, "dada"]]), facing: 1, look: 1, headTilt: 4 }, 0.1, 1.2); }
  if (id === "sedih") H({ expr: talk(t, 40.8, 48.0, "wistful", "tender"), say: [40.8, 48.0], pose: beat(t, [[41.0, 43.0, "dada"], [44.0, 45.8, "perut"]]), shake: emph(t, 41.0, 47.6, 1.6), facing: 0, look: 0, headTilt: q(4 + nod(t, 45.4, 47.4, "geleng") * 0.5, 2) });
  if (id === "terdiam") { K({ expr: "tender", facing: 0, look: 0, headTilt: 4, pose: beat(t, [[50.6, 52.6, "dada"]]) }, 0.1, 1.2); H({ expr: "wistful", facing: 0, look: 0, headTilt: -3, pose: "hang" }, 1.3, 0.7); }
  if (id === "datang") {
    const d = pemudaAt(t); A("pemuda", d.x, 1.3, { facing: 1, look: 1, expr: d.walking ? "neutral" : "shock", walk: d.walking ? q((t * 1.6) % 1, 20) || 0.01 : 0 });
    K({ expr: "tender", facing: 1, look: 1 }, 0.1, 1.2); H({ expr: "wistful", facing: 1, look: 1 }, 1.3, 0.7);
  }
  if (id === "buka") A("pemuda", 3.0, 1.3, { facing: 0, look: 0, expr: t > 58.2 ? "tender" : "shock", pose: beat(t, [[57.8, 60.8, "tunjuk"]]), headTilt: q(3 + nod(t, 60.4, 62.0, "angguk") * 0.6, 2), shake: emph(t, 57.8, 61, 1.2) });
  if (id === "komen") { K({ facing: 0, look: 0, expr: "smile", headTilt: 3, pose: beat(t, [[65.0, 67.0, "tunjuk"]]) }, -1.0, 0.3); H({ facing: 0, look: 0, expr: talk(t, 63.9, 67.2, "smile", "grin"), say: [63.9, 67.2] }, 0.0, 0.3); A("pemuda", 1.0, 0.3, { facing: 0, look: 0, expr: "tender", headTilt: -3 }); }
  if (id === "cta") { K({ facing: 0, look: 0, expr: "grin", pose: Math.floor(t * 2.2) % 2 ? "dadah" : "hang" }, -1.0, 0.3); H({ facing: 0, look: 0, expr: "grin", pose: Math.floor(t * 2.2 + 0.5) % 2 ? "dadah" : "hang" }, 0.0, 0.3); A("pemuda", 1.0, 0.3, { facing: 0, look: 0, expr: "smile", pose: Math.floor(t * 2.2 + 1) % 2 ? "dadah" : "hang" }); }
  return out;
};

// ---------------- dunia ----------------
export const buildWorld = (api) => {
  const { box, cyl, ball, cone, roof, flat } = api;
  const base = api.group("base");
  flat(base, "#86a04a", -300, 300, -112, 40, 0.0, null).userData.ndSkip = true;
  box(base, "#b59a6a", -16, 16, 0.0, DECK, -1.4, 6);                                    // jalan kampung
  box(base, "#a08858", -16, 16, 0.0, DECK + 0.015, 5.4, 6.0);
  // rumah kosong: dinding pudar, jendela tertutup, pintu terkunci, atap berlumut, pagar rendah
  box(base, "#cbbd9c", -4.6, 1.6, 0.0, 3.0, -7.0, -3.2, "plaster");
  roof(base, "#7a5a44", -1.5, 3.0, -5.1, 6.9, 1.2, 4.6);
  box(base, "#5a4028", -2.0, -1.0, 0.0, 2.1, -3.2, -3.14);                               // pintu
  box(base, "#3a2c20", -4.2, -3.0, 1.1, 2.1, -3.2, -3.14); box(base, "#3a2c20", 0.1, 1.3, 1.1, 2.1, -3.2, -3.14);
  box(base, "#a89878", -5.0, 1.8, 0.0, 0.5, -2.7, -2.6);                                 // pagar rendah
  for (let x = -5; x <= 1.7; x += 0.8) box(base, "#a89878", x, x + 0.1, 0.0, 0.8, -2.72, -2.58);
  for (const [x, z, s] of [[-4.6, -2.4, 0.7], [1.3, -2.3, 0.6], [-3.1, -2.1, 0.5]]) ball(base, "#5a8a3a", x, 0.35, z, s, s * 0.7, s);
  // pohon mangga: batang, lubang, tajuk, buah
  cyl(base, "#6a4a32", TX, 1.5, TZ, 0.26, 0.38, 3.0);
  ball(base, "#1c1410", HOLE.x, HOLE.y, HOLE.z, 0.14, 0.22, 0.05);
  ball(base, "#3d6a2c", TX, 3.9, TZ, 2.4, 1.5, 2.2); ball(base, "#4a7a34", TX + 1.3, 3.5, TZ - 0.3, 1.7, 1.1, 1.6); ball(base, "#35602a", TX - 1.3, 3.4, TZ - 0.2, 1.6, 1.0, 1.5);
  for (const [x, y, z] of [[TX + 0.6, 2.9, 0.5], [TX - 0.8, 3.0, 0.3], [TX + 1.6, 3.0, -0.2]]) { cyl(base, "#5a4a30", x, y + 0.2, z, 0.01, 0.01, 0.4); ball(base, "#e8a430", x, y, z, 0.15, 0.2, 0.15); }
  // tiang listrik, kebun, bangunan jauh
  cyl(base, "#6a5a48", 7.5, 3.0, -1.0, 0.09, 0.11, 6.0); box(base, "#6a5a48", 6.6, 8.4, 5.7, 5.8, -1.05, -0.95);
  for (const [x, z, h] of [[10.5, -4.5, 3.4], [-12.5, -5.5, 3.0]]) { cyl(base, "#6a4a32", x, h / 2, z, 0.2, 0.3, h); ball(base, "#46763a", x, h + 0.8, z, 1.9, 1.2, 1.8); }
  const rumah = (x, z, w, wall, atap) => { box(base, wall, x - w / 2, x + w / 2, 0.0, 2.8, z - 2, z + 2, "plaster"); roof(base, atap, x, 2.8, z, w + 0.6, 1.0, 4.6); box(base, "#a9c0c8", x - 0.6, x + 0.6, 1.0, 1.9, z + 2.0, z + 2.04); };
  rumah(10, -9, 5, "#d9b58a", "#8a4a34"); rumah(17, -10, 5, "#a9c0c8", "#6a4a40"); rumah(-14, -10, 5, "#d8c9a6", "#8a4a34");
  for (const [x, z, rx, ry, c] of [[-80, -140, 70, 22, "#5f7a68"], [60, -160, 90, 26, "#6a8472"], [10, -200, 80, 18, "#7a9482"]]) ball(base, c, x, 0, z, rx, ry, rx * 0.5);
};

// ---------------- benda 2D ----------------
export const fxAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  // surat yang sedang diselipkan ke lubang (hook, nama)
  const slip = (t0, t1) => { if (t >= t0 && t <= t1) { const k = smooth((t - t0) / (t1 - t0)); out.push({ kind: "surat", x: HX + 0.4 + (HOLE.x - HX - 0.45) * k, y: 1.55 - 0.22 * k, z: 0.85 - 0.7 * k, w: 0.3, h: 0.2, a: 1 }); } };
  slip(2.0, 3.4); slip(12.2, 13.2);
  // surat menjulur dari lubang (menumpuk)
  const letters = [[-0.07, 0.1, 0.25, 0.18, 0.0, 0], [0.05, 0.16, 0.26, 0.17, 0.5, 1], [-0.02, 0.22, 0.24, 0.16, 1.0, 0], [0.09, 0.05, 0.22, 0.15, 1.5, 1]];
  letters.forEach(([dx, dy, w, h, ph, a], i) => out.push({ kind: "surat", x: HOLE.x + dx, y: HOLE.y + dy, z: HOLE.z + 0.12 + i * 0.005, w, h, a, r: 0.12 * Math.sin(t * 0.8 + ph) }));
  if (id === "datang" || id === "buka") { const d = id === "datang" ? pemudaAt(t).x : 3.0; out.push({ kind: "koper", x: d - 0.6, y: 0.42, z: 1.35, w: 0.5, h: 0.7 }); }
  if (id === "buka" && t > 59.4) for (let i = 0; i < 4; i++) { const k = ramp(t, 59.4 + i * 0.35, 61.4 + i * 0.35); if (k > 0 && k < 1) out.push({ kind: "surat", x: HOLE.x + 0.4 - 0.9 * k + i * 0.15, y: HOLE.y - 0.3 - 0.8 * k * k, z: 0.5 + 0.5 * k, w: 0.28, h: 0.19, a: i % 2, r: 0.9 * k }); }
  const pop = (kind, t0, x, y, sz) => {
    if (t < t0) return;
    const k = clamp((t - t0) / 0.38), s = (k < 1 ? 1 + 0.7 * Math.sin(k * Math.PI) * (1 - k * 0.2) : 1) * clamp(k * 3) * (1 + 0.035 * Math.sin((t - t0) * 6));
    out.push({ kind: "ikon", lapis: kind, x, y: y + 0.06 * Math.sin((t - t0) * 4), z: 0.9, w: sz * s, h: sz * s });
  };
  if (id === "komen") pop("komentar", 64.3, 0.0, 2.75, 0.8);
  if (id === "cta") { pop("hati", 68.6, -0.8, 3.1, 0.7); pop("lonceng", 69.5, 0.0, 3.1, 0.7); pop("tambah", 70.4, 0.8, 3.1, 0.7); }
  return out;
};

export const drawFx = (p, f) => {
  const g = p.g; g.lineJoin = "round"; g.lineCap = "round"; const INK = "#241726";
  const path = (d, fill, lw = 8) => { const P = new Path2D(d); g.fillStyle = fill; g.fill(P); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(P); };
  if (f.kind === "surat") { g.save(); g.translate(128, 80); g.rotate(f.r || 0); g.translate(-128, -80); path("M 24 20 L 232 20 L 232 140 L 24 140 Z", f.a ? "#f4ecd0" : "#fffaf0", 8); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(24, 20); g.lineTo(128, 88); g.lineTo(232, 20); g.stroke(); if (f.a) { g.fillStyle = "#d8484a"; g.fillRect(190, 96, 30, 30); } g.restore(); }
  if (f.kind === "koper") { path("M 20 70 L 108 70 L 108 232 L 20 232 Z", "#a8543a", 7); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(48, 70); g.lineTo(48, 40); g.lineTo(80, 40); g.lineTo(80, 70); g.moveTo(64, 70); g.lineTo(64, 232); g.stroke(); g.strokeStyle = "#e8c070"; g.lineWidth = 5; g.beginPath(); g.moveTo(26, 120); g.lineTo(102, 120); g.moveTo(26, 190); g.lineTo(102, 190); g.stroke(); }
  if (f.kind === "ikon") {
    const k = f.lapis;
    if (k === "hati") path("M 128 226 C 20 150 14 70 64 46 C 98 32 120 52 128 74 C 136 52 158 32 192 46 C 242 70 236 150 128 226 Z", "#ee3f5a", 12);
    if (k === "lonceng") { path("M 128 26 C 76 26 62 84 62 130 C 62 166 40 178 40 196 L 216 196 C 216 178 194 166 194 130 C 194 84 180 26 128 26 Z", "#ffcf3a", 12); path("M 100 206 Q 128 244 156 206 Z", "#ffcf3a", 10); }
    if (k === "tambah") { g.fillStyle = "#3aa8ee"; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 26; g.beginPath(); g.moveTo(128, 68); g.lineTo(128, 188); g.moveTo(68, 128); g.lineTo(188, 128); g.stroke(); }
    if (k === "komentar") { path("M 24 36 L 232 36 Q 244 36 244 48 L 244 162 Q 244 174 232 174 L 120 174 L 70 224 L 74 174 L 24 174 Q 12 174 12 162 L 12 48 Q 12 36 24 36 Z", "#ffffff", 12); g.fillStyle = INK; for (const x of [72, 128, 184]) { g.beginPath(); g.arc(x, 105, 15, 0, 7); g.fill(); } }
  }
};
export const FXSIZE = { surat: [256, 160], koper: [128, 256], ikon: [256, 256] };

/** benda di tangan, satuan desain kartu 600 x 1000 */
export const drawProp = (p, kind, hx, hy, dir, a) => {
  const g = p.g, INK = "#241726"; g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = INK; g.translate(hx, hy);
  if (kind === "surat") { g.lineWidth = 7; g.fillStyle = "#fffaf0"; g.fillRect(-70, -45, 140, 90); g.strokeRect(-70, -45, 140, 90); g.beginPath(); g.moveTo(-70, -45); g.lineTo(0, 8); g.lineTo(70, -45); g.stroke(); g.fillStyle = "#d8484a"; g.fillRect(36, 12, 22, 22); }
  g.restore();
};
