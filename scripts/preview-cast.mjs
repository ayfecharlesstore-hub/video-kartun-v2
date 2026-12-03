// Pratinjau tokoh v2: node scripts/preview-cast.mjs [keluaran.png]
import { build } from "esbuild"; import fs from "fs"; import path from "path"; import { createRequire } from "module"; import { execSync } from "child_process";
// playwright terpasang global di lingkungan ini, bukan di proyek
const req = createRequire(path.join(execSync("npm root -g").toString().trim(), "x.js")); const { chromium } = req("playwright");
const out = path.resolve(process.argv[2] ?? "out/preview-cast.png"); fs.mkdirSync(path.dirname(out), { recursive: true });
const js = path.resolve("node_modules/.cache/preview/cast.js"); fs.mkdirSync(path.dirname(js), { recursive: true });
await build({ entryPoints: ["src/kit/previewCast.ts"], bundle: true, outfile: js, format: "iife", logLevel: "error" });
const br = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const pg = await br.newPage({ viewport: { width: 3000, height: 4500 } });
pg.on("pageerror", (e) => console.error("galat:", e.message));
await pg.setContent("<body style='margin:0'></body>"); await pg.addScriptTag({ content: fs.readFileSync(js, "utf8") });
await pg.waitForFunction("window.done", null, { timeout: 60000 });
await pg.screenshot({ path: out }); await br.close(); console.log(out);
