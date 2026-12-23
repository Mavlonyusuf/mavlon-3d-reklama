"""python ovoz.py <loyiha> [chiqish.wav]
Rolik tovushini yasaydi: musiqa (120 BPM) va rasmdagi harakatlarga mos effektlar. Hammasi shu yerda hisoblanadi, sempl yo'q, mualliflik huquqi muammosi ham yo'q.
Effekt vaqtlari sahifaning o'zidan olinadi (window.VOQEA), shuning uchun sahna davomiyligi o'zgarsa, tovush ham o'zi suriladi. Musiqa turi: reklama.js dagi "musiqa"."""
import subprocess, sys, wave
from pathlib import Path
import numpy as np
from _brauzer import loyiha, sahifa
if len(sys.argv) < 2: sys.exit(__doc__)
L = loyiha(sys.argv[1]); CH = Path(sys.argv[2]) if len(sys.argv) > 2 else L / "tovush.wav"
with sahifa(L) as pg: D, SAH, VOQ, USL = pg.evaluate("[window.DAVOM, window.SAHNALAR, window.VOQEA, window.MUSIQA]")
if USL not in ("dutor", "elektron", "yumshoq"): sys.exit(f'musiqa "{USL}" yo\'q: dutor, elektron yoki yumshoq')
SR = 48000; N = int((D + 0.6) * SR); rng = np.random.default_rng(7); mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))
def qo(b, x, t, g=1.0, p=0.0):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    if i >= N or not len(x): return
    x = x[: N - i]; p = max(-1, min(1, p)); b[i : i + len(x), 0] += x * g * np.cos((p + 1) * np.pi / 4) * 1.414; b[i : i + len(x), 1] += x * g * np.sin((p + 1) * np.pi / 4) * 1.414
T = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def past(x, f): X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (q / f) ** 6), len(x))
def baland(x, f): X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * (q / f) ** 3 / np.sqrt(1 + (q / f) ** 6), len(x))
shov = lambda n: rng.uniform(-1, 1, n)
# ---------- cholg'ular ----------
def dutor(m, d=0.7, yor=0.55):
    P = SR / hz(m); K = int(P); n = int(d * SR); buf = shov(K); buf = yor * buf + (1 - yor) * np.convolve(buf, np.ones(9) / 9, "same"); out = np.empty(n); k = 0
    while k < n: j = min(K, n - k); out[k : k + j] = buf[:j]; buf = 0.4985 * (buf + np.roll(buf, -1)); k += K
    t = T(d)[:n]; tan = 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 26) + 0.25 * baland(shov(n), 2500) * np.exp(-t * 120); return (out + tan * 0.6) * np.minimum(1, (d - t) * 30)
