"""python yig.py <loyiha> [chiqish.mp4] [--dan 0] [--gacha 4.5]
kadrlar/ va tovush.wav dan MP4 yig'adi va tekshiradi: yetishmagan kadr, qotib qolgan yoki qora joy, kutilmagan sakrash, ovoz balandligi. Oxirida ko'rish uchun varaq chiqaradi."""
import argparse, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import cv2, numpy as np
from _brauzer import loyiha, sahifa
a = argparse.ArgumentParser(description=__doc__); a.add_argument("loyiha"); a.add_argument("chiqish", nargs="?"); a.add_argument("--dan", type=float, default=0); a.add_argument("--gacha", type=float); a.add_argument("--kadrlar", default="kadrlar"); a = a.parse_args()
L = loyiha(a.loyiha); O = L / a.kadrlar; F = 30
with sahifa(L) as pg: D, SAH = pg.evaluate("[window.DAVOM, window.SAHNALAR]")
n0, n1 = round(a.dan * F), round(min(a.gacha or D, D) * F); yoq = [n for n in range(n0, n1) if not (O / f"{n:05d}.jpg").exists()]
if yoq: sys.exit(f"{len(yoq)} kadr yetishmaydi ({yoq[0]}-{yoq[-1]}). Davom ettir: python kadr.py {a.loyiha} --dan {yoq[0] / F:.2f} --gacha {(yoq[-1] + 1) / F:.2f} --davom")
T = L / "tovush.wav"
if not T.exists(): sys.exit(f"tovush.wav yo'q. Avval: python ovoz.py {a.loyiha}")
C = Path(a.chiqish) if a.chiqish else L / "rolik.mp4"; d = (n1 - n0) / F
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(F), "-start_number", str(n0), "-i", str(O / "%05d.jpg"), "-ss", str(n0 / F), "-t", str(d), "-i", str(T), "-frames:v", str(n1 - n0), "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(C)], check=True)
j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-show_entries", "stream=codec_name,width,height,nb_read_packets,duration", "-of", "json", str(C)], capture_output=True, text=True).stdout)["streams"]; print(f"{C}: {j[0]['width']}x{j[0]['height']}, {j[0]['nb_read_packets']} kadr, {float(j[0]['duration']):.2f} s, ovoz {'bor' if len(j) > 1 else 'YO`Q'}, {C.stat().st_size / 1e6:.1f} MB")
with ThreadPoolExecutor(8) as ex: k = np.array(list(ex.map(lambda n: cv2.resize(cv2.imread(str(O / f"{n:05d}.jpg"), cv2.IMREAD_REDUCED_COLOR_4), (108, 192), interpolation=cv2.INTER_AREA), range(n0, n1)))).astype(np.int16)
xato = []; f = np.abs(np.diff(k, axis=0)).mean((1, 2, 3)); yr = k.mean((1, 2, 3)); s = 0
for i in range(len(f) + 1):
    if i < len(f) and f[i] < 0.02: s += 1; continue
    if s >= 12: xato.append(f"{(n0 + i - s) / F:.2f}-{(n0 + i) / F:.2f} s: rasm qotib qolgan")
    s = 0
xato += [f"{(n0 + i) / F:.2f} s: kadr qora" for i in np.where(yr < 4)[0][:5]]; al = [x["a"] for x in SAH]
for i in range(1, len(f) - 1): # bitta kadrlik sakrash: ikki yonidagidan ancha katta
    t = (n0 + i + 1) / F
    if f[i] > 14 and f[i] > 3.5 * max(f[i - 1], f[i + 1]) and min(abs(t - q) for q in al) > 0.05: xato.append(f"{t:.2f} s: birdan sakragan, kadrni ko'rib chiq")
r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(C), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr; r = r[r.rfind("Summary"):]; I, P = (float(re.search(q + r":\s+(-?[\d.]+|-inf)", r)[1]) for q in ("I", "Peak")); print(f"Ovoz {I:.1f} LUFS, eng baland nuqta {P:.1f} dBFS")
if d >= D - 0.1 and abs(I + 14) > 1: xato.append(f"ovoz {I:.1f} LUFS, -14 bo'lishi kerak")
if P > -1: xato.append(f"ovoz cho'qqisi {P:.1f} dBFS: telefon karnayida xirillashi mumkin")
print("Tekshiruv: " + ("xato topilmadi" if not xato else "")); [print("  !", x) for x in xato]
v = np.linspace(n0, n1 - 1, 18).round().astype(int); q = [cv2.putText(cv2.resize(cv2.imread(str(O / f"{n:05d}.jpg")), (270, 480), interpolation=cv2.INTER_AREA), f"{n / F:.1f}", (8, 24), 0, 0.7, (90, 0, 255), 2) for n in v]; vq = C.with_name(C.stem + "_varaq.jpg"); cv2.imencode(".jpg", np.vstack([np.hstack(q[i : i + 6]) for i in (0, 6, 12)]), [1, 90])[1].tofile(str(vq)); print("Varaq:", vq)
