# Campuran suara "Ibuku Dijemput Tiap Malam": suara asli + musik orisinal sintesis + efek sintesis.
# Waktu dalam detik mengikuti voice/words.json. Jalankan: python3 audio/ojek.py
import os
import numpy as np
from scipy import ndimage, signal
from dsp import (SR, ns, tt, st, dbg, rng, lp, hp, bp, colored, smooth_noise, fades, pan, place, make_ir, convolve_st,
                 integrated, momentary_max, true_peak, read_wav, write_wav, modal, phase)
import instruments as I
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DUR = 1665 / 30
N = ns(DUR)
R = rng(17)
m = I.m2f

def tm(t):
    return t  # waktu sudah mengikuti suara narator (55,5 dtk)


# ================================================================ suara
x, sr = read_wav(os.path.join(ROOT, "voice", "voice.wav"))
assert sr == SR, sr
mono = x.mean(0)
voice = np.zeros(N)
voice[: min(N, len(mono))] = mono[:N]
voice = st(voice)
VREF = integrated(voice)

# ================================================================ musik
D, Bm, G_, A, Em, Dh = [50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61], [40, 47, 52, 55], [38, 50, 57, 66]


def section():
    return np.zeros((2, N))


def padc(buf, t, dur, chord, vel=0.5, warm=800.0, att=0.7, rel=1.2):
    place(buf, I.pad([m(n) for n in chord[1:]], dur, vel, R, att=att, rel=rel, warm=warm), t)
    place(buf, I.pad([m(chord[0])], dur, vel * 0.55, R, att=att, rel=rel, warm=420.0), t)


def arp(buf, t, chord, beats, beat, vel=0.45, order=(0, 1, 2, 3, 2, 1, 2, 1), step=0.5):
    k = 0
    while k * step < beats - 1e-6:
        n = chord[order[k % len(order)]] + 12
        place(buf, pan(I.pluck(m(n), vel * (1.0 if k % 2 == 0 else 0.75), R, 1.3, 0.4), -0.25 + 0.5 * ((k % 4) / 3)), t + k * step * beat + R.uniform(0, 0.008))
        k += 1


def mel(buf, t, notes, beat, vel=0.5, inst="box", transpose=0, p=0.15):
    for b, n in notes:
        f = m(n + transpose)
        y = I.musicbox(f, vel, R, 2.2) if inst == "box" else I.vibes(f, vel, R, 2.4) if inst == "vib" else I.glock(f, vel, R, 1.4)
        place(buf, pan(y, p), t + b * beat)


# tema utama (orisinal), D mayor
THEME_A = [(0, 78), (1, 81), (1.5, 83), (2, 81), (3, 76)]
THEME_B = [(0, 74), (1, 78), (1.5, 76), (2, 74), (3, 71)]
THEME_C = [(0, 71), (1, 74), (2, 79), (3, 78)]
THEME_D = [(0, 76), (2, 73)]

parts = []          # (nama, mulai, selesai, buffer, LU di bawah suara)


def part(name, a, b, lu):
    buf = section()
    parts.append((name, a, b, buf, lu))
    return buf


# waktu di bawah = waktu linimasa lama (dtk), dipetakan lewat tm()
def P(name, a, e, lu):
    return part(name, tm(a), tm(e), lu)

# 1. jemputan: janggal, tenang
b = P("jemput", 0.0, 14.0, -11.0)
for t, d, ch in [(0.0, 3.7, Bm), (3.7, 5.1, Em), (8.8, 5.2, Bm)]:
    padc(b, t, d + 0.1, ch, 0.4, att=0.6, rel=0.9)
mel(b, 0.3, THEME_B, 0.8, 0.42)
mel(b, 9.0, [(0, 71), (1.2, 69), (2.4, 66)], 0.9, 0.34, "vib")
# 2. mengikuti: mengendap
b = P("ikuti", 14.0, 23.3, -11.0)
padc(b, 14.0, 3.5, Em, 0.34)
padc(b, 17.4, 5.9, Bm, 0.36)
for k in range(9):
    mel(b, 17.6 + k * 0.62, [(0, 59 if k % 2 else 52)], 0.5, 0.42, "vib")
