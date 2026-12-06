// "Nelayan Itu Memberi Makan Perahu Tetangga". Satuan meter, waktu detik.
export const FPS = 30, SECONDS = 75.5, TOTAL = 2265, ROOM = 200;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const q = (x, n = 100) => Math.round(x * n) / n;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const S = (id, t, light) => ({ id, t, light });
export const SHOTS = [
  S("buka", 0, "subuh"), S("bukan", 3.8, "subuh"), S("perahu", 5.4, "subuh"), S("aku", 9.3, "subuh"), S("tanya", 13.6, "subuh"),
  S("senyum", 17.2, "subuh"), S("tawa", 19.9, "subuh"), S("melaut", 21.2, "siang"), S("badai", 23.8, "mendung"),
  S("lampu", 28.5, "malam"), S("darto", 32.4, "malam"), S("pulang", 34.9, "malam"), S("sahabat", 37.7, "malam"),
  S("kembali", 41.3, "kenang"), S("sarapan", 45.0, "malam"), S("terdiam", 50.7, "malam"), S("esok", 55.5, "subuh"),
  S("daun", 58.9, "subuh"), S("darto2", 62.7, "subuh"), S("tanya2", 66.0, "subuh"), S("cta1", 69.2, "subuh"), S("cta2", 71.3, "subuh"),
];
export const shotAt = (t) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t - 1e-4) i++; return { s: SHOTS[i], end: i + 1 < SHOTS.length ? SHOTS[i + 1].t : SECONDS }; };
export const flagsAt = (t) => ({ karang: shotAt(t).s.id === "badai" });
const blink = (t, seed) => { const f = Math.floor(t * 30), per = 70 + (seed * 17) % 41, ph = (f + seed * 13) % per; return ph < 3; };
const talk = (t, a, b, open, shut) => (t >= a && t <= b && Math.floor((t - a) * 6) % 2 === 0 ? open : shut);
const SEED = { darto: 7, aku: 5, teman: 3 };
export const DECK = 0.6;               // tinggi lantai dermaga
export const BOW = { x: 3.75, y: 1.1, z: -1.45 }; // haluan perahu karam (tempat nasi)
export const DX = 3.9, DZ = -0.5, AX = 2.7, AZ = 0.1;

// posisi perahu aku (papan 2D) menurut waktu
export const perahuAt = (t) => {
  const id = shotAt(t).s.id;
  if (["aku", "tanya", "senyum", "tawa"].includes(id)) return { x: 0.3, z: -1.7, v: 0, aku: false };
  if (id === "melaut") { const k = smooth(ramp(t, 21.2, 23.8)); return { x: -2.4 - 6 * k, z: -3 - 6 * k, v: Math.round(2 * Math.sin(t * 2)), aku: true }; }
  if (id === "badai") { const s = Math.sin(t * 2.6) * 3 + Math.sin(t * 5.1) * 1.2; return { x: -2.2, z: -5.6, v: Math.round(s * 1.6), aku: true }; }
  if (id === "lampu") return { x: -5.5 + 0.4 * ramp(t, 28.5, 32.4), z: -9, v: 1, aku: true };
  if (id === "pulang") { const k = smooth(ramp(t, 34.9, 37.5)); return { x: -5 + 6 * k, z: -9 + 6.4 * k, v: Math.round(1.5 * Math.sin(t * 2.2)), aku: true }; }
  if (id === "kembali") { const k = smooth(ramp(t, 41.5, 44.9)); return { x: -1 - 6 * k, z: -4 - 10 * k, v: 1, aku: false, teman: true }; }
  return null;
};

