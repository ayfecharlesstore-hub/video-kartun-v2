// "Penjual Balon Itu Tidak Pernah Menjual Balon Merah". Satuan meter, waktu detik.
export const FPS = 30, SECONDS = 66.5, TOTAL = 1995, ROOM = 200;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const q = (x, n = 100) => Math.round(x * n) / n;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const S = (id, t, light) => ({ id, t, light });
export const SHOTS = [
  S("buka", 0, "sore"), S("merah", 6.0, "sore"), S("anak", 11.4, "sore"), S("geleng", 15.7, "sore"), S("heran", 20.8, "sore"),
  S("aku", 25.0, "sore"), S("jawab", 29.7, "sore"), S("pudar", 36.3, "sore"), S("merantau", 40.7, "senja"), S("terdiam", 48.4, "senja"),
  S("datang", 51.2, "senja"), S("bisik", 55.2, "senja"), S("tanya", 58.7, "senja"), S("cta", 62.9, "senja"),
];
export const shotAt = (t) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t - 1e-4) i++; return { s: SHOTS[i], end: i + 1 < SHOTS.length ? SHOTS[i + 1].t : SECONDS }; };
export const flagsAt = (t) => ({});
const blink = (t, seed) => { const f = Math.floor(t * 30), per = 70 + (seed * 17) % 41, ph = (f + seed * 13) % per; return ph < 3; };
const talk = (t, a, b, open, shut) => (t >= a && t <= b && Math.floor((t - a) * 6) % 2 === 0 ? open : shut);
const SEED = { ujang: 7, aku: 5, anak: 3, dewi: 9, bang: 11, mbak: 13 };
export const DECK = 0.05;
export const UX = 0.55, UZ = 0.5;            // pak Ujang
export const RB = { x: -0.35, y: 1.05, z: 0.05 };   // tali balon merah (ujung bawah)

const dewiAt = (t) => { const k = smooth(ramp(t, 51.3, 54.6)); return { x: -7 + 5.5 * k, k }; };

export const actorsAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  const A = (who, x, z, o) => { const seed = SEED[who]; out.push({ who, x: q(x, 1000), y: DECK, gy: DECK, z, expr: "neutral", pose: "hang", facing: 1, look: 1, tilt: 0, headTilt: q(1.4 * Math.sin(t * 1.1 + seed), 2), blink: blink(t, seed), bob: 0.004 * Math.sin(t * 3 + seed), seed, ...o }); };
  const U = (o = {}, x = UX, z = UZ) => A("ujang", x, z, { facing: 0, look: 0, expr: "smile", ...o });
  const K = (o = {}, x = -0.8, z = 0.6) => A("aku", x, z, { facing: 1, look: 1, ...o });
  if (id === "buka") U({ expr: "smile", headTilt: 2 });
  if (id === "merah") U({ expr: "smile", facing: 1, look: -1 });
  if (id === "anak") { U({ facing: -1, look: -1, expr: "smile" }); A("anak", -0.95, 0.8, { pose: "tunjuk", expr: talk(t, 11.6, 14.6, "grin", "sad"), facing: 1, look: 1, tilt: 3 }); }
  if (id === "geleng") U({ expr: talk(t, 16.0, 19.5, "smile", "wistful"), facing: 0, look: 0, headTilt: q(5 * Math.sin(t * 5.5) * (t < 17.8 ? 1 : 0.2), 2) });
  if (id === "heran") {
    U({ expr: "wistful", facing: 0, look: 0 });
    const k = ramp(t, 20.8, 25.0);
    A("bang", -3.4 + 6.4 * k, 2.1, { look: -1, expr: talk(t, 21.0, 23.5, "whisper", "stern"), walk: q((t * 1.5) % 1, 20) || 0.01, headTilt: -5 });
    A("mbak", -4.4 + 6.4 * k, 2.2, { look: -1, expr: "shock", walk: q((t * 1.5 + 0.5) % 1, 20) || 0.01, headTilt: 5 });
  }
  if (id === "aku") { U({ expr: t > 26.5 ? "smile" : "neutral" }); K({ expr: talk(t, 25.3, 28.6, "smile", "neutral"), pose: t > 28.0 ? "hang" : "hang" }); }
  if (id === "jawab") { U({ expr: talk(t, 30.0, 35.2, "smile", "tender"), facing: -1, look: -1, tilt: -2 }); K({ expr: "neutral" }); }
  if (id === "pudar") { U({ expr: "tender", facing: 1, look: -1 }); K({ expr: "wistful", facing: 1, look: 1 }); }
  if (id === "merantau") U({ expr: talk(t, 40.9, 47.0, "wistful", "tender"), facing: 0, look: 0, headTilt: 4 });
  if (id === "terdiam") { K({ expr: "tender", facing: 0, look: 0, headTilt: 3 }, -0.8, 0.6); U({ expr: "tender", facing: 0, look: 0 }); }
  if (id === "datang") { const d = dewiAt(t); A("dewi", d.x, 1.2, { facing: 1, look: 1, expr: d.k >= 1 ? "shock" : "neutral", walk: d.k > 0 && d.k < 1 ? q((t * 1.6) % 1, 20) || 0.01 : 0 }); K({ expr: "tender", facing: 1, look: 1 }); U({ expr: "tender", facing: 0, look: 0 }); }
  if (id === "bisik") A("dewi", -1.5, 1.2, { facing: 0, look: 0, expr: t > 55.8 ? "tender" : "shock", headTilt: 3 });
  if (id === "tanya") { K({ expr: "smile", facing: 0, look: 0, headTilt: 3 }, -0.85, 0.3); U({ expr: talk(t, 58.9, 62.0, "smile", "grin"), facing: 0, look: 0 }, 0.0, 0.3); A("dewi", 0.85, 0.3, { expr: "tender", facing: 0, look: 0, headTilt: -3 }); }
  if (id === "cta") { K({ facing: 0, look: 0, expr: "grin", pose: Math.floor(t * 2.2) % 2 ? "dadah" : "hang" }, -0.85, 0.3); U({ facing: 0, look: 0, expr: "grin" }, 0.0, 0.3); A("dewi", 0.85, 0.3, { facing: 0, look: 0, expr: "smile", pose: Math.floor(t * 2.2 + 0.5) % 2 ? "dadah" : "hang" }); }
  return out;
};

