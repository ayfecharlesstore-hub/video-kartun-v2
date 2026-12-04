// QA framing: node scripts/framing-check.mjs src/videos/bapak/framing.ts
import { camAt, SECONDS } from "./story";
import { stage } from "./people";
import { BODY, type Subject, type Prop } from "../../kit/framing";
import type { Cam } from "../../kit/camera";

const WHO: Record<string, { body: (typeof BODY)[keyof typeof BODY]; extra?: [number, number] }> = {
  aku: { body: BODY.kid }, sinta: { body: BODY.kid }, bapak: { body: BODY.adult }, juragan: { body: BODY.stout }, ibu: { body: BODY.stout },
};
export const framing = {
  total: SECONDS,
  props: (_t: number, _cam: Cam): Prop[] => [],
  camAt,
  subjects: (t: number, cam: Cam): Subject[] =>
    stage(t, cam as never).places.map((p) => ({ p, name: p.key.split("|")[0] })).filter(({ name }) => WHO[name])
      .map(({ p, name }) => ({ name, x: p.x, y: p.y, z: p.z, body: WHO[name].body, extra: WHO[name].extra })),
};