export const actorsAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  const A = (who, x, z, o) => { const seed = SEED[who]; out.push({ who, x: q(x, 1000), y: DECK, gy: DECK, z, expr: "neutral", pose: "hang", facing: 0, look: 0, tilt: 0, headTilt: q(1.4 * Math.sin(t * 1.1 + seed), 2), blink: blink(t, seed), bob: 0.004 * Math.sin(t * 3 + seed), seed, ...o }); };
  const D = (o = {}, x = DX, z = DZ) => A("darto", x, z, { facing: 1, look: 1, ...o });
  const K = (o = {}, x = AX, z = AZ) => A("aku", x, z, { facing: 1, look: 1, ...o });
  if (id === "buka") { const k = ramp(t, 0.1, 3.8); A("darto", -2.2 + 3.8 * k, -0.2, { facing: 1, look: 1, pose: "pegang", prop: "nasi", expr: "neutral", walk: k > 0 && k < 1 ? q((t * 1.7) % 1, 20) : 0 }); }
  if (id === "bukan") A("darto", 1.6, -0.2, { facing: 0, look: 0, pose: "pegang", prop: "nasi", expr: t > 4.4 ? "wistful" : "neutral", headTilt: 4 });
  if (id === "aku") { D({ pose: t < 11.4 ? "pegang" : "hang", prop: t < 11.4 ? "nasi" : undefined, expr: "smile_closed", facing: 1, look: 1 }); K({ expr: talk(t, 12.0, 13.4, "smile", "stern"), look: 1 }); }
  if (id === "tanya") { D({ expr: "smile_closed", look: 1 }); K({ pose: "tunjuk", expr: talk(t, 14.0, 17.0, "grin", "smile"), tilt: 3 }); }
  if (id === "senyum") D({ pose: "hang", facing: 0, look: 0, expr: "smile_closed", tilt: -2 });
  if (id === "tawa") K({ pose: "perut", expr: "laugh", facing: 0, look: 0, tilt: q(5 * Math.sin(t * 8), 1), headTilt: -6, bob: q(Math.abs(Math.sin(t * 10)) * 0.04, 1000) }, AX, 0.1);
  const pa = perahuAt(t);
  if (pa && pa.aku) A("aku", pa.x, pa.z + 0.12, { y: 0.3, gy: 0.3, pose: id === "badai" ? "pegang" : "hang", facing: id === "melaut" ? -1 : 1, look: id === "melaut" ? -1 : 1, expr: id === "badai" ? (t > 26.2 ? "nervous" : "shock") : id === "pulang" ? "wistful" : "smile", tilt: pa.v * 1.6, blink: 0, bob: 0.01 * Math.sin(t * 2.4) });
  if (pa && pa.teman) A("teman", pa.x, pa.z + 0.12, { y: 0.3, gy: 0.3, facing: -1, look: -1, expr: "smile", tilt: pa.v });
  if (id === "darto") D({ pose: "dada", prop: "lentera", expr: "tender", headTilt: 3, look: 1 }, 3.7, -0.4);
  if (id === "sahabat") { D({ expr: talk(t, 38.9, 40.6, "whisper", "sad"), look: -1, facing: -1, headTilt: 4 }); K({ expr: "wistful", look: 1, facing: 1 }); }
  if (id === "sarapan") D({ pose: "pegang", prop: "nasi", expr: t > 49.0 ? "sad" : "wistful", facing: 0, look: 0, headTilt: 4 }, 3.9, -0.4);
  if (id === "terdiam") { const f = t > 52.6; D({ expr: "tender", look: -1, facing: -1 }, 4.6, -0.5); K({ pose: f ? "pegang" : "hang", prop: f && t < 54.6 ? "ikan" : undefined, expr: "sad", look: 1 }, 3.4, -0.3); }
  if (id === "esok") { /* haluan kosong, belum ada orang */ }
  if (id === "darto2") D({ pose: "hang", expr: t > 64.2 ? "smile" : "tender", facing: 0, look: t > 64.2 ? 0 : 1, headTilt: t > 64.2 ? 0 : 6 }, 3.9, -0.4);
  if (id === "cta1" || id === "cta2") { D({ facing: 0, look: 0, expr: "smile" }, 3.7, -0.3); K({ facing: 0, look: 0, expr: "grin", pose: Math.floor(t * 2.2) % 2 ? "dadah" : "hang" }, 2.5, -0.1); }
  return out;
};

