// @ts-nocheck
// "Kakek Menyiram Tiang Listrik": rencana adegan bersama untuk dua versi (JS murni tanpa tipe,
// disalin juga ke mesin cartoon-short-kit). Satuan meter, waktu detik.
export const FPS = 30, SECONDS = 58, TOTAL = 1740, ROOM = 200;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const l3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const q = (x, n = 100) => Math.round(x * n) / n;

const S = (id, t, p, l, fov, p2, l2, o) => ({ id, t, a: { p, l, fov }, b: { p: p2 || p, l: l2 || l, fov }, light: "siang", blur: 5, ...(o || {}) });
export const SHOTS = [
  S("siram", 0, [-0.4, 1.55, 2.8], [-0.45, 1.36, 0.3], 40, [0.5, 1.7, 4.9], [-0.15, 1.18, 0.1], { light: "pagi", k0: 0.7, k1: 3.0, blur: 6 }),
  S("ember", 5.0, [0.6, 1.05, 2.5], [-0.2, 0.7, 0.2], 38, [0.5, 1.0, 2.25], null, { light: "pagi", blur: 8 }),
  S("tepuk", 7.7, [-0.25, 1.45, 3.5], [-0.3, 1.25, 0.2], 38, [-0.25, 1.45, 3.2], null, { light: "pagi", blur: 6 }),
  S("tawa", 11.6, [0.4, 1.65, 7.1], [0.4, 1.0, 0.5], 40, [0.4, 1.6, 6.8], null, { blur: 4 }),
  S("pikun", 13.5, [1.05, 1.15, 4.1], [1.05, 0.85, 0.9], 40, [1.05, 1.12, 3.8], null, { blur: 8 }),
  S("malu", 16.9, [1.8, 1.2, 3.9], [1.8, 0.92, 1.6], 36, [1.8, 1.17, 3.6], null, { blur: 10 }),
  S("sembunyi", 18.9, [1.35, 1.35, 5.4], [1.35, 0.8, 0.5], 40, [1.45, 1.3, 5.1], null, { blur: 4 }),
  S("sabar", 22.0, [-0.5, 1.58, 3.0], [-0.5, 1.4, 0.35], 36, [-0.5, 1.58, 2.75], null, { blur: 8 }),
  S("gelas", 23.7, [0.35, 1.35, 3.2], [-0.28, 1.05, 0.2], 38, [0.3, 1.3, 2.9], null, { blur: 7 }),
  S("besi", 27.2, [0.05, 0.8, 5.8], [0.05, 1.05, 0.4], 40, [0.05, 0.78, 5.5], null, { blur: 4 }),
  S("diam", 30.2, [-0.4, 1.58, 2.7], [-0.52, 1.52, 0.35], 34, [-0.45, 1.58, 2.45], null, { light: "sore", blur: 11 }),
  S("jambu", 32.7, [2.2, 2.9, 8.6], [-0.55, 1.55, 0], 40, [1.4, 2.5, 8.4], null, { light: "kenang", blur: 3 }),
  S("tanam", 35.8, [-0.2, 1.35, 4.0], [-0.2, 0.95, 0.2], 40, [-0.2, 1.3, 3.7], null, { light: "kenang", blur: 6 }),
  S("gelap", 37.9, [ROOM + 0.1, 1.4, 2.6], [ROOM + 0.1, 1.15, -1.5], 40, [ROOM + 0.1, 1.38, 2.2], null, { light: "lampu", blur: 5 }),
  S("syarat", 41.0, [0, 1.6, 7.3], [0, 1.2, 0.3], 40, [0, 1.55, 6.9], null, { light: "kenang", blur: 4 }),
  S("tebang", 44.8, [0.15, 1.15, 4.2], [-0.25, 1.1, 0.2], 40, [0.1, 1.15, 3.8], null, { light: "senja", blur: 5 }),
  S("lampu", 47.3, [ROOM + 0.25, 0.7, 1.9], [ROOM + 0.05, 1.45, -1.5], 44, [ROOM + 0.2, 0.75, 1.5], null, { light: "malam", blur: 4 }),
  S("bawa", 51.3, [0.15, 1.4, 6.1], [0.15, 0.95, 0.3], 40, [0.1, 1.35, 5.8], null, { light: "pagi", blur: 4 }),
  S("tunas", 54.3, [0.65, 0.55, 1.7], [0.12, 0.16, 0.15], 40, [0.3, 1.35, 6.4], [-0.12, 0.9, 0.2], { light: "pagi", k0: 1.2, k1: 3.0, blur: 7 }),
];
export const shotAt = (t) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t - 1e-4) i++; return { s: SHOTS[i], end: i + 1 < SHOTS.length ? SHOTS[i + 1].t : SECONDS }; };
export const camAt = (t) => {
  const { s, end } = shotAt(t), d = t - s.t;
  const k = smooth(ramp(d, s.k0 || 0, s.k1 || end - s.t));
  const p = l3(s.a.p, s.b.p, k), l = l3(s.a.l, s.b.l, k);
  return { p: [p[0] + 0.006 * Math.sin(t * 1.3), p[1] + 0.004 * Math.sin(t * 1.9 + 1), p[2]], l, fov: s.a.fov * (1 - 0.003 * d) };
};
/** benda dunia yang tampil per waktu */
export const flagsAt = (t) => {
  const id = shotAt(t).s.id, lalu = ["jambu", "tanam", "syarat", "tebang"].includes(id);
  return { pole: !lalu, tree: lalu && id !== "tanam", sapling: id === "tanam", sprout: id === "tunas", room: id === "gelap" || id === "lampu" };
};
const blink = (t, seed) => { const f = Math.floor(t * 30), per = 70 + (seed * 17) % 41, ph = (f + seed * 13) % per; return ph < 3; };
const talk = (t, a, b, open, shut) => (t >= a && t <= b && Math.floor((t - a) * 6) % 2 === 0 ? open : shut);

