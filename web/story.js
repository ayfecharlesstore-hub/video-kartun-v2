// Kamera, cahaya, efek 2D untuk "Satpam Itu Hormat ke Kursi Kosong".
import * as S from './spec.js';
import { camFromKeys, idle, walk, clamp, q } from './motion.js';
export const FPS = S.FPS, TOTAL = S.TOTAL;
export const KIT = { ditchZ: null, bridgeX: null, well: null, stump: null, trees: false };
const R = S.ROOM;
export const shotAt = (f) => S.shotAt(f / FPS).s;
const start = (id) => Math.round(S.SHOTS.find((s) => s.id === id).t * FPS);

const day = { az: 62, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 60, fogFar: 700,
  skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.2, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff' };
const golden = { ...day, az: 28, el: 17, sky: '#a89cc8', ground: '#6a4c40', hemi: 1.05, sun: '#ffbc74', sunI: 2.8, fog: '#f0b88c', skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', vig: 0.26, shadowExt: 18 };
const night = { ...day, az: 100, el: 55, sun: '#ffd890', sunI: 1.5, hemi: 0.8, sky: '#7c86c4', ground: '#4a3c48', fog: '#1c2038', fogNear: 14, fogFar: 90, skyTop: '#101830', skyHor: '#202848', vig: 0.45, shadowExt: 8 };
export const LIGHTS = {
  pagi: { ...day, az: 40, el: 28, sun: '#ffdca8', sunI: 2.7, sky: '#cfd0f0', fog: '#f6d8bc', skyTop: '#6a8ed0', skyHor: '#ffd8a8', sunDisc: '#fff4d4', sunSize: 0.003 },
  sore: golden,
  sendu: { ...day, el: 38, sun: '#dfe4f2', sunI: 1.5, hemi: 1.2, sky: '#b4bcd4', ground: '#6a6c78', fog: '#c8ceda', fogNear: 25, fogFar: 260, skyTop: '#7f8fb8', skyHor: '#d8dcea', sat: 0.7, vig: 0.38 },
  lampu: { ...night, az: 80, el: 40, sun: '#ffc880', sunI: 1.7, hemi: 1.05, sky: '#b0a0c0', ground: '#6a5048', gain: '#ffeacc', fogNear: 40, fogFar: 200, vig: 0.4 },
  kenang: { ...day, el: 30, hemi: 1.5, sun: '#ffe8b8', sky: '#fff0d0', ground: '#a89060', fog: '#ffeccc', fogNear: 30, fogFar: 300, skyTop: '#8fb8e8', skyHor: '#fff0c8', sat: 0.78, gain: '#fff2d6', lift: '#100a04', vig: 0.4 },
};
export const lightFor = (s) => ({ ...LIGHTS[s.light] });

const K = (f, pos, look, fov, extra = {}) => ({ f, pos, look, fov, ...extra });
const shot = (id, keys, kicks = []) => { const a = start(id); return [id, { keys: keys.map(([df, ...r]) => K(a + df, ...r)), kicks: kicks.map(([df, amp]) => ({ f: a + df, a: amp })) }]; };
const at = (id, t) => Math.round(t * FPS) - start(id);
const CAMS = Object.fromEntries([
  shot('buka', [[0, [-0.7, 1.5, 3.9], [0.05, 1.3, 0.3], 40, { roll: -3 }], [62, [-0.2, 1.45, 3.2], [0.05, 1.33, 0.3], 38, { path: [[-0.5, 1.4, 3.5]], roll: 1 }]]),
  shot('kursi', [[0, [0.9, 0.9, 3.0], [2.1, 0.85, -0.9], 38, { roll: 4 }], [56, [1.7, 1.0, 2.2], [2.1, 0.9, -0.9], 36, { path: [[1.3, 0.95, 2.6]], roll: 0 }]]),
  shot('pagi', [[0, [-0.2, 1.5, 3.6], [-1.3, 1.4, -0.1], 38, { roll: 3 }], [59, [-1.3, 1.45, 2.9], [-1.4, 1.4, 0.0], 36, { path: [[-0.8, 1.5, 3.3]], roll: -2 }]]),
  shot('nama', [[0, [-0.35, 1.52, 3.0], [0.0, 1.45, 0.3], 33, { roll: -3 }], [56, [-0.1, 1.5, 2.6], [0.0, 1.45, 0.3], 31, { roll: -1 }]]),
  shot('teras', [[0, [0.2, 1.5, 5.4], [2.7, 1.3, -1.2], 42, { roll: -3 }], [89, [2.2, 1.7, 3.0], [3.0, 1.7, -1.5], 36, { path: [[1.3, 1.55, 4.4]], roll: 2 }]]),
  shot('kurir', [[0, [-1.5, 1.3, 5.0], [-1.0, 1.1, 0.6], 42, { roll: 4 }], [68, [-0.6, 1.35, 4.7], [-0.7, 1.15, 0.6], 41, { path: [[-1.1, 1.3, 4.9]], roll: -2 }]]),
  shot('tanya', [[0, [-0.9, 1.4, 5.2], [-0.65, 1.25, 0.5], 44, { roll: -3 }], [71, [-0.4, 1.4, 4.7], [-0.65, 1.25, 0.5], 42, { path: [[-0.7, 1.4, 5.0]], roll: 2 }]]),
  shot('menoleh', [[0, [0.8, 1.45, 2.4], [0.0, 1.4, 0.3], 32, { roll: 3 }], [62, [-0.2, 1.5, 2.6], [0.0, 1.4, 0.3], 31, { path: [[0.4, 1.5, 2.4]], roll: -2 }]]),
  shot('tawa', [[0, [-0.7, 0.55, 4.0], [-1.3, 1.3, 1.1], 42, { roll: -6 }], [25, [-0.9, 0.65, 4.7], [-1.3, 1.25, 1.1], 42, { ease: 'back', roll: 4 }], [77, [-1.4, 1.5, 5.6], [-1.9, 1.2, 0.8], 42, { roll: 2 }]], [[8, 0.03], [30, 0.02]]),
  shot('sore', [[0, [-0.3, 1.3, 6.4], [-1.7, 1.25, 0.0], 40, { roll: 3 }], [53, [-1.1, 1.35, 5.4], [-2.2, 1.25, 0.0], 38, { path: [[-0.7, 1.3, 6.0]], roll: -2 }]]),
  shot('foto', [[0, [R + 1.3, 1.7, 1.2], [R - 0.3, 1.6, -2.2], 36, { roll: -4 }], [113, [R - 0.3, 1.7, -0.4], [R - 0.3, 1.7, -2.2], 28, { path: [[R + 0.5, 1.65, 0.5]], roll: 0 }]]),
  shot('haji', [[0, [R + 0.1, 1.45, 1.7], [R + 0.1, 1.5, -1.0], 36, { roll: -2 }], [83, [R + 0.0, 1.5, 1.3], [R + 0.05, 1.5, -1.2], 33, { roll: 1 }]]),
  shot('beliau', [[0, [0.95, 1.3, 8.4], [0.95, 1.2, 0], 40, { roll: -3 }], [68, [1.0, 1.3, 6.8], [1.0, 1.25, 0], 38, { roll: 1 }]]),
  shot('berpulang', [[0, [1.8, 0.8, 2.5], [2.1, 0.85, -0.9], 38, { roll: 3 }], [80, [2.3, 2.8, 4.8], [2.1, 0.6, -0.9], 38, { path: [[2.0, 1.6, 3.4]], roll: -2 }]]),
  shot('belum', [[0, [-0.3, 1.45, 2.5], [0.0, 1.4, 0.3], 32, { roll: -3 }], [71, [1.0, 1.55, 6.2], [1.0, 1.25, -0.2], 42, { path: [[0.4, 1.5, 4.0]], roll: 2 }]]),
  shot('minggu', [[0, [1.2, 2.4, 9.2], [1.2, 1.2, 0], 44, { roll: -2 }], [41, [1.2, 2.1, 8.4], [1.2, 1.2, 0], 43, { roll: 0 }]]),
  shot('mobil', [[0, [3.3, 1.7, 10.4], [3.3, 1.0, 0.9], 42, { roll: -3 }], [98, [2.9, 1.4, 8.2], [2.9, 0.95, 0.7], 40, { path: [[3.2, 1.6, 9.4]], roll: 2 }]]),
  shot('duduk', [[0, [0.9, 1.1, 3.0], [2.1, 1.0, -0.9], 34, { roll: -3 }], [65, [1.7, 1.15, 2.4], [2.1, 1.0, -0.9], 32, { roll: 1 }]]),
  shot('hormat2', [[0, [1.05, 1.4, 7.8], [1.05, 1.1, 0], 42, { roll: 2 }], [65, [1.05, 1.35, 7.0], [1.05, 1.1, 0], 40, { roll: -1 }]]),
  shot('balas', [[0, [1.05, 1.35, 7.0], [1.05, 1.1, 0], 40, { roll: -1 }], [at('balas', 46.3), [1.3, 1.3, 5.8], [1.2, 1.1, -0.2], 36], [at('balas', 46.9), [1.95, 1.1, 3.3], [2.05, 1.1, -0.9], 32, { ease: 'back', roll: 3 }], [95, [2.0, 1.1, 3.1], [2.05, 1.12, -0.9], 31, { roll: 2 }]], [[at('balas', 46.7), 0.02]]),
  shot('cta1', [[0, [1.2, 1.5, 7.8], [1.2, 1.5, 0], 44, { roll: -2 }], [116, [1.2, 1.6, 7.0], [1.2, 1.6, 0], 43, { roll: 1 }]]),
  shot('cta2', [[0, [1.2, 1.6, 7.0], [1.2, 1.6, 0], 43, { roll: 1 }], [95, [1.2, 1.9, 8.6], [1.2, 1.7, 0], 44, { roll: -1 }]]),
]);
const FLASH = ['beliau', 'berpulang', 'minggu'];
export const camAt = (f) => {
  const s = shotAt(f), C = CAMS[s.id], c = camFromKeys(C.keys, f, { creep: 0.0004, kicks: C.kicks }), a = start(s.id);
  c.flash = FLASH.includes(s.id) && f - a < 7 ? (1 - (f - a) / 7) * 0.85 : 0;
  return c;
};
export const dofAt = (f) => {
  const c = camAt(f), s = shotAt(f), d = Math.hypot(...c.pos.map((v, i) => v - c.look[i]));
  const cinf = { buka: 8, kursi: 6, pagi: 9, nama: 9, teras: 6, kurir: 8, tanya: 8, menoleh: 9, tawa: 6, sore: 8, foto: 5, haji: 7, beliau: 9, berpulang: 6, belum: 9, minggu: 12, mobil: 8, duduk: 7, hormat2: 9, balas: 9, cta1: 10, cta2: 10 }[s.id];
  return { focus: d, cinf, near: 0.6 };
};
export const worldAt = (f) => S.flagsAt(f / FPS);

const SIZE = { warno: 1.04, aku: 1.0, haji: 1.0, anak: 0.64 };
export const actorsAt = (f) => S.actorsAt(f / FPS).map((a) => {
  const sh = shotAt(f), id = idle(f, a.seed);
  const s = SIZE[a.who] || 1;
  const b = { ...a, tilt: q(a.tilt + id.tilt * 0.8, 1), headTilt: q(a.headTilt + id.headTilt * 0.6, 1) };
  if (a.walk) b.walk = q(walk(f, start(sh.id), 0.9, 0.35).phase, 2) || 0.01;
  const { x, y: _y, z, bob, blink, ...pose } = b;
  const tint = sh.light === 'lampu' ? '#ffe4c4' : sh.light === 'sendu' ? '#d8def0' : sh.light === 'sore' ? '#ffe6d0' : sh.light === 'kenang' ? '#fff0d8' : '#ffffff';
  return { key: JSON.stringify(pose) + blink, draw: (p) => T_.warga(p, b), x, y: a.y + a.bob + id.bob, z, s, tint };
});
let T_ = null;
export const bindToon = (T) => { T_ = T; };

export const fxAt = (f, T) => {
  const s = shotAt(f), id = s.id, d = f - start(id), t = f / FPS, out = [];
  const FX = (key, draw, x, y, z, sc, extra = {}) => out.push({ key, draw, x, y: y - 1.07 * sc, z, s: sc, blob: false, shadow: false, order: 5, ...extra });
  const mv = (tx, ty, fn) => (p) => { p.g.translate(tx, ty); fn(p); };
  const puffs = (x, z, every) => { const k = q((d % every) / every, 1); FX('puff' + k, mv(150, 320, (p) => T.fxPuff(p, k)), x, 0.1, z + 0.05, 0.3); };
  const stars = (x, y, z, sc) => FX('stars' + (d % 6), mv(90, 390, (p) => T.fxStars(p, (d % 18) / 18)), x, y, z, sc);
  const actors = S.actorsAt(t), who = (w) => actors.find((a) => a.who === w);
  if (id === 'kurir' && t < 12.8 && who('aku')) puffs(who('aku').x - 0.1, 1.1, 8);
  if (id === 'tawa') {
    for (let i = 0; i < 4 && t < 19.2; i++) { const k = (t * 0.9 + i / 4) % 1; FX('note' + (i % 2), mv(190, 380, (p) => T.fxNote(p, i % 2, '#241726')), -0.6 + (i % 2 ? 0.45 : -0.4) + 0.1 * Math.sin(i * 3), 1.9 + k * 0.55, 1.1, 0.15, { alpha: q(1 - k * k, 1) }); }
    if (d >= 6 && d < 30) stars(-0.5, 1.95, 1.15, 0.2);
  }
  if (id === 'beliau' && t > 29.35 && t < 30.2) stars(2.0, 1.65, -0.3, 0.22);
  if (id === 'balas' && t > 46.6 && t < 47.6) stars(1.5, 1.35, -0.1, 0.2);
  if (id === 'balas' && t > 46.9) for (let i = 0; i < 2; i++) { const k = (t * 1.1 + i * 0.5) % 1; FX('tear', (p) => T.fxDrip(p), WXr + 0.1, 1.5 - 0.3 * k * k, 0.32, 0.1, { alpha: q(1 - k * k * k, 1) }); }
  for (const e of S.fxAt(t)) out.push({ plane: true, key: e.kind + (e.frame ?? '') + (e.a ?? '') + (e.v ?? '') + (e.lapis ?? ''), fx: e });
  return out;
};
const WXr = S.WX;
