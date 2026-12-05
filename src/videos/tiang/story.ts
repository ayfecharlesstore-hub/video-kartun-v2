// "Kakek Menyiram Tiang Listrik" (versi kartun-v2): adaptor rencana adegan bersama.
import * as S from "./spec";
import type { Cam } from "../../kit/camera";
import type { V3 } from "../../kit/motion";
import { clamp01 } from "../../kit/motion";
export const FPS = S.FPS as number, SECONDS = S.SECONDS as number, TOTAL = S.TOTAL as number;
export type { Cam, V3 };
export type LightName = "siang" | "pagi" | "sore" | "senja" | "kenang" | "lampu" | "malam";
export type Shot = { id: string; t: number; light: LightName; blur: number; sun?: V3; disc?: boolean; focus?: V3 };
export const shotAt = (t: number) => S.shotAt(t) as { s: Shot; end: number };
export const camAt = (t: number) => S.camAt(t) as Cam;
export { clamp01 };