// ---------------- dunia ----------------
export const buildWorld = (api) => {
  const { box, cyl, ball, roof, flat } = api;
  const base = api.group("base");
  flat(base, "#d9c79a", -60, -6, -8, 14, 0.0, "dirt");           // pantai
  box(base, "#8a6a44", -6.2, 5.6, 0.5, 0.6, -0.85, 0.85);        // lantai dermaga
  flat(base, "#9a7a52", -6.2, 5.6, -0.85, 0.85, 0.601, "plank");
  for (let x = -6; x <= 5.4; x += 1.4) for (const z of [-0.78, 0.78]) cyl(base, "#5a4028", x, 0.0, z, 0.1, 0.1, 1.3);
  for (let x = -5.9; x <= 5.5; x += 1.4) box(base, "#6a4a30", x, x + 0.06, 0.2, 0.5, -0.9, 0.9);
  cyl(base, "#6a4a30", 5.5, 1.0, 0.7, 0.07, 0.07, 1.0); cyl(base, "#6a4a30", 5.5, 1.0, -0.7, 0.07, 0.07, 1.0);
  // perahu karam: lambung setengah tenggelam, miring, berlumut
  const KB = { x: 3.0, z: -1.55 };
  ball(base, "#3f6f82", KB.x, 0.38, KB.z, 1.55, 0.5, 0.62, 0, 0.26);
  ball(base, "#8a6a48", KB.x, 0.64, KB.z + 0.05, 1.5, 0.12, 0.64, 0, 0.26); box(base, "#5a4028", KB.x + 1.2, KB.x + 1.32, 0.7, 1.15, KB.z - 0.08, KB.z + 0.08); for (const dx of [-1.0, -0.4, 0.2, 0.8]) box(base, "#2a3a44", KB.x + dx, KB.x + dx + 0.07, 0.3, 0.7, KB.z + 0.58, KB.z + 0.62);
  for (const [dx, s] of [[-0.9, 0.3], [-0.3, 0.22], [0.5, 0.26], [1.0, 0.2]]) ball(base, "#5f8a4a", KB.x + dx, 0.5, KB.z + 0.5, s, 0.07, 0.12);
  box(base, "#a8794a", KB.x - 0.55, KB.x + 0.15, 0.7, 1.35, KB.z - 0.3, KB.z + 0.3);
  box(base, "#6a4a30", KB.x - 0.6, KB.x + 0.2, 1.35, 1.42, KB.z - 0.34, KB.z + 0.34);
  cyl(base, "#6a4a30", KB.x - 0.2, 1.8, KB.z, 0.04, 0.04, 2.0);
  box(base, "#c9b27a", KB.x - 0.28, KB.x - 0.12, 2.68, 2.76, KB.z - 0.06, KB.z + 0.06);
  ball(base, "#ffe9a8", KB.x - 0.2, 2.55, KB.z, 0.1, 0.12, 0.1);
  // kampung di pantai kiri
  const rumah = (x, z, w, h, wall, atap) => { for (const dx of [-w / 2 + 0.1, w / 2 - 0.1]) for (const dz of [-0.9, 0.9]) cyl(base, "#5a4028", x + dx, 0.5, z + dz, 0.07, 0.07, 1.0); box(base, "#8a6a44", x - w / 2, x + w / 2, 1.0, 1.1, z - 1.1, z + 1.1); box(base, wall, x - w / 2, x + w / 2, 1.1, 1.1 + h, z - 1.0, z + 1.0, "plaster"); roof(base, atap, x, 1.1 + h, z, w + 0.5, 1.0, 2.5); box(base, "#4a3220", x - 0.3, x + 0.3, 1.1, 2.2, z + 1.0, z + 1.04); };
  rumah(-12, -3, 3.6, 2.2, "#c9a97a", "#6a4a40"); rumah(-17.5, -4, 3.4, 2.2, "#a9c0c8", "#8a4a34"); rumah(-8.8, -6, 3.0, 2.1, "#d9b58a", "#5a6a7a");
  const palem = (x, z, h) => { cyl(base, "#8a6a44", x, h / 2, z, 0.12, 0.18, h); for (let i = 0; i < 6; i++) { const a = i * 1.047; ball(base, "#4f8a3c", x + Math.cos(a) * 0.9, h + 0.1, z + Math.sin(a) * 0.9, 0.9, 0.12, 0.28, -a); } };
  palem(-7.2, 2.4, 4.0); palem(-10.5, 3.2, 4.6); palem(-15, 2.0, 4.2);
  for (const [x, z, rx, ry, c] of [[-80, -140, 70, 18, "#4a6e5c"], [60, -160, 90, 22, "#56786a"], [10, -190, 70, 14, "#5f8272"]]) ball(base, c, x, -2, z, rx, ry, rx * 0.5);
  // karang untuk adegan badai
  const kr = api.group("karang");
  for (const [x, z, s] of [[-0.9, -6.4, 0.9], [0.1, -6.9, 0.7], [-1.6, -7.0, 0.6], [0.9, -6.2, 0.45]]) ball(kr, "#8c8c98", x, 0.05, z, s * 1.2, s * 0.9, s);
};

