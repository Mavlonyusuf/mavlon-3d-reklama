---
name: mavlon-3d-reklama
description: Istalgan mahsulot, do'kon yoki brend uchun 3D reklama roligi (motion reklama) yasaydi. Mahsulot aylanadi, rangi almashadi, qutiga tushadi, xaritadan mijozga boradi, qutidan chiqadi, oxirida logotip yig'iladi. Three.js sahnalari, musiqasi va effektlari kodda, tayyor MP4 (1080x1920). Foydalanuvchi "3D reklama", "motion reklama", "mahsulotimga reklama qilib ber", "do'konim uchun rolik", "Uzum reklamasiga o'xshagan video", "product ad", "3D product video", "logo animatsiya" desa yoki GLB model, logotip yoki tovar rasmini berib, video so'rasa, skill nomini aytmagan bo'lsa ham, shu skillni ishlat. Odam gapirgan videoni kesish va subtitr qo'yish uchun emas.
---

# 3D mahsulot reklamasi

Kamera, studiya va 3D dastursiz reklama roligi. Tayyor sahnalar bor: `assets/shablon`. Oddiy rolik uchun bitta fayl to'ldiriladi (`reklama.js`), g'ayrioddiyrog'i uchun yangi sahna yoziladi.

Shu papkada `mening-qoidalarim.md` bo'lsa, avval uni o'qi: foydalanuvchining oldingi tuzatishlari o'sha yerda va ular bu fayldagi qoidalardan ustun turadi.

Foydalanuvchi ko'pincha dasturchi emas. U bilan oddiy tilda gaplash, kod ko'rsatma, buyruqlarni o'zing ishlat. Undan faqat didi va ruxsati kerak.

## Ish tartibi

Uch bosqich, har birining oxirida to'xtab, javobini kut. Sababi: uslubni reja va namunada kelishib olish bir necha daqiqa, tayyor rolikda o'zgartirish esa hammasini qaytadan qilish degani.

### 1. Reja

Avval bor narsani ko'r: papkadagi rasm, logotip, model, matn. Keyin faqat yetishmaganini, bitta xabarda so'ra:

- Nima sotiladi va rolik ko'rgan odam nima qilsin (yozsinmi, do'konga borsinmi, saytga kirsinmi)?
- Mahsulotning 3D modeli bormi? Yo'q bo'lsa, `references/modellar.md` dagi uch yo'lni oddiy tilda tushuntir va bittasini tavsiya qil.
- Logotipi (SVG yoki shaffof PNG) va rangi bormi? Yo'q bo'lsa, nomi yozuv bilan chiqadi.
- Brend uning o'zinikimi? Birovniki bo'lsa, pastdagi "Halollik" bo'limiga qara.

Keyin rejani jadval qilib ko'rsat. Montaj so'zining yonida oddiy tushuntirishi tursin:

| Vaqt | Sahna | Oddiy qilib aytganda | Ekrandagi yozuv |
|---|---|---|---|
| 0:00–0:02,5 | Hook: suyuq logotip | Yaltiroq tomchi sachrab, brend nomiga aylanadi | |
| 0:02,5–0:06,5 | Product burst | Hamma tovar o'rtadan otilib chiqadi, asosiysi oldinga keladi | Hammasi bor. |

Jadval tagida: umumiy davomiyligi, qaysi 4–5 soniyani namuna qilishing, va savol: "Reja ma'qulmi yoki qaysi qatorini o'zgartiraylik?"

Yaxshi reja nimasi bilan ajraladi:
- Sahnalar bitta voqea bo'lib ulanadi (tanlandi → yig'ildi → yo'lga chiqdi → yetib keldi), shunchaki chiroyli kadrlar ketma-ketligi emas.
- 20–30 soniya, 5–9 sahna. Mahsulotga yarashmagan sahna olinmaydi: kafega ombor kerak emas, uy-joyga quti kerak emas. O'rniga o'ziga xos sahna yoz.
- `qutilash`, `xarita` va `ochish` ham va'da: ko'rgan odam "yetkazib berishadi" deb tushunadi. Foydalanuvchi yetkazib berishini aytmagan bo'lsa, so'ra yoki bu sahnalarni olma.
- Yorug' va qorong'i, sokin va shiddatli sahnalar almashib turadi.

### 2. Namuna

1. Loyihani och, `reklama.js` ni to'ldir, modelni tekshir.
2. `varaq.py` bilan hamma sahnadan kadr ol va **o'zing ko'r**. Xatolarni birdaniga tuzat. Bu bosqich arzon: bitta kadr soniyaning bir bo'lagi.
3. Eng qiziq 4–5 soniyani render qilib, tovushi bilan yig' va yubor. Nimaga qarash kerakligini ayt: mahsulot o'ziga o'xshaganmi, rangi, tezligi, musiqasi.

### 3. To'liq rolik

