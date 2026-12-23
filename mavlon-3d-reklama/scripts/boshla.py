"""python boshla.py <yangi papka> : kerakli dasturlarni tekshiradi va shablondan yangi loyiha ochadi."""
import importlib.util, shutil, subprocess, sys
from pathlib import Path
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if len(sys.argv) < 2: sys.exit(__doc__)
yoq = [n for n, m in {"playwright": "playwright", "opencv-python": "cv2", "numpy": "numpy", "pillow": "PIL"}.items() if not importlib.util.find_spec(m)]
if yoq: print("Python kutubxonalari yetishmaydi:", ", ".join(yoq), "\n  python -m pip install -r", Path(__file__).with_name("requirements.txt"))
for d in ("ffmpeg", "ffprobe"):
    if not shutil.which(d): yoq.append(d); print(f"{d} yo'q. ffmpeg.org dan yoki: winget install Gyan.FFmpeg | brew install ffmpeg | apt install ffmpeg")
if "playwright" not in yoq:
    from _brauzer import sync_playwright, ochil
    with sync_playwright() as p:
        try:
            b, k = ochil(p); b.close(); print("Video karta:", k)
            if "SwiftShader" in k or "llvmpipe" in k: print("  Diqqat: video karta ishlamayapti, hamma narsa protsessorda chiziladi. Render bir necha barobar uzoq ketadi")
        except Exception: yoq.append("chromium"); print("Chromium yo'q:  python -m playwright install chromium")
a = Path(sys.argv[1]).resolve()
if a.exists() and any(a.iterdir()): sys.exit(f"{a} bo'sh emas, tegmadim. Boshqa papka nomini ber")
shutil.copytree(Path(__file__).parent.parent / "assets" / "shablon", a, dirs_exist_ok=True)
(Path(a) / "assets" / "model").mkdir(parents=True, exist_ok=True)  # logotip va 3D modellar shu yerga tushadi
print("Loyiha ochildi:", a); print("Hammasi joyida." if not yoq else "Avval yetishmaganini o'rnat: " + ", ".join(yoq))
