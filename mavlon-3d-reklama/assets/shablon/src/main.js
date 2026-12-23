// ROLIK: hamma narsa vaqtning toza funksiyasi. window.kor(t) istalgan soniyani chizadi, shuning uchun har render bir xil chiqadi.
import * as THREE from "three";
import C from "../reklama.js";
import { seg, E, aralash } from "./asos.js";
import { studiya } from "./muhit.js";
import { belgi } from "./logo.js";
import { buyum } from "./buyum.js";
import { yozuvlar } from "./yozuv.js";
import { xira } from "./xira.js";
import { suyuq } from "./sahna/suyuq.js";
import { otilish } from "./sahna/otilish.js";
import { studiyaS } from "./sahna/studiya.js";
import { ranglar } from "./sahna/ranglar.js";
import { qutilash } from "./sahna/qutilash.js";
import { xarita } from "./sahna/xarita.js";
import { ochish } from "./sahna/ochish.js";
import { quyish } from "./sahna/quyish.js";
import { tor } from "./sahna/tor.js";
// Yangi sahna: src/sahna/ da async (m, o) => ({ S, cam, kadr(t), ... }) funksiya yoz va shu ro'yxatga qo'sh. t sahnaning o'z vaqti: 0 dan o.davom gacha
const TUR = { suyuq, otilish, studiya: studiyaS, ranglar, qutilash, xarita, ochish, quyish, tor, yakun: suyuq };
const el = (i) => document.getElementById(i),
  xato = (s) => {
    throw new Error(s);
  };

