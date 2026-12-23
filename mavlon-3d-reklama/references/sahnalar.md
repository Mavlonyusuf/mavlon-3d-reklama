# Sahnalar qanday tuzilgan

Rolik vaqtning toza funksiyasi: `window.kor(t)` istalgan soniyani chizadi. Shuning uchun `Math.random()`, `Date.now()`, `requestAnimationFrame` va oldingi kadrga tayanadigan hisob (`x += v`) ishlatilmaydi: har kadr bir necha marta, har xil tartibda va bir necha jarayonda chiziladi. Tasodif kerak bo'lsa, `hash(i)`.

```
reklama.js          sozlama
index.html          sahifa, o'lcham, shrift
src/main.js         vaqt chizig'i, sahna almashishi, tovush ro'yxati
src/sahna/*.js      har sahna alohida
src/buyum.js        modelni yuklash: markazga, eng uzun tomoni 1
src/asos.js         seg, lerp, E (tezlanish), hash, aralash, canvasTex, dog, masofa, quyosh, ekranFon
src/fon.js          yorugFon: barg soyali yorug' studiya
src/muhit.js        yaltiroq buyumda aks etadigan studiya chiroqlari
src/banka.js        shisha banka: suyuqlik, shisha, qopqoq, yorliq
src/xira.js         harakat xiraligi (o'zgartirish shart emas)
src/quti.js         ochiladigan quti, skotch, rangli qog'oz
src/ombor.js        javonlar
src/yozuv.js        yozuvlar
src/noutbuk.js      "oyna" ko'rinishining orqasi
```

## Yangi sahna

`src/sahna/choy.js` yoz, keyin `src/main.js` dagi `TUR` ro'yxatiga qo'sh (`import` qatori bilan). Shundan keyin `reklama.js` da `{ tur: "choy", davom: 3 }` ishlaydi.

```js
import * as THREE from "three"; import { seg, lerp, E, dog, masofa, aralash } from "../asos.js"; import { yorugFon } from "../fon.js";
export async function choy(m, o) {                  // m: umumiy narsalar, o: reklama.js dagi shu sahna yozuvi
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, m.P, 0.1, 60), fon = yorugFon(m, S);
  S.environment = m.env.oq; S.environmentIntensity = 0.6;
  const l = new THREE.DirectionalLight("#fff3e2", 1.9); l.position.set(-4, 7, 7); S.add(l);
  const g = await m.bosh(); S.add(g);               // asosiy mahsulot, eng uzun tomoni 1
  const D = masofa(cam, 1.5, 1.6);                  // 1.5 x 1.6 joy ikkala ko'rinishda ham sig'adigan masofa
  function kadr(t) {                                // t: sahnaning o'z vaqti, 0 dan o.davom gacha
    fon(t);
    const u = E.o3(seg(t, 0, 0.8));                 // 0 dan 0.8 s gacha 0 → 1, oxirida sekinlashadi
    g.position.y = lerp(-1.5, 0, u); g.rotation.y = -0.5 + t * 0.6;
    cam.position.set(0, 0.2, D); cam.lookAt(0, 0, 0);
  }
  return { S, cam, kadr, musiqa: "toliq", yozuv: aralash(m.brend.rang, "#0b0716", 0.72), nur: "#ffffff",
    tovush: [[0, "vsh", 0.3, { d: 0.8, f0: 400, f1: 2000 }], [0.8, "pop", 0.3, { m: 79 }]] };
}
```

`kadr(t)` 0 dan sal oldin va `davom` dan sal keyin ham to'g'ri chizsin: almashish paytida ikki sahna birga ko'rinadi.

`m` ichida: `W`, `H`, `P` (en/bo'y), `tik` (tik kadrmi), `R` (chizuvchi), `brend` (`rang`, `rang2`, `fon`, `studiya`, `suyuq`), `belgi` (logotip: `nisbat`, `chiz`, `tex(rang)`, `rangli`: ko'p rangli, bitta rangga bo'yab bo'lmaydi), `env.oq`, `env.tun`, `ranglar`, `bosh(rang)`, `boshqa()`, `qatlam` (ustiga HTML qo'yish uchun), `soha(h)` (yozuvdan bo'sh joy), `suratlar(n)`, `C` (butun reklama.js, o'zing qo'shgan maydon ham).

Qaytadigan narsa: `S`, `cam`, `kadr` shart. Qolgani ixtiyoriy: `musiqa`, `yozuv` (yozuv rangi), `nur` (yozuv atrofidagi yorug'lik yoki soya), `tovush`, `surat` (`tor` uchun qaysi paytidan rasm olinsin, 0–1), `dom(t, bor)` (HTML qismi).

## Tovush

`tovush: [[vaqt, nom, kuch, {sozlama, p: -1 chap … 1 o'ng}]]`. Vaqt `kadr` dagi harakat bilan bitta o'zgaruvchidan olinsin: sahna cho'zilsa, tovush ham birga suriladi.

| Nom | Nima | Sozlama | Kuch |
|---|---|---|---|
| `vsh` | Havo, tez harakat | `d`, `f0`, `f1` (Hz, ko'tarilsa kirish, pasaysa ketish) | 0.2–0.35 |
| `pop` | Paydo bo'lish | `m` (nota) yoki `f` | 0.2–0.4 |
| `tomchi` | Suv tomchisi | `m` | 0.1–0.2 |
| `chert` | Chertish, tugma | `f` | 0.3–0.6 |
| `jarang` | Yaltirash, qo'ng'iroq | `m` | 0.07–0.15 |
| `gup` | Past zarb | `f`, `d` | 0.3–0.5 |
| `urish` | Karton, og'ir narsa | | 0.4–0.9 |
| `lenta` | Skotch, fermuar | `d` | 0.2 |
| `bip` | Elektron signal | `m`, `d` | 0.1–0.15 |
| `motor` | Dvigatel, konveyer | `d`, `f0`, `f1` | 0.05–0.15 |

Nota: 74, 77, 79, 81, 84, 86 musiqa bilan bir ohangda. Yangi tovush kerak bo'lsa, `scripts/ovoz.py` dagi `EF` ga funksiya qo'shiladi.

`musiqa` kayfiyati: `kirish`, `toliq`, `past` (sirli, sokin), `ombor` (ritmli), `yol` (kuyli), `quti` (kutish, keyin ko'tarilish), `yakun`. Ovozi yozilgan tayyor musiqa kerak bo'lsa, litsenziyasini tekshirib, `tovush.wav` ni ffmpeg bilan o'zing aralashtir.

## Sahna yaxshi chiqishi uchun

- Bitta sahnada bitta harakat bosh rolda. Hamma narsa birdan qimirlasa, ko'z hech biriga ulgurmaydi.
- Tezlanish: kirish `E.o3`, ketish `E.i3`, kamera `E.io3` yoki `E.sio`, joyiga o'tirish `E.back`. Bir tekis (`lerp` yolg'iz) harakat jonsiz.
- Buyum yerga tegib tursin: tagida soya (`dog`) yoki `quyosh` bo'lmasa, havoda suzgandek ko'rinadi.
- Yaltiroq narsa chiroq bilan emas, aks bilan chiroyli. `S.environmentRotation.y` ni sekin aylantir: nur buyum ustidan sirg'alib o'tadi.
- Kameraga eng yaqin narsa mahsulot. Oldida ustun, javon yoki quti qirrasi qolib ketmasin.
