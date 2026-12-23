# 3D modelni qayerdan olish

Kerakli format: **GLB** (glTF 2.0), rasmlari ichida, 300 minggacha uchburchak. FBX, OBJ, USDZ yoki BLEND bo'lsa, Blender (tekin) da File > Export > glTF 2.0 qilinadi. STL da rang bo'lmaydi, faqat bir rangli buyumga yaraydi.

## Uch yo'l

| Yo'l | Qachon | Kamchiligi |
|---|---|---|
| 1. Tayyor model | Mahsulot tarqalgan turdan: krossovka, soat, sumka, telefon | Aynan o'sha model bo'lmasligi mumkin, litsenziyasi tekshiriladi |
| 2. Rasmdan AI yasaydi | Mahsulot o'ziga xos, rasmi bor | Mayda yozuv va shaffof joylari buziladi, 2–4 marta urinish kerak |
| 3. Kodda yasash | Shakli oddiy: quti, banka, shisha idish, kitob, piyola, sovun | Murakkab shaklga (kiyim, mebel) yaramaydi |

Birovning mahsulotini reklama qilayotganda aynan shu mahsulot ko'rinishi kerak: "o'xshash" krossovka xaridorni aldaydi. Yonidagi tovarlar uchun esa o'xshashi bo'laveradi.

### 1. Tayyor model

- **Sketchfab**: Downloadable filtri. Litsenziyasi CC BY yoki CC0 bo'lsin.
- **Poly Haven**: hammasi CC0, muallif yozish shart emas. Ko'proq mebel va jihoz.
- **Khronos glTF Sample Assets** (GitHub): sifatli namunalar, har birining litsenziyasi yonida yozilgan.

Sketchfab yuklab olish uchun kirishni so'raydi: foydalanuvchi o'zi yuklab, faylni papkaga tashlaydi. Parolini so'rama.

| Litsenziya | Reklamada |
|---|---|
| CC0 | Mumkin |
| CC BY | Mumkin, muallif nomi yoziladi |
| CC BY-SA | Muallif yoziladi, o'zgartirilgan model ham shu litsenziyada qoladi. Imkoni bo'lsa, boshqasini top |
| CC BY-NC, Editorial | Mumkin emas: reklama tijoriy ish |
| CC BY-ND | Mumkin emas: rangini almashtirish ham o'zgartirish hisoblanadi |
| Yozilmagan | Ishlatma |

### 2. Rasmdan AI yasaydi

Meshy, Tripo, Rodin, Hunyuan3D kabi xizmatlar rasmdan GLB chiqaradi. Tekin tarifida natijani reklamada ishlatish cheklangan bo'lishi mumkin: shartini ochib o'qi va foydalanuvchiga ayt. Akkauntni foydalanuvchi o'zi ochadi.