/** tokoh per waktu. pose: hang|tuang|dua|tepuk|tunjuk|kapak|gendong|angkat|tutup */
export const actorsAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  const A = (who, x, z, o) => {
    const seed = who.length * 7 + who.charCodeAt(0) % 11;
    out.push({ who, x: q(x, 1000), y: 0, z, expr: "neutral", pose: "hang", facing: 0, look: 0, tilt: 0, headTilt: q(1.4 * Math.sin(t * 1.1 + seed), 2), blink: blink(t, seed), bob: 0.004 * Math.sin(t * 3 + seed), seed, ...o });
  };
  if (id === "siram") A("kakek", -0.55, 0.35, { expr: talk(t, 1.9, 3.9, "whisper", "sad"), pose: "tuang", prop: "ember", pour: t > 0.2, facing: 1, look: 1, tilt: 4 });
  if (id === "ember") A("kakek", -0.55, 0.35, { expr: "tender", pose: "tuang", prop: "ember", pour: true, facing: 1, look: 1, tilt: 5 });
  if (id === "tepuk") { const pat = t > 8.2 ? Math.max(0, Math.sin((t - 8.2) * 5)) : 0; A("kakek", -0.5, 0.3, { expr: "tender", pose: "tepuk", pat: q(pat), facing: 1, look: 1, tilt: 2 }); }
  if (id === "tawa" || id === "pikun") {
    A("kakek", -0.55, 0.35, { expr: "tender", pose: "tuang", facing: 1, look: 1, tilt: 3 });
    const lb = (s) => Math.abs(Math.sin((t + s) * 9)) * 0.035;
    A("teman1", 0.75, 1.1, { expr: id === "pikun" ? talk(t, 13.63, 15.4, "grin", "smile") : "laugh", pose: "tunjuk", side: -1, facing: -1, look: -1, bob: q(lb(0), 1000) });
    A("teman2", 1.4, 0.75, { expr: "laugh", facing: -1, look: -1, bob: q(lb(0.4), 1000), tilt: q(3 * Math.sin(t * 7), 1) });
  }
  if (id === "malu") A("aku", 1.8, 1.6, { expr: t > 17.6 ? "sad" : "nervous", pose: "dua", look: -0.6, headTilt: 7 });
  if (id === "sembunyi") {
    const k = ramp(t, 19.0, 21.8), w = k > 0 && k < 1;
    A("aku", 0.75 + 1.2 * k, 0.8, { expr: "nervous", pose: "dua", prop: "ember", facing: 1, look: t > 21.0 ? -1 : 1, tilt: 6, walk: w ? q((t * 1.9) % 1, 20) : 0 });
  }
  if (id === "sabar") A("kakek", -0.5, 0.35, { expr: t > 22.6 ? "smile_closed" : "neutral", look: t > 22.6 ? 0 : 0.8 });
  if (id === "gelas") A("kakek", -0.55, 0.35, { expr: "tender", pose: "tuang", prop: "gelas", pour: t > 24.2, facing: 1, look: 1, tilt: 5 });
  if (id === "besi") {
    A("kakek", -0.55, 0.35, { expr: t > 27.6 ? "sad" : "tender", pose: "hang", facing: 1, look: 1 });
    A("aku", 0.7, 0.6, { expr: talk(t, 27.35, 29.4, "shock", "stern"), pose: "tunjuk", side: -1, facing: -1, look: -1, tilt: -4 });
  }
  if (id === "diam") A("kakek", -0.5, 0.35, { expr: "sad", look: t > 31.4 ? -0.4 : 0.5, headTilt: q(4 * ramp(t, 31.2, 32.4), 2) });
  if (id === "jambu") { A("nenek", -0.55, 1.7, { expr: "smile_closed", facing: 1, look: 1 }); A("muda", -1.15, 1.55, { expr: "smile", facing: 1, look: 1 }); }
  if (id === "tanam") A("nenek", -0.6, 0.35, { expr: "smile_closed", pose: "tuang", prop: "ember", pour: true, facing: 1, look: 1, tilt: 7 });
  if (id === "gelap") {
    A("muda", ROOM - 0.3, -1.5, { expr: "sad", pose: "gendong", prop: "bayi", facing: 1, look: 0.4, headTilt: 5 });
    A("nenek", ROOM + 0.55, -1.65, { expr: "wistful", facing: -1, look: -1 });
  }
  if (id === "syarat") {
    A("muda", -0.95, 0.4, { expr: t > 42.6 ? "sad" : "neutral", facing: 1, look: 1 });
    A("petugas", 0.95, 0.5, { expr: talk(t, 41.14, 43.8, "whisper", "neutral"), pose: "tunjuk", side: -1, facing: -1, look: -1 });
  }
  if (id === "tebang") { const sw = Math.floor((t - 44.8) / 0.75), ph = ((t - 44.8) % 0.75) / 0.75; A("muda", -0.68, 0.35, { expr: "sad", pose: "kapak", prop: "kapak", chop: q(ph < 0.6 ? 1 - ph / 0.6 : (ph - 0.6) / 0.4, 20), facing: 1, look: 1, tilt: 4 }); }
  if (id === "lampu") A("aku", ROOM + 0.05, -1.2, { expr: t > 49.2 ? "sad" : "neutral", look: 0, headTilt: q(-3 * ramp(t, 47.8, 49), 2) });
  if (id === "bawa") {
    const k = ramp(t, 51.3, 53.2), w = k < 1;
    A("aku", 2.0 - 1.4 * k, 0.45, { expr: "smile", pose: "dua", prop: "ember", facing: -1, look: -1, walk: w ? q((t * 1.9) % 1, 20) : 0 });
    A("kakek", -0.58, 0.3, { expr: t > 52.6 ? "smile_closed" : "shock", facing: 1, look: 1 });
  }
  if (id === "tunas") {
    A("aku", 0.62, 0.35, { expr: t > 56.2 ? "grin" : "tender", pose: "tuang", side: -1, prop: "ember", pour: t < 55.9, facing: -1, look: -1, tilt: -5 });
    A("kakek", -0.68, 0.3, { expr: "smile_closed", facing: 1, look: 1, headTilt: 5 });
  }
  return out;
};

