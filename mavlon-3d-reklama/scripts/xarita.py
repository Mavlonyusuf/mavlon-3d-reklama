"""python xarita.py <loyiha> "Toshkent" "Qo'qon"   yoki koordinata bilan: "41.3111,69.2797:Toshkent" "40.5286,70.9428:Qo'qon"
Haqiqiy yo'l (OSRM, OpenStreetMap) va haqiqiy relyefni (AWS Terrain Tiles) yuklaydi: assets/xarita/. "xarita" sahnasi shundan ishlaydi.
Faqat shahar nomi yoki koordinata yuboriladi, boshqa ma'lumot emas. Post matnida "© OpenStreetMap contributors" yozilishi shart."""
import concurrent.futures as cf, io, json, math, sys, time, urllib.parse, urllib.request
import numpy as np
from PIL import Image
from _brauzer import loyiha
if len(sys.argv) != 4: sys.exit(__doc__)
O = loyiha(sys.argv[1]) / "assets" / "xarita"; O.mkdir(parents=True, exist_ok=True)
ol = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "reklama-xarita/1.0"}), timeout=60).read()
def joy(s):
    if s[:1].isdigit() or s[:1] == "-": k, _, n = s.partition(":"); a, b = map(float, k.split(",")); return a, b, n or k
    r = json.loads(ol("https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(dict(q=s, format="json", limit=1)))); time.sleep(1.1)
    if not r: sys.exit(f"{s} topilmadi. Koordinatasini yoz: \"41.31,69.28:{s}\"")
    print(f"{s}: {r[0]['display_name']}"); return float(r[0]["lat"]), float(r[0]["lon"]), s
A, B = joy(sys.argv[2]), joy(sys.argv[3])
r = json.loads(ol(f"https://router.project-osrm.org/route/v1/driving/{A[1]},{A[0]};{B[1]},{B[0]}?overview=full&geometries=geojson"))["routes"][0]; P = np.array(r["geometry"]["coordinates"]); km = r["distance"] / 1000
e = max(np.ptp(P[:, 0]), np.ptp(P[:, 1]) * 1.3, 0.12); Z = int(np.clip(math.floor(math.log2(360 / e * 3.2)), 5, 12)); n = 2 ** Z; cx, cy = (P.min(0) + P.max(0)) / 2; ex = max(np.ptp(P[:, 0]) * 0.8, e * 0.62); ey = max(np.ptp(P[:, 1]) * 0.95, e * 0.42)
tx = lambda lo: (lo + 180) / 360 * n; ty = lambda la: (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n
x0, x1, y0, y1 = int(tx(cx - ex)), int(tx(cx + ex)), int(ty(cy + ey)), int(ty(cy - ey)); print(f"Yo'l {km:.0f} km. {x1 - x0 + 1}x{y1 - y0 + 1} plitka, zoom {Z}")
def g(q): i = np.array(Image.open(io.BytesIO(ol(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{q[0]}/{q[1]}.png"))).convert("RGB")).astype(np.float32); return q, i[..., 0] * 256 + i[..., 1] + i[..., 2] / 256 - 32768
H = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
with cf.ThreadPoolExecutor(6) as ex_:
    for (x, y), h in ex_.map(g, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]): H[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = h
q = np.array([[(tx(a) - x0) / (x1 - x0 + 1), (ty(b) - y0) / (y1 - y0 + 1)] for a, b in P]); s = np.r_[0, np.cumsum(np.hypot(*(np.diff(q, axis=0) * [H.shape[1], H.shape[0]]).T))]; u = np.linspace(0, s[-1], 500); q = np.c_[np.interp(u, s, q[:, 0]), np.interp(u, s, q[:, 1])]
h2 = np.array(Image.fromarray(H).resize((768, round(768 * H.shape[0] / H.shape[1])), Image.BOX)); h2 = np.maximum(h2, np.percentile(h2, 0.5))
hp = [float(H[min(H.shape[0] - 1, int(b * H.shape[0])), min(H.shape[1] - 1, int(a * H.shape[1]))]) for a, b in q]
(O / "relyef.bin").write_bytes(h2.astype("<f4").tobytes()); (O / "yol.json").write_text(json.dumps(dict(w=h2.shape[1], h=h2.shape[0], km=km, a=A[2], b=B[2], p=q.round(5).tolist()), ensure_ascii=False), "utf-8")
print(f"Balandlik {h2.min():.0f}-{h2.max():.0f} m, yo'ldagi eng baland joy ~{max(hp):.0f} m. Yozildi: {O}\nEndi reklama.js ga qo'sh: {{ tur: \"xarita\", davom: 5.5, otish: \"yuqori\" }}")
