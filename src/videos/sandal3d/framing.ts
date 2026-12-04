// Adaptor QA framing untuk "Sandal Jepit Kiri Sebelah". Jalankan: node scripts/framing-check.mjs src/videos/sandal/framing.ts
import { camAt, SECONDS } from "./story";
import { stage } from "./people";
import { BODY, type Subject, type Prop } from "../../kit/framing";
import type { Cam } from "../../kit/camera";

const WHO: Record<string, { body: (typeof BODY)[keyof typeof BODY]; extra?: [number, number] }> = {
  darto: { body: BODY.stout }, darto_muda: { body: BODY.stout }, dimas: { body: BODY.adult, extra: [0.2, 0.2] },
  busri: { body: BODY.adult, extra: [0.2, 0.2] }, lastri: { body: BODY.kid, extra: [0.2, 0.2] }, lastri_d: { body: BODY.adult, extra: [0.2, 0.2] },
};
/** kartu yang berdiri di tanah (dasar = y - h/2 harus sekitar 0) */
const GROUND = new Set(["sepeda", "mobil"]);
/** ruang kosong di bawah gambar (m) karena dasar roda tidak persis di tepi kanvas */
const PAD: Record<string, number> = { mobil: 0.05, sepeda: 0.01 };

export const framing = {
  total: SECONDS,
  props: (t: number, cam: Cam): Prop[] =>
    (stage(t, cam as never).fx as any[]).filter((f) => f.h && f.draw && !f.flat).map((f) => ({ name: String(f.key).split("|")[0], bottom: f.y - f.h / 2 + (PAD[String(f.key).split("|")[0]] ?? 0), grounded: GROUND.has(String(f.key).split("|")[0]) })),
  camAt,
  subjects: (t: number, cam: Cam): Subject[] =>
    stage(t, cam as never).places.map((p) => ({ p, name: p.key.split("|")[0] })).filter(({ name }) => WHO[name])
      .map(({ p, name }) => ({ name, x: p.x, y: p.y, z: p.z, body: WHO[name].body, extra: WHO[name].extra })),
};