"Ma'qul" degandan keyin hammasini render qil, tovushini yasa, `yig.py` tekshiruvidan o'tkaz, chiqqan varaqni ko'r, keyin topshir. Bitta joyini tuzatishni so'rasa, faqat o'sha soniyalarni qayta chiz (`--dan`, `--gacha`).

Aytilgan har tuzatishni shu skill papkasidagi `mening-qoidalarim.md` ga bitta qator qilib qo'sh (yo'q bo'lsa, och): keyingi rolikda takrorlanmaydi. Alohida fayl, chunki skill yangilansa, `SKILL.md` almashib ketadi.

## Buyruqlar

`SK` shu skill papkasi, `L` loyiha papkasi. Windowsda `python` o'rniga `py` bo'lishi mumkin.

```
python SK/scripts/boshla.py L                         # yangi loyiha, kerakli dasturlarni tekshirish
python SK/scripts/model.py L/assets/model/a.glb --loyiha L   # modelni 4 tomondan ko'rish, muallifi, material nomlari
python SK/scripts/model.py --kod banka --loyiha L     # kodda yasalgan mahsulotni xuddi shunday ko'rish
python SK/scripts/varaq.py L har                      # har sahnadan 3 tadan kadr, bitta varaqda
python SK/scripts/varaq.py L "0 1.5 7.25" --eni 480   # aniq soniyalar, kattaroq
python SK/scripts/xarita.py L "Samarqand" "Buxoro"    # faqat xarita sahnasi uchun: haqiqiy yo'l va tog'lar
python SK/scripts/kadr.py L --dan 6.5 --gacha 11      # kadrlarni chizish (namuna)
python SK/scripts/kadr.py L --jarayon 2               # hammasini chizish: 25 s rolik ~3-10 daqiqa, fonda ishlat
python SK/scripts/ovoz.py L                           # musiqa va effektlar, yig.py dan oldin. Sahnalar o'zgarsa, qaytadan
python SK/scripts/yig.py L namuna.mp4 --dan 6.5 --gacha 11   # MP4 va tekshiruv
```

Rasmlar loyihaning ichiga tushadi: `L/varaq.jpg`, `L/korik.jpg`.

Biror dastur yetishmasa, `boshla.py` nomini aytadi. Nima, qayerdan o'rnatilishini oddiy tilda aytib, ruxsat so'ra. Hammasi tekin.

Render uzilib qolsa, `--davom` bilan davom ettir. Kod o'zgargan bo'lsa, eski kadrlar yangisiga aralashib qolmasin: o'sha oraliqni `--davom` siz qayta chiz.

## reklama.js

| Maydon | Nima |
|---|---|
| `korinish` | `"toliq"`: butun ekran reklama. `"oyna"`: tepada sarlavha, o'rtada reklama, pastda uning kodi yozilayotgan noutbuk. Birinchisi mahsulot sotish uchun, ikkinchisi "buni AI yasadi" deb ko'rsatish uchun |
| `brend` | `nom`, `logo` (`"assets/logo.svg"` yoki `null`), `rang` (asosiy, to'q yoki o'rtacha), `rang2` (urg'u, asosiysidan aniq ajraladigan yorug' rang). Ixtiyoriy: `fon` (yorug' sahnalar tusi), `studiya` (qorong'i sahna tusi), `suyuq` (tomchi rangi). Asosiy rang jigarrang, qora yoki xira bo'lsa, uchalasini ham ber: aks holda fon kir, tomchi loyga o'xshab qoladi |
| `buyum.bosh` | `glb` (fayl nomi) yoki `kod` (`src/namuna.js` dagi buyum), `bur` (oldini kameraga qaratish, gradus), `yaqin` (yaqin kadr nuqtasi), `qism` (rangi almashadigan material nomi) |
| `buyum.boshqa` | Yonidagi 2–8 ta tovar. Bitta mahsulotning turlari bo'lsa, har biriga `rang` ber. Yo'q bo'lsa, `[]` |
| `ranglar` | Har varianti: `rang` (mahsulotniki), `fon` (ikki rang), `yozuv` |
| `sahnalar` | `tur`, `davom`, `otish`, `yozuv: [[matn, boshi, oxiri, joyi]]`. Vaqt sahnaning o'zidan hisoblanadi, joyi `"tepa"` yoki `"past"` |
| `murojaat` | Oxirgi kadrda ikki qator: `["Buyurtma uchun Telegram", "@nom"]`. Berilsa, oxirgi sahnaga pastdagi yozuv qo'yilmaydi |
| `konsept` | Oxirgi kadrdagi kichik yozuv yoki `null` |
| `musiqa` | `"dutor"` (milliy ohang), `"elektron"` (texnika, kiyim), `"yumshoq"` (kosmetika, uy, kafe) |