def sint(m, d=0.5, yor=0.5): t = T(d); f = hz(m); return past(sum(np.sin(2 * np.pi * f * k * t * (1 + 0.002 * (k % 2))) / k for k in range(1, 9)), 900 + 4200 * yor) * np.exp(-t * 9) * np.minimum(1, t * 500) * 0.75
def tugma(m, d=0.9, yor=0.4): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t + 1.4 * yor * np.sin(4 * np.pi * f * t) * np.exp(-t * 7)) + 0.25 * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)) * np.exp(-t * 4.2) * np.minimum(1, t * 220) * np.minimum(1, (d - t) * 20) * 0.8
def nay(m, d): t = T(d); f = hz(m); ph = 2 * np.pi * np.cumsum(f * (1 + 0.006 * np.sin(2 * np.pi * 5.4 * t) * np.clip((t - 0.18) * 5, 0, 1)) * (1 - 0.03 * np.exp(-t * 40))) / SR; return (np.sin(ph) + 0.32 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph) + 0.12 * baland(past(shov(len(t)), f * 2.4), f * 0.9)) * np.minimum(1, t * 22) * np.minimum(1, (d - t) * 14)
def bass(m, d): t = T(d); f = hz(m); return np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t))) * np.minimum(1, t * 200) * np.minimum(1, (d - t) * 60) * np.exp(-t * 1.6)
def yostiq(ms, d): t = T(d); return sum(np.sin(2 * np.pi * hz(m) * t + i) + 0.5 * np.sin(2 * np.pi * hz(m) * 1.004 * t) + 0.25 * np.sin(4 * np.pi * hz(m) * t) for i, m in enumerate(ms)) / len(ms) * np.minimum(1, t * 6) * np.minimum(1, (d - t) * 6)
def kick(): t = T(0.34); return np.sin(2 * np.pi * (46 * t + 15 * (1 - np.exp(-t * 32)) / 3.2)) * np.exp(-t * 11) + 0.25 * np.exp(-t * 300) * shov(len(t))
def qars(): t = T(0.24); x = baland(past(shov(len(t)), 6500), 900); return x * (np.exp(-t * 26) + 0.6 * np.exp(-((t - 0.012) / 0.004) ** 2) + 0.5 * np.exp(-((t - 0.024) / 0.004) ** 2))
def hat(d=0.06): t = T(d); return baland(shov(len(t)), 7500) * np.exp(-t * 70)
def doira(m=0): t = T(0.3); return np.sin(2 * np.pi * (118 if m == 0 else 235) * t * (1 - 0.12 * t)) * np.exp(-t * (15 if m == 0 else 30)) + 0.35 * baland(shov(len(t)), 3000) * np.exp(-t * 55)
# ---------- effektlar: nomi sahnalardagi "tovush" ro'yxatida yoziladi ----------
def vsh(d=0.5, f0=2400, f1=500, cho=0.6):
    n = int(d * SR); u = np.arange(n) / n; x = shov(n); o = np.zeros(n)
    for f in np.geomspace(min(f0, f1), max(f0, f1), 9): c = np.log(f / f0) / np.log(f1 / f0); o += baland(past(x, f * 1.35), f * 0.75) * np.exp(-((u - c) / 0.14) ** 2)
    return o * np.where(u < cho, (u / cho) ** 1.8, ((1 - u) / (1 - cho)) ** 1.6)
def tomchi(m=69, d=0.16): t = T(d); f = hz(m); return np.sin(2 * np.pi * (f * t + f * 2.7 * t * t)) * np.exp(-t * 26) * np.minimum(1, t * 900)
def pop(f=620, m=None): t = T(0.1); f = hz(m) if m else f; return np.sin(2 * np.pi * (f * t - f * 2.4 * t * t)) * np.exp(-t * 48) * np.minimum(1, t * 1500)
def chert(f=2100): t = T(0.05); return (np.sin(2 * np.pi * f * t) * 0.5 + baland(shov(len(t)), 2500) * 0.6) * np.exp(-t * 150)
def jarang(m=86, d=1.3): t = T(d); f = hz(m); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for a, r, k in [(1, 1, 4.5), (0.55, 2.76, 7), (0.35, 5.4, 11), (0.2, 8.9, 18)]) * np.minimum(1, t * 2500)
def gup(f=52, d=0.9): t = T(d); return np.sin(2 * np.pi * (f * t + 3 * (1 - np.exp(-t * 14)))) * np.exp(-t * 4.5 / d)
def urish(): t = T(0.3); return 0.9 * np.sin(2 * np.pi * (78 * t + 2.2 * (1 - np.exp(-t * 30)))) * np.exp(-t * 17) + 0.5 * past(shov(len(t)), 900) * np.exp(-t * 34)
def lenta(d=0.3): t = T(d); return baland(past(shov(len(t)), 5200), 1400) * (0.65 + 0.35 * np.sign(np.sin(2 * np.pi * 85 * t))) * np.minimum(1, t * 60) * np.minimum(1, (d - t) * 60)
def bip(m=93, d=0.09): t = T(d); return np.sin(2 * np.pi * hz(m) * t) * np.minimum(1, t * 400) * np.minimum(1, (d - t) * 400)
def motor(d=1, f0=60, f1=80): t = T(d); ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, len(t))) / SR; return past(sum(np.sin(k * ph) / k for k in range(1, 9)) + 0.5 * shov(len(t)), 420) * np.minimum(1, t * 5) * np.minimum(1, (d - t) * 4)
EF = dict(vsh=vsh, tomchi=tomchi, pop=pop, chert=chert, jarang=jarang, gup=gup, urish=urish, lenta=lenta, bip=bip, motor=motor)
# ---------- musiqa: har sahnaning kayfiyati bor (kirish, toliq, past, ombor, yol, quti, yakun) ----------
CH_ = {"dutor": dutor, "elektron": sint, "yumshoq": tugma}[USL]; KU = {"dutor": 1, "elektron": 0.8, "yumshoq": 0.75}[USL]; ZR = {"dutor": 1, "elektron": 1.1, "yumshoq": 0.45}[USL]
AK = [38, 36, 34, 36, 38, 41, 34, 36]; R1 = [62, 69, 74, 69, 77, 76, 74, 69, 60, 67, 72, 67, 76, 74, 72, 69]; R2 = [74, 77, 81, 77, 79, 77, 76, 74, 72, 76, 79, 76, 77, 76, 74, 72]; R3 = [62, 62, 65, 62, 69, 67, 65, 62, 60, 60, 64, 60, 67, 65, 64, 60]
if USL == "elektron": R1 = [62, 74, 65, 74, 69, 77, 65, 74, 60, 72, 64, 72, 67, 76, 64, 72]
def kuy(R, a, b, g, oct=True):
    for i, t in enumerate(np.arange(a, b - 1e-6, 0.25)):
        m = R[i % len(R)]
        if m: qo(mus, CH_(m, 0.65, 0.6), t, g * KU, -0.2); oct and qo(mus, CH_(m - 12, 0.5, 0.4), t + 0.012, g * 0.47 * KU, 0.2); (oct and i % 2 and USL != "yumshoq") and qo(mus, CH_(m, 0.3, 0.75), t + 0.125, g * 0.4 * KU, 0.35)
