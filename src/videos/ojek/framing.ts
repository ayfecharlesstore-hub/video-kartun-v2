// QA framing: node scripts/framing-check.mjs src/videos/ojek/framing.ts
import { camAt, SECONDS } from "./story";
import { stage } from "./people";
import { BODY, type Subject, type Prop } from "../../kit/framing";
import type { Cam } from "../../kit/camera";
const WHO: Record<string, { body: (typeof BODY)[keyof typeof BODY] }> = {
  aku: { body: BODY.kid }, ibu: { body: BODY.adult }, ujang: { body: BODY.adult }, tini: { body: BODY.stout }, mandor: { body: BODY.stout },
};
export const framing = {
  total: SECONDS,
  props: (t: number, cam: Cam): Prop[] =>
    (stage(t, cam as never).fx as any[]).filter((f) => f.key === "motor").map((f) => ({ name: "motor", bottom: f.y - f.h / 2 + (8 / 400) * f.h, grounded: true })),
  camAt,
  subjects: (t: number, cam: Cam): Subject[] =>
    // ibu di adegan kamar sengaja membungkuk dari tepi tempat tidur
    stage(t, cam as never).places.map((p) => ({ p, name: p.key.split("|")[0] })).filter(({ name }) => WHO[name] && !(p0(t) && name === "ibu"))
      .map(({ p, name }) => ({ name, x: p.x, y: p.y, z: p.z, body: WHO[name].body })),
};
function p0(t: number) { return t >= 49.35 && t < 51.2; }
