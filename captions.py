#!/usr/bin/env python3
"""python3 captions.py <dir_masuk> <dir_keluar> (membaca work/words.json dan work/video.json): tempel teks narasi + judul + pudar akhir ke frame."""
import sys, os, glob, json, re
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
words = json.load(open(os.path.join(HERE, "work/words.json")))
VIDEO = json.load(open(os.path.join(HERE, "work/video.json")))  # {"title": "...", "keys": ["kata", ...]}
KEY = re.compile(r'^"?(' + "|".join(map(re.escape, VIDEO["keys"])) + ")", re.I)
END = VIDEO.get("seconds") or words[-1]["e"] + 0.7
groups = []
for w in words:
    g = groups[-1] if groups else None
    prev = g[-1] if g else None
    if prev and len(g) < 4 and len(" ".join(x["w"] for x in g)) + len(w["w"]) < 22 and not re.search(r"[.!?]$", prev["w"]) and w["s"] - prev["e"] < 0.6: g.append(w)
    else: groups.append([w])
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
font, tfont = ImageFont.truetype(F, 72), ImageFont.truetype(F, 52)
INK = (36, 23, 38)

def line(d, items, y, f):
    sp = 22
    wid = [d.textlength(t, font=f) for t, _ in items]
    x = 540 - (sum(wid) + sp * (len(items) - 1)) / 2
    for (t, col), wd in zip(items, wid):
        d.text((x, y), t, font=f, fill=col, stroke_width=7, stroke_fill=INK, anchor="lm"); x += wd + sp

def draw(im, fr):
    t = fr / 30; d = ImageDraw.Draw(im)
    for n, g in enumerate(groups):
        end = g[-1]["e"] + 0.4
        if n + 1 < len(groups): end = min(end, groups[n + 1][0]["s"] - 0.05)
        if g[0]["s"] - 0.05 <= t < end:
            items = []
            for i, w in enumerate(g):
                nxt = g[i + 1]["s"] if i + 1 < len(g) else w["e"] + 0.4
                on = w["s"] <= t < nxt
                items.append((w["w"], (255, 216, 61) if on or KEY.match(w["w"]) else (255, 255, 255)))
            rows = [[]]
            for it in items:
                if rows[-1] and d.textlength(" ".join(x[0] for x in rows[-1] + [it]), font=font) > 900: rows.append([])
                rows[-1].append(it)
            for r, row in enumerate(rows): line(d, row, 1460 + (r - (len(rows) - 1) / 2) * 90, font)
            break
    if 0.1 <= t < 2.8: line(d, [(VIDEO["title"], (255, 243, 214))], 150, tfont)
    k = max(0.0, min(1.0, (t - (END - 0.6)) / 0.55))
    return Image.blend(im, Image.new("RGB", im.size, (18, 10, 20)), k) if k > 0 else im

if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
    for p in sorted(glob.glob(src + "/f*.jpg")):
        fr = int(re.search(r"f(\d+)", os.path.basename(p)).group(1))
        draw(Image.open(p).convert("RGB"), fr).save(os.path.join(dst, os.path.basename(p)), quality=95)
