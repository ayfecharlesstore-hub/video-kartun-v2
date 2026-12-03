// QA framing tanpa render: node scripts/framing-check.mjs <adaptor.ts> [langkah detik]
// Adaptor mengekspor `framing = { total, camAt, subjects(t, cam) }`. Keluaran: daftar rentang waktu bermasalah. Kode keluar 1 bila ada masalah.
import { build } from "esbuild";
import { pathToFileURL } from "url";
import fs from "fs";
import path from "path";

// adegan memuat tekstur kanvas saat impor; di Node cukup kanvas palsu yang menerima semua panggilan
const noop = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : noop), apply: () => noop, construct: () => noop, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => noop }) };
globalThis.window ??= globalThis;
const [, , entry, stepArg = "0.25"] = process.argv;
if (!entry) { console.error("pakai: node scripts/framing-check.mjs <adaptor.ts> [langkah]"); process.exit(2); }
const dir = path.resolve("node_modules/.cache/framing"); fs.mkdirSync(dir, { recursive: true });
const out = path.join(dir, "bundle.mjs"); // di dalam proyek supaya paket eksternal (three) ketemu
await build({ entryPoints: [entry], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error",
  // modul khusus browser (three, canvas) tidak dipakai di jalur hitung; biarkan eksternal bila ada
  external: ["three", "react", "react-dom", "remotion", "@react-three/*", "postprocessing"] });
const { framing } = await import(pathToFileURL(out).href);
const { checkAll, summarize } = await import(pathToFileURL((await build({ entryPoints: ["src/kit/framing.ts"], bundle: true, format: "esm", platform: "node", outfile: out.replace("bundle", "kit"), logLevel: "error" }).then(() => out.replace("bundle", "kit")))).href);
const step = +stepArg;
const issues = checkAll(framing.total, framing.camAt, framing.subjects, { step, propsAt: framing.props });
const rows = summarize(issues, step);
if (!rows.length) { console.log("framing OK: tidak ada tokoh terpotong, terlalu dekat, atau tertutup caption."); process.exit(0); }
for (const r of rows) console.log(`${r.who.padEnd(7)} ${r.kind.padEnd(18)} ${r.from.toFixed(2)}-${r.to.toFixed(2)} dtk  terburuk=${r.worst}`);
console.log(`\n${rows.length} masalah. Perbaiki kamera atau posisi tokoh, lalu jalankan lagi.`);
process.exit(1);