async function boshla() {
  const oyna = C.korinish === "oyna";
  if (oyna) document.body.classList.add("oyna");
  const W = oyna ? 1020 : 1080,
    H = oyna ? 640 : 1920,
    PR = oyna ? 1.6 : 1;
  await Promise.all([500, 600, 700, 800, 900].map((w) => document.fonts.load(`${w} 60px "Inter Tight"`, "Ozum o‘g‘ −")));
  await document.fonts.load('700 30px "Space Mono"');
  const R = new THREE.WebGLRenderer({ canvas: el("rek"), antialias: true, preserveDrawingBuffer: true, alpha: true });
  R.setPixelRatio(1);
  R.setSize(W * PR, H * PR, false);
  R.toneMapping = THREE.NeutralToneMapping;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFShadowMap;
  // m: hamma sahnaga beriladigan umumiy narsalar. soha(h): balandligi h bo'lgan kadrda tepadagi yozuvdan bo'sh joy (dunyo birligida)
  const m = {
    W,
    H,
    P: W / H,
    tik: !oyna,
    R,
    C,
    brend: { fon: C.brend.rang, studiya: C.brend.rang, suyuq: C.brend.rang, ...C.brend },
    belgi: await belgi(C.brend),
    env: { oq: studiya(R, "oq"), tun: studiya(R, "tun", aralash(C.brend.rang, "#ffffff", 0.72), aralash(C.brend.rang2, "#ffffff", 0.6)) },
    qatlam: el("qatlam"),
    ranglar: C.ranglar || [],
    bosh: (rang) => buyum(C.buyum.bosh, rang || C.buyum.bosh.rang, m),
    boshqa: () => Promise.all((C.buyum.boshqa || []).map((b) => buyum(b, b.rang, m))),
    soha: (h) => {
      const [a, b, c] = oyna ? [150, 610, 0.94] : [500, 1600, 0.9];
      return { w: h * (W / H) * c, h: (h * (b - a)) / H, y: h * (0.5 - (a + b) / 2 / H) };
    },
  };
  // ---------- sahnalar ----------
  const RO = C.sahnalar.map((o) => ({ ...o })); // murojaat: oxirgi sahnada ikki qator, "Buyurtma uchun Telegram" va "@nom"
  if (C.murojaat) {
    const o = RO.at(-1),
      y = o.yozuv || [];
    if (y.some((x) => x[3] === "past" && x[2] > 1.8)) xato("Oxirgi sahnada ham pastdagi yozuv, ham murojaat bor: bittasini qoldir");
    o.yozuv = [...y, [C.murojaat[0], 1.8, 99, "aloqa1"], [C.murojaat[1], 1.9, 99, "aloqa2"]];
  }
  const Q = [];
  let a = 0;
  for (const o of RO) {
    if (!TUR[o.tur]) xato(`Sahna turi "${o.tur}" yo'q. Borlari: ${Object.keys(TUR).join(", ")}`);
    if ((o.davom * 2) % 1) console.warn(`"${o.tur}" ${o.davom} s: 0.5 ga karrali emas, keyingi kadr zarbga tushmaydi`);
    Q.push({ o, a, b: a + o.davom });
    a += o.davom;
  }
  const DAVOM = a;
  const chiz = (s, t) => {
    s.kadr(t);
    R.render(s.S, s.cam);
  };
  const surat = (q, t) => {
    chiz(q.s, t);
    const c = document.createElement("canvas");
    c.width = W * PR;
    c.height = H * PR;
    c.getContext("2d").drawImage(R.domElement, 0, 0);
    const x = new THREE.CanvasTexture(c);
    x.colorSpace = THREE.SRGBColorSpace;
    x.anisotropy = 8;
    return x;
  };
  for (const q of Q) if (q.o.tur !== "tor") q.s = await TUR[q.o.tur](m, q.o);
  m.suratlar = (n) => {
    const x = Q.filter((q) => q.s && !["suyuq", "yakun"].includes(q.o.tur));
    return x.length
      ? Array.from({ length: n }, (_, i) => {
          const q = x[i % x.length],
            v = q.s.surat || [0.6, 0.35];
          return surat(q, q.o.davom * v[Math.floor(i / x.length) % v.length]);
        })
      : [];
  }; // "tor" sahnasi boshqa sahnalarning suratini ko'rsatadi
  for (const q of Q) if (q.o.tur === "tor") q.s = await tor(m, q.o);
  // ---------- yozuvlar va tashqi ko'rinish ----------
  const yoz = yozuvlar(el("qatlam"), C.korinish, Q),
    ko = el("konsept");
  let tash = null,
    oxirgi = -9;
  ko.textContent = C.konsept || "";
  Object.assign(
    ko.style,
    oyna ? { top: "588px", fontSize: "26px" } : { top: C.murojaat ? "1584px" : "1560px", fontSize: C.murojaat ? "30px" : "34px" },
  );
  ko.style.color = Q.at(-1).s.yozuv || "#16122a";
  if (oyna) {
    document.documentElement.style.setProperty("--r2", C.brend.rang2);
    document.documentElement.style.setProperty("--nur", C.brend.rang + "99");
    const q = (s) =>
      s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/\*(.+?)\*/g, "<b>$1</b>");
    el("bosh").innerHTML = q(C.sarlavha);
    el("plash").innerHTML = q(C.plashka);
    for (const [e, eng] of [
      ["bosh", 1000],
      ["plash", 990],
    ]) {
      let k = parseFloat(getComputedStyle(el(e)).fontSize);
      el(e).style.width = "max-content";
      while (el(e).offsetWidth > eng) el(e).style.fontSize = --k + "px";
      if (e === "bosh") el(e).style.width = "";
    }
    tash = await (await import("./noutbuk.js")).noutbuk(m, Q, DAVOM);
  }
  // ---------- sahna almashishi ----------
  const rek = el("rek"),
    old = el("oldin"),
    og = old.getContext("2d");
  old.width = W * PR;
  old.height = H * PR;
  const OD = { kesish: 0, erish: 0.35, surish: 0.4, yuqori: 0.4, doira: 0.5, kattalash: 0.45 };
  for (const q of Q.slice(1))
    if (!((q.o.otish ||= "erish") in OD)) xato(`O'tish turi "${q.o.otish}" yo'q. Borlari: ${Object.keys(OD).join(", ")}`);
  function kor(t) {
    let i = 0;
    while (i < Q.length - 1 && t >= Q[i + 1].a - OD[Q[i + 1].o.otish] / 2) i++;
    const q = Q[i],
      tur = q.o.otish,
      d = OD[tur],
      u = i && d ? seg(t, q.a - d / 2, q.a + d / 2) : 1,
      r = rek.style,
      o = old.style;
    r.transform = o.transform = "none";
    r.clipPath = "none";
    r.opacity = 1;
    o.visibility = "hidden";
    o.filter = "none";
    if (u < 1) {
      const p = Q[i - 1];
      chiz(p.s, t - p.a);
      og.clearRect(0, 0, old.width, old.height);
      og.drawImage(R.domElement, 0, 0);
      o.visibility = "visible";
      const e = E.io3(u);
      if (tur === "erish") r.opacity = E.io2(u);
      if (tur === "surish") {
        o.transform = `translateX(${-100 * e}%)`;
        r.transform = `translateX(${100 * (1 - e)}%)`;
      }
      if (tur === "yuqori") {
        o.transform = `translateY(${-100 * e}%)`;
        r.transform = `translateY(${100 * (1 - e)}%)`;
      }
      if (tur === "doira") r.clipPath = `circle(${E.io2(u) * Math.hypot(W, H) * 0.52}px at 50% 50%)`;
      if (tur === "kattalash") {
        o.transform = `scale(${1 + 1.6 * E.i2(u)})`;
        r.opacity = E.io2(seg(u, 0.25, 0.8));
        r.transform = `scale(${1.25 - 0.25 * E.o3(u)})`;
      }
    }
    chiz(q.s, t - q.a);
    ust(t);
  }
  // sahnaning ustidagi hamma narsa: yozuvlar, konsept, noutbuk
  function ust(t) {
    yoz(t);
    for (const x of Q) x.s.dom?.(t - x.a, t > x.a - 0.2 && t < x.b + 0.2);
    const k = C.konsept ? seg(t, Q.at(-1).a + 1.8, Q.at(-1).a + 2.2) : 0;
    ko.style.opacity = 0.75 * k;
    if (tash && Math.abs(t - oxirgi) > 0.017) {
      tash(t);
      oxirgi = t;
    } // noutbuk sekin o'zgaradi: bitta kadrning lahzalari uchun bir marta chiziladi
  }
  // Tez yo'l: kadr ichidagi lahzalar video kartada qo'shiladi. Sahna almashayotgan paytda 0 qaytadi, unda kadr.py ekran suratlarini o'zi qo'shadi
  const yig = xira(R);
  function kadrla(t0, t1) {
    t0 = Math.max(0, t0);
    const o = (i) => (i ? OD[Q[i].o.otish] / 2 : 0);
    let i = 0;
    while (i < Q.length - 1 && t0 >= Q[i + 1].a - o(i + 1)) i++;
    const q = Q[i];
    if ((i && t0 < q.a + o(i)) || (i < Q.length - 1 && t1 > Q[i + 1].a - o(i + 1))) return 0;
    const m = (t0 + t1) / 2,
      r = rek.style;
    r.transform = r.clipPath = "none";
    r.opacity = 1;
    old.style.visibility = "hidden";
    const K = yig((t) => chiz(q.s, t - q.a), t0, t1);
    ust(m);
    return K;
  }
  window.kadrla = kadrla;
  // ---------- tovush uchun: scripts/ovoz.py shu ro'yxatni o'qiydi ----------
  window.VOQEA = Q.flatMap((q) =>
    (q.s.tovush || [])
      .map(([t, n, k = 0.3, x = {}]) => ({ t: q.a + t, n, k, ...x }))
      .concat(
        q.a && OD[q.o.otish] ? [{ t: q.a - OD[q.o.otish] / 2 - 0.05, n: "vsh", k: 0.32, d: OD[q.o.otish] + 0.15, f0: 2400, f1: 500 }] : [],
      ),
  );
  window.SAHNALAR = Q.map((q) => ({ tur: q.o.tur, a: q.a, b: q.b, musiqa: q.o.musiqa || q.s.musiqa || "toliq" }));
  window.MUSIQA = C.musiqa || "dutor";
  window.KORINISH = C.korinish;
  window.kor = kor;
  window.DAVOM = DAVOM;
  kor(+(new URLSearchParams(location.search).get("t") || 0));
}
boshla().then(
  () => {
    window.tayyor = true;
  },
  (e) => {
    window.xato = String(e.message || e);
    console.error(e);
  },
);