def akk(r, t, d, b, p, ur):
    for k in ur: (k < d) and qo(mus, bass(r, 0.3), t + k, b)
    qo(mus, yostiq([r + 12, r + 19, r + 24, r + (28 if r in (34, 41, 29) else 27)], d + 0.05), t, p * (1.6 if USL == "yumshoq" else 1))
def zarb(a, b, tur):
    for i, t in enumerate(np.arange(a, b - 1e-6, 0.5)):
        to = tur == "toliq"; (to or i % 2 == 0) and qo(mus, kick(), t, (0.6 if to else 0.45) * ZR)
        if tur != "past": (i % 2 == 1) and qo(mus, qars(), t, 0.26 * ZR); qo(mus, hat(0.04), t + 0.125, 0.06 * ZR, -0.3)
        qo(mus, hat(), t + 0.25, 0.12 * ZR, 0.3)
        if USL == "dutor" and tur != "past": [qo(mus, doira(k), t + z, g, -0.35) for z, k, g in ((0, 0, .2), (0.125, 1, .11), (0.25, 1, .16), (0.375, 0, .14))]
son = 0
for s in SAH:
    a, b, k = s["a"], s["b"], s["musiqa"]; d = b - a; bor = np.arange(a, b - 1e-6, 1.0); oxir = s is SAH[-1]
    if k in ("kirish", "yakun"):
        KU0, KU = KU, KU * (1.7 if k == "kirish" else 1.5); U = KU / KU0  # yakka cholg'u: qolgan sahnalardan past bo'lib qolmasin
        for i, t in enumerate(np.arange(a, min(b, a + 2) - 1e-6, 0.25)): qo(mus, CH_([50, 57, 62, 66, 69, 74, 69, 74][i % 8], 0.55, 0.35), t, (0.20 + 0.025 * i) * KU, -0.25)
        qo(mus, yostiq([50, 57, 62, 65], 2.1), a, 0.11 * U); qo(mus, vsh(1.0, 400, 7000, 0.97), a + 1.0, 0.09)
        if k == "yakun": z = a + 2; qo(mus, kick(), z, 0.7 * max(ZR, 0.7)); qo(mus, qars(), z, 0.22 * ZR); qo(mus, bass(38, 1.4), z, 0.36); qo(mus, yostiq([50, 57, 62, 66, 74], max(0.6, b - z)), z, 0.15 * U); [qo(mus, CH_(m, 1.5, 0.6), z + i * 0.035, 0.30 * KU, -0.3 + 0.15 * i) for i, m in enumerate([50, 57, 62, 66, 74])]
        elif b - a > 2: zarb(a + 2, b, "past")
        KU = KU0
    elif k == "past": [akk(AK[(son + i) % 8], t, min(1, b - t), 0.36, 0.13, (0,)) for i, t in enumerate(bor)]; zarb(a, b - 0.5, "past"); kuy([50, 0, 57, 0, 62, 0, 57, 0], a, b, 0.24, False); qo(mus, nay(74, 0.9), a + 1, 0.06, 0.2) if USL != "elektron" else None; qo(mus, vsh(1.2, 300, 6000, 0.97), b - 1.2, 0.12)
    elif k == "ombor": zarb(a, b, "ombor"); kuy(R3, a, b, 0.27, False); [akk(AK[(son + i) % 8], t, min(1, b - t), 0.36, 0.05, (0, 0.25, 0.5, 0.75)) for i, t in enumerate(bor)]
    elif k == "yol": zarb(a, b, "yol"); kuy([62, 69, 74, 69, 62, 69, 74, 77], a, b, 0.2, False); [akk(AK[(son + i) % 8], t, min(1, b - t), 0.33, 0.12, (0, 0.375, 0.75)) for i, t in enumerate(bor)]; q = nay if USL != "elektron" else (lambda m, d: sint(m, d + 0.3, 0.2)); [qo(mus, q(m, e), a + t, 0.11, 0.15) for m, t, e in [(74, 0, .7), (77, .75, .25), (79, 1, .95), (76, 2, .45), (74, 2.5, .45), (81, 3, 1.2), (79, 4.25, .25), (77, 4.5, .45), (76, 5, .45), (74, 5.5, .9)] if t + e <= d + 0.1]
    elif k == "quti": akk(38, a, min(2, d), 0.3, 0.11, (0,)); kuy([50, 0, 57, 0, 62, 0, 65, 0], a + 0.5, a + min(1.5, d), 0.2, False); [(akk(AK[(son + i) % 8], t, min(1, b - t), 0.34, 0.14, (0,))) for i, t in enumerate(np.arange(a + 1.5, b - 1e-6, 1.0))]; kuy([65, 69, 72, 77, 72, 76, 79, 84], a + 1.5, b, 0.25); zarb(a + 2, b, "past"); qo(mus, vsh(1.0, 300, 7000, 0.97), b - 1.0, 0.12)
    else: zarb(a, b, "toliq"); kuy([R1, R2][son % 2], a, b, 0.31); [akk(AK[(son + i) % 8], t, min(1, b - t), 0.34, 0.085, (0, 0.375, 0.75)) for i, t in enumerate(bor)]
    son += 1
