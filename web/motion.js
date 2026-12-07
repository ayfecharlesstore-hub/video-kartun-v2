// Motion helpers: smooth, continuous, "animated" movement for cameras and cards.
// Import in story.js:  import { M } from './motion.js';
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const M = {
  smooth: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },           // smootherstep (glides)
  easeOut: (t) => 1 - Math.pow(1 - clamp(t), 3),                                          // fast start, soft land (reference "burst" moves)
  easeIn: (t) => Math.pow(clamp(t), 3),
  back: (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; },        // overshoot then settle (pops, arrivals)
  anticip: (t, s = 0.12) => { t = clamp(t); return t < 0.25 ? -s * Math.sin(t / 0.25 * Math.PI) : M.back((t - 0.25) / 0.75); }, // wind-up then go
  spring: (t, freq = 3, damp = 5) => { t = Math.max(0, t); return 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t); },  // settle wobble (t in s)
};
/** Centripetal Catmull-Rom through 3D points; u in [0,1] over the whole path (constant-ish speed). */
export const spline = (pts, u) => {
  const n = pts.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  return p1.map((_, k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t));
};
/** Camera from keys {f,pos,look,fov,roll,ease?}. 3+ keys inside one glide use a spline (no corners).
 *  Every hold creeps (push-in) so nothing ever freezes; add kicks for impacts. */
export const camFromKeys = (K, f, { creep = 0.0012, kicks = [] } = {}) => {
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else {
    const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f), a = K[i], b = K[i + 1];
    const ease = M[b.ease || 'smooth'], t = ease((f - a.f) / (b.f - a.f));
    if (b.path) { // optional via-points for curved moves: b.path = [[x,y,z], ...]
      const pts = [a.pos, ...b.path, b.pos]; c = { pos: spline(pts, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    } else c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  c.fov *= 1 - creep * Math.max(0, f - K[0].f) * 0.15; // gentle push-in during holds
  for (const k of kicks) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } }
  return c;
};
/** Idle life for a card: breathing bob + small sway, deterministic per seed. Use on EVERY on-screen character. */
export const idle = (f, seed = 1) => ({
  bob: 0.016 * Math.sin((f + seed * 11) * 0.11),
  tilt: 2.8 * Math.sin((f + seed * 7) * 0.05) + 1.2 * Math.sin((f + seed * 3) * 0.13),
  headTilt: 3.2 * Math.sin((f + seed * 5) * 0.037 + 1) + 1.5 * Math.sin((f + seed) * 0.09),
});
/** Blink: 4-frame lid every 0.5-2.3 s. */
export const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
/** Walk: phase for step cycles + planted travel. speed m/s, stride m. */
export const walk = (f, f0, speed = 1.1, stride = 0.8) => { const t = Math.max(0, f - f0) / 30; return { dist: t * speed, phase: (t * speed / (2 * stride)) % 1 }; };
/** Round values used in card keys so canvas redraws happen only when the pose visibly changes. */
export const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

/** GERAK TOKOH (agar tidak seperti patung). Pakai dari spec.js/story.js. */
export const MOVE = 2.4; // pengali gerak hidup (napas, goyang badan, miring kepala) saat berdiri
/** pose tangan berganti menurut daftar [[t0, t1, 'pose'], ...]; di luar daftar = rest. */
export const beat = (t, list, rest = 'hang') => { for (const [a, b, p] of list) if (t >= a && t < b) return p; return rest; };
/** getar tangan saat bicara/menekankan (nilai untuk a.shake, 0 di luar a..b). */
export const emph = (t, a, b, hz = 2.6) => (t >= a && t <= b ? Math.sin((t - a) * hz * 6.283) * 0.8 + 0.2 : 0);
/** mengangguk/menggeleng: kembalikan derajat headTilt. kind 'angguk' | 'geleng' */
export const nod = (t, a, b, kind = 'angguk') => (t < a || t > b ? 0 : (kind === 'geleng' ? 7 : 4) * Math.sin((t - a) * (kind === 'geleng' ? 11 : 8)) * (1 - (t - a) / (b - a) * 0.4));
/** langkah maju/mundur halus: offset x dari x0 ke x1 antara t0..t1 (smoothstep). */
export const step = (t, t0, t1, x0, x1) => { const k = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))); return x0 + (x1 - x0) * k * k * (3 - 2 * k); };

// ---- sinkron mulut: bukaan dari amplitudo suara (python3 envelope.py -> web/mouth.js)
import { MOUTH } from './mouth.js';
/** bukaan mulut 0..1 pada detik t (suara yang sama dengan narasi) */
export const mouthAt = (t) => MOUTH[Math.max(0, Math.min(MOUTH.length - 1, Math.round(t * 30)))] || 0;
/** pengganti talk(): ekspresi buka saat suara keras, tutup saat jeda, hanya di rentang [a,b] */
export const talkEnv = (t, a, b, open, shut) => (t >= a && t <= b && mouthAt(t) > 0.3 ? open : shut);
