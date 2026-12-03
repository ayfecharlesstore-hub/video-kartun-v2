// Tekstur lukis v2 bergaya Indonesia: seng gelombang, bata merah, batik, kayu lapuk, tanah merah, plester retak, lumut.
// Memakai ctex/jit dari bridge (kanvas dengan cache). Semua tile-able, v = 0 di bawah.
import { ctex, jit } from "../videos/bridge/paint";

type G = CanvasRenderingContext2D;
const blot = (g: G, r: () => number, W: number, H: number, n: number, cols: string[], a: number, b: number) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length) % cols.length];
    g.beginPath(); g.ellipse(r() * W, r() * H, a + r() * b, (a + r() * b) * 0.55, r() * 3, 0, 7); g.fill();
  }
};

/** atap seng gelombang: alur vertikal, karat di tepi dan titik paku */
export const seng = (base = "#9aa3a8") => ctex("v2Seng" + base, 1024, 1024, (g, r) => {
  const W = 1024, n = 16, w = W / n;
  for (let i = 0; i < n; i++) {
    const gr = g.createLinearGradient(i * w, 0, (i + 1) * w, 0);
    gr.addColorStop(0, jit(r, base, 0.05, 2, 0.05)); gr.addColorStop(0.45, "#b9c2c7"); gr.addColorStop(0.55, "#b9c2c7"); gr.addColorStop(1, "rgba(60,70,78,1)");
    g.fillStyle = gr; g.fillRect(i * w, 0, w, 1024);
  }
  blot(g, r, W, 1024, 160, ["rgba(150,80,40,.3)", "rgba(110,60,30,.25)", "rgba(40,50,55,.12)"], 8, 50);
  for (let y = 100; y < 1024; y += 340) for (let i = 0; i < n; i++) { g.fillStyle = "rgba(70,50,40,.55)"; g.beginPath(); g.arc(i * w + w * 0.5, y, 4, 0, 7); g.fill(); }
  g.fillStyle = "rgba(140,70,30,.22)"; g.fillRect(0, 0, W, 30); g.fillRect(0, 994, W, 30);
});

/** bata merah dengan nat putih pudar */
export const bataMerah = () => ctex("v2Bata", 1024, 1024, (g, r) => {
  g.fillStyle = "#cdbfaa"; g.fillRect(0, 0, 1024, 1024);
  const bh = 64, bw = 128;
  for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) {
    const ox = (y % 2) * (bw / 2);
    g.fillStyle = jit(r, "#a8452f", 0.13, 6, 0.2); g.fillRect(x * bw + ox + 3, y * bh + 3, bw - 6, bh - 6);
    g.fillStyle = "rgba(0,0,0,.08)"; g.fillRect(x * bw + ox + 3, y * bh + bh - 12, bw - 6, 9);
  }
  blot(g, r, 1024, 1024, 120, ["rgba(255,240,220,.08)", "rgba(60,40,30,.1)"], 20, 70);
});

/** kain batik: kawung (lingkaran bertumpuk) pada dasar coklat soga */
export const batik = (bg = "#6b4426", fg = "#e6c98a") => ctex("v2Batik" + bg + fg, 512, 512, (g, r) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  const s = 64;
  for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) {
    const cx = x * s + (y % 2) * (s / 2), cy = y * s * 0.5;
    g.strokeStyle = fg; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, s * 0.46, s * 0.22, 0, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(cx, cy, s * 0.22, s * 0.46, 0, 0, 7); g.stroke();
    g.fillStyle = fg; g.beginPath(); g.arc(cx, cy, 3.5, 0, 7); g.fill();
  }
  blot(g, r, 512, 512, 60, ["rgba(0,0,0,.08)", "rgba(255,255,255,.05)"], 10, 30);
});

/** kayu lapuk: serat memanjang, bercak lumut hijau dan kelabu pudar */
export const kayuLapuk = (base = "#7a5c3e") => ctex("v2KayuLapuk" + base, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 8; i++) { g.fillStyle = jit(r, base, 0.12, 4, 0.15); g.fillRect(0, i * 128 + 3, 1024, 122); }
  g.strokeStyle = "rgba(30,20,12,.28)"; g.lineWidth = 2;
  for (let i = 0; i < 260; i++) { const y = r() * 1024, x = r() * 1024; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 80, y + (r() - 0.5) * 6, x + 160, y + (r() - 0.5) * 6, x + 240 * r(), y); g.stroke(); }
  g.fillStyle = "rgba(20,12,8,.4)"; for (let i = 0; i <= 8; i++) g.fillRect(0, i * 128 - 2, 1024, 4);
  blot(g, r, 1024, 1024, 70, ["rgba(190,190,180,.12)", "rgba(80,110,60,.14)"], 14, 60);
});

/** tanah merah becek: lintasan kaki dan genangan coklat */
export const tanahMerah = () => ctex("v2TanahMerah", 1024, 1024, (g, r) => {
  g.fillStyle = "#8c5a3a"; g.fillRect(0, 0, 1024, 1024);
  blot(g, r, 1024, 1024, 320, ["rgba(120,70,40,.25)", "rgba(170,110,70,.2)", "rgba(80,50,30,.2)"], 10, 60);
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,230,200,.18)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "rgba(90,60,40,.5)"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 50 + r() * 60, 20 + r() * 25, r(), 0, 7); g.fill(); }
});

/** plester dinding kampung: cat pudar, retak, noda hujan di bawah, v=0 di bawah */
export const plester = (wall = "#d8c9a6") => ctex("v2Plester" + wall, 1024, 1024, (g, r) => {
  g.fillStyle = wall; g.fillRect(0, 0, 1024, 1024);
  blot(g, r, 1024, 1024, 180, ["rgba(255,255,255,.1)", "rgba(120,90,50,.08)"], 24, 90);
  const gr = g.createLinearGradient(0, 700, 0, 1024); gr.addColorStop(0, "rgba(50,70,45,0)"); gr.addColorStop(1, "rgba(50,70,45,.4)"); g.fillStyle = gr; g.fillRect(0, 700, 1024, 324);
  g.strokeStyle = "rgba(60,45,30,.45)"; g.lineWidth = 2.5;
  for (let i = 0; i < 7; i++) { let x = r() * 1024, y = r() * 600; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 50; y += 20 + r() * 40; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = "rgba(140,85,55,.35)"; for (let i = 0; i < 6; i++) g.fillRect(r() * 1000, r() * 300, 3, 100 + r() * 300);
});

/** lapisan lumut transparan untuk ditumpuk di material lain (alpha ada) */
export const lumut = () => ctex("v2Lumut", 1024, 1024, (g, r) => {
  g.clearRect(0, 0, 1024, 1024);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${60 + (r() * 40) | 0},${110 + (r() * 50) | 0},${50 + (r() * 30) | 0},${0.12 + r() * 0.25})`;
    g.beginPath(); g.arc(r() * 1024, r() * 1024, 3 + r() * 22, 0, 7); g.fill();
  }
});