// ---------------- dunia ----------------
export const buildWorld = (api) => {
  const { box, cyl, ball, cone, roof, flat } = api;
  const base = api.group("base");
  flat(base, "#8aa04a", -300, 300, -112, 40, 0.0, null).userData.ndSkip = true;           // rumput dasar
  box(base, "#cdb99a", -14, 14, 0.0, DECK, -8, 12);                                      // lantai alun-alun
  box(base, "#a89478", -14, 14, 0.0, DECK + 0.02, -8.2, -8);
  for (let x = -12; x <= 12; x += 2) box(base, "#bfa985", x, x + 0.04, DECK, DECK + 0.015, -8, 12);
  // gerobak balon: bak, roda, tiang, atap kain bergaris
  const CXL = -0.5, CXR = 1.5, CZ = -0.6;
  box(base, "#b8643a", CXL, CXR, 0.55, 1.0, CZ - 0.4, CZ + 0.4);
  box(base, "#d98a50", CXL - 0.03, CXR + 0.03, 1.0, 1.06, CZ - 0.43, CZ + 0.43);
  box(base, "#6a4a30", CXL + 0.1, CXR - 0.1, 0.5, 0.55, CZ - 0.3, CZ + 0.3);
  for (const x of [CXL + 0.35, CXR - 0.35]) ball(base, "#3a3a42", x, 0.32, CZ + 0.44, 0.3, 0.3, 0.04);
  for (const x of [CXL + 0.35, CXR - 0.35]) ball(base, "#3a3a42", x, 0.32, CZ - 0.44, 0.3, 0.3, 0.04);
  for (const x of [CXL + 0.04, CXR - 0.04]) cyl(base, "#6a4a30", x, 1.35, CZ - 0.34, 0.035, 0.035, 0.7);
  for (let i = 0; i < 8; i++) box(base, i % 2 ? "#f4efe2" : "#e0584a", CXL - 0.1 + i * 0.275, CXL + 0.175 + i * 0.275, 2.02, 2.06, CZ - 0.5, CZ + 0.5);
  box(base, "#d8d0b8", CXL + 0.15, CXL + 0.5, 1.06, 1.3, CZ - 0.2, CZ + 0.2);      // kotak uang
  box(base, "#7a4a2a", CXL + 0.04, CXR - 0.04, 0.55, 1.0, CZ + 0.4, CZ + 0.43);   // papan depan
  for (let i = 0; i < 5; i++) box(base, "#e8c070", CXL + 0.2 + i * 0.36, CXL + 0.4 + i * 0.36, 0.7, 0.86, CZ + 0.43, CZ + 0.45);
  for (const x of [CXL + 0.04, CXR - 0.04]) cyl(base, "#6a4a30", x, 1.35, CZ + 0.34, 0.035, 0.035, 0.7);
  ball(base, "#6a4a30", CXL + 0.7, 1.12, CZ - 0.2, 0.18, 0.06, 0.12); ball(base, "#e8d8a0", CXR - 0.4, 1.2, CZ - 0.1, 0.16, 0.16, 0.16);
  for (let i = 0; i < 8; i++) box(base, i % 2 ? "#f4efe2" : "#e0584a", CXL - 0.1 + i * 0.275, CXL + 0.175 + i * 0.275, 1.96, 2.02, CZ + 0.5, CZ + 0.52);
  // pohon beringin, lampu taman, bangku, bangunan latar
  const beringin = (x, z, h) => { cyl(base, "#6a4a32", x, h / 2, z, 0.35, 0.55, h); ball(base, "#4a7a3a", x, h + 0.9, z, 2.6, 1.5, 2.4); ball(base, "#3f6a34", x + 1.2, h + 0.5, z + 0.6, 1.8, 1.1, 1.7); ball(base, "#558a40", x - 1.3, h + 0.4, z - 0.4, 1.7, 1.0, 1.6); };
  beringin(-6.5, -4.5, 3.0); beringin(8.5, -5.5, 2.6);
  for (const x of [-3.2, 4.0]) { cyl(base, "#3a3a44", x, 1.6, -3.2, 0.06, 0.08, 3.2); ball(base, "#fff0c0", x, 3.3, -3.2, 0.22, 0.22, 0.22); }
  box(base, "#8a6a44", -4.6, -2.8, 0.0, 0.45, -2.0, -1.5); box(base, "#6a4a30", -4.6, -2.8, 0.45, 0.5, -2.05, -1.45); box(base, "#6a4a30", -4.6, -2.8, 0.5, 1.0, -2.05, -1.98);
  const gedung = (x, z, w, h, wall, atap) => { box(base, wall, x - w / 2, x + w / 2, 0.0, h, z - 2, z + 2, "plaster"); roof(base, atap, x, h, z, w + 0.6, 1.0, 4.6); for (const dx of [-0.3, 0.3]) box(base, "#a9c0c8", x + dx * w - 0.4, x + dx * w + 0.4, 1.0, 1.9, z + 2.0, z + 2.04); };
  gedung(-11, -13, 5.5, 3.2, "#d8c9a6", "#8a4a34"); gedung(-3, -15, 6, 3.6, "#c9a97a", "#6a4a40"); gedung(6, -14, 5, 3.0, "#a9c0c8", "#8a4a34"); gedung(13, -13, 5, 3.4, "#d9b58a", "#5a6a7a");
  for (const [x, z, rx, ry, c] of [[-80, -140, 70, 22, "#5f7a68"], [60, -160, 90, 26, "#6a8472"], [10, -200, 80, 18, "#7a9482"]]) ball(base, c, x, 0, z, rx, ry, rx * 0.5);
};

