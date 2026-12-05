// Cahaya: malam (biru, bulan), lampu (pabrik, hangat), subuh (merah muda lembut).
import type { LightName } from "./story";
import type { Light } from "../jam/lights";
import { LIGHTS as JAM } from "../jam/lights";
export type { Light };
export const LIGHTS: Record<LightName, Light> = {
  malam: {
    lit: [0.78, 0.86, 1.28], shade: [0.26, 0.29, 0.52], lift: [0.02, 0.025, 0.07], lambert: 0.3, sideK: 0.84, term: 0.16, sat: 0.98, bounce: [0.02, 0.015, 0.0],
    charTint: [0.88, 0.89, 1.0], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.82, 0.84, 0.98],
    sky: ["#40598a", "#31477a", "#243763", "#18274c", "#0e1836"], e: [0, 4, 10, 20, 42], fog: "#2c4170", fogNear: 14, fogFar: 110,
    cloud: { lit: "#7488b8", mid: "#556a9a", shade: "#394a78" }, sunDisc: "#d8e4ff", grade: "day", gradeK: 0.12,
  },
  lampu: { ...JAM.kenang, lit: [1.45, 1.18, 0.82], shade: [0.42, 0.33, 0.38], gradeK: 0.2 },
  subuh: { ...JAM.sore, lit: [1.25, 1.02, 0.98], shade: [0.42, 0.4, 0.6], sky: ["#ffd0b8", "#e8b8c8", "#b8a8d0", "#8a96c8", "#5a70a8"], fog: "#d8b8c4" },
};
