// "Satpam Itu Hormat ke Kursi Kosong": rencana adegan. Satuan meter, waktu detik.
export const FPS = 30, SECONDS = 55.5, TOTAL = 1665, ROOM = 200;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const q = (x, n = 100) => Math.round(x * n) / n;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

const S = (id, t, light) => ({ id, t, light });
export const SHOTS = [
  S("buka", 0, "pagi"), S("kursi", 2.1, "pagi"), S("pagi", 4.0, "pagi"), S("nama", 6.0, "pagi"), S("teras", 7.9, "pagi"),
  S("kurir", 10.9, "pagi"), S("tanya", 13.2, "pagi"), S("menoleh", 15.6, "pagi"), S("tawa", 17.7, "pagi"),
  S("sore", 20.3, "sore"), S("foto", 22.1, "lampu"), S("haji", 25.9, "lampu"),
  S("beliau", 28.7, "kenang"), S("berpulang", 31.0, "sendu"), S("belum", 33.7, "sore"),
  S("minggu", 36.1, "pagi"), S("mobil", 37.5, "pagi"), S("duduk", 40.8, "pagi"), S("hormat2", 43.0, "pagi"), S("balas", 45.2, "pagi"),
  S("cta1", 48.4, "pagi"), S("cta2", 52.3, "pagi"),
];
export const shotAt = (t) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t - 1e-4) i++; return { s: SHOTS[i], end: i + 1 < SHOTS.length ? SHOTS[i + 1].t : SECONDS }; };

const MOBIL = ["minggu", "mobil", "duduk", "hormat2", "balas", "cta1", "cta2"];
export const flagsAt = (t) => {
  const id = shotAt(t).s.id;
  return { room: id === "foto" || id === "haji", mobil: MOBIL.includes(id) };
};
const blink = (t, seed) => { const f = Math.floor(t * 30), per = 70 + (seed * 17) % 41, ph = (f + seed * 13) % per; return ph < 3; };
const talk = (t, a, b, open, shut) => (t >= a && t <= b && Math.floor((t - a) * 6) % 2 === 0 ? open : shut);
const SEED = { warno: 11, aku: 5, haji: 4, anak: 8 };

export const CHAIR = { x: 2.1, z: -0.9 };
export const WX = 0.0, WZ = 0.3; // tempat Pak Warno berdiri
const SEAT_Y = { haji: -0.1, anak: 0.15 };

