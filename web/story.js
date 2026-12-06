// Kamera, cahaya, efek 2D untuk "Nelayan Itu Memberi Makan Perahu Tetangga".
import * as S from './spec.js';
import { camFromKeys, idle, walk, clamp, q } from './motion.js';
export const FPS = S.FPS, TOTAL = S.TOTAL;
export const KIT = { sea: { y: 0, z: -120 }, trees: false };
export const shotAt = (f) => S.shotAt(f / FPS).s;
const start = (id) => Math.round(S.SHOTS.find((s) => s.id === id).t * FPS);
const len = (id) => { const i = S.SHOTS.findIndex((s) => s.id === id); return Math.round((i + 1 < S.SHOTS.length ? S.SHOTS[i + 1].t : S.SECONDS) * FPS) - start(id); };

const day = { az: 62, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 60, fogFar: 700,
  skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.2, shadowExt: 16, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff' };
export const LIGHTS = {
  subuh: { ...day, az: 100, el: 12, sun: '#ffb890', sunI: 2.1, hemi: 1.05, sky: '#b8b0d8', ground: '#8a7a78', fog: '#f0c8c8', fogNear: 30, fogFar: 380, skyTop: '#5a70b8', skyHor: '#ffcfb0', sunDisc: '#ffe0c0', sunSize: 0.004, sat: 1.0, vig: 0.28, waterDeep: '#3a6a8a', waterShal: '#86aebf', glint: '#fff0e0' },
  siang: { ...day, az: 40, el: 52, sun: '#fff4dc', sunI: 2.7 },
  mendung: { ...day, el: 38, sun: '#c8d0e0', sunI: 1.0, hemi: 1.1, sky: '#7a8498', ground: '#5a6068', fog: '#8c98aa', fogNear: 10, fogFar: 150, skyTop: '#46526a', skyHor: '#8c98aa', sat: 0.72, vig: 0.42, waterDeep: '#2a4a60', waterShal: '#48687a', glint: '#c8d6e0' },
  malam: { ...day, az: 120, el: 50, sun: '#8da0d8', sunI: 0.9, hemi: 0.7, sky: '#2a3560', ground: '#202838', fog: '#1a2240', fogNear: 18, fogFar: 240, skyTop: '#0c1430', skyHor: '#26305a', sat: 0.9, gain: '#ffeacc', vig: 0.46, waterDeep: '#14243c', waterShal: '#2a4468', glint: '#ffe6a8' },
  kenang: { ...day, el: 24, hemi: 1.5, sun: '#ffe8b8', sky: '#fff0d0', ground: '#a89060', fog: '#ffeccc', fogNear: 14, fogFar: 200, skyTop: '#8fb8e8', skyHor: '#fff0c8', sat: 0.78, gain: '#fff2d6', lift: '#100a04', vig: 0.4, waterDeep: '#6a90a8', waterShal: '#c8d8d0' },
};
export const lightFor = (s) => ({ ...LIGHTS[s.light] });

const K = (f, pos, look, fov, extra = {}) => ({ f, pos, look, fov, ...extra });
// df: 0..1 dari panjang shot
const shot = (id, keys, kicks = []) => { const a = start(id), L = len(id) - 1; return [id, { keys: keys.map(([df, ...r]) => K(a + Math.round(df * L), ...r)), kicks: kicks.map(([t, amp]) => ({ f: Math.round(t * FPS), a: amp })) }]; };
const CAMS = Object.fromEntries([
  shot('buka', [[0, [-2.4, 2.2, 3.9], [-2.2, 1.9, -0.2], 40, { roll: -3 }], [0.5, [-0.5, 2.1, 3.7], [-0.3, 1.9, -0.2], 40, { roll: 1 }], [1, [1.5, 2.1, 3.5], [1.6, 1.9, -0.2], 40, { roll: 2 }]]),
  shot('bukan', [[0, [1.0, 2.1, 2.6], [1.6, 1.95, -0.2], 33, { roll: 3 }], [1, [1.9, 2.1, 2.3], [1.6, 1.95, -0.2], 31, { roll: -1 }]]),
  shot('perahu', [[0, [2.0, 1.4, 3.4], [3.2, 1.0, -1.5], 42, { roll: -4 }], [1, [3.4, 1.7, 1.8], [3.7, 0.9, -1.5], 34, { path: [[2.6, 1.3, 2.6]], roll: 2 }]]),
  shot('aku', [[0, [3.3, 2.0, 7.0], [3.3, 1.9, -0.2], 43, { roll: 2 }], [1, [3.3, 2.0, 5.8], [3.3, 1.9, -0.2], 41, { roll: -1 }]]),
  shot('tanya', [[0, [3.0, 2.0, 6.4], [3.3, 1.9, -0.2], 42, { roll: -2 }], [1, [3.5, 2.0, 5.6], [3.3, 1.9, -0.2], 40, { roll: 2 }]]),
  shot('senyum', [[0, [3.4, 2.0, 2.8], [3.9, 1.95, -0.5], 32, { roll: -3 }], [1, [3.7, 2.0, 2.5], [3.9, 1.95, -0.5], 30, { roll: 1 }]]),
  shot('tawa', [[0, [2.1, 1.7, 2.9], [2.7, 1.9, 0.1], 33, { roll: -5 }], [1, [2.5, 1.8, 3.1], [2.7, 1.9, 0.1], 34, { roll: 3 }]]),
  shot('melaut', [[0, [0.5, 1.8, 3.2], [-4, 1.0, -7], 40, { roll: 2 }], [1, [-1.5, 2.4, 4.8], [-6, 0.8, -9], 44, { path: [[-0.5, 2.0, 4.0]], roll: -2 }]]),
  shot('badai', [[0, [0.5, 1.7, 0.6], [-2.2, 1.1, -5.6], 42, { roll: 6 }], [0.5, [-0.4, 1.5, -1.0], [-2.2, 1.0, -5.6], 38, { roll: -7 }], [1, [-0.8, 1.4, -2.0], [-2.0, 1.0, -5.6], 33, { ease: 'back', roll: 4 }]], [[24.3, 0.03], [26.2, 0.04], [27.0, 0.03]]),
  shot('lampu', [[0, [1.0, 1.6, 4.6], [3.4, 1.5, -1.5], 42, { roll: -3 }], [1, [2.2, 1.7, 4.0], [3.0, 1.7, -1.5], 38, { roll: 1 }]]),
  shot('darto', [[0, [3.2, 2.0, 2.9], [3.7, 1.95, -0.4], 32, { roll: -3 }], [1, [3.5, 2.0, 2.5], [3.7, 1.95, -0.4], 30, { roll: 1 }]]),
  shot('pulang', [[0, [2.6, 1.7, 3.8], [-1.5, 0.9, -6], 40, { roll: -2 }], [1, [2.4, 1.6, 3.0], [0.8, 0.9, -3.5], 36, { roll: 2 }]]),
  shot('sahabat', [[0, [3.1, 2.0, 6.2], [3.15, 1.9, -0.2], 38, { roll: -2 }], [1, [3.2, 2.0, 5.2], [3.2, 1.9, -0.2], 35, { roll: 1 }]]),
  shot('kembali', [[0, [1.0, 1.6, 4.0], [-3, 1.0, -8], 42, { roll: -3 }], [1, [2.4, 2.4, 5.0], [-4, 0.8, -11], 44, { roll: 2 }]]),
  shot('sarapan', [[0, [3.5, 2.0, 2.9], [3.9, 1.95, -0.4], 32, { roll: 3 }], [1, [4.4, 2.0, 2.6], [3.9, 1.95, -0.4], 30, { roll: -2 }]]),
  shot('terdiam', [[0, [3.8, 2.0, 5.2], [3.9, 1.8, -0.4], 36, { roll: 2 }], [0.42, [3.8, 1.9, 4.4], [3.8, 1.6, -0.6], 34, { roll: -2 }], [1, [3.7, 1.7, 3.8], [3.7, 1.2, -1.0], 36, { roll: 1 }]]),
  shot('esok', [[0, [3.8, 2.8, 3.8], [3.75, 1.1, -1.5], 38, { roll: 3 }], [1, [3.7, 1.7, 2.4], [3.75, 1.1, -1.5], 34, { roll: -1 }]]),
  shot('daun', [[0, [3.7, 1.1, 1.5], [3.75, 1.2, -1.5], 32, { roll: -2 }], [1, [3.75, 1.5, 0.9], [3.75, 1.2, -1.5], 25, { roll: 1 }]]),
  shot('darto2', [[0, [3.5, 2.0, 2.9], [3.9, 1.95, -0.4], 32, { roll: -3 }], [1, [3.8, 2.0, 2.5], [3.9, 1.95, -0.4], 30, { roll: 1 }]]),
  shot('tanya2', [[0, [2.4, 1.8, 5.2], [3.6, 1.3, -1.5], 38, { roll: -3 }], [1, [3.3, 3.2, 6.8], [3.6, 1.3, -1.5], 40, { roll: 2 }]]),
  shot('cta1', [[0, [3.1, 2.0, 7.0], [3.1, 1.9, 0], 42, { roll: -2 }], [1, [3.1, 2.1, 6.2], [3.1, 1.95, 0], 40, { roll: 1 }]]),
  shot('cta2', [[0, [3.1, 2.1, 6.2], [3.1, 1.95, 0], 40, { roll: 1 }], [1, [3.1, 2.4, 8.2], [3.1, 2.0, 0], 44, { roll: -1 }]]),
]);
const FLASH = ['kembali', 'esok', 'melaut'];
export const camAt = (f) => {
  const s = shotAt(f), C = CAMS[s.id], c = camFromKeys(C.keys, f, { creep: 0.0004, kicks: C.kicks }), a = start(s.id);
  c.flash = FLASH.includes(s.id) && f - a < 7 ? (1 - (f - a) / 7) * 0.85 : 0;
  return c;
};
export const dofAt = (f) => {
  const c = camAt(f), s = shotAt(f), d = Math.hypot(...c.pos.map((v, i) => v - c.look[i]));
  return { focus: d, cinf: ['melaut', 'badai', 'lampu', 'pulang', 'kembali', 'tanya2'].includes(s.id) ? 12 : 8, near: 0.6 };
};
export const worldAt = (f) => S.flagsAt(f / FPS);

const SIZE = { darto: 1.04, aku: 1.0, teman: 1.0 };
let T_ = null;
export const bindToon = (T) => { T_ = T; };
export const actorsAt = (f) => S.actorsAt(f / FPS).map((a) => {
  const sh = shotAt(f), id = idle(f, a.seed), s = SIZE[a.who] || 1;
  const b = { ...a, tilt: q(a.tilt + id.tilt * 0.8, 1), headTilt: q(a.headTilt + id.headTilt * 0.6, 1) };
  if (a.walk) b.walk = q(walk(f, start(sh.id), 0.9, 0.35).phase, 2) || 0.01;
  const { x, y, z, gy, bob, blink, ...pose } = b;
  const tint = sh.light === 'malam' ? '#c8d0f0' : sh.light === 'mendung' ? '#d8def0' : sh.light === 'subuh' ? '#ffe6e0' : sh.light === 'kenang' ? '#fff0d8' : '#ffffff';
  return { key: JSON.stringify(pose) + blink, draw: (p) => T_.warga(p, b), x, y: y + a.bob + id.bob, ground: gy, z, s, tint };
});

export const fxAt = (f, T) => {
  const s = shotAt(f), id = s.id, d = f - start(id), t = f / FPS, out = [];
  const FX = (key, draw, x, y, z, sc, extra = {}) => out.push({ key, draw, x, y: y - 1.07 * sc, z, s: sc, blob: false, shadow: false, order: 5, ...extra });
  const mv = (tx, ty, fn) => (p) => { p.g.translate(tx, ty); fn(p); };
  const stars = (x, y, z, sc) => FX('stars' + (d % 6), mv(90, 390, (p) => T.fxStars(p, (d % 18) / 18)), x, y, z, sc);
  if (id === 'tawa' && d < 36) for (let i = 0; i < 3; i++) { const k = (t * 0.9 + i / 3) % 1; FX('note' + (i % 2), mv(190, 380, (p) => T.fxNote(p, i % 2, '#241726')), 2.4 + (i % 2 ? 0.5 : -0.45), 2.6 + k * 0.5, 0.2, 0.15, { alpha: q(1 - k * k, 1) }); }
  if (id === 'badai') for (let i = 0; i < 4; i++) { const k = ((t * 1.3 + i / 4) % 1); FX('puff' + q(k, 10), mv(150, 320, (p) => T.fxPuff(p, k)), -2.2 + (i - 1.5) * 0.5, 0.25, -5.3, 0.28, { alpha: q(1 - k, 1) }); }
  if (id === 'badai' && t > 26.2 && t < 27.4) stars(-1.7, 1.5, -5.3, 0.18);
  if (id === 'terdiam' && t > 54.4 && t < 55.2) stars(4.0, 1.0, -1.2, 0.18);
  if (id === 'darto2' && t > 64.3 && t < 65.3) stars(4.0, 2.3, -0.3, 0.15);
  for (const e of S.fxAt(t)) out.push({ plane: true, key: e.kind + (e.v ?? '') + (e.a ?? '') + (e.lapis ?? '') + (e.w > 1 && e.kind === 'glow' ? Math.round(e.w * 10) : ''), fx: e });
  return out;
};