for v in VOQ:
    if v["n"] not in EF: sys.exit(f"Tovush nomi yo'q: {v['n']}. Borlari: {', '.join(EF)}")
    qo(sfx, EF[v["n"]](**{k: x for k, x in v.items() if k not in "tnkp"}), v["t"], v["k"], v.get("p", 0))
# ---------- yig'ish: 80 Hz dan pasti kesiladi (telefon karnayi uni chiqarmaydi, faqat baland tovushga joy qoldirmaydi), -14 LUFS ----------
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); m = mus * 0.72; e = sfx * 0.95; x = m + e
for s in SAH: i, j = int(s["a"] * SR), int(s["b"] * SR); print(f"{s['a']:5.1f}-{s['b']:<5.1f} {s['tur']:9} musiqa {rms(m[i:j]):6.1f}  effekt {rms(e[i:j]):6.1f} dB")
f = np.ones(N); q = int(0.6 * SR); i0 = int(D * SR) - q; f[i0 : i0 + q] = np.linspace(1, 0, q) ** 0.8; f[i0 + q :] = 0; x = np.tanh(x * f[:, None] * 1.1) * 0.85; x = x[: int(D * SR)]
xom = CH.with_suffix(".xom.wav"); w = wave.open(str(xom), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
def olch(p, f=""):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(p), "-af", f + "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    q = r[r.rfind("Summary"):]; return float(q.split("I:")[1].split()[0]), float(q.split("Peak:")[1].split()[0])
g = -14 - olch(xom, "highpass=f=80,")[0]
for _ in range(3):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(xom), "-af", f"highpass=f=80,volume={g:.2f}dB,alimiter=limit=0.70:level=false:attack=2:release=60", "-ar", str(SR), str(CH)], check=True); I, P = olch(CH); g += -14 - I
    if abs(I + 14) < 0.3: break
xom.unlink(); print(f"{CH}: {I:.1f} LUFS, eng baland nuqta {P:.1f} dBFS")