// ---------------- balon & benda 2D ----------------
const BALON = [["#3a8ae0", 1.25, 2.55, 0, 0.4, 0], ["#f2c230", 1.0, 2.75, 0.2, 0.4, 0.5], ["#3ab070", 1.45, 2.8, 0.4, 0.4, 1], ["#9a5ad0", 0.8, 2.5, 0.8, 0.4, 0.5], ["#f08a30", 1.1, 2.4, 1.2, 0.4, 0], ["#30c0c8", 1.35, 2.35, 1.6, 0.4, 1]];
export const fxAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  BALON.forEach(([c, x, y, ph, w, low], i) => { const sw = 0.05 * Math.sin(t * 1.3 + ph * 4); out.push({ kind: "balon", c, low, x: x + sw, y: y - 0.2 + 0.03 * Math.sin(t * 1.9 + ph * 3), z: -0.3, w: 0.55, h: 1.1, a: i }); });
  const sr = 0.05 * Math.sin(t * 1.4 + 1);
  out.push({ kind: "balon", c: "#c25a52", low: 0, red: 1, x: RB.x + sr, y: RB.y + 0.5 + 0.03 * Math.sin(t * 1.6), z: RB.z, w: 0.6, h: 1.2, a: 9 });
  if (t >= 28.8 && id !== "datang" && id !== "bisik" && id !== "tanya" && id !== "cta") out.push({ kind: "balon", c: "#2f6ad8", low: 1, x: -0.45 + 0.05 * Math.sin(t * 1.5), y: 2.05 + 0.03 * Math.sin(t * 2), z: 0.7, w: 0.5, h: 1.0, a: 10 });
  if (id === "datang" || id === "bisik") { const d = id === "datang" ? dewiAt(t).x : -1.5; out.push({ kind: "koper", x: d - 0.55, y: 0.42, z: 1.25, w: 0.5, h: 0.7 }); }
  const pop = (kind, t0, x, y, sz) => {
    if (t < t0) return;
    const k = clamp((t - t0) / 0.38), s = (k < 1 ? 1 + 0.7 * Math.sin(k * Math.PI) * (1 - k * 0.2) : 1) * clamp(k * 3) * (1 + 0.035 * Math.sin((t - t0) * 6));
    out.push({ kind: "ikon", lapis: kind, x, y: y + 0.06 * Math.sin((t - t0) * 4), z: 0.9, w: sz * s, h: sz * s });
  };
  if (id === "tanya") pop("komentar", 59.2, 0.0, 2.75, 0.8);
  if (id === "cta") { pop("hati", 63.0, -0.8, 3.0, 0.7); pop("lonceng", 63.9, 0.0, 3.0, 0.7); pop("tambah", 64.8, 0.8, 3.0, 0.7); }
  return out;
};