# 3. kerja: berat, haru
b = P("kerja", 23.3, 33.1, -11.0)
for i, ch in enumerate([G_, Em, Bm, A]):
    t = 23.3 + i * 2.45
    padc(b, t, 2.5, ch, 0.42, att=0.5, rel=0.9)
    arp(b, t, ch, 3.0, 0.82, 0.26, step=0.5)
# 4. pengakuan: sangat jarang
b = P("akui", 33.1, 43.2, -12.0)
padc(b, 33.1, 4.0, A, 0.3, att=1.5, rel=0.8)
mel(b, 34.8, [(0, 74), (1.4, 71)], 0.9, 0.38, "vib")
padc(b, 37.0, 3.7, Bm, 0.34, att=0.8, rel=1.0)
padc(b, 40.6, 2.6, G_, 0.34, att=0.7, rel=0.8)
# 5. pulang: lirih
b = P("pulang", 43.2, 46.8, -12.0)
padc(b, 43.2, 3.6, Em, 0.32, att=1.0, rel=0.9)
mel(b, 43.4, [(0, 71), (1.2, 74)], 1.0, 0.34)
# 6. subuh: tema penuh
b = P("subuh", 46.8, 55.5, -10.0)
for t, d, ch in [(46.8, 2.6, G_), (49.4, 2.0, A), (51.4, 4.1, D)]:
    padc(b, t, d, ch, 0.5, warm=1000.0, att=0.3, rel=0.9)
mel(b, 47.0, THEME_C, 0.62, 0.4, "vib")
mel(b, 49.6, [(0, 76), (0.8, 73)], 0.9, 0.4, "vib")
mel(b, 51.5, THEME_A, 0.62, 0.45)
mel(b, 54.35, [(0, 86)], 0.8, 0.42)

# gema, turun 3 dB saat narator bicara, lalu tiap bagian diatur sekian LU di bawah suara (diukur setelah diturunkan)
import json
words = json.load(open(os.path.join(ROOT, "voice", "words.json"), encoding="utf-8"))
ctrl = np.zeros(int(DUR * 1000) + 2)
for w in words:
    ctrl[max(0, int((w["s"] - 0.12) * 1000)): int((w["e"] + 0.22) * 1000)] = 1.0
ctrl = ndimage.uniform_filter1d(ctrl, 260, mode="nearest")
duck = dbg(np.interp(np.arange(N) / SR, np.arange(len(ctrl)) / 1000, -3.0 * ctrl))
hall = make_ir(1.7, 5, pre=0.018, hf=1.2)
music = section()
for name, a, e, buf, lu in parts:
    wet = hp(buf + 0.22 * convolve_st(buf, hall), 55) * duck[None, :]
    cut = ns(min(DUR, e + 1.4))
    wet[:, cut:] = 0
    k = ns(min(DUR, e))
    if cut > k:
        wet[:, k:cut] *= np.linspace(1, 0, cut - k) ** 2
    L = integrated(wet[:, ns(a): ns(e)])
    music += wet * dbg(VREF + lu - L)

tq = np.arange(N) / SR
for a, e, d in [(5.9, 7.2, -3.0)]:
    music *= dbg(d * np.clip(np.minimum(tq - a + 0.12, e + 0.25 - tq) / 0.12, 0, 1))[None, :]

# ================================================================ efek suara
sfx = section()
log = []
EV_TRIM = 4.0  # titik awal efek utama kira-kira 6-8 dB di bawah suara


def ev(name, t, y, lu, p=0.0):
    """tempatkan kejadian dengan puncak momentary = suara + lu"""
    y = st(y) if p == 0.0 else pan(y, p)
    lu += EV_TRIM
    pad_ = np.pad(y, ((0, 0), (0, ns(0.4))))
    place(sfx, y * dbg(VREF + lu - momentary_max(pad_)), t)
    log.append((t, name, lu))


