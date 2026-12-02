// Adaptor QA framing untuk "Payung Hijau": menghubungkan camAt dan stage ke pemeriksa umum (src/kit/framing.ts).
// Jalankan: node scripts/framing-check.mjs src/videos/payung/framing.ts
import { camAt, SECONDS } from "./story";
import { stage } from "./people";
import { BODY, type Subject } from "../../kit/framing";
import type { Cam } from "../../kit/camera";

const WHO: Record<string, { body: (typeof BODY)[keyof typeof BODY]; extra?: [number, number] }> = {
  nek: { body: BODY.stout }, // lebar ekstra hanya saat payung terbuka (lihat subjects)
  raka: { body: BODY.kid },
  tini: { body: BODY.adult },
  anto: { body: BODY.adult, extra: [0.3, 0.3] }, // lengan terjulur dengan jas hujan
  ibu: { body: BODY.adult },
};

export const framing = {
  total: SECONDS,
  camAt,
  subjects: (t: number, cam: Cam): Subject[] =>
    stage(t, cam as never).places
      .map((p) => ({ p, name: p.key.split("|")[0] }))
      .filter(({ name }) => WHO[name])
      .map(({ p, name }) => ({ name, x: p.x, y: p.y, z: p.z, body: WHO[name].body, extra: name === "nek" && p.key.includes("payung_buka") ? [0.45, 0.45] : WHO[name].extra })),
};
