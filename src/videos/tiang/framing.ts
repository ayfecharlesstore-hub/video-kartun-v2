// QA framing: node scripts/framing-check.mjs src/videos/tiang/framing.ts
import { camAt, SECONDS } from "./story";
import { stage } from "./people";
import { BODY, type Subject, type Prop } from "../../kit/framing";
import type { Cam } from "../../kit/camera";
const KID = ["aku", "teman1", "teman2"];
export const framing = {
  total: SECONDS,
  props: (_t: number, _cam: Cam): Prop[] => [],
  camAt,
  subjects: (t: number, cam: Cam): Subject[] =>
    stage(t, cam as never).places.map((p) => ({ name: p.name, x: p.x, y: p.y, z: p.z, body: KID.includes(p.name) ? BODY.kid : BODY.adult })),
};