def bed(a, e, y, lu, fin=0.8, fout=0.8):
    y = st(y)[:, : ns(e - a)]
    y = fades(y, fin, fout)
    place(sfx, y * dbg(VREF + lu - integrated(y)), a)


def whisper(dur, seed):
    r = rng(seed)
    n = ns(dur)
    y = np.zeros(n)
    t = 0.02
    while t < dur - 0.12:
        d = r.uniform(0.07, 0.17)
        k = ns(d)
        f = r.uniform(1300, 3800)
        s = bp(r.standard_normal(k), f * 0.7, f * 1.45, 2) * np.sin(np.pi * np.linspace(0, 1, k)) ** 1.6
        i = ns(t)
        y[i:i + k] += s[: n - i] * r.uniform(0.5, 1.0)
        t += d * r.uniform(0.85, 1.35)
    return fades(y, 0.02, 0.05)


def shimmer(dur, base, seed, rise=True):
    r = rng(seed)
    y = np.zeros(ns(dur))
    for k in range(14):
        f = base * 2 ** (r.choice([0, 2, 4, 7, 9, 12, 14, 16]) / 12)
        t0 = (k / 14) * dur * 0.7 if rise else r.uniform(0, dur * 0.6)
        c = modal(min(1.1, dur - t0), [(f, 1.0, 0.45), (f * 2.01, 0.25, 0.2)], r)
        i = ns(t0)
        y[i:i + len(c)] += fades(c, 0.01, 0.05)[: len(y) - i] * r.uniform(0.4, 1.0)
    return fades(y, 0.01, 0.2)


def glass_tink(r, f=2350.0):
    y = modal(0.7, [(f, 1.0, 0.16), (f * 2.32, 0.5, 0.08), (f * 3.9, 0.22, 0.04), (f * 0.5, 0.12, 0.05)], r)
    y += hp(r.standard_normal(len(y)), 3500) * np.exp(-tt(0.7) / 0.001) * 0.35
    return fades(y, 0.0004, 0.05)


def pour(dur, seed):
    """air teh dituang: gelembung rapat yang nadanya naik saat gelas terisi + desis halus"""
    r = rng(seed)
    n = ns(dur)
    t = np.arange(n) / SR
    y = G.bubbles(dur, r, 190.0, 500, 2600, tau=(0.006, 0.02))[:n]
    y = y / (np.std(y) + 1e-9)
    hiss = bp(colored(n, r, 0.3), 900, 5200, 2)
    fc = 520 + 700 * t / dur
    tone = np.sin(phase(fc * (1 + 0.03 * smooth_noise(n, r, 30)))) * (0.5 + 0.5 * smooth_noise(n, r, 18))
    return fades(y * 0.7 + hiss * 0.5 + tone * 0.35, 0.06, 0.12)


def thud(r, f=130.0):
    y = modal(0.35, [(f, 1.0, 0.07), (f * 1.9, 0.4, 0.04)], r, glide=0.3, glide_tau=0.02)
    y += lp(r.standard_normal(len(y)), 900) * np.exp(-tt(0.35) / 0.02) * 0.5
    return fades(y, 0.001, 0.04)


def tick_bed(dur, seed):
    """detak jam dinding tiap detik, dua nada bergantian"""
    r = rng(seed)
    y = np.zeros(ns(dur))
    for k in range(int(dur)):
        c = modal(0.09, [(2700.0 if k % 2 else 2150.0, 1.0, 0.012), (5200.0, 0.3, 0.006)], r)
        c = c + hp(r.standard_normal(len(c)), 3000) * np.exp(-tt(0.09) / 0.002) * 0.4
        i = ns(k + 0.05)
        y[i:i + len(c)] += fades(c, 0.0003, 0.02)[: len(y) - i]
    return y


