"""python model.py <fayl.glb | papka> [--loyiha P] yoki model.py --kod banka --loyiha P
    [--bur 0,90,0] [--rang "#ff0000"] [--qism Body] [--yaqin 0.2,0,0.3]
GLB ichida nima borligini aytadi (material nomlari, uchburchak, muallif va litsenziya) va --loyiha berilsa, modelni 4 tomondan rasmga oladi: korik.jpg.
Papka berilsa, hamma modelning muallifini MANBALAR.md ga yozadi."""
import argparse, json, struct, sys
from pathlib import Path
from urllib.parse import urlencode
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
a = argparse.ArgumentParser(description=__doc__); a.add_argument("yol", nargs="?"); a.add_argument("--kod"); a.add_argument("--loyiha"); a.add_argument("--bur"); a.add_argument("--rang"); a.add_argument("--qism"); a.add_argument("--yaqin"); a.add_argument("--chiqish"); a = a.parse_args()
if not a.yol and not (a.kod and a.loyiha): sys.exit("Fayl yoki --kod <nom> --loyiha <papka> kerak")
Y = Path(a.yol or ".")

def surat(kim):
    from _brauzer import loyiha, sahifa
    L = loyiha(a.loyiha); M = L / "assets" / "model"; f = a.chiqish or str(L / "korik.jpg")
    if "glb" in kim and Y.resolve().parent != M.resolve(): sys.exit(f"Modelni avval {M} ga ko'chir")
    with sahifa(L, "korik.html?" + urlencode({k: v for k, v in dict(kim, bur=a.bur, rang=a.rang, qism=a.qism, yaqin=a.yaqin).items() if v}), 1600, 1200) as pg: pg.screenshot(path=f, type="jpeg", quality=92); print(pg.evaluate("window.malumot")); print("Rasm:", f, "(qizil nuqta: yaqin kadr joyi)")

if a.kod: surat(dict(kod=a.kod)); sys.exit()  # kodda yasalgan buyum: src/namuna.js

def oqi(f):
    b = f.read_bytes()
    if b[:4] == b"glTF": n, = struct.unpack("<I", b[12:16]); return json.loads(b[20:20 + n])
    if f.suffix == ".gltf": return json.loads(b)
    sys.exit(f"{f.name} GLB emas. FBX, OBJ yoki USDZ bo'lsa, Blender'da File > Export > glTF 2.0 (.glb) qil")

def malumot(f):
    g = oqi(f); x = {k.lower(): str(v) for k, v in (g.get("asset", {}).get("extras") or {}).items() if isinstance(v, (str, int, float))}
    u = sum((g["accessors"][p["indices"]]["count"] if "indices" in p else g["accessors"][p["attributes"]["POSITION"]]["count"]) // 3 for m in g.get("meshes", []) for p in m["primitives"])
    return dict(nom=x.get("title") or f.stem, muallif=x.get("author") or g.get("asset", {}).get("copyright") or "?", litsenziya=x.get("license") or "?", manba=x.get("source") or "?", uch=u, mb=f.stat().st_size / 1e6, mat=[m.get("name", "?") for m in g.get("materials", [])], qism=[n.get("name", "?") for n in g.get("nodes", []) if "mesh" in n], kerak=g.get("extensionsRequired", []))

if Y.is_dir():
    F = sorted([*Y.rglob("*.glb"), *Y.rglob("*.gltf")]); q = ["# 3D modellar manbasi", "", "CC BY litsenziyasi muallif nomini yozishni talab qiladi: post matnida yoki birinchi izohda tursin. \"?\" bo'lgan qatorni yuklab olingan sahifadan qo'lda to'ldir.", "", "| Fayl | Model | Muallif | Litsenziya | Manba |", "|---|---|---|---|---|"]
    for f in F: m = malumot(f); q.append(f"| {f.name} | {m['nom']} | {m['muallif']} | {m['litsenziya']} | {m['manba']} |"); print(q[-1])
    if F: o = Y.parent.parent / "MANBALAR.md" if Y.name == "model" else Y / "MANBALAR.md"; (print(f"{o} bor, ustiga yozmadim") if o.exists() else (o.write_text("\n".join(q) + "\n", "utf-8"), print("Yozildi:", o)))
    sys.exit(0 if F else "Papkada GLB yo'q")
m = malumot(Y); print(f"{m['nom']}: {m['uch']:,} uchburchak, {m['mb']:.1f} MB\nMuallif: {m['muallif']}\nLitsenziya: {m['litsenziya']}\nManba: {m['manba']}\nMateriallar (qism uchun): {', '.join(m['mat'][:30])}\nQismlar: {', '.join(m['qism'][:30])}{' ...' if len(m['qism']) > 30 else ''}")
if m["uch"] > 600000: print("Og'ir model: render sekinlashadi. Blender'da Decimate bilan 300 mingga tushir")
if m["litsenziya"] == "?": print("Litsenziyasi faylda yozilmagan: yuklab olingan sahifadan tekshir. Aniq bo'lmasa, ishlatma")
if a.loyiha: surat(dict(glb=Y.name))