Rasmga talab (natijaning yarmi shunga bog'liq):
- mahsulot yakka o'zi, oq yoki kulrang fonda, soyasiz, yorug'i tekis;
- to'rt tomondan: oldi, yoni, orqasi, 45 gradusdan. Xizmatda "multi-view" bo'lsa, hammasini berish kerak;
- telefonni 2–3 metr uzoqdan yaqinlashtirib olingan surat yaxshi: yaqindan olinganda shakli cho'zilib ketadi.

Prompt (inglizcha, chunki bu xizmatlar shuni yaxshi tushunadi):

```
A photorealistic, production-ready 3D model of [mahsulot, rangi, materiali].
Exact proportions of the reference photos, clean hard-surface topology, no extra parts.
Separate materials for [qism 1], [qism 2], [qism 3].
PBR textures 2K: base color without baked shadows or highlights, roughness, metallic, normal.
Centered at origin, upright, front facing +Z, closed pose. No base, no stand, no background, no text that is not in the photos.
Export: GLB, under 300k triangles.
```

"Separate materials" muhim: ranglar sahnasida faqat kerakli qismi bo'yaladi. "Without baked shadows" bo'lmasa, model aylanganda soyasi ham aylanib yuradi.

### 3. Kodda yasash

`src/namuna.js` da yettita tayyor misol bor (choynak, piyola, do'ppi, ayiqcha, kitoblar, kaktus va `src/banka.js` dagi shisha banka). Yangi buyum: shu fayldagi `NAMUNA` ro'yxatiga funksiya qo'sh.

```js
idish: (rang = "#d6281e", { belgi } = {}) => {      // rang: "ranglar" sahnasi uchun. belgi: brend logotipi
  const G = new THREE.Group();
  // aylanma shakl: profil nuqtalari [radius, balandlik]
  const t = new THREE.LatheGeometry([[0, 0], [0.30, 0], [0.33, 0.04], [0.33, 1.1], [0.27, 1.2], [0, 1.2]].map(([x, y]) => new THREE.Vector2(x, y)), 96);
  G.add(new THREE.Mesh(t, new THREE.MeshPhysicalMaterial({ color: rang, metalness: 0.9, roughness: 0.3, clearcoat: 1 })));
  // yorliq: oldingi yuzaga yopishtirilgan qog'oz, ustida logotip
  if (belgi) {
    const T = canvasTex(1024, 640, (g, w, h) => { g.fillStyle = "#fffdf8"; g.beginPath(); g.roundRect(0, 0, w, h, 48); g.fill(); const W = Math.min(w * 0.84, h * 0.74 * belgi.nisbat); belgi.chiz(g, (w - W) / 2, (h - W / belgi.nisbat) / 2, W); });
    const y = new THREE.Mesh(new THREE.CylinderGeometry(0.334, 0.334, 0.34, 48, 1, true, -0.8, 1.6), new THREE.MeshPhysicalMaterial({ map: T, transparent: true, roughness: 0.8 }));
    y.position.y = 0.6; G.add(y);
  }
  return G;                                          // o'lchami ahamiyatsiz, oldi +z ga qaraydi
},
```

Kodda yasalgan buyum arzon ko'rinmasligi uchun: o'tkir qirra qoldirma (`RoundedBoxGeometry`, `bevel`), har materialga o'z yaltiroqligini ber, qalinligi bor narsaga ichki devor ham qo'y. Yorliqqa o'ylab topilgan yozuv, vazn yoki belgi qo'shma.

**Shisha va suyuqlik.** Tayyori `src/banka.js`: `asalM(rang)` ichidagi suyuqlik, `shisha()` tashqi devor, `qopqoq()`, `yorliq(belgi)`. Shakli boshqa bo'lsa, `TASH` va `ICH` nuqtalarini o'zgartir. O'zing yozsang:

- Ichi ko'rinadigan (`transmission`) material orqasidagi boshqa shunday material ko'rinmaydi. Suyuqlikka `transmission` ber, shishani esa qo'shiladigan (`AdditiveBlending`) qora qobiq qil: faqat aksi ko'rinadi.
- `attenuationColor` va `thickness` mahsulot kattaligiga bog'liq: bir sahnada sariq asal boshqasida qizarib ketadi. Rangni `color` bilan ber.
- Yorliqqa `transparent: true` va kattaroq `renderOrder` qo'y, bo'lmasa suyuqlik ichidan ham ko'rinib qoladi.

## Modelni tekshirish

`model.py` uni 4 tomondan rasmga oladi (kodda yasalgani uchun `--kod <nom>`). Ko'r:

1. "OLDI" rasmda oldi turibdimi? Yo'q bo'lsa, `bur: [x, y, z]`. Ko'p uchraydigani: yonboshlab yotgan model `[-90, 0, 0]`, orqasi bilan turgani `[0, 180, 0]`.
2. Qizil nuqta `yaqin` joyi. Mahsulotning eng chiroyli mayda qismiga qo'y (`--yaqin 0.2,0.1,0.3` bilan sinab). Birligi: eng uzun tomoni 1, markazi 0.
3. `--rang "#ff0000"` bilan sinab ko'r: noto'g'ri qismi bo'yalsa, `qism` ga kerakli material nomini yoz.
4. Teshik, ag'darilgan yuza, xira rasm bormi? Yaqin kadrda bilinadi. Boshqa model top yoki kamerani o'sha joyga olib borma.
