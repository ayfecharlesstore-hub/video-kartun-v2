// Efek suasana realistis selain hujan. Dipakai dari fxAt di spec.js (semuanya kartu bidang 2D di dunia).
// import { suasanaFx, drawSuasana, SUASANA_SIZE } from './suasana.js';
//   fxAt(t):  out.push(...suasanaFx(t, [ {kind:"sinar", x,y,z, w:1.6,h:3.2, a:.5}, {kind:"debu", x,y,z, w:3,h:2}, {kind:"kabut", ...}, {kind:"asap", ...}, {kind:"api", ...} ]));
//   drawFx:   drawSuasana(p.g, f);      FXSIZE: { ...SUASANA_SIZE, ... }      story.js: key harus memuat e.frame
// Pakai sesuai situasi (lihat SKILL.md, tabel "Realisme per situasi"): sinar+debu = siang cerah/ruang berdebu; kabut = subuh, kenangan, tempat lembap;
// asap = dapur, bakar sampah, knalpot; api = lampu minyak, tungku, api unggun (berkedip, ikut menerangi sekitar).
export const SUASANA_SIZE = { sinar: [256, 512], debu: [256, 256], kabut: [512, 160], asap: [128, 256], api: [128, 160] };
export const suasanaFx = (t, list) => list.map((e) => {
  const rate = { sinar: 0, debu: 12, kabut: 3, asap: 15, api: 15 }[e.kind] ?? 0, frame = rate ? Math.floor(t * rate) % (e.kind === "kabut" ? 60 : 48) : 0;
  return { ...e, frame, seed: e.seed ?? 1, a: e.a ?? 0.5, t };
});
const rnd = (i, v) => { const x = Math.sin(i * 91.7 + v * 17.3) * 43758.5453; return x - Math.floor(x); };
export const drawSuasana = (g, f) => {
  const a = f.a ?? 0.5;
  if (f.kind === "sinar") { // berkas cahaya miring, tepi lembut, sedikit berkedip karena daun
    const tw = 0.85 + 0.15 * Math.sin(f.t * 1.3 + f.seed);
    for (const [x0, x1, k] of [[70, 150, 1], [20, 100, 0.55], [120, 200, 0.4]]) {
      const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, `rgba(255,240,190,${a * k * tw})`); gr.addColorStop(0.7, `rgba(255,236,170,${a * k * tw * 0.35})`); gr.addColorStop(1, "rgba(255,230,160,0)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, 0); g.lineTo(x1 + 70, 512); g.lineTo(x0 + 40, 512); g.closePath(); g.fill();
    }
  }
  if (f.kind === "debu") for (let i = 0; i < 34; i++) { // debu melayang pelan di sinar
    const ph = f.frame / 48, x = (rnd(i, 1) * 256 + 30 * Math.sin((ph + rnd(i, 2)) * 6.283) + ph * 20 * (rnd(i, 3) - 0.3)) % 256, y = ((rnd(i, 4) * 256 - ph * 40 * (0.4 + rnd(i, 5))) % 256 + 256) % 256, r = 1.2 + rnd(i, 6) * 2.4;
    g.fillStyle = `rgba(255,248,220,${a * (0.35 + 0.5 * rnd(i, 7))})`; g.beginPath(); g.arc((x + 256) % 256, y, r, 0, 7); g.fill();
  }
  if (f.kind === "kabut") for (let i = 0; i < 6; i++) { // lapisan kabut tipis yang bergeser
    const ph = f.frame / 60, y = 20 + i * 22 + 6 * Math.sin((ph + i * 0.17) * 6.283), x = (((ph * (i % 2 ? 1 : -1) * 120 + i * 90) % 512) + 512) % 512;
    for (const xx of [x, x - 512]) { const gr = g.createRadialGradient(xx + 256, y, 0, xx + 256, y, 230); gr.addColorStop(0, `rgba(236,240,246,${a * 0.38})`); gr.addColorStop(1, "rgba(236,240,246,0)"); g.save(); g.translate(0, y); g.scale(1, 0.28); g.translate(0, -y); g.fillStyle = gr; g.fillRect(xx, y - 260, 512, 520); g.restore(); }
  }
  if (f.kind === "asap") for (let k = 0; k < 7; k++) { // gumpalan naik, membesar, memudar
    const u = ((f.frame / 48) * 2 + k / 7) % 1, x = 64 + 22 * Math.sin(u * 7 + k) + 14 * u, y = 240 - u * 220, r = 10 + u * 34;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(210,210,216,${a * (1 - u) * 0.8})`); gr.addColorStop(1, "rgba(210,210,216,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  if (f.kind === "api") { // lidah api berkedip + bara
    const fl = 0.85 + 0.15 * Math.sin(f.frame * 1.9 + f.seed) + 0.08 * Math.sin(f.frame * 4.1), h = 100 * fl, sw = 8 * Math.sin(f.frame * 0.9);
    for (const [c, s] of [["#ff7a1a", 1], ["#ffc23a", 0.68], ["#fff3b0", 0.36]]) { g.fillStyle = c; g.beginPath(); g.moveTo(64, 150); g.quadraticCurveTo(64 - 44 * s, 110, 64 - 6 * s + sw * s, 150 - h * s); g.quadraticCurveTo(64 + 40 * s, 110, 64, 150); g.fill(); }
    for (let i = 0; i < 5; i++) { const u = ((f.frame / 48) * 3 + i / 5) % 1; g.fillStyle = `rgba(255,180,60,${1 - u})`; g.beginPath(); g.arc(64 + 26 * Math.sin(i * 2.7 + u * 3), 130 - u * 110, 2.2, 0, 7); g.fill(); }
  }
};
