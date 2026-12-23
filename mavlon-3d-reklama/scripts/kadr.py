"""python kadr.py <loyiha> [--dan 0] [--gacha 4.5] [--davom] [--jarayon 2] [--chiqish kadrlar]
30 fps kadrlarni chizadi. Harakat xiraligi haqiqiy: har kadr bir necha oraliq lahzaning o'rtachasi. Lahzalar soni o'zi tanlanadi: sekin joyda 3 ta, tez joyda 17 tagacha. Lahzalarni video karta qo'shadi (src/xira.js).
--davom: bor kadrlarni qayta chizmaydi (uzilib qolgan renderni davom ettirish). Kod o'zgargan bo'lsa, o'sha oraliqni --dan/--gacha bilan qayta chiz."""
import argparse, base64, subprocess, sys, time
from pathlib import Path
import cv2, numpy as np
from _brauzer import loyiha, sahifa, video_karta
F = 30; a = argparse.ArgumentParser(description=__doc__); a.add_argument("loyiha"); a.add_argument("--dan", type=float, default=0); a.add_argument("--gacha", type=float); a.add_argument("--davom", action="store_true"); a.add_argument("--chiqish", default="kadrlar"); a.add_argument("--jarayon", type=int, default=1); a = a.parse_args()
L = loyiha(a.loyiha); O = L / a.chiqish; O.mkdir(exist_ok=True)
if a.jarayon > 1:  # rolikni bo'laklarga bo'lib, bir vaqtda chizadi. 3 tadan ko'pi foyda bermaydi: hammasi bitta video kartani kutadi
    with sahifa(L) as pg: D = pg.evaluate("window.DAVOM")
    n = np.linspace(round(a.dan * F), round(min(a.gacha or D, D) * F), min(a.jarayon, 4) + 1).round(); q = [x / F for x in n]; P = [subprocess.Popen([sys.executable, __file__, a.loyiha, "--dan", str(x), "--gacha", str(y), "--chiqish", a.chiqish] + ["--davom"] * a.davom) for x, y in zip(q, q[1:])]
    sys.exit(max(p.wait() for p in P))
with sahifa(L) as pg:
    D = pg.evaluate("window.DAVOM"); n0, n1 = round(a.dan * F), round(min(a.gacha or D, D) * F); print(f"Rolik {D} s. {n0}-{n1} kadrlar. {video_karta(pg)}", flush=True)
    c = pg.context.new_cdp_session(pg); t0 = tv = time.time(); shot = 0; bor = 0
    def surat():
        global shot; shot += 1; return cv2.imdecode(np.frombuffer(base64.b64decode(c.send("Page.captureScreenshot", {"format": "jpeg", "quality": 96, "optimizeForSpeed": True})["data"]), np.uint8), 1)
    def ol(t): pg.evaluate(f"window.kor({max(0, t):.6f})"); return surat()
    for n in range(n0, n1):
        f = O / f"{n:05d}.jpg"
        if a.davom and f.exists(): bor += 1; continue
        # zatvor yarim kadr ochiq turadi: lahzalar shu oraliqda teng joylashadi
        vaqt = lambda u: (n + 0.5 * u - 0.25) / F
        if pg.evaluate(f"window.kadrla({vaqt(0):.6f}, {vaqt(1):.6f})"): x = surat()
        else:  # sahnalar almashyapti: butun ekran suratlari qo'shiladi
            x, y = ol(vaqt(0)), ol(vaqt(1)); k = [cv2.resize(q, (270, 480), interpolation=cv2.INTER_AREA).astype(np.int16) for q in (x, y)]; tez = float(np.percentile(np.abs(k[0] - k[1]).max(2), 99.5)); K = 3 if tez < 6 else 5 if tez < 20 else 9 if tez < 60 else 17
            s = (x / 255.0) ** 2.2 + (y / 255.0) ** 2.2
            for i in range(1, K - 1): s += (ol(vaqt(i / (K - 1))) / 255.0) ** 2.2
            x = np.clip((s / K) ** (1 / 2.2) * 255 + 0.5, 0, 255).astype(np.uint8)
        ok, b = cv2.imencode(".jpg", x, [1, 96]); q = f.with_suffix(".tmp"); q.write_bytes(b.tobytes()); q.replace(f)  # yarim yozilgan kadr qolmaydi
        if time.time() - tv > 20: tv = time.time(); z = (tv - t0) / (n - n0 + 1 - bor); print(f"  {n + 1}/{n1}, yana ~{z * (n1 - n - 1) / 60:.1f} daqiqa", flush=True)
    j = max(1, n1 - n0 - bor); print(f"Tayyor: {j if n1 - n0 > bor else 0} kadr, {time.time() - t0:.0f} s ({shot} surat)")
