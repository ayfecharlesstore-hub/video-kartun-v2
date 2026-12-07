#!/usr/bin/env python3
"""Cek otomatis ringan atas semua frame:  python3 cek_frame.py [folder_frame]
Gagal hanya bila ada frame hilang/rusak/salah ukuran. Temuan lain dicetak sebagai bendera untuk dilihat seperlunya."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image

name = lambda d, f: os.path.join(d, f"f{f:04d}.jpg")

def spec():
    js = "import(require('url').pathToFileURL('web/spec.js')).then(m=>console.log(JSON.stringify({total:m.TOTAL,fps:m.FPS,shots:m.SHOTS.map(s=>[s.id,Math.round(s.t*m.FPS)])})))"
    return json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1])

def analyse(raw, total, starts):
    flags, small, broken = {}, [None] * total, []
    add = lambda f, t: flags.setdefault(f, []).append(t)
    for f in range(total):
        try:
            im = Image.open(name(raw, f)); im.load()
            if im.size != (1080, 1920): broken.append(f); add(f, f"ukuran {im.size}"); continue
        except Exception:
            broken.append(f); add(f, "hilang/rusak"); continue
        g = np.asarray(im.convert("L").resize((108, 192)), np.float32); small[f] = g
        if g.mean() < 8: add(f, "hitam")
        elif g.mean() > 247: add(f, "putih")
        elif g.std() < 6: add(f, "polos/kosong")
    diff = lambda i, j: float(np.abs(small[i] - small[j]).mean()) if small[i] is not None and small[j] is not None else 0.0
    d = [0.0] + [diff(i - 1, i) for i in range(1, total)]
    run = 0
    for f in range(1, total):
        run = run + 1 if d[f] < 0.05 and small[f] is not None else 0
        if run == 8: add(f - 7, "beku: 8 frame atau lebih tidak berubah")
        if f in starts: continue
        near = [d[k] for k in range(max(1, f - 5), min(total, f + 6)) if k != f and k not in starts]
        if f + 1 < total and f + 1 not in starts and d[f] > 5 and d[f + 1] > 5 and diff(f - 1, f + 1) < 0.4 * min(d[f], d[f + 1]): add(f, "kedip: satu frame berbeda sendiri")
        elif d[f] > max(12, 4 * float(np.median(near or [0]))): add(f, "lompatan mendadak di tengah shot")
    return flags, broken

if __name__ == "__main__":
    raw = sys.argv[1] if len(sys.argv) > 1 else "stills/full"
    S = spec(); flags, broken = analyse(raw, S["total"], {f for _, f in S["shots"]})
    open("work/total.txt", "w").write(str(S["total"]))
    if broken: sys.exit(f"GAGAL: frame hilang/rusak/salah ukuran, render ulang: {broken[:30]}")
    for f, t in sorted(flags.items()): print(f"  bendera frame {f}: {', '.join(t)}")
    print(f"{S['total']} frame diperiksa otomatis, {len(flags)} berbendera")
