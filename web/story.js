// Kamera, cahaya, efek 2D untuk "Penjual Balon Itu Tidak Pernah Menjual Balon Merah".
import * as S from './spec.js';
import { camFromKeys, idle, walk, clamp, q } from './motion.js';
export const FPS = S.FPS, TOTAL = S.TOTAL;
export const KIT = { trees: false };
export const shotAt = (f) => S.shotAt(f / FPS).s;
const start = (id) => Math.round(S.SHOTS.find((s) => s.id === id).t * FPS);
const len = (id) => { const i = S.SHOTS.findIndex((s) => s.id === id); return Math.round((i + 1 < S.SHOTS.length ? S.SHOTS[i + 1].t : S.SECONDS) * FPS) - start(id); };

const day = { az: 62, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 60, fogFar: 700,
  skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.2, shadowExt: 16, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff' };
export const LIGHTS = {
  sore: { ...day, az: 78, el: 17, sun: '#ffbf78', sunI: 2.3, hemi: 1.05, sky: '#f0d4a8', ground: '#9a8a58', fog: '#f4d8b0', fogNear: 40, fogFar: 460, skyTop: '#6c8cc8', skyHor: '#ffd7a2', sunDisc: '#fff0c8', sunSize: 0.006, sat: 1.08, vig: 0.28 },
  senja: { ...day, az: 84, el: 7, sun: '#ff9a58', sunI: 2.1, hemi: 0.95, sky: '#e8b898', ground: '#8a7450', fog: '#f0b894', fogNear: 30, fogFar: 380, skyTop: '#5a62a8', skyHor: '#ffb38a', sunDisc: '#ffd8a0', sunSize: 0.008, sat: 1.05, vig: 0.36 },
};
export const lightFor = (s) => ({ ...LIGHTS[s.light] });

const K = (f, pos, look, fov, extra = {}) => ({ f, pos, look, fov, ...extra });
// df: 0..1 dari panjang shot
const shot = (id, keys, kicks = []) => { const a = start(id), L = len(id) - 1; return [id, { keys: keys.map(([df, ...r]) => K(a + Math.round(df * L), ...r)), kicks: kicks.map(([t, amp]) => ({ f: Math.round(t * FPS), a: amp })) }]; };
const CAMS = Object.fromEntries([
  shot('buka', [[0, [-3.2, 1.6, 7.4], [0.5, 1.5, 0], 42, { roll: -2 }], [1, [-0.6, 1.7, 6.0], [0.5, 1.5, 0], 40, { roll: 1 }]]),
  shot('merah', [[0, [-1.3, 0.9, 2.8], [-0.35, 1.8, 0], 36, { roll: -4 }], [1, [-0.3, 1.5, 3.4], [0.1, 1.55, 0.2], 34, { roll: 2 }]]),
  shot('anak', [[0, [0.1, 1.4, 6.6], [0.1, 1.4, 0.3], 43, { roll: 2 }], [1, [0.1, 1.5, 6.0], [0.1, 1.45, 0.3], 42, { roll: -2 }]]),
  shot('geleng', [[0, [1.4, 1.6, 2.9], [0.55, 1.55, 0], 31, { roll: 3 }], [1, [1.1, 1.6, 2.6], [0.55, 1.55, 0], 28, { roll: -1 }]]),
  shot('heran', [[0, [-0.5, 1.4, 6.8], [0, 1.3, 1.0], 42, { roll: 2 }], [1, [0.8, 1.5, 6.2], [0.4, 1.3, 1.0], 40, { roll: -2 }]]),
  shot('aku', [[0, [0.0, 1.55, 6.0], [-0.1, 1.45, 0.3], 41, { roll: -2 }], [1, [0.0, 1.6, 5.6], [-0.1, 1.5, 0.3], 40, { roll: 2 }]]),
  shot('jawab', [[0, [1.6, 1.65, 2.7], [0.55, 1.6, 0], 30, { roll: 3 }], [1, [1.3, 1.65, 2.4], [0.55, 1.6, 0], 27, { roll: -1 }]]),
  shot('pudar', [[0, [0.7, 1.6, 2.5], [-0.3, 1.75, 0], 30, { roll: 3 }], [1, [0.4, 1.8, 2.8], [-0.3, 1.9, 0], 27, { roll: -2 }]]),
  shot('merantau', [[0, [1.7, 1.6, 3.3], [0.5, 1.5, 0], 33, { roll: -3 }], [1, [1.1, 1.6, 2.7], [0.5, 1.55, 0], 28, { roll: 1 }]]),
  shot('terdiam', [[0, [-0.2, 1.7, 3.0], [-0.8, 1.65, 0.4], 31, { roll: 2 }], [1, [-0.5, 1.7, 2.6], [-0.8, 1.65, 0.4], 29, { roll: -1 }]]),
  shot('datang', [[0, [-0.8, 1.5, 9.0], [-0.5, 1.4, 0], 43, { roll: -2 }], [1, [-0.8, 1.55, 8.2], [-0.5, 1.45, 0.4], 41, { roll: 2 }]]),
  shot('bisik', [[0, [-1.2, 1.6, 4.2], [-1.5, 1.55, 1.2], 32, { roll: -2 }], [1, [-1.4, 1.65, 3.5], [-1.5, 1.6, 1.2], 28, { roll: 1 }]]),
  shot('tanya', [[0, [0, 1.7, 7.8], [0, 1.5, 0.3], 40, { roll: -2 }], [1, [0, 1.75, 7.2], [0, 1.55, 0.3], 39, { roll: 1 }]]),
  shot('cta', [[0, [0, 1.9, 7.6], [0, 1.85, 0.3], 41, { roll: -1 }], [1, [0, 2.3, 9.2], [0, 1.95, 0.3], 44, { roll: 1 }]]),
]);
const FLASH = [];
export const camAt = (f) => {
  const s = shotAt(f), C = CAMS[s.id], c = camFromKeys(C.keys, f, { creep: 0.0004, kicks: C.kicks }), a = start(s.id);
  c.flash = FLASH.includes(s.id) && f - a < 7 ? (1 - (f - a) / 7) * 0.85 : 0;
  return c;
};
export const dofAt = (f) => {
  const c = camAt(f), s = shotAt(f), d = Math.hypot(...c.pos.map((v, i) => v - c.look[i]));
  return { focus: d, cinf: ['datang', 'heran', 'buka'].includes(s.id) ? 12 : 8, near: 0.6 };
};
export const worldAt = (f) => S.flagsAt(f / FPS);

const SIZE = { ujang: 1.04, aku: 1.0, anak: 0.62, dewi: 0.98, bang: 1.02, mbak: 0.96 };
let T_ = null;
export const bindToon = (T) => { T_ = T; };
export const actorsAt = (f) => S.actorsAt(f / FPS).map((a) => {
  const sh = shotAt(f), id = idle(f, a.seed), s = SIZE[a.who] || 1;
  const b = { ...a, tilt: q(a.tilt + id.tilt * 0.8, 1), headTilt: q(a.headTilt + id.headTilt * 0.6, 1) };
  if (a.walk) b.walk = q(walk(f, start(sh.id), 0.9, 0.35).phase, 2) || 0.01;
  const { x, y, z, gy, bob, blink, ...pose } = b;
  const tint = sh.light === 'senja' ? '#ffe2cc' : '#fff0dc';
  return { key: JSON.stringify(pose) + blink, draw: (p) => T_.warga(p, b), x, y: y + a.bob + id.bob, ground: gy, z, s, tint, blob: a.blob };
});

export const fxAt = (f, T) => {
  const s = shotAt(f), id = s.id, d = f - start(id), t = f / FPS, out = [];
  const FX = (key, draw, x, y, z, sc, extra = {}) => out.push({ key, draw, x, y: y - 1.07 * sc, z, s: sc, blob: false, shadow: false, order: 5, ...extra });
  const mv = (tx, ty, fn) => (p) => { p.g.translate(tx, ty); fn(p); };
  const stars = (x, y, z, sc) => FX('stars' + (d % 6), mv(90, 390, (p) => T.fxStars(p, (d % 18) / 18)), x, y, z, sc);
  for (const e of S.fxAt(t)) out.push({ plane: true, key: e.kind + (e.v ?? '') + (e.a ?? '') + (e.lapis ?? '') + (e.w > 1 && e.kind === 'glow' ? Math.round(e.w * 10) : ''), fx: e });
  return out;
};