// ---------------- benda 2D ----------------
export const fxAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  const lampuNyala = t >= 29.6 && t < 41.3 || (t >= 45.0 && t < 55.5);
  if (lampuNyala) { const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 3.7); out.push({ kind: "glow", x: 2.8, y: 2.55, z: -1.45, w: 2.8 * fl, h: 2.8 * fl, a: 0.5 }); }
  const pa = perahuAt(t);
  if (pa) out.push({ kind: "perahu", v: pa.v, x: pa.x, y: pa.aku || pa.teman ? 0.42 : 0.34, z: pa.z, w: 2.8, h: 1.1 });
  if (id === "badai" && t > 26.1) out.push({ kind: "jaring", x: -1.05, y: 0.6, z: -5.95, w: 0.9, h: 0.7 });
  if (id === "terdiam" && t >= 54.5) out.push({ kind: "ikan", x: BOW.x - 0.15, y: BOW.y + 0.12, z: BOW.z + 0.1, w: 0.5, h: 0.3 });
  if (["daun", "tanya2", "darto2"].includes(id)) out.push({ kind: "daun", x: BOW.x, y: BOW.y + 0.1, z: BOW.z + 0.05, w: 0.5, h: 0.34 });
  if (id === "sarapan" || id === "sahabat" || id === "darto" || id === "terdiam" && t < 54.5) out.push({ kind: "nasiBow", x: BOW.x, y: BOW.y + 0.1, z: BOW.z + 0.05, w: 0.36, h: 0.3 });
  const pop = (kind, t0, x, y, sz) => {
    if (t < t0) return;
    const k = clamp((t - t0) / 0.38), s = (k < 1 ? 1 + 0.7 * Math.sin(k * Math.PI) * (1 - k * 0.2) : 1) * clamp(k * 3) * (1 + 0.035 * Math.sin((t - t0) * 6));
    out.push({ kind: "ikon", lapis: kind, x, y: y + 0.06 * Math.sin((t - t0) * 4), z: 0.9, w: sz * s, h: sz * s });
  };
  if (id === "tanya2") pop("tanya", 67.0, 3.8, 2.4, 0.8);
  if (id === "cta1") pop("komentar", 69.8, 3.1, 3.5, 0.95);
  if (id === "cta2") { pop("hati", 71.4, 2.2, 3.5, 0.75); pop("lonceng", 71.9, 3.1, 3.5, 0.75); pop("tambah", 73.0, 4.0, 3.5, 0.75); }
  return out;
};

