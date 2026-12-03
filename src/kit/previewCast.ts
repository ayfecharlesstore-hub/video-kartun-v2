// Lembar pratinjau tokoh v2: semua pakaian x beberapa ekspresi, dan semua pose lengan. node scripts/preview-cast.mjs
import { Pen, bodyFront } from "../videos/bridge/toon";
import { OUTFITS, EXPRS, POSES } from "./outfits";

const names = Object.keys(OUTFITS) as (keyof typeof OUTFITS)[];
const cell = 300, H = 500, cols = EXPRS.length, rows = names.length + 1;
const cv = document.createElement("canvas"); cv.width = cols * cell; cv.height = rows * H; document.body.appendChild(cv);
const g = cv.getContext("2d")!; g.fillStyle = "#cfd9e2"; g.fillRect(0, 0, cv.width, cv.height);
const draw = (o: any, opts: any, cx: number, cy: number) => {
  const c = document.createElement("canvas"); c.width = 600; c.height = 1000; const p = new Pen(c.getContext("2d")!);
  bodyFront(p, o, { mode: "stand", seed: 3, ...opts }); g.drawImage(c, cx, cy, cell, H);
};
names.forEach((n, r) => EXPRS.forEach((e, c) => draw(OUTFITS[n], { expr: e }, c * cell, r * H)));
POSES.forEach((po, c) => { draw(OUTFITS.ojol, { expr: "grin", poseL: po, poseR: c % 2 ? po : undefined }, c * cell, names.length * H); });
(window as any).done = true;
