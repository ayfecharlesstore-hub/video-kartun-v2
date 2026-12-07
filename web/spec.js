// "Petani Itu Membacakan Koran untuk Padi". Satuan meter, waktu detik.
export const FPS = 30, SECONDS = 65.0, TOTAL = 1950, ROOM = 200;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const q = (x, n = 100) => Math.round(x * n) / n;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const S = (id, t, light) => ({ id, t, light });
export const SHOTS = [
  S("buka", 0, "sore"), S("padi", 3.0, "sore"), S("koran", 5.4, "sore"), S("baca", 9.3, "sore"), S("bisik", 14.3, "sore"),
  S("aku", 19.5, "sore"), S("jawab", 24.4, "sore"), S("menoleh", 29.3, "sore"), S("teras", 31.6, "sore"), S("sakit", 37.8, "sore"),
  S("pandang", 41.8, "sore"), S("baca2", 46.0, "senja"), S("diam", 52.3, "senja"), S("tanya", 56.6, "senja"), S("cta", 60.9, "senja"),
];
export const shotAt = (t) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].t - 1e-4) i++; return { s: SHOTS[i], end: i + 1 < SHOTS.length ? SHOTS[i + 1].t : SECONDS }; };
export const flagsAt = (t) => ({});
const blink = (t, seed) => { const f = Math.floor(t * 30), per = 70 + (seed * 17) % 41, ph = (f + seed * 13) % per; return ph < 3; };
const talk = (t, a, b, open, shut) => (t >= a && t <= b && Math.floor((t - a) * 6) % 2 === 0 ? open : shut);
const SEED = { bayu: 7, aku: 5, bapak: 3, pakde: 9, ibu: 11 };
export const DECK = 0.3;                    // tinggi pematang
export const TY = 0.4;                      // lantai teras
export const BX = 0.6, AKX = -0.6;          // posisi Bayu dan aku
export const FX_ = 14.4, FZ = 0.6;          // posisi bapak di teras

