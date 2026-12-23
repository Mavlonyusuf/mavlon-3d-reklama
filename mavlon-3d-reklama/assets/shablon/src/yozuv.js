// KATTA YOZUVLAR: harflar xiradan tiniqlashib uchib keladi, qator yuqoriga chiqib ketadi. Eni kadrga o'zi moslanadi.
import { c01, seg, E } from "./asos.js";
// joylar: [y, eng katta shrift, eng katta eni]. Tik kadrda y < 270 va y > 1620 ga yozuv tushmaydi (ilova tugmalari yopadi), pastda eni torroq (o'ngdagi tugmalar)
const JOY = {
  toliq: { tepa: [318, 150, 960], past: [1430, 112, 780], aloqa1: [1424, 46, 780], aloqa2: [1480, 92, 860] },
  oyna: { tepa: [44, 92, 930], past: [480, 80, 930], aloqa1: [462, 32, 900], aloqa2: [496, 72, 900] },
};
export function yozuvlar(qatlam, korinish, sahnalar) {
  const R = [];
  for (const q of sahnalar)
    for (const [matn, a, b, joy = "tepa", x = {}] of q.o.yozuv || []) {
      const J = JOY[korinish][joy];
      if (!J) throw new Error(`Yozuv joyi "${joy}" yo'q: tepa yoki past`);
      const d = document.createElement("div");
      d.className = "yoz";
      d.style.top = J[0] + "px";
      d.style.color = x.rang || q.s.yozuv || "#16122a";
      const nur = x.nur ?? q.s.nur,
        tag = document.createElement("div");
      Object.assign(tag.style, { position: "absolute", left: 0, right: 0, top: 0, color: "transparent" });
      if (nur) tag.style.textShadow = `0 0 10px ${nur},0 0 26px ${nur},0 0 60px ${nur},0 0 90px ${nur}`;
      // nur harflar tagidagi alohida nusxada: bitta qatorda bo'lsa, har harfning nuri oldingi harfni xira qilib qo'yadi
      const yasa = () =>
          [...matn].map((c) => {
            const e = document.createElement("span");
            e.textContent = c === " " ? "\u00a0" : c;
            return e;
          }),
        s = yasa(),
        n = nur ? yasa() : [];
      tag.append(...n);
      const ust = document.createElement("div");
      ust.style.position = "relative";
      ust.append(...s);
      d.append(tag, ust);
      qatlam.append(d);
      let k = Math.min(J[1], x.katta || J[1]);
      d.style.width = "max-content";
      d.style.fontSize = k + "px";
      if (d.offsetWidth > J[2]) d.style.fontSize = (k = Math.floor((k * J[2]) / d.offsetWidth)) + "px";
      d.style.width = "100%";
      if (joy !== "aloqa1" && k < (korinish === "oyna" ? 44 : 60))
        console.warn(`"${matn}" uzun: ${k}px bo'lib qoldi, qisqartir yoki ikkiga bo'l`);
      if (b - a < 0.8) console.warn(`"${matn}" ${(b - a).toFixed(1)} s turadi, o'qib ulgurilmaydi`);
      R.push({ d, s, n, a: q.a + a, b: q.a + b, q, k });
    }
  return (t) => {
    for (const { d, s, n, a, b, q } of R) {
      const k = t > a - 0.02 && t < b + 0.3 && t < q.b + 0.4;
      d.style.visibility = k ? "visible" : "hidden";
      if (!k) continue;
      const kech = Math.min(0.022, 0.4 / s.length);
      s.forEach((h, i) => {
        const u = E.o5(seg(t, a + i * kech, a + i * kech + 0.5)),
          v = E.i2(seg(t, b + i * 0.006, b + i * 0.006 + 0.18));
        for (const e of n[i] ? [h, n[i]] : [h]) {
          e.style.opacity = c01(u * 1.3) * (1 - v);
          e.style.transform = `translateY(${(1 - u) * 60 - v * 36}px) rotate(${(1 - u) * 9}deg)`;
          e.style.filter = u < 0.98 || v > 0.02 ? `blur(${(1 - u) * 13 + v * 9}px)` : "none";
        }
      });
    }
  };
}
