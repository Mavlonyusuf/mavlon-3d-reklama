# mavlon-3d-reklama

Claude'ga 3D reklama roligi yasashni o'rgatadigan skill. Mahsulotingiz aylanadi, rangi almashadi, qutiga tushadi, xaritadan mijozga boradi, oxirida logotipingiz yig'iladi. Asal yoki murabbo sotsangiz, bankaga quyilib ham beradi. Kamera, studiya va 3D dastur kerak emas.

Skill nima? Papka: ichida ishni qanday qilish yozilgan matn va tayyor kod bor. Claude boshlashdan oldin o'qib oladi. Ichini ochib ko'ring: [mavlon-3d-reklama/SKILL.md](mavlon-3d-reklama/SKILL.md).

## Nima qiladi

1. **Reja.** Nima sotishingizni so'raydi, har soniyada nima bo'lishini jadval qilib yozadi. Siz tasdiqlaysiz.
2. **Namuna.** Eng qiziq 4–5 soniyasini tayyorlab ko'rsatadi. Yoqmasa, shu joyida to'g'rilaysiz.
3. **To'liq rolik.** Faqat siz "ma'qul" deganingizdan keyin. Tik video (1080x1920), musiqasi va effektlari bilan.

## O'rnatish

Claude ilovasida **Code** bo'limini ochasiz (pullik tarifda bor) va shuni yozasiz:

```
Shu skillni o'rnat: https://github.com/Mavlonyusuf/mavlon-3d-reklama
Avval ichini o'qib, nima yozilganini menga oddiy tilda aytib ber.
```

Qo'lda o'rnatmoqchi bo'lsangiz, `mavlon-3d-reklama` papkasini kompyuteringizdagi `.claude/skills` papkasiga ko'chirasiz.

## Kerakli dasturlar

Hammasi tekin, bir marta o'rnatiladi. Claude'ga shuni yozasiz:

```
mavlon-3d-reklama skilli uchun kerakli dasturlar bormi, tekshir: Python 3.10 yoki yangiroq, FFmpeg va skillning scripts/requirements.txt faylidagilar, Playwright Chromium'i bilan. Yo'q bo'lsa, nimani qayerdan o'rnatishingni oddiy tilda ayt va mendan ruxsat so'rab o'rnat. Pullik narsa yoki akkaunt so'ralsa, o'rnatma, menga ayt.
```

Kompyuter kerak, telefonning o'zi yetmaydi. Oddiy noutbuk bo'laveradi: 27–32 soniyalik rolikni chizish menikida 3–6 daqiqa oldi. Videokartasi yo'q kompyuterda ancha sekinroq. Ishlayotganda internet yoqilgan bo'lsin.

## Ishlatish

Bitta papkaga borini solasiz: mahsulotingizning suratlari, logotipi, 3D modeli bo'lsa, o'sha ham. Keyin:

```
Papkada mahsulotimning suratlari va logotipi bor. mavlon-3d-reklama skilli bilan Instagram uchun 25 soniyalik 3D reklama yasa.

Nima sotaman: ...
Rolikni ko'rgan odam nima qilsin: ...

Men aytmagan narx, chegirma yoki va'dani yozma. Avval rejasini ko'rsat.
```

3D modelingiz bo'lmasa, xavotir olmang: uni qayerdan topish yoki suratdan qanday yasattirishni Claude tushuntiradi.

Xatosini aniq ayting: qaysi soniyada, nimasi yomon, qanday bo'lsin. Oxirida:

```
Bugun aytgan tuzatishlarimni skillga qisqa qoida qilib qo'shib qo'y.
```

## Bilib qo'ying

- **Birovning brendi.** Uzum, Meta kabi kompaniyalarga mashq uchun yasasangiz, oxirgi kadrda "Konsept. Rasmiy aloqasi yo'q" degan yozuv tursin. Aks holda odamlar uni rasmiy reklama deb o'ylaydi.
- **3D model muallifi.** Internetdan olingan modellarning ko'pi tekin, lekin muallifini yozish shart (CC BY). Ro'yxatini Claude tuzib beradi, uni post matniga qo'yasiz.
- **Musiqa.** Kodda yasaladi, birovning qo'shig'i emas.
- **Suratlaringiz.** Skill ularni hech qaysi saytga joylamaydi, rolik kompyuteringizning o'zida chiziladi. Claude esa ishlash uchun suratlarni ko'radi, xuddi suhbatga rasm tashlaganingizdek. Skill internetdan faqat kerakli kutubxona va shriftni, xarita sahnasida esa siz aytgan ikki shahar orasidagi yo'lni yuklaydi.

---

Dasturchi Mavlon: [Instagram](https://www.instagram.com/dasturchi.mavlon/) · [YouTube](https://www.youtube.com/@DasturchiMavlon) · [Telegram](https://t.me/dasturchi_mavlon)
