// Cahaya cerah bergaya contoh cartoon-short-kit: langit biru, bayangan tegas.
import type { LightName } from "./story";
import type { Light } from "../jam/lights";
export type { Light };
const siang: Light = {
  lit: [1.18, 1.1, 1.0], shade: [0.46, 0.48, 0.64], lift: [0.03, 0.035, 0.06], lambert: 0.3, sideK: 0.84, term: 0.14, sat: 0.96, bounce: [0.03, 0.03, 0.01],
  charTint: [1.0, 0.96, 0.9], charShade: 0.9, charGrad: 0.07, bodyGrad: 0.18, sideTint: [0.9, 0.9, 0.97],
  sky: ["#c3daf2", "#a9cdf0", "#86b4ea", "#5f9bdf", "#3f80d4"], e: [0, 4, 10, 20, 42], fog: "#cadcf0", fogNear: 45, fogFar: 380,
  cloud: { lit: "#ffffff", mid: "#e8f0fa", shade: "#c3d2ea" }, sunDisc: "#fff4d8", grade: "day", gradeK: 0.0,
};
export const LIGHTS: Record<LightName, Light> = {
  siang,
  pagi: { ...siang, lit: [1.28, 1.1, 0.92], charTint: [1.0, 0.93, 0.84], sky: ["#ffe0b8", "#f4d8c4", "#bcd2f0", "#8ab4ea", "#5f93d6"], fog: "#f2dcc4", gradeK: 0.08 },
  sore: { ...siang, lit: [1.58, 1.05, 0.66], shade: [0.36, 0.3, 0.5], charTint: [1.0, 0.86, 0.72], sky: ["#ffc88a", "#f6b28a", "#d89c94", "#a888ac", "#7a7ab8"], fog: "#f0c098", grade: "golden", gradeK: 0.3 },
  senja: { ...siang, lit: [1.55, 0.88, 0.52], shade: [0.28, 0.23, 0.44], charTint: [1.0, 0.8, 0.64], sky: ["#ffb074", "#ee9474", "#c07c8c", "#8a68a0", "#5f5c9c"], fog: "#e8a080", grade: "golden", gradeK: 0.3 },
  kenang: { ...siang, lit: [1.38, 1.22, 0.96], shade: [0.66, 0.55, 0.52], lift: [0.08, 0.065, 0.05], sat: 0.86, sky: ["#fff0c8", "#fae8cc", "#e0e0e0", "#b8d0ec", "#8fb8e8"], fog: "#ffeccc", fogNear: 20, fogFar: 200, grade: "golden", gradeK: 0.22 },
  lampu: { ...siang, lit: [1.2, 0.86, 0.56], shade: [0.3, 0.22, 0.36], charTint: [1.0, 0.88, 0.74], sky: ["#202848", "#1c2440", "#182038", "#141c34", "#101830"], fog: "#201830", grade: "golden", gradeK: 0.2 },
  malam: { ...siang, lit: [1.05, 0.9, 0.7], shade: [0.24, 0.26, 0.46], charTint: [0.98, 0.9, 0.84], sky: ["#202848", "#1c2440", "#182038", "#141c34", "#101830"], fog: "#1c2038", gradeK: 0.15 },
};