export const actorsAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  const A = (who, x, z, o) => { const seed = SEED[who]; out.push({ who, x: q(x, 1000), y: DECK, gy: DECK, z, expr: "smile", pose: "hang", facing: 1, look: 1, tilt: 0, headTilt: q(1.4 * Math.sin(t * 1.1 + seed), 2), blink: blink(t, seed), bob: 0.004 * Math.sin(t * 3 + seed), seed, ...o }); };
  const B = (o = {}, x = BX) => A("bayu", x, 0, { prop: "koran", pose: "pegang", ...o });
  const K = (o = {}, x = AKX) => A("aku", x, 0.05, o);
  const talkB = (a, b, open = "smile") => talk(t, a, b, open, "smile");
  if (id === "buka") B({ expr: "smile", facing: 0, look: 0, headTilt: 2 });
  if (id === "padi") B({ expr: "smile", facing: 1, look: 1 });
  if (id === "koran") B({ expr: talk(t, 5.8, 8.6, "smile", "smile"), facing: 1, look: 1, pose: t < 6.6 ? "hang" : "pegang", prop: t < 6.6 ? undefined : "koran" });
  if (id === "baca") B({ expr: talk(t, 9.5, 13.1, "grin", "smile"), facing: 1, look: 1, headTilt: q(3 * Math.sin(t * 1.5), 2) });
  if (id === "bisik") {
    B({ expr: talk(t, 14.5, 18.4, "smile", "neutral"), facing: 1, look: 1 });
    const k = ramp(t, 14.3, 19.4), x1 = -4.2 + 8.0 * k, w = q((t * 1.5) % 1, 20) || 0.01;
    A("pakde", x1, 2.1, { pose: "hang", prop: undefined, facing: 1, look: -1, expr: talk(t, 14.6, 17.2, "whisper", "stern"), walk: w, headTilt: -5 });
    A("ibu", x1 - 0.95, 2.2, { pose: "hang", prop: undefined, facing: 1, look: -1, expr: "shock", walk: q(((t * 1.5) + 0.5) % 1, 20) || 0.01, headTilt: 5 });
  }
  if (id === "aku") { B({ expr: "smile", facing: 1, look: 1 }); K({ pose: "tunjuk", expr: talk(t, 19.9, 23.1, "grin", "smile"), facing: 1, look: 1, tilt: 3 }); }
  if (id === "jawab") { B({ expr: talk(t, 24.6, 28.1, "smile", "smile"), facing: -1, look: -1, tilt: -2 }); K({ expr: "smile", facing: 1, look: 1 }); }
  if (id === "menoleh") { B({ expr: "smile", facing: 1, look: 1 }); K({ expr: "wistful", facing: 1, look: ramp(t, 29.4, 30.0) > 0.5 ? 1 : -1, headTilt: 3 }); }
  if (id === "pandang") { /* pandangan dari teras: kosong dekat, Bayu kecil di kejauhan */ A("bayu", 0.6, 0, { prop: "koran", pose: "pegang", expr: "grin", facing: 1, look: 1, headTilt: q(3 * Math.sin(t * 1.5), 2) }); A("aku", AKX, 0.05, { expr: "wistful", facing: 1, look: 1 }); }
  if (id === "teras" || id === "sakit") out.push(bapakAt(t, id));
  if (id === "baca2") { B({ expr: talk(t, 46.2, 50.7, "grin", "smile"), facing: 1, look: 1, headTilt: q(3 * Math.sin(t * 1.5), 2) }); K({ expr: "tender", facing: 1, look: 1, headTilt: 3 }); }
  if (id === "diam") { B({ expr: "smile", facing: 1, look: 1 }); K({ expr: "tender", facing: 1, look: 1, headTilt: 4 }); }
  if (id === "tanya") { K({ expr: talk(t, 56.8, 60.1, "smile", "grin"), facing: 0, look: 0, headTilt: 3 }, -0.5); B({ expr: "smile", facing: 0, look: 0, pose: "hang", prop: undefined }, 0.5); }
  if (id === "cta") { K({ facing: 0, look: 0, expr: "grin", pose: Math.floor(t * 2.2) % 2 ? "dadah" : "hang" }, -0.5); B({ facing: 0, look: 0, expr: "grin", pose: "hang", prop: undefined }, 0.5); }
  return out;
};
const bapakAt = (t, id) => ({ who: "bapak", x: FX_, y: 0.1, gy: 0.0, z: FZ, expr: id === "sakit" && t > 38.3 ? "tender" : "neutral", pose: "hang", facing: -1, look: -1, tilt: 0, headTilt: q(2 + 1.5 * Math.sin(t * 0.9), 2), blink: blink(t, 3), bob: 0.003 * Math.sin(t * 2), seed: 3, blob: false });

