// Cahaya per suasana: siang (bengkel), kenang (kilas balik hangat), sore (pertemuan).
import { LightName } from "./story";
import type { Light } from "../jam/lights";
import { LIGHTS as JAM } from "../jam/lights";

export type { Light };
export const LIGHTS: Record<LightName, Light> = {
  siang: {
    lit: [1.3, 1.16, 0.96], shade: [0.55, 0.58, 0.74], lift: [0.05, 0.055, 0.08], lambert: 0.22, sideK: 0.9, term: 0.12, sat: 1.04, bounce: [0.03, 0.025, 0.01],
    charTint: [1.0, 0.95, 0.88], charShade: 0.9, charGrad: 0.06, bodyGrad: 0.16, sideTint: [0.93, 0.92, 0.98],
    sky: ["#e9eef2", "#d6e4f0", "#b4d0ea", "#8fb8e4", "#5f97d8"], e: [0, 4, 10, 20, 42], fog: "#dde8ef", fogNear: 24, fogFar: 200,
    cloud: { lit: "#ffffff", mid: "#e6edf6", shade: "#bdc9e4" }, sunDisc: "#fff2d8", grade: "day", gradeK: 0.28,
  },
  kenang: JAM.kenang,
  sore: JAM.sore,
};