export const drawFx = (p, f) => {
  const g = p.g; g.lineJoin = "round"; g.lineCap = "round"; const INK = "#241726";
  const path = (d, fill, lw = 8) => { const P = new Path2D(d); g.fillStyle = fill; g.fill(P); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(P); };
  if (f.kind === "glow") { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,226,150,${f.a})`); gr.addColorStop(0.4, `rgba(255,214,120,${f.a * 0.35})`); gr.addColorStop(1, "rgba(255,200,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  if (f.kind === "perahu") { // 560 x 220, tampak samping, miring sesuai v
    g.save(); g.translate(280, 150); g.rotate((f.v || 0) * 0.025); g.translate(-280, -150);
    path("M 20 110 Q 280 70 540 100 Q 520 190 400 200 L 140 200 Q 50 190 20 110 Z", "#c9553a", 9);
    path("M 38 120 Q 280 88 524 112 L 516 134 Q 280 112 46 142 Z", "#f6efe0", 5);
    g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(300, 100); g.lineTo(300, 14); g.stroke();
    path("M 304 20 L 304 90 L 380 90 Z", "#f1e6c8", 5);
    g.restore();
  }
  if (f.kind === "jaring") { g.strokeStyle = "#e8e2c8"; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(20 + i * 22, 20); g.lineTo(60 + i * 18, 220); g.stroke(); g.beginPath(); g.moveTo(10, 30 + i * 22); g.quadraticCurveTo(128, 60 + i * 22, 246, 30 + i * 22); g.stroke(); } }
  if (f.kind === "daun") { path("M 14 100 Q 60 20 150 30 Q 230 40 242 110 Q 160 150 80 138 Q 40 132 14 100 Z", "#6aa844", 8); g.strokeStyle = "#4a7a30"; g.lineWidth = 5; g.beginPath(); g.moveTo(50, 90); g.lineTo(220, 90); g.moveTo(128, 40); g.lineTo(128, 130); g.stroke(); }
  if (f.kind === "ikan") { path("M 20 90 Q 100 20 190 80 L 238 40 L 232 130 L 190 100 Q 100 160 20 90 Z", "#9ab8d0", 7); g.fillStyle = INK; g.beginPath(); g.arc(62, 84, 7, 0, 7); g.fill(); }
  if (f.kind === "nasiBow") { path("M 60 60 L 196 60 L 214 150 L 42 150 Z", "#c9a672", 8); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 60); g.lineTo(128, 150); g.stroke(); }
  if (f.kind === "ikon") {
    const k = f.lapis;
    if (k === "hati") path("M 128 226 C 20 150 14 70 64 46 C 98 32 120 52 128 74 C 136 52 158 32 192 46 C 242 70 236 150 128 226 Z", "#ee3f5a", 12);
    if (k === "lonceng") { path("M 128 26 C 76 26 62 84 62 130 C 62 166 40 178 40 196 L 216 196 C 216 178 194 166 194 130 C 194 84 180 26 128 26 Z", "#ffcf3a", 12); path("M 100 206 Q 128 244 156 206 Z", "#ffcf3a", 10); }
    if (k === "tambah") { g.fillStyle = "#3aa8ee"; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 26; g.beginPath(); g.moveTo(128, 68); g.lineTo(128, 188); g.moveTo(68, 128); g.lineTo(188, 128); g.stroke(); }
    if (k === "komentar") { path("M 24 36 L 232 36 Q 244 36 244 48 L 244 162 Q 244 174 232 174 L 120 174 L 70 224 L 74 174 L 24 174 Q 12 174 12 162 L 12 48 Q 12 36 24 36 Z", "#ffffff", 12); g.fillStyle = INK; for (const x of [72, 128, 184]) { g.beginPath(); g.arc(x, 105, 15, 0, 7); g.fill(); } }
    if (k === "tanya") { path("M 128 14 A 100 100 0 1 1 127 14 Z", "#ffffff", 12); g.fillStyle = INK; g.font = "900 170px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 128, 136); }
  }
};
export const FXSIZE = { glow: [256, 256], perahu: [560, 220], jaring: [256, 256], daun: [256, 160], ikan: [256, 160], nasiBow: [256, 200], ikon: [256, 256] };

/** benda di tangan, satuan desain kartu 600 x 1000 */
export const drawProp = (p, kind, hx, hy, dir, a) => {
  const g = p.g, INK = "#241726"; g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = INK; g.translate(hx, hy);
  if (kind === "nasi") { g.lineWidth = 8; g.fillStyle = "#c9a672"; g.beginPath(); g.moveTo(-50, -36); g.lineTo(50, -36); g.lineTo(62, 40); g.lineTo(-62, 40); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(0, -36); g.lineTo(0, 40); g.stroke(); }
  if (kind === "ikan") { g.lineWidth = 7; g.fillStyle = "#9ab8d0"; g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(0, -50, 60, -6); g.lineTo(84, -30); g.lineTo(80, 28); g.lineTo(60, 8); g.quadraticCurveTo(0, 50, -60, 0); g.fill(); g.stroke(); }
  if (kind === "lentera") { g.lineWidth = 7; g.fillStyle = "#ffe08a"; g.beginPath(); g.rect(-26, -40, 52, 64); g.fill(); g.stroke(); g.fillStyle = "#5a4028"; g.fillRect(-30, -50, 60, 12); g.fillRect(-30, 22, 60, 10); g.beginPath(); g.arc(0, -56, 16, Math.PI, 0); g.stroke(); }
  g.restore();
};