export const actorsAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  const A = (who, x, z, o) => {
    const seed = SEED[who];
    out.push({ who, x: q(x, 1000), y: 0, z, expr: "neutral", pose: "hang", facing: 0, look: 0, tilt: 0, headTilt: q(1.4 * Math.sin(t * 1.1 + seed), 2), blink: blink(t, seed), bob: 0.004 * Math.sin(t * 3 + seed), seed, ...o });
  };
  const W = (o = {}, x = WX, z = WZ) => A("warno", x, z, { pose: "hormat", facing: 1, look: 1, expr: "stern", ...o });
  if (id === "buka") W({ bob: q(0.004 * Math.sin(t * 3), 1000) });
  if (id === "pagi") W({}, -1.0, 0.25);
  if (id === "nama") W({ pose: "hang", facing: 0, look: 0, expr: t > 6.9 ? "smile_closed" : "neutral", tilt: -2 });
  if (id === "kurir") {
    const k = ramp(t, 10.95, 12.75), w = k > 0 && k < 1;
    W();
    A("aku", -2.6 + 1.3 * k, 0.8, { expr: "smile", pose: "pegang", prop: "paket", facing: 1, look: 1, walk: w ? q((t * 1.9) % 1, 20) : 0 });
  }
  if (id === "tanya") {
    W();
    A("aku", -1.3, 0.7, { expr: talk(t, 13.3, 14.7, "shock", "nervous"), pose: "tunjuk", facing: 1, look: 1, tilt: 3 });
  }
  if (id === "menoleh") W({ expr: "stern", look: 1, tilt: 1 });
  if (id === "tawa") {
    const k = ramp(t, 19.15, 20.3), w = k > 0 && k < 1, lb = Math.abs(Math.sin(t * 10)) * 0.04;
    W({ expr: "stern" });
    A("aku", -1.3 - 2.2 * k, 0.8, k > 0 ? { expr: "grin", facing: -1, look: -1, walk: w ? q((t * 2.2) % 1, 20) : 0 } : { expr: "laugh", pose: "perut", tilt: q(5 * Math.sin(t * 8), 1), bob: q(lb, 1000), headTilt: -6, facing: 1, look: 1 });
  }
  if (id === "sore") {
    const k = ramp(t, 20.4, 21.8), w = k > 0 && k < 1;
    A("warno", -0.8 - 1.5 * k, 0.2, { expr: "sad", facing: -1, look: -1, walk: w ? q((t * 1.5) % 1, 20) : 0 });
  }
  if (id === "haji") A("warno", ROOM + 0.5, -0.9, { expr: talk(t, 26.1, 27.5, "whisper", "sad"), facing: -1, look: -1, headTilt: 5 });
  if (id === "beliau") {
    const up = t > 29.35;
    W({ expr: t > 29.4 ? "tender" : "stern" });
    A("haji", CHAIR.x, CHAIR.z, { y: SEAT_Y.haji + 0.15, expr: up ? "smile" : "smile_closed", pose: t > 29.2 ? (t > 29.35 ? "hormat" : "siap") : "pangku", side: -1, facing: -1, look: -1, headTilt: -3 });
  }
  if (id === "belum") W({ expr: "sad", pose: t > 33.95 ? "hormat" : "siap", tilt: 0 });
  if (id === "minggu") W({ expr: "sad" });
  if (id === "mobil") {
    const k = ramp(t, 38.3, 40.8), w = k > 0 && k < 1;
    // keluar dari mobil (pintu sisi kamera), jalan ke kursi
    let x = 4.0, z = 2.65;
    if (k > 0) { const u = k * 4.4; if (u < 1.5) { x = 4.0 - u; } else if (u < 3.35) { const v = (u - 1.5) / 1.85; x = 2.5 - 0.2 * v; z = 2.65 - 1.85 * v; } else { const v = (u - 3.35) / 1.05; x = 2.3 - 0.2 * v + 0.0; z = 0.8 - 1.05 * v; } }
    W({ pose: "hang", expr: "neutral", look: 1 });
    if (t > 38.1) A("anak", x, z, { expr: "smile", facing: k > 0 && z > 2.0 ? -1 : 0, look: k > 0 && z > 2.0 ? -1 : 0, walk: w ? q((t * 2.2) % 1, 20) : 0, y: 0.15 * ramp(t, 40.2, 40.7) });
  }
  if (id === "duduk") {
    const sit = t > 41.25;
    W({ pose: "hang", expr: "neutral" });
    A("anak", CHAIR.x, sit ? CHAIR.z : -0.25, { y: sit ? SEAT_Y.anak : 0.15 + 0.05 * Math.abs(Math.sin((t - 40.8) * 7)) * (t < 41.25 ? 1 : 0), expr: "smile", pose: sit ? "pangku" : "hang", look: 0 });
  }
  if (id === "hormat2") {
    const up = t > 43.15;
    W({ pose: up ? "hormat" : "siap", expr: "tender" });
    A("anak", CHAIR.x, CHAIR.z, { y: SEAT_Y.anak, expr: t > 44.0 ? "shock" : "smile", pose: "pangku", look: 0, facing: 0 });
  }
  if (id === "balas") {
    const tu = t > 45.3, sal = t > 46.5;
    W({ pose: "hormat", expr: t > 46.9 ? "tender" : "tender" });
    A("anak", CHAIR.x, CHAIR.z, { y: SEAT_Y.anak, expr: sal ? "grin" : tu ? "smile" : "shock", pose: sal ? "hormat" : t > 46.35 ? "siap" : "pangku", side: -1, facing: tu ? -1 : 0, look: tu ? -1 : 0, headTilt: -2 });
  }
  if (id === "cta1" || id === "cta2") {
    W({ pose: "hormat", facing: 0, look: 0, expr: "tender" }, 0.7, 0.3);
    A("anak", CHAIR.x, CHAIR.z, { y: SEAT_Y.anak, expr: "grin", pose: Math.floor(t * 2.2) % 2 ? "dadah" : "hang", facing: 0, look: 0 });
  }
  return out;
};

