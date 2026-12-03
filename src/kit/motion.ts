// Gerak halus untuk kamera dan kartu tokoh. Diadaptasi dari cartoon-short-kit (engine/motion.js), waktu dalam DETIK
// supaya cocok dengan story.ts (words.json) dan fungsi tm().
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export type V3 = [number, number, number];
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** 0 sebelum a, 1 sesudah b, linear di antaranya */
export const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

export const ease = {
  /** linear: untuk dorongan kamera yang lambat dan rata (hindari lonjakan kecepatan di tengah) */
  lin: (t: number) => clamp01(t),
  /** smootherstep: meluncur halus */
  smooth: (t: number) => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); },
  /** cepat di awal, mendarat lembut */
  out: (t: number) => 1 - Math.pow(1 - clamp01(t), 3),
  in: (t: number) => Math.pow(clamp01(t), 3),
  /** melampaui sedikit lalu mengendap: muncul, tiba */
  back: (t: number, s = 1.7) => { t = clamp01(t) - 1; return t * t * ((s + 1) * t + s) + 1; },
  /** menarik ke belakang dulu, baru melaju */
  anticip: (t: number, s = 0.12) => { t = clamp01(t); return t < 0.25 ? -s * Math.sin((t / 0.25) * Math.PI) : ease.back((t - 0.25) / 0.75); },
  /** bergetar lalu diam (t dalam detik sejak pemicu) */
  spring: (t: number, freq = 3, damp = 5) => { t = Math.max(0, t); return 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t); },
};
export type EaseName = keyof typeof ease;

/** Catmull-Rom sentripetal melewati titik 3D; u 0..1 di sepanjang jalur */
export const spline = (pts: V3[], u: number): V3 => {
  const n = pts.length - 1, x = clamp01(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  const f = (k: number) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t);
  return [f(0), f(1), f(2)];
};

/** Napas dan goyang kecil. Pakai di SETIAP tokoh yang tampil supaya tidak ada yang beku. bob dalam fraksi tinggi, tilt dalam derajat. */
export const idle = (t: number, seed = 1) => ({
  bob: 0.006 * Math.sin((t * 30 + seed * 11) * 0.11),
  tilt: 1.2 * Math.sin((t * 30 + seed * 7) * 0.05),
  headTilt: 1.5 * Math.sin((t * 30 + seed * 5) * 0.037 + 1),
});

/** Kedip: kelopak 4 frame tiap 0,5-2,3 detik. Nilai 0 (buka), 0.5 (setengah), 1 (tutup). Kompatibel dengan FrontOpts.blink. */
export const blinkAt = (t: number, seed: number) => {
  const f = Math.floor(t * 30), per = 38 + ((seed * 17) % 31), ph = (f + seed * 13) % per;
  return ph < 2 ? 0.5 : ph < 4 ? 1 : 0;
};

/** Langkah: jarak tempuh (m) dan fase siklus 0..1 (untuk FrontOpts.phase). Mulai dari t0. */
export const walk = (t: number, t0: number, speed = 1.1, stride = 0.8) => {
  const s = Math.max(0, t - t0);
  return { dist: s * speed, phase: ((s * speed) / (2 * stride)) % 1 };
};

/** Mulut berbicara: bergantian dua ekspresi selama kata diucapkan (words.json), diam di luar itu. */
export const talkAt = <E,>(t: number, words: { s: number; e: number }[], open: E, shut: E, rate = 5): E => {
  const on = words.some((w) => t >= w.s && t <= w.e);
  return on && Math.floor(t * rate) % 2 ? open : shut;
};

/** Anggukan atau gelengan: sudut headTilt (derajat) yang meluruh. */
export const nod = (t: number, t0: number, amp = 6, hz = 2.2, decay = 3) => {
  const s = t - t0; return s < 0 ? 0 : amp * Math.exp(-decay * s) * Math.sin(2 * Math.PI * hz * s);
};

/** Bulatkan nilai di kunci kartu supaya kanvas hanya digambar ulang saat pose benar-benar berubah. */
export const q = (x: number, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