export const drawFx = (p, f) => {
  const g = p.g; g.lineJoin = "round"; g.lineCap = "round"; const INK = "#241726";
  const path = (d, fill, lw = 8) => { const P = new Path2D(d); g.fillStyle = fill; g.fill(P); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(P); };
  if (f.kind === "balon") {
    const cy = 78 + 70 * f.low; g.save();
    g.strokeStyle = "#4a4038"; g.lineWidth = 4; g.beginPath(); g.moveTo(64, cy + 48); g.quadraticCurveTo(70, cy + 90, 62, 256); g.stroke();
    path(`M 64 ${cy + 52} C 14 ${cy + 28} 8 ${cy - 62} 64 ${cy - 62} C 120 ${cy - 62} 114 ${cy + 28} 64 ${cy + 52} Z`, f.c, 6);
    path(`M 58 ${cy + 50} L 64 ${cy + 60} L 70 ${cy + 50} Z`, f.c, 4);
    g.fillStyle = "rgba(255,255,255," + (f.red ? 0.22 : 0.4) + ")"; g.beginPath(); g.ellipse(42, cy - 30, 9, 16, -0.4, 0, 7); g.fill();
    if (f.red) { g.strokeStyle = "rgba(90,40,36,0.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(40, cy - 4); g.quadraticCurveTo(64, cy + 10, 88, cy - 6); g.stroke(); }
    g.restore();
  }
  if (f.kind === "koper") { path("M 20 70 L 108 70 L 108 232 L 20 232 Z", "#a8543a", 7); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(48, 70); g.lineTo(48, 40); g.lineTo(80, 40); g.lineTo(80, 70); g.moveTo(64, 70); g.lineTo(64, 232); g.stroke(); g.strokeStyle = "#e8c070"; g.lineWidth = 5; g.beginPath(); g.moveTo(26, 120); g.lineTo(102, 120); g.moveTo(26, 190); g.lineTo(102, 190); g.stroke(); }
  if (f.kind === "ikon") {
    const k = f.lapis;
    if (k === "hati") path("M 128 226 C 20 150 14 70 64 46 C 98 32 120 52 128 74 C 136 52 158 32 192 46 C 242 70 236 150 128 226 Z", "#ee3f5a", 12);
    if (k === "lonceng") { path("M 128 26 C 76 26 62 84 62 130 C 62 166 40 178 40 196 L 216 196 C 216 178 194 166 194 130 C 194 84 180 26 128 26 Z", "#ffcf3a", 12); path("M 100 206 Q 128 244 156 206 Z", "#ffcf3a", 10); }
    if (k === "tambah") { g.fillStyle = "#3aa8ee"; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 26; g.beginPath(); g.moveTo(128, 68); g.lineTo(128, 188); g.moveTo(68, 128); g.lineTo(188, 128); g.stroke(); }
    if (k === "komentar") { path("M 24 36 L 232 36 Q 244 36 244 48 L 244 162 Q 244 174 232 174 L 120 174 L 70 224 L 74 174 L 24 174 Q 12 174 12 162 L 12 48 Q 12 36 24 36 Z", "#ffffff", 12); g.fillStyle = INK; for (const x of [72, 128, 184]) { g.beginPath(); g.arc(x, 105, 15, 0, 7); g.fill(); } }
  }
};
export const FXSIZE = { balon: [128, 256], koper: [128, 256], ikon: [256, 256] };
export const drawProp = () => {};