// ---------------- dunia ----------------
export const buildWorld = (api) => {
  const { box, cyl, ball, cone, roof, flat } = api;
  const G = (name) => api.group(name);
  const base = G("base");
  flat(base, "#7cab45", -300, 300, -300, 300, -0.02, "grass");
  flat(base, "#d9d0bc", -16, 18, -0.55, 0.95, 0.0, "paving");
  box(base, "#b4ac9a", -16, 18, 0, 0.1, 0.92, 1.02);
  flat(base, "#5a5e68", -60, 60, 1.02, 40, 0.0, "aspal");
  for (let i = -12; i < 14; i++) box(base, "#f2efe0", i * 2.4, i * 2.4 + 1.2, 0.002, 0.008, 7.0, 7.12);
  // rumah
  const rumah = (x, w, zf, h, wall, atap, d = 2.4) => {
    box(base, wall, x - w / 2, x + w / 2, 0, h, zf - d, zf, "plaster");
    roof(base, atap, x, h, zf - d / 2, w + 0.6, 1.3, d + 0.8);
    box(base, "#6a4326", x - w * 0.18, x - w * 0.18 + 0.85, 0, 2.0, zf, zf + 0.04);
    box(base, "#2f4a5c", x + w * 0.12, x + w * 0.12 + 1.0, 1.1, 2.0, zf, zf + 0.04); box(base, "#f4f1e6", x + w * 0.12 - 0.06, x + w * 0.12 + 1.06, 1.04, 1.1, zf, zf + 0.09);
  };
  rumah(-8.5, 4.6, -1.7, 3.0, "#c8dbe8", "#a83f2a"); rumah(-14, 4.6, -1.9, 3.1, "#efd6c4", "#3f6a9c");
  rumah(9.8, 4.6, -1.7, 3.0, "#d9c2e0", "#9a4a30"); rumah(15.0, 4.2, -1.9, 3.2, "#e9e2b8", "#5a6a8a");
  // rumah nomor tujuh + teras
  box(base, "#f0e2c0", 0.8, 6.4, 0, 3.0, -3.9, -1.6, "plaster");
  roof(base, "#b9482c", 3.6, 3.0, -2.75, 6.2, 1.3, 3.4);
  box(base, "#d2b58a", 0.8, 4.1, 0, 0.15, -1.6, -0.45);
  box(base, "#b9482c", 0.7, 4.2, 2.55, 2.68, -1.6, -0.35);
  for (const x of [0.9, 4.0]) box(base, "#f4f1e6", x - 0.07, x + 0.07, 0.15, 2.55, -0.55, -0.41);
  box(base, "#6a4326", 4.75, 5.65, 0, 2.15, -1.6, -1.56); box(base, "#a8703f", 4.82, 5.58, 0.08, 2.08, -1.6, -1.55);
  box(base, "#f6f1e2", 1.5, 2.7, 1.05, 2.15, -1.6, -1.56); box(base, "#2f4a5c", 1.58, 2.62, 1.13, 2.07, -1.56, -1.55);
  box(base, "#6a4326", 2.08, 2.12, 1.13, 2.07, -1.55, -1.54); box(base, "#6a4326", 1.58, 2.62, 1.6, 1.64, -1.55, -1.54);
  box(base, "#c25a7a", 1.5, 1.78, 1.1, 2.1, -1.56, -1.5); box(base, "#c25a7a", 2.42, 2.7, 1.1, 2.1, -1.56, -1.5);
  // kursi rotan kosong
  const cx = CHAIR.x, RT = "#b07a3c", RD = "#8a5a2a";
  box(base, RD, cx - 0.34, cx + 0.34, 0.15, 0.5, -1.2, -0.58);
  for (let i = 0; i < 5; i++) box(base, "#c58e4c", cx - 0.32 + i * 0.13, cx - 0.22 + i * 0.13, 0.17, 0.48, -0.585, -0.575);
  box(base, RT, cx - 0.36, cx + 0.36, 0.5, 0.58, -1.22, -0.56);
  box(base, "#b8323a", cx - 0.3, cx + 0.3, 0.58, 0.65, -1.15, -0.64);
  ball(base, RT, cx, 1.12, -1.17, 0.3, 0.42, 0.04); ball(base, "#d6a05c", cx, 1.12, -1.14, 0.22, 0.34, 0.03); ball(base, "#b8323a", cx, 1.0, -1.1, 0.16, 0.2, 0.03);
  for (const s of [-1, 1]) { box(base, RT, cx + s * 0.36 - 0.035, cx + s * 0.36 + 0.035, 0.88, 0.93, -1.15, -0.65); cyl(base, RD, cx + s * 0.38, 0.72, -0.9, 0.028, 0.028, 0.5); cyl(base, RD, cx + s * 0.36, 0.95, -1.15, 0.03, 0.03, 0.9); }
  box(base, "#8a5a34", 3.05, 3.4, 0.15, 0.66, -1.05, -0.7); box(base, "#a8743c", 2.98, 3.47, 0.66, 0.7, -1.12, -0.63);
  cyl(base, "#d6ecf2", 3.22, 0.76, -0.88, 0.04, 0.035, 0.12); cyl(base, "#c9772a", 3.22, 0.75, -0.88, 0.032, 0.03, 0.08);
  cyl(base, "#a8503a", 1.15, 0.3, -0.75, 0.13, 0.1, 0.3); ball(base, "#4f9038", 1.15, 0.58, -0.75, 0.2, 0.17, 0.2); ball(base, "#e86a9a", 1.2, 0.72, -0.72, 0.07, 0.07, 0.07);
  // pos satpam
  box(base, "#e8d9a8", -3.4, -1.4, 0, 2.5, -1.7, -0.3, "plaster");
  roof(base, "#2f4a7a", -2.4, 2.5, -1.0, 2.5, 0.7, 2.2);
  box(base, "#4a2f1e", -3.2, -2.65, 0, 1.95, -0.3, -0.27);
  box(base, "#2f4a5c", -2.45, -2.0, 1.0, 1.8, -0.3, -0.27); box(base, "#f4f1e6", -2.5, -1.95, 0.94, 1.0, -0.3, -0.2);
  box(base, "#8a5a34", -3.45, -1.35, 0.8, 0.86, -0.3, 0.05);
  cyl(base, "#c9c5b8", -3.9, 1.7, -0.3, 0.035, 0.035, 3.4); box(base, "#d2342f", -3.86, -3.2, 3.0, 3.25, -0.3, -0.28); box(base, "#f6f1e6", -3.86, -3.2, 2.75, 3.0, -0.3, -0.28);
    // pohon & kendaraan lalu
  const pohon = (x, z, h, c) => { cyl(base, "#7a5434", x, h / 2, z, 0.14, 0.2, h); ball(base, c, x, h + 0.5, z, 1.3, 1.1, 1.3); };
  [[-5.5, -3.6, 4.0, "#4f8a36"], [7.4, -3.2, 4.4, "#5f9a3c"], [-11, -4, 4.8, "#4f8a36"], [12.5, -4, 4.6, "#6aa042"]].forEach((a) => pohon(...a));
  for (const [x, z, rx, ry, c] of [[-60, -110, 55, 24, "#6f9e47"], [30, -130, 70, 30, "#80ac58"], [95, -90, 55, 22, "#6f9e47"]]) ball(base, c, x, -3, z, rx, ry, rx * 0.6);

  // mobil (menghadap kiri)
  const mb = G("mobil"), cz = 1.5;
  box(mb, "#3a8fb0", 3.0, 6.6, 0.3, 0.88, cz - 0.8, cz + 0.8); box(mb, "#3a8fb0", 4.0, 5.9, 0.88, 1.42, cz - 0.74, cz + 0.74);
  box(mb, "#cfe6f0", 4.1, 4.8, 0.95, 1.36, cz + 0.74, cz + 0.76); box(mb, "#cfe6f0", 4.95, 5.8, 0.95, 1.36, cz + 0.74, cz + 0.76); box(mb, "#2a5a70", 4.85, 4.9, 0.92, 1.4, cz + 0.74, cz + 0.78);
  box(mb, "#cfe6f0", 4.0, 4.04, 0.95, 1.36, cz - 0.6, cz + 0.6);
  for (const x of [3.75, 5.85]) for (const z of [cz - 0.8, cz + 0.8]) { const w = cyl(mb, "#26222c", x, 0.3, z, 0.3, 0.3, 0.2); w.rotation.x = Math.PI / 2; const v = cyl(mb, "#c0c4cc", x, 0.3, z + (z > cz ? 0.08 : -0.08), 0.14, 0.14, 0.14); v.rotation.x = Math.PI / 2; }
  for (const z of [cz - 0.55, cz + 0.55]) { box(mb, "#fff2b0", 2.98, 3.04, 0.55, 0.72, z - 0.15, z + 0.15); box(mb, "#d2342f", 6.58, 6.64, 0.58, 0.7, z - 0.15, z + 0.15); }
  box(mb, "#2a2630", 4.8, 5.5, 0.52, 0.56, cz + 0.8, cz + 0.83);

  // pos: ruang dalam (x = ROOM)
  const rm = G("room"), R = ROOM;
  flat(rm, "#a87a4c", R - 4, R + 4, -2.3, 5, 0.005, "plank");
  box(rm, "#e9dcb5", R - 4, R + 4, 0, 3.2, -2.45, -2.3, "plaster"); box(rm, "#7a9a8a", R - 4, R + 4, 0, 1.0, -2.3, -2.27);
  box(rm, "#8a5a34", R - 1.5, R + 0.2, 0.74, 0.8, -2.25, -1.5); box(rm, "#6a4326", R - 1.5, R - 1.4, 0, 0.74, -2.25, -1.5); box(rm, "#6a4326", R + 0.1, R + 0.2, 0, 0.74, -2.25, -1.5);
  box(rm, "#2a2630", R - 1.3, R - 0.9, 0.8, 1.02, -2.15, -1.85); box(rm, "#ff9a3a", R - 1.25, R - 1.0, 0.86, 0.94, -1.85, -1.83);
  cyl(rm, "#c9ccd2", R - 0.45, 0.95, -1.95, 0.07, 0.07, 0.34); cyl(rm, "#e8e4d4", R - 0.15, 0.86, -1.8, 0.05, 0.045, 0.12); box(rm, "#f6f1e2", R - 0.85, R - 0.55, 0.8, 0.83, -1.95, -1.65);
  cyl(rm, "#3a3a46", R - 1.0, 0.9, -1.55, 0.02, 0.02, 0.2); ball(rm, "#ffe6a8", R - 1.0, 1.05, -1.55, 0.1, 0.08, 0.1);
  box(rm, "#6a4326", R - 2.45, R - 1.65, 1.15, 2.25, -2.3, -2.26); box(rm, "#ffd48a", R - 2.38, R - 1.72, 1.22, 2.18, -2.26, -2.25); box(rm, "#6a4326", R - 2.07, R - 2.03, 1.22, 2.18, -2.25, -2.24);
  box(rm, "#8a5a34", R + 1.1, R + 1.7, 0, 0.45, -0.6, 0.0); box(rm, "#8a5a34", R + 1.1, R + 1.7, 0.45, 0.52, -0.62, 0.02); box(rm, "#8a5a34", R + 1.1, R + 1.7, 0.5, 1.1, -0.64, -0.58);
  box(rm, "#f6f1e2", R + 0.75, R + 1.35, 1.7, 2.3, -2.3, -2.27); box(rm, "#3a4a6a", R + 0.78, R + 1.32, 1.74, 2.26, -2.27, -2.26);
};