def ratchet(n, step, f0, f1, seed):
    """bunyi memutar jarum: deretan klik kecil, nadanya naik atau turun"""
    r = rng(seed)
    y = np.zeros(ns(n * step + 0.12))
    for k in range(n):
        f = f0 + (f1 - f0) * k / max(1, n - 1)
        c = modal(0.07, [(f, 1.0, 0.01), (f * 2.3, 0.3, 0.005)], r)
        c = c + hp(r.standard_normal(len(c)), 2500) * np.exp(-tt(0.07) / 0.0015) * 0.35
        i = ns(k * step)
        y[i:i + len(c)] += fades(c, 0.0003, 0.015)[: len(y) - i]
    return y


def rain_bed(dur, seed, muffled=False):
    r = rng(seed)
    n = ns(dur)
    y = bp(r.standard_normal(n), 2200, 9500, 2) * (0.6 + 0.4 * smooth_noise(n, r, 40))
    y += 0.5 * bp(r.standard_normal(n), 700, 2600, 2) * (0.5 + 0.5 * smooth_noise(n, r, 25))
    if muffled: y = lp(y, 1400)
    return y


def stir(dur, seed):
    r = rng(seed)
    y = np.zeros(ns(dur))
    t = 0.05
    while t < dur - 0.2:
        c = glass_tink(r, r.uniform(2200, 3000))[: ns(0.25)]
        i = ns(t)
        y[i:i + len(c)] += c[: len(y) - i] * r.uniform(0.3, 0.7)
        t += r.uniform(0.35, 0.6)
    return y


def horn(r, f=415.0, dur=0.26):
    t = tt(dur)
    y = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 2, 3, 5)) + 0.7 * sum(np.sin(2 * np.pi * f * 1.26 * k * t) / k for k in (1, 2, 3))
    return fades(lp(y, 3200), 0.006, 0.03)


def engine(dur, seed, rate=46.0, glide=0.0):
    """motor bebek: letupan teratur + dengung rendah"""
    r = rng(seed)
    n = ns(dur)
    t = np.arange(n) / SR
    ph = np.cumsum(rate * (1 + glide * t / dur) * (1 + 0.03 * smooth_noise(n, r, 6))) / SR
    pulse = np.exp(-((ph % 1.0) / 0.16))
    y = pulse * (0.6 + 0.4 * bp(r.standard_normal(n), 90, 900, 2) * 2) + 0.3 * np.sin(2 * np.pi * ph * 2)
    return fades(hp(lp(y, 1500), 60), 0.15, 0.35)


# suasana malam: jangkrik; pabrik: air mendidih; subuh: burung
def crickets(dur, seed):
    r = rng(seed)
    n = ns(dur)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for f, rate, off in [(4300.0, 1.7, 0.0), (3850.0, 1.3, 0.45)]:
        gate = (np.sin(2 * np.pi * rate * t + off * 6) > 0.55).astype(float)
        gate = ndimage.uniform_filter1d(gate, ns(0.02))
        y += np.sin(2 * np.pi * f * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t)) * gate
    return y


bed(0.0, 20.5, crickets(20.5, 2), -31.0, 0.6, 0.6)
bed(30.85, 46.8, crickets(15.95, 3), -32.0, 0.6, 0.8)
bed(20.5, 30.85, pour(10.35, 5), -33.0, 0.8, 0.8)
bed(0.0, DUR, G.breeze(DUR, rng(7), bright=800), -31.0, 0.8, 1.0)
bed(46.8, DUR, G.bird_chirps(DUR - 46.8, rng(21), 0.45), -30.0, 0.5, 0.8)
ev("judul", 0.08, shimmer(1.3, 740, 1), -16.0)
ev("motor datang", 0.05, engine(3.3, 11, 52.0, -0.45), -17.0, 0.3)
ev("motor diam", 3.5, engine(5.0, 12, 30.0), -25.0, 0.3)
ev("klakson 1", 6.0, horn(rng(1)), -12.0, 0.25)
ev("klakson 2", 6.4, horn(rng(2)), -12.0, 0.25)
ev("motor pergi", 8.8, engine(3.0, 13, 34.0, 0.9), -19.0, 0.4)
ev("bisik", 9.3, whisper(0.9, 60), -24.0, -0.2)
for k, t in enumerate([14.0, 17.45, 20.5, 23.3, 33.1, 43.2, 46.8]):
    ev("pindah adegan", t - 0.1, G.whoosh(0.5, rng(30 + k), peak=0.16, f_lo=300, f_hi=1600, tail=0.1), -23.0)
