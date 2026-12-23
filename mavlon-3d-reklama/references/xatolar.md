# Xatolar va yechimi

Hammasi haqiqiy roliklarda chiqqan.

## Buyruq ishlamasa

| Belgisi | Sababi va yechimi |
|---|---|
| `XATO: sahifa ochilmadi` | Tagidagi ro'yxatga qara. Fayl topilmagan bo'lsa, nomi noto'g'ri. `cdn.jsdelivr.net` bo'lsa, internet yo'q yoki to'silgan |
| `kod xatosi: ... is not defined` | Bir qatordagi `//` izohi qolgan kodni o'chirib qo'ygan bo'lishi mumkin. Izohni qator oxiriga yoz |
| `3D model ochilmadi` | Fayl `assets/model/` da yo'q yoki GLB emas |
| Render juda sekin | `boshla.py` "SwiftShader" desa, video karta ishlamayapti: haydovchisini yangilash kerak. Og'ir modelni yengillashtir. Eng sekini `suyuq` va `oyna` ko'rinishi |
| Jarayonlar kutib qoladi | `--jarayon 2` yetadi, 3 dan oshirma: hammasi bitta video kartani kutadi, tezlashmaydi |
| Video telefonga ketmayapti | Fayl katta. `ffmpeg -i rolik.mp4 -c:v libx264 -crf 22 -c:a copy kichik.mp4` |

## Kadrda

- **Mahsulot xira parda ortida.** Shaffof material hamma qattiq buyumdan keyin chiziladi, `renderOrder` buni o'zgartirmaydi. To'liq ekranli qatlam uchun `ekranFon(..., { alfa })` ni ishlat.
- **Mahsulot qorong'i.** Avval parda yoki tuman emasligini tekshir, keyin chiroq qo'sh. Chiroqni oshirib yopilgan xato keyin boshqa joyda chiqadi.
- **Yozuv o'qilmayapti.** Orqasida mayda naqsh yoki boshqa yozuv bor. Fonni soddalashtir (tuman, belgisiz quti), keyin `nur` ni kuchaytir. Yozuvga ramka chizish oxirgi chora.
- **Yozuv shahar nomi yoki karta bilan ustma-ust.** Vaqtini sur yoki `"past"` ga o'tkaz. Mayda qog'ozlar uchayotgan paytda yozuv chiqarma.
- **Yassi yuzada oppoq dog'.** Studiya chirog'ining aksi to'g'ri tushgan. `S.environmentRotation.y` ga 0.5–1 qo'sh yoki materialga `envMapIntensity: 0.4` ber.
- **Oldingi sahna yangisining ichidan ko'rinib turibdi.** Shaffof qatlam kanvasning o'zini ham shaffof qilgan. `ekranFon(..., { alfa })` buni hisobga oladi, o'zing yozgan `CustomBlending` ga `blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor` qo'sh.
- **Yon tomoni kesilgan.** `masofa(cam, en, bo'y)` ga haqiqiy enini ber, aylanganda diagonali kengroq bo'lishini hisobga ol.
- **Furgon titraydi.** Yo'l nuqtalari notekis: yo'nalishni bitta nuqtadan emas, oldi va orqasidagi bo'lakning o'rtachasidan ol.
- **Tasvir miltillaydi (flicker).** Ikki yuza bir joyda turibdi. Birini 0.002–0.005 ga sur yoki `polygonOffset` qo'y.
- **Aylanganda mahsulot sakraydi.** Burchakni 360 dan 0 ga qaytarma, yig'ilib boraversin.
- **Yakuniy sahifadagi mahsulot qiyshiq.** Kamera o'rtadan chetdagi narsaga qiya qaraydi. Uni markazga yaqinroq qo'y yoki `fov` ni kichraytir.

## Ishda

- To'liq renderdan oldin har sahnaning boshi, o'rtasi va oxirini ko'rmaslik eng ko'p vaqt yo'qotgan xato. `varaq.py L har` bir daqiqadan kam ishlaydi.
- Kadr sakrashi (`yig.py`: "birdan sakragan") har doim ham xato emas: `kesish` o'tishi yoki chaqnash bo'lsa, shunday bo'lishi kerak. Lekin ko'rmasdan o'tkazib yuborma.
- Kod o'zgargandan keyin `--davom` eski kadrlarni qoldiradi. Natijada bitta rolikda ikki xil versiya uchraydi.
- Tuzatishdan keyin qo'shni sahnalarni ham ko'r: umumiy fayl (`asos.js`, `quti.js`) o'zgarsa, hammasiga ta'sir qiladi.
