// Pratinjau tekstur dan properti v2: node scripts/preview-world.mjs [keluaran.png]
import { build } from "esbuild"; import fs from "fs"; import path from "path"; import { createRequire } from "module"; import { execSync } from "child_process";
// playwright terpasang global di lingkungan ini, bukan di proyek
const req = createRequire(path.join(execSync("npm root -g").toString().trim(), "x.js")); const { chromium } = req("playwright");
const out = path.resolve(process.argv[2] ?? "out/preview-world.png"); fs.mkdirSync(path.dirname(out), { recursive: true });
const js = path.resolve("node_modules/.cache/preview/village.js"); fs.mkdirSync(path.dirname(js), { recursive: true });
await build({ entryPoints: ["src/kit/previewVillage.ts"], bundle: true, outfile: js, format: "iife", logLevel: "error" });
const br = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const pg = await br.newPage({ viewport: { width: 540, height: 960 } });
pg.on("pageerror", (e) => console.error("galat:", e.message));
await pg.setContent("<body style='margin:0'></body>"); await pg.addScriptTag({ content: fs.readFileSync(js, "utf8") });
await pg.waitForFunction("window.done", null, { timeout: 60000 });
const shots = await pg.evaluate("window.shots"); shots.forEach((d, i) => fs.writeFileSync(out.replace(/\.png$/, `-${i}.jpg`), Buffer.from(d.split(",")[1], "base64"))); await br.close(); console.log(shots.length);