// ---------------- benda 2D di dunia ----------------
export const fxAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  const dalam = id === "foto" || id === "haji";
  if (!dalam) {
    out.push({ kind: "papan", wall: true, x: -2.4, y: 2.05, z: -0.25, w: 1.7, h: 0.43 });
    out.push({ kind: "nomor", wall: true, x: 3.25, y: 1.85, z: -1.57, w: 0.55, h: 0.55 });
    out.push({ kind: "jam", wall: true, v: Math.floor(t) % 60, x: -1.67, y: 1.55, z: -0.25, w: 0.42, h: 0.42 });
  } else {
    out.push({ kind: "glow", x: ROOM - 1.0, y: 1.3, z: -2.26, w: 2.6, h: 2.6, a: 0.36 });
    out.push({ kind: "glow", x: ROOM - 2.05, y: 1.7, z: -2.255, w: 2.2, h: 2.2, a: 0.4 });
    out.push({ kind: "foto", wall: true, x: ROOM - 0.3, y: 1.7, z: -2.22, w: 0.62, h: 0.78 });
    out.push({ kind: "jam", wall: true, v: 0, x: ROOM + 1.05, y: 2.0, z: -2.22, w: 0.4, h: 0.4 });
  }
  if (id === "sore") out.push({ kind: "glow", x: -2.4, y: 1.3, z: 0.4, w: 5.0, h: 5.0, a: 0.28 });
  // ikon ajakan di akhir
  const pop = (kind, t0, x, y, sz) => {
    if (t < t0) return;
    const k = clamp((t - t0) / 0.38), s = (k < 1 ? 1 + 0.7 * Math.sin(k * Math.PI) * (1 - k * 0.2) : 1) * clamp(k * 3) * (1 + 0.035 * Math.sin((t - t0) * 6));
    out.push({ kind: "ikon", lapis: kind, x, y: y + 0.06 * Math.sin((t - t0) * 4), z: 0.9, w: sz * s, h: sz * s });
  };
  if (id === "cta1") pop("komentar", 51.47, 1.3, 3.0, 0.95);
  if (id === "cta2") { pop("hati", 52.73, 0.35, 3.0, 0.75); pop("lonceng", 53.27, 1.3, 3.0, 0.75); pop("tambah", 54.19, 2.25, 3.0, 0.75); }
  return out;
};

