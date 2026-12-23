"""Umumiy qism: loyihani mahalliy serverda ochadi va Chromium'da yuklaydi. Hamma buyruq shundan foydalanadi."""
import contextlib, functools, http.server, os, sys, threading, time
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
try:
    from playwright.sync_api import sync_playwright
except ImportError:
    sys.exit("Playwright yo'q. O'rnatish: python -m pip install -r requirements.txt, keyin: python -m playwright install chromium")

GPU = {"win32": ["--use-angle=d3d11"], "darwin": ["--use-angle=metal"]}.get(sys.platform, ["--use-gl=angle", "--use-angle=gl-egl"])
SOFT = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]  # video kartasiz: protsessorda, sekin, lekin ishlaydi


def ochil(p):
    """Chromium'ni video karta bilan ochadi, bo'lmasa protsessorda. Playwright Chromium'i yo'q bo'lsa, o'rnatilgan Chrome'ni oladi."""
    xato = None
    for arg in ([] if os.environ.get("REKLAMA_GPU") == "yoq" else [GPU + ["--enable-gpu", "--ignore-gpu-blocklist"]]) + [SOFT]:
        for kanal in (None, "chrome"):
            try: b = p.chromium.launch(args=arg, **({"channel": kanal} if kanal else {}))
            except Exception as e: xato = xato or e; continue
            pg = b.new_page(); k = video_karta(pg); pg.close()
            if k: return b, k
            b.close(); break
    raise RuntimeError(str(xato)[:300] if xato else "WebGL ishlamadi")


class _S(http.server.ThreadingHTTPServer):
    request_queue_size = 256  # sahifa o'nlab faylni birdan so'raydi, odatdagi 5 ta navbat yetmaydi
    daemon_threads = True


class _H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header("Cache-Control", "no-store"); super().end_headers()


def loyiha(p):
    p = Path(p).resolve()
    if not (p / "reklama.js").exists(): sys.exit(f"{p} ichida reklama.js yo'q. Loyihani avval scripts/boshla.py ochadi")
    return p


@contextlib.contextmanager
def sahifa(papka, fayl="index.html", eni=1080, boyi=1920, kutish=240):
    """Sahifa yuklanib, window.tayyor bo'lguncha kutadi. Xato bo'lsa, sababini yozib to'xtaydi."""
    srv = _S(("127.0.0.1", 0), functools.partial(_H, directory=str(papka)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        try: b, _ = ochil(p)
        except RuntimeError as e: sys.exit(f"Chromium ochilmadi. O'rnatish: python -m playwright install chromium\n{e}")
        pg = b.new_page(viewport={"width": eni, "height": boyi})
        buz = []  # yuklanmagan fayl yoki kod xatosi: bunda window.tayyor hech qachon kelmaydi, bekorga kutilmasin
        pg.on("pageerror", lambda e: buz.append("kod xatosi: " + str(e)[:600]))
        pg.on("requestfailed", lambda q: buz.append(f"yuklanmadi: {q.url} ({q.failure})"))
        pg.on("response", lambda r: buz.append(f"topilmadi: {r.url} ({r.status})") if r.status >= 400 and "favicon" not in r.url else None)
        pg.on("console", lambda m: print("  ogohlantirish:" if m.type == "warning" else "! konsol:", m.text[:900], flush=True) if m.type == "error" or (m.type == "warning" and "THREE" not in m.text and "GPU stall" not in m.text and "GL Driver" not in m.text) else None)
        try:
            for urin in range(2):
                buz.clear(); pg.goto(f"http://127.0.0.1:{srv.server_port}/{fayl}"); t0 = time.time()
                while not pg.evaluate("!!(window.tayyor || window.xato)"):
                    pg.wait_for_timeout(250)
                    if (buz and time.time() - t0 > 6) or time.time() - t0 > kutish: break
                else: break
                if any("kod xatosi" in b for b in buz): break
                if urin == 0: print("  sahifa ochilmadi, yana bir marta urinaman:", *buz[:3], flush=True)
            if not pg.evaluate("!!(window.tayyor || window.xato)"): sys.exit("XATO: sahifa ochilmadi.\n  " + "\n  ".join(buz[:6] or [f"{kutish} s kutildi"]) + "\nInternet borligini ham tekshir: Three.js va shrift tarmoqdan yuklanadi")
            if x := pg.evaluate("window.xato || null"): sys.exit("XATO: " + x)
            yield pg
        finally:
            b.close(); srv.shutdown()


def video_karta(pg):
    return pg.evaluate("(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g && g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g ? 'WebGL' : ''; })()")
