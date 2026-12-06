// Modul hujan realistis (dipakai bersama oleh spec.js tiap cerita).
// Di spec.js:  import { hujanFx, drawHujan, HUJAN_SIZE } from './hujan.js';
//   fxAt(t):   if (id === "hujan") out.push(...hujanFx(t, { x0: -4.2, x1: 0.4, zAtap: -1.7, yAtap: 0.98, lampX: -2.75 }));
//   drawFx:    drawHujan(p.g, f);      FXSIZE: { ...HUJAN_SIZE, ... }
//   flagsAt:   basah: id === "hujan"   (tanah basah + genangan + pantulan lampu; lihat main.js, blok "tanah basah")
// story.js: kunci key fx harus memuat e.lapis (key: e.kind + ... + (e.lapis ?? '')).
export const HUJAN_SIZE = { hujan: [256, 512], tetes: [512, 334], ciprat: [128, 80] };
export const hujanFx = (t, o = {}) => {
  const { x0 = -4.2, x1 = 0.4, zAtap = -1.7, yAtap = 0.98, tx = -2.3, tw = 3.0, zTanah = -1.4 } = o, out = [], f8 = Math.floor(t * 30 + 1e-6) % 8;
  for (let i = 0; i < 6; i++) out.push({ kind: "hujan", lapis: "jauh", frame: (f8 + i * 3) % 8, x: tx - 4.2 + i * 2.0, y: 2.3, z: zAtap + 0.15, w: 2.0, h: 4.8 });
  for (let i = 0; i < 5; i++) out.push({ kind: "hujan", lapis: "tengah", frame: (f8 + i * 5 + 1) % 8, x: tx - 2.6 + i * 1.5, y: 2.0, z: zAtap + 1.35 + (i % 2) * 0.3, w: 1.5, h: 4.2 });
  for (let i = 0; i < 3; i++) out.push({ kind: "hujan", lapis: "dekat", frame: (f8 + i * 3 + 2) % 8, x: tx - 0.8 + i * 1.2, y: 1.6, z: zAtap + 2.7 + (i % 2) * 0.25, w: 1.2, h: 3.0 });
  out.push({ kind: "tetes", frame: f8, x: tx, y: yAtap, z: zAtap, w: tw, h: tw * 0.653 });
  for (let i = 0; i < 30; i++) {
    const k = t * 3.1 + i * 0.377, n = Math.floor(k), ph = Math.floor((k - n) * 5); if (ph > 3) continue;
    const r = (v) => { const x = Math.sin(n * 12.9898 + i * 78.233 + v * 37.7) * 43758.5453; return x - Math.floor(x); };
    const w = 0.15 + r(3) * 0.1;
    out.push({ kind: "ciprat", frame: ph, x: x0 + r(1) * (x1 - x0), y: w * 0.28, z: i < 9 ? zAtap + 0.04 + r(2) * 0.12 : zTanah + r(2) * 2.6, w, h: w * 0.62 });
  }
  return out;
};
export const drawHujan = (g, f) => {
  if (f.kind === "hujan") {
    const [n, lw, len, al] = { jauh: [75, 1.3, 26, 0.42], tengah: [34, 2.0, 46, 0.55], dekat: [8, 4.2, 100, 0.3] }[f.lapis || "tengah"];
    for (let i = 0; i < n; i++) {
      const h = (v) => { const x = Math.sin(i * 91.7 + v * 17.3) * 43758.5453; return x - Math.floor(x); };
      const x = 16 + h(1) * 232, y = (h(2) * 512 + f.frame * 64) % 512, l = len * (0.7 + h(3) * 0.6);
      for (const yy of [y, y - 512]) { const gr = g.createLinearGradient(x, yy, x - l * 0.14, yy + l); gr.addColorStop(0, "rgba(190,215,255,0)"); gr.addColorStop(0.75, `rgba(214,232,255,${al * (0.5 + h(4) * 0.7)})`); gr.addColorStop(1, "rgba(214,232,255,0)"); g.strokeStyle = gr; g.lineWidth = lw * (0.7 + h(5) * 0.6); g.beginPath(); g.moveTo(x, yy); g.lineTo(x - l * 0.14, yy + l); g.stroke(); }
    }
  }
  if (f.kind === "tetes") for (let i = 0; i < 24; i++) {
    const x = 10 + i * 21.3 + 6 * Math.sin(i * 5.1); g.fillStyle = "rgba(210,232,255,.9)"; g.beginPath(); g.ellipse(x, 4, 2.4, 4, 0, 0, 7); g.fill();
    for (let j = 0; j < 2; j++) { const k = ((f.frame / 8) + j * 0.5 + i * 0.37) % 1, y = 6 + 322 * k * k, l = 5 + 30 * k, gr = g.createLinearGradient(x, y - l, x, y); gr.addColorStop(0, "rgba(200,225,255,0)"); gr.addColorStop(1, "rgba(225,240,255,.85)"); g.strokeStyle = gr; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, Math.max(0, y - l)); g.lineTo(x, y); g.stroke(); }
  }
  if (f.kind === "ciprat") {
    const k = (f.frame + 1) / 4, al = 1 - f.frame / 4.5; g.strokeStyle = `rgba(205,228,255,${al})`; g.fillStyle = `rgba(225,240,255,${al})`; g.lineWidth = 3; g.beginPath(); g.ellipse(64, 66, 16 + 40 * k, 5 + 8 * k, 0, 0, 7); g.stroke();
    for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.12 + i * 0.19), d = 14 + 38 * k, x = 64 + Math.cos(a) * d, y = 62 + Math.sin(a) * d * (1.25 - 0.6 * k); g.lineWidth = 3.4; g.beginPath(); g.moveTo(64 + Math.cos(a) * d * 0.55, 62 + Math.sin(a) * d * 0.65); g.lineTo(x, y); g.stroke(); g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); }
  }
};
