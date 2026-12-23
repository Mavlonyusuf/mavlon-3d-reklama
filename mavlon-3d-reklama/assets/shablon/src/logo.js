// BREND BELGISI: rasm (SVG yoki PNG, foni shaffof) yoki shunchaki nomi. chiz() ikkalasini bir xil ishlatadi.
import * as THREE from "three";
import { canvasTex } from "./asos.js";
export async function belgi(brend) {
  let nisbat,
    chiz,
    rangli = false; // nisbat = eni / bo'yi
  if (brend.logo) {
    const r = new Image();
    r.src = brend.logo;
    await r.decode().catch(() => {
      throw new Error(`Logo ochilmadi: ${brend.logo}. Fayl assets/ ichida va foni shaffof SVG yoki PNG bo'lsin`);
    });
    // SVG da o'lcham yozilmagan bo'lishi mumkin, chetidagi bo'sh joy ham kesiladi
    const w = r.naturalWidth || 1000,
      h = r.naturalHeight || 1000,
      k = 1600 / Math.max(w, h),
      c = document.createElement("canvas");
    c.width = w * k;
    c.height = h * k;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(r, 0, 0, c.width, c.height);
    const a = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width,
      x1 = 0,
      y0 = c.height,
      y1 = 0;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++)
        if (a[(y * c.width + x) * 4 + 3] > 40) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
    const W = x1 - x0 + 1,
      H = y1 - y0 + 1;
    if (W < 2) throw new Error("Logo bo'sh chiqdi: " + brend.logo);
    if (W * H > 0.98 * c.width * c.height && a[3] > 250 && a[a.length - 1] > 250)
      console.warn("Logoning foni shaffof emasga o'xshaydi: suyuq sahnada to'rtburchak bo'lib chiqadi");
    nisbat = W / H;
    const oq = document.createElement("canvas");
    oq.width = W;
    oq.height = H;
    chiz = (g, x, y, w, rang) => {
      if (!rang) {
        g.drawImage(c, x0, y0, W, H, x, y, w, w / nisbat);
        return;
      }
      const q = oq.getContext("2d");
      q.globalCompositeOperation = "source-over";
      q.clearRect(0, 0, W, H);
      q.drawImage(c, x0, y0, W, H, 0, 0, W, H);
      q.globalCompositeOperation = "source-in";
      q.fillStyle = rang;
      q.fillRect(0, 0, W, H);
      g.drawImage(oq, x, y, w, w / nisbat);
    };
    // ichida yopishib turgan har xil rang ko'p bo'lsa (rangli = true), bir rangli shaklda rasm yo'qoladi: quti va skotchda asl rangi ishlatiladi
    let ch = 0;
    const n = (x, y) => (y * c.width + x) * 4;
    for (let y = y0; y < y1; y += 2)
      for (let x = x0; x < x1 - 4; x += 2) {
        const i = n(x, y),
          j = n(x + 4, y);
        if (a[i + 3] > 200 && a[j + 3] > 200 && Math.abs(a[i] - a[j]) + Math.abs(a[i + 1] - a[j + 1]) + Math.abs(a[i + 2] - a[j + 2]) > 150)
          ch++;
      }
    rangli = ch > (W + H) * 0.12;
  } else {
    const F = '900 200px "Inter Tight"',
      g = document.createElement("canvas").getContext("2d");
    g.font = F;
    g.letterSpacing = "-6px";
    const m = g.measureText(brend.nom),
      W = m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
      T = m.actualBoundingBoxAscent,
      H = T + m.actualBoundingBoxDescent;
    nisbat = W / H;
    chiz = (g, x, y, w, rang) => {
      g.save();
      g.translate(x, y);
      g.scale(w / W, w / W);
      g.font = F;
      g.letterSpacing = "-6px";
      g.fillStyle = rang || brend.rang;
      g.fillText(brend.nom, m.actualBoundingBoxLeft, T);
      g.restore();
    };
  }
  // rang berilsa, bitta rangda; berilmasa, logoning o'z rangida
  const tex = (rang, w = 1024) => canvasTex(w, Math.ceil(w / nisbat), (g) => chiz(g, 0, 0, w, rang));
  return { nisbat, chiz, tex, rasm: !!brend.logo, rangli };
}