| `tur` | Nima bo'ladi | `davom` |
|---|---|---|
| `suyuq` | Tomchi sachrab, logotipga quyiladi | 2.5 |
| `otilish` | Hamma tovar otilib chiqadi, asosiysi oldinga keladi | 3.5–4 |
| `studiya` | Qorong'i studiyada aylanadi, keyin yaqin kadr. `masofa: 1.6` yorliq to'liq sig'adi, `1` materiali ko'rinadi | 4 |
| `ranglar` | Har zarbda rangi almashadi | rang soni × 0.5–1 |
| `qutilash` | Omborda qutiga tushadi, qopqoq yopilib, skotch tortiladi | 3–3.5 |
| `xarita` | Furgon haqiqiy yo'ldan shaharma-shahar boradi | 5–6.5 |
| `ochish` | Quti ochiladi, nur chiqadi, mahsulot ko'tariladi | 3.5–4 |
| `quyish` | Asal, murabbo, sous yoki yog' shisha bankaga quyiladi, qopqoq yopilib, yorliq yopishadi. `banka` mahsuloti bilan | 4 |
| `tor` | Oldingi sahnalar kartalarga yig'iladi | 3 |
| `yakun` | Logotip va mahsulot yonma-yon, chaqiriq | 3.5 |

`otish`: `kesish`, `erish`, `surish`, `yuqori`, `doira`, `kattalash`. Musiqa 120 BPM, shuning uchun `davom` 0.5 ga karrali bo'lsa, kadr zarbda almashadi.

Tayyor sahna yetmasa yoki o'zgartirish kerak bo'lsa, `references/sahnalar.md` ni o'qi: ichki tuzilishi, yangi sahna namunasi va tovush nomlari o'sha yerda. Bir xil sakkizta sahna hamma brendga tushaversa, reklama tanilib qoladi, shuning uchun har rolikda kamida bitta sahna shu mahsulotning o'zi uchun yozilgani yaxshi: choynakdan choy quyilsin, soatning ichki g'ildiraklari ko'rinsin, un xamirga aylansin.

## Qoidalar

**Kadr.** Birinchi kadr bo'sh emas: harakat 0-soniyadan boshlanadi. Tepadagi 270 va pastdagi 300 pikselga yozuv tushmaydi, u yerni ilova tugmalari yopadi (shablon buni hisobga olgan). Fon tekis rang emas, yonma-yon sahnalarning rangi har xil.

**Mahsulot.** Har sahnada bir xil ko'rinadi va asl narsaga o'xshaydi. Belgi, tugma yoki yozuvini o'ylab topma. Yaqin kadr reklamaning eng ko'p qaraladigan joyi: modelning o'sha joyi xunuk bo'lsa, boshqa nuqtani tanla.

**Yozuv.** Bir qatorda 1–3 so'z, kamida 1 soniya turadi. Mahsulot ustiga tushmaydi. O'zbekcha imlo: o‘ va g‘ (‘ belgisi bilan), sh, ch. "Rangini tanla." tushunarli, "Rang tanlovini amalga oshir." yo'q.

**Halollik.**
- Narx, chegirma, muddat, "eng yaxshi" kabi gaplar faqat foydalanuvchi aytgan bo'lsa yoziladi.
- Brend birovniki bo'lsa, rolik o'sha kompaniyaning rasmiy reklamasi bo'lib ko'rinmasligi kerak. `konsept` da "Konsept. X bilan rasmiy aloqasi yo'q" deb qoldir va foydalanuvchiga nega kerakligini ayt.
- CC BY modellarning muallifi post matnida yoki birinchi izohda yoziladi, xaritada "© OpenStreetMap contributors" ham. `model.py <papka>` ro'yxatini tuzib beradi.

**Tovush.** Sen eshitmaysan. Balandligini skript o'lchaydi, qanday eshitilishini foydalanuvchidan so'ra.

## Topshirishdan oldin

- [ ] `yig.py` tekshiruvida xato yo'q, aytgan joylari ko'rib chiqilgan
- [ ] Varaqdagi 18 ta kadr ko'rilgan: mahsulot kesilmagan, yozuv hech narsa bilan ustma-ust emas
- [ ] Sahna almashgan soniyalar alohida ko'rilgan (`varaq.py` bilan ±0.1 s)
- [ ] Yozuvlarda imlo xatosi va o'ylab topilgan va'da yo'q
- [ ] Topshirish xabarida: fayl qayerda, post matni, muallif izohi (kerak bo'lsa), nima tekshirilmagani

## Qo'shimcha fayllar

- `references/modellar.md`: 3D modelni qayerdan olish, rasmdan yasattirish uchun prompt, litsenziyalar, kodda yasash. Model tanlashdan oldin o'qi.
- `references/sahnalar.md`: sahnalar qanday tuzilgan, yangisini yozish, tovush nomlari. Sahna yozish yoki o'zgartirishdan oldin o'qi.
- `references/xatolar.md`: haqiqiy ishda chiqqan xatolar va yechimi. Kadr g'alati chiqsa yoki buyruq ishlamasa o'qi.
