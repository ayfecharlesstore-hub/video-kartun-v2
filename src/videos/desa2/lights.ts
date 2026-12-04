import type { Light } from "../jam/lights";
export type { Light };
export const LIGHTS: Record<"siang", Light> = {
  siang: {
    lit: [1.42, 1.24, 0.95], shade: [0.6, 0.64, 0.8], lift: [0.05, 0.06, 0.09], lambert: 0.2, sideK: 0.92, term: 0.1, sat: 1.12, bounce: [0.04, 0.05, 0.02],
    charTint: [1.0, 0.97, 0.92], charShade: 0.92, charGrad: 0.05, bodyGrad: 0.12, sideTint: [0.95, 0.95, 1.0],
    sky: ["#f0f7fb", "#d3e9f7", "#9fcdf2", "#5aa6ee", "#2f86e6"], e: [0, 5, 14, 28, 55], fog: "#d6e9f4", fogNear: 14, fogFar: 150,
    cloud: { lit: "#ffffff", mid: "#eef3fa", shade: "#c8d6ea" }, sunDisc: "#fff4dc", grade: "day", gradeK: 0.22,
  },
};