export const drawFx = (p, f) => {
  const g = p.g; g.lineJoin = "round"; g.lineCap = "round"; const INK = "#241726";
  const path = (d, fill, lw = 8) => { const P = new Path2D(d); g.fillStyle = fill; g.fill(P); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(P); };
  if (f.kind === "papan") { // 512 x 128
    path("M 8 8 L 504 8 L 504 120 L 8 120 Z", "#1f3a6b", 10); g.fillStyle = "#ffd83a"; g.font = "900 58px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("POS SATPAM", 256, 68);
  }
  if (f.kind === "nomor") { // 256 x 256
    path("M 12 12 L 244 12 L 244 244 L 12 244 Z", "#f6f6f2", 12); g.strokeStyle = "#2a5ca8"; g.lineWidth = 12; g.strokeRect(34, 34, 188, 188);
    g.fillStyle = INK; g.font = "900 170px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("7", 128, 138);
  }
  if (f.kind === "jam") { // 256 x 256, jam 06.00
    g.fillStyle = "#6a4326"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke();
    g.fillStyle = "#fbf8ee"; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
    g.strokeStyle = INK; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 5 : 9; g.beginPath(); g.moveTo(128 + Math.sin(a) * 78, 128 - Math.cos(a) * 78); g.lineTo(128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90); g.stroke(); }
    g.lineWidth = 13; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 190); g.stroke();
    g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 52); g.stroke();
    const a = (f.v || 0) / 60 * Math.PI * 2; g.strokeStyle = "#d2342f"; g.lineWidth = 4; g.beginPath(); g.moveTo(128 - Math.sin(a) * 18, 128 + Math.cos(a) * 18); g.lineTo(128 + Math.sin(a) * 80, 128 - Math.cos(a) * 80); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill();
  }
  if (f.kind === "foto") { // 400 x 500: foto lama Pak Haji di kursi rotan
    path("M 6 6 L 394 6 L 394 494 L 6 494 Z", "#6a4326", 12); path("M 28 28 L 372 28 L 372 472 L 28 472 Z", "#efe3c4", 6);
    g.save(); g.beginPath(); g.rect(46, 46, 308, 408); g.clip();
    g.fillStyle = "#d8c49a"; g.fillRect(40, 40, 320, 420); g.fillStyle = "#cdb58a"; g.fillRect(40, 330, 320, 130);
    g.fillStyle = "#8a6a44"; g.fillRect(64, 90, 90, 130); g.fillStyle = "#b8a37a"; g.fillRect(72, 98, 74, 114); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(64, 90, 90, 130);
    g.strokeStyle = INK; g.lineWidth = 36; g.beginPath(); g.ellipse(200, 215, 108, 150, 0, 0, 7); g.stroke(); g.strokeStyle = "#b07a3c"; g.lineWidth = 26; g.stroke();
    path("M 118 372 L 282 372 L 288 454 L 112 454 Z", "#b07a3c", 7);
    path("M 150 235 L 250 235 L 266 372 L 134 372 Z", "#f6f1e6", 7);
    path("M 134 372 L 266 372 L 274 410 L 126 410 Z", "#3f5a7a", 6);
    path("M 150 250 L 118 330 L 142 342 L 164 285 Z", "#f6f1e6", 5); path("M 250 250 L 282 330 L 258 342 L 236 285 Z", "#f6f1e6", 5);
    g.fillStyle = "#c99067"; g.strokeStyle = INK; g.lineWidth = 5; for (const x of [130, 270]) { g.beginPath(); g.arc(x, 340, 14, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = "#c99067"; g.beginPath(); g.ellipse(200, 190, 40, 46, 0, 0, 7); g.fill(); g.stroke();
    path("M 200 232 Q 160 238 160 205 Q 200 262 240 205 Q 240 238 200 232 Z", "#f4f1ea", 5);
    path("M 158 168 Q 160 128 200 124 Q 240 128 242 168 L 158 168 Z", "#fbf9f3", 6);
    g.fillStyle = INK; g.beginPath(); g.arc(186, 190, 4, 0, 7); g.arc(214, 190, 4, 0, 7); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(200, 206, 14, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = "rgba(110,70,30,.2)"; g.fillRect(40, 40, 320, 420);
    g.restore();
  }
  if (f.kind === "glow") { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,226,150,${f.a})`); gr.addColorStop(0.4, `rgba(255,214,120,${f.a * 0.35})`); gr.addColorStop(1, "rgba(255,200,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  if (f.kind === "ikon") { // 256 x 256
    const k = f.lapis;
    if (k === "hati") path("M 128 226 C 20 150 14 70 64 46 C 98 32 120 52 128 74 C 136 52 158 32 192 46 C 242 70 236 150 128 226 Z", "#ee3f5a", 12);
    if (k === "lonceng") { path("M 128 26 C 76 26 62 84 62 130 C 62 166 40 178 40 196 L 216 196 C 216 178 194 166 194 130 C 194 84 180 26 128 26 Z", "#ffcf3a", 12); path("M 100 206 Q 128 244 156 206 Z", "#ffcf3a", 10); g.fillStyle = INK; g.beginPath(); g.arc(128, 22, 11, 0, 7); g.fill(); }
    if (k === "tambah") { g.fillStyle = "#3aa8ee"; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 26; g.beginPath(); g.moveTo(128, 68); g.lineTo(128, 188); g.moveTo(68, 128); g.lineTo(188, 128); g.stroke(); }
    if (k === "komentar") { path("M 24 36 L 232 36 Q 244 36 244 48 L 244 162 Q 244 174 232 174 L 120 174 L 70 224 L 74 174 L 24 174 Q 12 174 12 162 L 12 48 Q 12 36 24 36 Z", "#ffffff", 12); g.fillStyle = INK; for (const x of [72, 128, 184]) { g.beginPath(); g.arc(x, 105, 15, 0, 7); g.fill(); } }
  }
};
export const FXSIZE = { papan: [512, 128], nomor: [256, 256], jam: [256, 256], foto: [400, 500], ikon: [256, 256], glow: [256, 256] };

/** benda di tangan, satuan desain kartu 600 x 1000 */
export const drawProp = (p, kind, hx, hy, dir, a) => {
  const g = p.g, INK = "#241726"; g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = INK; g.translate(hx, hy);
  if (kind === "paket") { g.lineWidth = 8; g.fillStyle = "#c8975a"; g.beginPath(); g.rect(-62, -48, 124, 96); g.fill(); g.stroke(); g.fillStyle = "#e8cf9a"; g.fillRect(-9, -48, 18, 96); g.lineWidth = 4; g.strokeRect(-9, -48, 18, 96); g.fillStyle = "#fff"; g.fillRect(18, -30, 36, 26); g.lineWidth = 3; g.strokeRect(18, -30, 36, 26); }
  g.restore();
};