// ---------------- dunia ----------------
export const buildWorld = (api) => {
  const { box, cyl, ball, cone, roof, flat } = api;
  const base = api.group("base");
  flat(base, "#9aa84a", -300, 300, -112, 40, 0.0, null).userData.ndSkip = true;                      // petak sawah dasar
  // pematang lebar (jalan tanah) + tepi
  box(base, "#a98a5a", -9, 18, 0.0, DECK, -1.0, 3.1);
  box(base, "#8a6c42", -9, 18, 0.0, DECK + 0.03, -1.1, -0.95);
  // sawah: rumpun padi menguning, dekat kamera saja (tampak dari pematang)
  const rr = (() => { let s = 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  const rumpun = (x, z) => { const c = rr() < 0.5 ? "#c8bb4a" : "#a9b848"; const h = 0.34 + rr() * 0.14; cone(base, c, x + (rr() - 0.5) * 0.25, 0.04 + h / 2, z + (rr() - 0.5) * 0.25, 0.17, h, 5); };
  for (let z = -1.5; z > -10; z -= 0.5) for (let x = -7; x < 11; x += 0.5) rumpun(x, z);
  for (let z = 3.6; z < 8.5; z += 0.5) for (let x = -7; x < 11; x += 0.5) rumpun(x, z);
  for (let z = -1.5; z > -4; z -= 0.6) for (let x = 11; x < 21; x += 0.8) rumpun(x, z - 3);
  // rumah kecil dengan teras di ujung (x ~ 15)
  box(base, "#d8c9a6", 12.7, 18.2, TY, 2.9, -2.6, -0.3, "plaster");
  box(base, "#8a6a44", 12.5, 16.6, 0.0, TY, -0.3, 1.5);                  // lantai teras
  box(base, "#6a4a30", 12.45, 16.65, TY, TY + 0.06, 1.42, 1.5);
  roof(base, "#8a4a34", 15.2, 2.9, -0.9, 6.4, 1.3, 5.0);
  for (const x of [12.6, 16.5]) cyl(base, "#6a4a30", x, TY + 1.25, 1.35, 0.07, 0.07, 2.5);
  box(base, "#5a4028", 14.9, 15.7, TY, 2.0, -0.32, -0.28);              // pintu
  box(base, "#a9c0c8", 13.0, 13.8, 1.1, 1.9, -0.32, -0.28);             // jendela
  // kursi roda: dua roda cakram, dudukan, sandaran, selimut sarung menutup kaki
  const CX = FX_, CZ = FZ;
  ball(base, "#4a4a54", CX + 0.12, TY + 0.3, CZ + 0.34, 0.3, 0.3, 0.03);
  ball(base, "#c8ccd0", CX + 0.12, TY + 0.3, CZ + 0.36, 0.2, 0.2, 0.01);
  ball(base, "#4a4a54", CX + 0.12, TY + 0.3, CZ - 0.34, 0.3, 0.3, 0.03);
  box(base, "#3a3a44", CX - 0.3, CX + 0.35, TY + 0.46, TY + 0.52, CZ - 0.3, CZ + 0.3);   // dudukan
  box(base, "#3a3a44", CX + 0.3, CX + 0.36, TY + 0.5, TY + 1.15, CZ - 0.3, CZ + 0.3);    // sandaran
  box(base, "#7a4a6a", CX - 0.42, CX + 0.2, TY + 0.4, TY + 0.66, CZ - 0.27, CZ + 0.27);
  box(base, "#8c5a7c", CX - 0.2, CX + 0.2, TY + 0.66, TY + 0.72, CZ - 0.25, CZ + 0.25);   // lipatan sarung
  for (const s of [-1, 1]) { box(base, "#2e2e36", CX - 0.2, CX + 0.28, TY + 0.6, TY + 0.66, CZ + s * 0.3 - 0.025, CZ + s * 0.3 + 0.025); box(base, "#2e2e36", CX + 0.34, CX + 0.52, TY + 1.12, TY + 1.17, CZ + s * 0.28 - 0.025, CZ + s * 0.28 + 0.025); } // sarung penutup kaki
  const palem = (x, z, h) => { cyl(base, "#8a6a44", x, h / 2, z, 0.12, 0.18, h); for (let i = 0; i < 6; i++) { const a = i * 1.047; ball(base, "#4f8a3c", x + Math.cos(a) * 0.9, h + 0.1, z + Math.sin(a) * 0.9, 0.9, 0.12, 0.28, -a); } };
  palem(19.3, 0.5, 5.0); palem(20.5, 2.2, 4.4); palem(-8.5, -3.5, 4.8); palem(-6.6, -8.5, 4.2); palem(8.5, -9.5, 4.6);
  for (const [x, z, rx, ry, c] of [[-80, -140, 70, 22, "#5f7a68"], [60, -160, 90, 26, "#6a8472"], [10, -200, 80, 18, "#7a9482"]]) ball(base, c, x, 0, z, rx, ry, rx * 0.5);
};

// posisi daun yang tertiup angin menuju teras (baca2, diam)
export const daunAt = (t, i) => { const k = ((t - 46.2) * 0.22 + i * 0.19) % 1, x0 = 1.0 + i * 0.5; return { x: x0 + k * 11, y: 1.5 + 0.35 * Math.sin(t * 2.2 + i * 1.7) + 0.5 * k, z: 0.6 + 0.6 * Math.sin(t * 0.9 + i), r: k }; };

// ---------------- benda 2D ----------------
export const fxAt = (t) => {
  const id = shotAt(t).s.id, out = [];
  if (id === "baca2" || id === "diam") for (let i = 0; i < 5; i++) { const d = daunAt(t, i); if (t > 46.2) out.push({ kind: "daun", x: d.x, y: d.y, z: d.z, w: 0.32, h: 0.2, a: Math.round(i) }); }
  const pop = (kind, t0, x, y, sz) => {
    if (t < t0) return;
    const k = clamp((t - t0) / 0.38), s = (k < 1 ? 1 + 0.7 * Math.sin(k * Math.PI) * (1 - k * 0.2) : 1) * clamp(k * 3) * (1 + 0.035 * Math.sin((t - t0) * 6));
    out.push({ kind: "ikon", lapis: kind, x, y: y + 0.06 * Math.sin((t - t0) * 4), z: 0.9, w: sz * s, h: sz * s });
  };
  if (id === "tanya") pop("komentar", 57.2, 0.0, 2.45, 0.7);
  if (id === "cta") { pop("hati", 61.1, -0.8, 3.1, 0.7); pop("lonceng", 62.0, 0.0, 3.1, 0.7); pop("tambah", 62.9, 0.8, 3.1, 0.7); }
  return out;
};

export const drawFx = (p, f) => {
  const g = p.g; g.lineJoin = "round"; g.lineCap = "round"; const INK = "#241726";
  const path = (d, fill, lw = 8) => { const P = new Path2D(d); g.fillStyle = fill; g.fill(P); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(P); };
  if (f.kind === "daun") { path("M 14 100 Q 60 20 150 30 Q 230 40 242 110 Q 160 150 80 138 Q 40 132 14 100 Z", f.a % 2 ? "#a8c050" : "#6aa844", 8); g.strokeStyle = "#4a7a30"; g.lineWidth = 5; g.beginPath(); g.moveTo(50, 90); g.lineTo(220, 90); g.moveTo(128, 40); g.lineTo(128, 130); g.stroke(); }
  if (f.kind === "ikon") {
    const k = f.lapis;
    if (k === "hati") path("M 128 226 C 20 150 14 70 64 46 C 98 32 120 52 128 74 C 136 52 158 32 192 46 C 242 70 236 150 128 226 Z", "#ee3f5a", 12);
    if (k === "lonceng") { path("M 128 26 C 76 26 62 84 62 130 C 62 166 40 178 40 196 L 216 196 C 216 178 194 166 194 130 C 194 84 180 26 128 26 Z", "#ffcf3a", 12); path("M 100 206 Q 128 244 156 206 Z", "#ffcf3a", 10); }
    if (k === "tambah") { g.fillStyle = "#3aa8ee"; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 26; g.beginPath(); g.moveTo(128, 68); g.lineTo(128, 188); g.moveTo(68, 128); g.lineTo(188, 128); g.stroke(); }
    if (k === "komentar") { path("M 24 36 L 232 36 Q 244 36 244 48 L 244 162 Q 244 174 232 174 L 120 174 L 70 224 L 74 174 L 24 174 Q 12 174 12 162 L 12 48 Q 12 36 24 36 Z", "#ffffff", 12); g.fillStyle = INK; for (const x of [72, 128, 184]) { g.beginPath(); g.arc(x, 105, 15, 0, 7); g.fill(); } }
  }
};
export const FXSIZE = { daun: [256, 160], ikon: [256, 256] };

/** benda di tangan, satuan desain kartu 600 x 1000 */
export const drawProp = (p, kind, hx, hy, dir, a) => {
  const g = p.g, INK = "#241726"; g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = INK; g.translate(hx, hy);
  if (kind === "koran") {
    g.lineWidth = 8; g.fillStyle = "#ece6d4"; g.beginPath(); g.moveTo(-96, -92); g.lineTo(96, -92); g.lineTo(104, 52); g.lineTo(-104, 52); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 5; g.beginPath(); g.moveTo(0, -92); g.lineTo(0, 52); g.stroke();
    g.lineWidth = 6; g.strokeStyle = "#6a6458"; g.beginPath(); g.moveTo(-80, -66); g.lineTo(-18, -66); g.moveTo(18, -66); g.lineTo(80, -66); g.stroke();
    g.lineWidth = 4; for (const y of [-40, -22, -4, 14, 32]) { g.beginPath(); g.moveTo(-84, y); g.lineTo(-14, y); g.moveTo(14, y); g.lineTo(84, y); g.stroke(); }
    g.fillStyle = "#b9b4a4"; g.fillRect(-82, -48, 30, 20); g.fillRect(24, -48, 30, 20);
  }
  g.restore();
};