// ---------------- dunia: dibangun lewat api { box, cyl, ball, cone, quad } ----------------
export const buildWorld = (api) => {
  const { box, cyl, ball, cone, roof, flat } = api;
  const G = (name) => api.group(name);
  const base = G("base");
  flat(base, "#7cab45", -300, 300, -300, 300, -0.02, "grass");
  flat(base, "#c39a68", -40, 40, -1.4, 2.6, 0.0, "dirt");
  const rumah = (x, z, w, h, wall, atap) => {
    box(base, wall, x - w / 2, x + w / 2, 0, h, z - 2.6, z, "plaster");
    roof(base, atap, x, h, z - 1.3, w + 0.7, 1.5, 3.3);
    box(base, "#6a4326", x - 0.5, x + 0.5, 0, 1.9, z, z + 0.06);
    for (const s of [-1, 1]) { box(base, "#6a4326", x + s * w * 0.3 - 0.42, x + s * w * 0.3 + 0.42, 0.9, 1.75, z, z + 0.05); box(base, "#2f4a5c", x + s * w * 0.3 - 0.33, x + s * w * 0.3 + 0.33, 0.98, 1.67, z + 0.05, z + 0.07); }
  };
  rumah(-1.2, -5.2, 4.2, 2.6, "#f0e2c0", "#b9482c");
  rumah(4.8, -7.0, 3.8, 2.4, "#9fc6c0", "#9a4a30");
  rumah(-7.6, -6.0, 3.6, 2.4, "#e8b89a", "#a83f2a");
  rumah(10.5, -5.5, 3.4, 2.3, "#efe0b0", "#b9482c");
  // pagar bambu
  for (let i = 0; i < 46; i++) { const x = -11 + i * 0.5; if (x > -2.4 && x < 0.2) continue; cyl(base, "#c8a252", x, 0.4, -2.1, 0.035, 0.035, 0.8); }
  box(base, "#b08a3e", -11, -2.4, 0.55, 0.61, -2.14, -2.08); box(base, "#b08a3e", 0.2, 12, 0.55, 0.61, -2.14, -2.08);
  // pohon, semak, bukit, gunung
  const pohon = (x, z, h, c) => { cyl(base, "#7a5434", x, h / 2, z, 0.14, 0.2, h); ball(base, c, x, h + 0.5, z, 1.3, 1.1, 1.3); ball(base, c, x + 0.7, h + 0.1, z + 0.2, 0.8, 0.7, 0.8); };
  const kelapa = (x, z, h) => { cyl(base, "#8a6a48", x, h / 2, z, 0.1, 0.17, h); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; ball(base, "#4f8f34", x + Math.cos(a) * 0.8, h - 0.1, z + Math.sin(a) * 0.8, 0.9, 0.12, 0.28, -a, -0.3); } };
  [[-5, -11, 3, "#4f8a36"], [2.2, -12, 3.4, "#5f9a3c"], [8, -10, 2.8, "#4f8a36"], [-12, -9, 3.2, "#6aa042"], [15, -11, 3, "#5f9a3c"], [-18, -14, 3.6, "#4f8a36"]].forEach((a) => pohon(...a));
  [[-3.8, -9, 6.5], [7.2, -13, 7.2], [-10, -16, 7.8], [13, -8, 6]].forEach((a) => kelapa(...a));
  for (const [x, z, r] of [[-3.6, -2.7, 0.45], [2.6, -2.8, 0.55], [6.8, -2.6, 0.4], [-9, -2.7, 0.5], [3.4, -3.1, 0.35]]) ball(base, "#679c3a", x, r * 0.6, z, r, r * 0.75, r);
  for (const [x, z, rx, ry, c] of [[-60, -110, 55, 24, "#6f9e47"], [30, -130, 70, 30, "#80ac58"], [95, -90, 55, 22, "#6f9e47"], [-130, -60, 60, 28, "#80ac58"]]) ball(base, c, x, -3, z, rx, ry, rx * 0.6);
  for (const [x, z, r, h] of [[-120, -300, 130, 120], [90, -330, 150, 150], [260, -230, 120, 100]]) { cone(base, "#8aa6bd", x, h / 2 - 5, z, r, h, 7); cone(base, "#eef3f8", x, h * 0.88 - 5, z, r * 0.24, h * 0.24, 7); }
  // tiang listrik jauh sepanjang gang
  for (const x of [-9, 9]) { cyl(base, "#9aa0a4", x, 2.9, -1.2, 0.09, 0.13, 5.8); box(base, "#6a5a48", x - 0.6, x + 0.6, 5.4, 5.5, -1.24, -1.16); }
  // tiang utama + kabel
  const pole = G("pole");
  cyl(pole, "#a9afb3", 0, 3.0, 0, 0.11, 0.15, 6.0); cyl(pole, "#6a6e74", 0, 0.14, 0, 0.19, 0.21, 0.28);
  box(pole, "#6a5a48", -0.75, 0.75, 5.55, 5.68, -0.06, 0.06);
  for (const x of [-0.6, 0.6]) cyl(pole, "#e8e4d8", x, 5.76, 0, 0.05, 0.05, 0.14);
  for (const [x0, x1] of [[-9, 0], [0, 9]]) box(pole, "#33303a", x0, x1, 5.74, 5.755, -0.02, 0.0);
  box(pole, "#ffd84a", -0.1, 0.1, 1.95, 2.2, 0.1, 0.135);
  // pohon jambu (kenangan)
  const tree = G("tree");
  cyl(tree, "#7a5434", 0, 1.2, -0.1, 0.17, 0.28, 2.4);
  for (const [x, y, z, r] of [[0, 3.0, -0.1, 1.25], [-0.9, 2.6, 0, 0.85], [0.95, 2.65, -0.2, 0.9], [0.1, 3.8, -0.2, 0.8]]) ball(tree, "#4d9038", x, y, z, r, r * 0.85, r);
  for (let i = 0; i < 16; i++) { const a = i * 2.4; ball(tree, "#e0524a", Math.cos(a) * 1.1 * (0.5 + (i % 3) * 0.2), 2.35 + (i % 5) * 0.3, 0.85 + 0.2 * Math.sin(a), 0.075, 0.09, 0.075); }
  const sap = G("sapling");
  cyl(sap, "#7a5434", 0, 0.35, 0, 0.025, 0.035, 0.7);
  for (const [x, y] of [[-0.14, 0.62], [0.15, 0.55], [0.02, 0.78], [-0.08, 0.45]]) ball(sap, "#5aa83c", x, y, 0, 0.14, 0.07, 0.09, 0, x < 0 ? 0.5 : -0.5);
  ball(sap, "#7a5434", 0, 0.0, 0, 0.3, 0.07, 0.3);
  const sp = G("sprout");
  cyl(sp, "#5a8a30", 0.12, 0.11, 0.2, 0.012, 0.018, 0.22);
  ball(sp, "#7ccc3c", 0.06, 0.22, 0.2, 0.08, 0.025, 0.05, 0, 0.55); ball(sp, "#8ad84a", 0.19, 0.24, 0.2, 0.085, 0.025, 0.05, 0, -0.55);
  ball(sp, "#6a4a30", 0.1, 0.0, 0.2, 0.2, 0.04, 0.17);
  // kamar (x = ROOM)
  const rm = G("room");
  flat(rm, "#a87a4c", ROOM - 5, ROOM + 5, -3.2, 6, 0.005, "plank");
  box(rm, "#8fb0b4", ROOM - 5, ROOM + 5, 0, 4.2, -3.35, -3.2, "plaster");
  box(rm, "#6f9298", ROOM - 5, ROOM + 5, 0, 0.85, -3.2, -3.17);
  box(rm, "#6a4326", ROOM - 1.75, ROOM - 0.75, 1.15, 2.05, -3.2, -3.14); box(rm, "#1c2650", ROOM - 1.68, ROOM - 0.82, 1.22, 1.98, -3.14, -3.12);
  box(rm, "#6a4326", ROOM + 0.9, ROOM + 2.4, 0, 0.45, -3.15, -2.2); box(rm, "#e8e0d0", ROOM + 0.95, ROOM + 2.35, 0.45, 0.6, -3.1, -2.25); box(rm, "#c8604a", ROOM + 0.95, ROOM + 1.9, 0.6, 0.68, -3.1, -2.25);
  box(rm, "#6a4326", ROOM - 1.3, ROOM - 0.7, 0.55, 0.62, -2.9, -2.4); for (const x of [-1.25, -0.75]) box(rm, "#6a4326", ROOM + x - 0.03, ROOM + x + 0.03, 0, 0.55, -2.65, -2.59);
  cyl(rm, "#33303a", ROOM + 0.05, 2.75, -1.7, 0.006, 0.006, 0.7);
};
/** benda 2D di dunia (digambar sebagai kartu): lampu, air tumpah */
export const fxAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  if (id === "lampu") { out.push({ kind: "bohlam", x: ROOM + 0.05, y: 2.28, z: -1.7, w: 0.36, h: 0.36 }); out.push({ kind: "glow", x: ROOM + 0.05, y: 2.28, z: -1.72, w: 2.0, h: 2.0, a: 0.85 }); }
  if (id === "gelap") { out.push({ kind: "teplok", x: ROOM - 1.0, y: 0.84, z: -2.5, w: 0.4, h: 0.44 }); out.push({ kind: "glow", x: ROOM - 0.95, y: 0.95, z: -2.45, w: 1.7, h: 1.7, a: 0.6 }); }
  for (const a of actorsAt(t)) if (a.pour) {
    const d = a.side === -1 ? -1 : 1;
    out.push({ kind: "air", x: a.x + d * 0.42, y: 0.4, z: a.z - 0.04, w: 0.34 * d, h: a.who === "aku" ? 0.62 : 0.85, frame: Math.floor(t * 12) % 3 });
  }
  return out;
};

