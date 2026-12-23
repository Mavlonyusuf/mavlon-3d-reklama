"""python varaq.py <loyiha> "0 1.5 3" [chiqish.jpg, berilmasa loyihada varaq.jpg] [--ustun 4] [--eni 360] [--oyna]
Tanlangan soniyalarni bitta varaqda ko'rsatadi. Vaqt o'rniga "har" yozilsa, har sahnadan 3 tadan kadr olinadi. --oyna: faqat reklama oynasi."""
import argparse, io, time
from PIL import Image, ImageDraw
from _brauzer import loyiha, sahifa
a = argparse.ArgumentParser(description=__doc__); a.add_argument("loyiha"); a.add_argument("vaqt"); a.add_argument("chiqish", nargs="?"); a.add_argument("--ustun", type=int, default=6); a.add_argument("--eni", type=int, default=320); a.add_argument("--oyna", action="store_true"); a = a.parse_args()
L = loyiha(a.loyiha); a.chiqish = a.chiqish or str(L / "varaq.jpg"); im = []
with sahifa(L) as pg:
    if a.vaqt == "har": ts = [round(s["a"] + (s["b"] - s["a"]) * k, 2) for s in pg.evaluate("window.SAHNALAR") for k in (0.2, 0.5, 0.85)]
    else: ts = [float(x) for x in a.vaqt.replace(",", " ").split()]
    kes = {"clip": {"x": 30, "y": 590, "width": 1020, "height": 640}} if a.oyna and pg.evaluate("window.KORINISH") == "oyna" else {}; t0 = time.time()
    for t in ts: pg.evaluate(f"window.kor({t})"); im.append(Image.open(io.BytesIO(pg.screenshot(type="jpeg", quality=95, **kes))))
    print(f"{len(ts)} kadr, bittasi {(time.time() - t0) / len(ts) * 1000:.0f} ms. Rolik {pg.evaluate('window.DAVOM')} s")
c = min(a.ustun, len(im)); w = a.eni; h = round(w * im[0].height / im[0].width); s = Image.new("RGB", (c * w, -(-len(im) // c) * h))
for i, x in enumerate(im): x = x.resize((w, h), Image.LANCZOS); ImageDraw.Draw(x).text((8, 6), f"{ts[i]:.2f}", fill=(255, 0, 90)); s.paste(x, (i % c * w, i // c * h))
s.save(a.chiqish, quality=92); print(a.chiqish)