ev("detak jam", 14.2, tick_bed(3.0, 4), -24.0)
ev("motor menjauh", 17.5, engine(2.9, 14, 40.0, -0.1), -24.0, 0.4)
for k in range(5):
    ev("langkah kecil", 17.6 + k * 0.55, G.stroll_step(rng(80 + k), 0.35), -24.0, -0.2)
ev("ikat rambut", 24.35, whisper(0.3, 65), -24.0)
for k, t in enumerate([26.3, 27.8, 29.3]):
    ev("ember", t, thud(rng(90 + k), 110), -22.0)
ev("jaket", 34.5, whisper(0.5, 66), -23.0)
ev("detak", 38.8, thud(rng(62), 70), -17.0)
ev("kecup", 48.3, I.glock(m(86), 0.6, R, 0.8), -20.0)
ev("kilau akhir", 54.35, shimmer(1.1, 1180, 12), -17.0)

room = make_ir(0.8, 9, pre=0.01, hf=1.6)
sfx = sfx + 0.12 * convolve_st(sfx, room)


# ================================================================ master
def limiter(y, ceil_db=-1.2, look=0.003, rel=0.08):
    c = dbg(ceil_db)
    n = y.shape[1]
    up = np.abs(signal.resample_poly(y, 4, 1, axis=-1)).max(0)
    pk = up[: 4 * n].reshape(n, 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    La = ns(look)
    g1 = ndimage.minimum_filter1d(gr, 2 * La + 1, mode="nearest")
    kr = 1 - np.exp(-1 / (rel * SR))
    g2 = np.empty(n)
    g = 1.0
    for k in range(n):
        g = min(g1[k], g + (1 - g) * kr)
        g2[k] = g
    g3 = np.minimum(ndimage.uniform_filter1d(g2, 2 * La + 1, mode="nearest"), 1.0)
    return y * g3[None, :], g3


mix0 = voice + music + sfx
TARGET = -16.5
gain = TARGET - integrated(mix0)
for _ in range(4):
    y, g3 = limiter(mix0 * dbg(gain))
    gain += TARGET - integrated(y)
y, g3 = limiter(mix0 * dbg(gain))
y = fades(y, 0.01, 0.35)
write_wav(os.path.join(HERE, "mix.wav"), y, bits=16)

print(f"panjang {y.shape[1] / SR:.3f} s | {integrated(y):.2f} LUFS | puncak {true_peak(y):.2f} dBTP | limiter maks {-20 * np.log10(g3.min()):.2f} dB")
print(f"suara {VREF + gain:.1f} LUFS | musik {integrated(music) + gain:.1f} | efek {integrated(sfx) + gain:.1f} | {len(log)} kejadian efek")
print("selisih suara - (musik+efek) saat bicara, per bagian (LU):")
bg = music + sfx
for name, a, e, _, _ in parts:
    mask = np.zeros(N, bool)
    for w in words:
        if a <= w["s"] < e:
            mask[ns(w["s"]): ns(w["e"])] = True
    if mask.any():
        print(f"  {name:<9} {integrated(voice[:, mask]) - integrated(bg[:, mask]):5.1f}")

i = int(np.argmin(g3)); print(f"limiter terkuat di {i / SR:.2f} s")
for a_, b_ in [(i / SR - 0.3, i / SR + 0.3)]:
    sl = slice(ns(max(0, a_)), ns(b_))
    print("  puncak suara %.2f | musik %.2f | efek %.2f (dB, linear, sebelum limiter)" % tuple(20 * np.log10(np.abs(z[:, sl]).max() * dbg(gain) + 1e-9) for z in (voice, music, sfx)))