// ---------------- gambar 2D bersama (memakai Pen apa saja yang punya .g) ----------------
export const drawFx = (p, f) => {
  const g = p.g; g.lineJoin = "round"; g.lineCap = "round";
  if (f.kind === "air") { // 200 x 400: air jatuh melengkung ke arah kanan
    for (let i = 0; i < 3; i++) { const path = new Path2D(`M ${14 + i * 8} ${16 + i * 6} Q ${120 + i * 14} ${40 + i * 10} ${140 + i * 20} ${370 - i * 8}`); g.setLineDash([46, 14]); g.lineDashOffset = -f.frame * 20 - i * 17; g.strokeStyle = "#241726"; g.lineWidth = 17; g.stroke(path); g.strokeStyle = "#9fdcff"; g.lineWidth = 9; g.stroke(path); }
    g.setLineDash([]); g.fillStyle = "#9fdcff"; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(110 + ((i * 37 + f.frame * 23) % 85), 368 + ((i * 13 + f.frame * 11) % 28), 6, 0, 7); g.fill(); }
  }
  if (f.kind === "glow") { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,226,150,${f.a})`); gr.addColorStop(0.4, `rgba(255,214,120,${f.a * 0.35})`); gr.addColorStop(1, "rgba(255,200,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  if (f.kind === "bohlam") { g.strokeStyle = "#241726"; g.lineWidth = 10; g.fillStyle = "#8a8a92"; g.fillRect(100, 20, 56, 60); g.strokeRect(100, 20, 56, 60); g.fillStyle = "#fff6b8"; g.beginPath(); g.arc(128, 150, 80, 0, 7); g.fill(); g.stroke(); }
  if (f.kind === "teplok") { g.strokeStyle = "#241726"; g.lineWidth = 12; g.fillStyle = "#b08a3a"; g.beginPath(); g.roundRect(56, 190, 144, 56, 20); g.fill(); g.stroke(); g.fillStyle = "rgba(255,240,200,.75)"; g.beginPath(); g.ellipse(128, 120, 56, 76, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#ff9a2a"; g.beginPath(); g.moveTo(128, 80); g.quadraticCurveTo(162, 138, 128, 164); g.quadraticCurveTo(94, 138, 128, 80); g.fill(); }
};
export const FXSIZE = { air: [200, 400], glow: [256, 256], bohlam: [256, 256], teplok: [256, 256] };
/** benda di tangan, dalam satuan desain kartu 600 x 1000 */
export const drawProp = (p, kind, hx, hy, dir, a) => {
  const g = p.g; g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = "#241726"; g.translate(hx, hy);
  if (kind === "ember") {
    g.rotate(a && a.pour ? dir * 0.85 : 0); g.translate(0, a && a.pour ? 18 : 34);
    g.lineWidth = 8; g.beginPath(); g.arc(0, -30, 46, Math.PI, 0); g.stroke();
    const b = new Path2D("M -56 -30 L 56 -30 L 42 62 L -42 62 Z"); g.lineWidth = 16; g.stroke(b); g.fillStyle = "#3a82c4"; g.fill(b);
    g.fillStyle = "#9fdcff"; g.lineWidth = 8; g.beginPath(); g.ellipse(0, -30, 56, 14, 0, 0, 7); g.fill(); g.stroke();
  }
  if (kind === "gelas") {
    g.rotate(a && a.pour ? dir * 1.1 : 0);
    const b = new Path2D("M -26 -42 L 26 -42 L 20 34 L -20 34 Z"); g.lineWidth = 14; g.stroke(b); g.fillStyle = "#dff3fb"; g.fill(b); g.fillStyle = "#9fdcff"; g.fillRect(-19, -14, 38, 44);
  }
  if (kind === "kapak") {
    g.rotate(dir * (-0.9 + 2.0 * (1 - (a.chop || 0))));
    g.lineWidth = 30; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, -150); g.stroke(); g.strokeStyle = "#a8743c"; g.lineWidth = 16; g.stroke();
    const h = new Path2D(`M ${dir * -8} -170 L ${dir * 70} -190 Q ${dir * 92} -140 ${dir * 70} -105 L ${dir * -8} -125 Z`); g.strokeStyle = "#241726"; g.lineWidth = 14; g.stroke(h); g.fillStyle = "#c3cad2"; g.fill(h);
  }
  if (kind === "bayi") {
    const b = new Path2D(); b.ellipse(0, 0, 90, 46, -0.15, 0, 7); g.lineWidth = 16; g.stroke(b); g.fillStyle = "#f4d8a0"; g.fill(b);
    g.lineWidth = 10; g.fillStyle = "#f2c096"; g.beginPath(); g.arc(-66, -26, 38, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 7; for (const x of [-80, -54]) { g.beginPath(); g.arc(x, -26, 8, 0.2, 2.9); g.stroke(); }
  }
  g.restore();
};
