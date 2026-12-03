// Adaptor QA framing untuk "Sandal Jepit Kiri Sebelah". Jalankan: node scripts/framing-check.mjs src/videos/sandal/framing.ts
import { camAt, SECONDS } from "./story";
import { stage } from "./people";
import { BODY, type Subject } from "../../kit/framing";
import type { Cam } from "../../kit/camera";

const WHO: Record<string, { body: (typeof BODY)[keyof typeof BODY]; extra?: [number, number] }> = {
  darto: { body: BODY.stout }, darto_muda: { body: BODY.stout }, dimas: { body: BODY.adult, extra: [0.2, 0.2] },
  busri: { body: BODY.adult, extra: [0.2, 0.2] }, lastri: { body: BODY.kid, extra: [0.2, 0.2] }, lastri_d: { body: BODY.adult, extra: [0.2, 0.2] },
};
export const framing = {
  total: SECONDS,
  camAt,
  subjects: (t: number, cam: Cam): Subject[] =>
    stage(t, cam as never).places.map((p) => ({ p, name: p.key.split("|")[0] })).filter(({ name }) => WHO[name])
      .map(({ p, name }) => ({ name, x: p.x, y: p.y, z: p.z, body: WHO[name].body, extra: WHO[name].extra })),
};
