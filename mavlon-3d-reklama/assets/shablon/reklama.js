// ROLIK SOZLAMASI. Oddiy o'zgarishlar shu faylda qilinadi: brend, mahsulot, yozuvlar, sahnalar tartibi.
// Vaqt soniyada. Musiqa 120 BPM, shuning uchun har sahna davomiyligi 0.5 ga karrali bo'lsa, kadr zarbga tushadi.
export default {
  korinish: "toliq", // "toliq": butun ekran 1080x1920 | "oyna": tepada sarlavha, o'rtada oyna, pastda kod yozilayotgan noutbuk
  brend: { nom: "Choynak", logo: null, rang: "#0f35b8", rang2: "#ffc21a" }, // logo: "assets/logo.svg" yoki null (nomi yoziladi). Ixtiyoriy: fon, studiya, suyuq (tomchi) ranglari, berilmasa rang olinadi
  konsept: "Namuna rolik, haqiqiy do‘kon emas", // oxirgi kadrdagi kichik yozuv, kerak bo'lmasa null
  murojaat: null, // oxirgi kadrda ikki qator: ["Buyurtma uchun Telegram", "@nom"]
  sarlavha: "Bu rolikni *Claude* tayyorladi", plashka: "Skillni olish uchun izohga *SKILL* deb yozing", // faqat "oyna" ko'rinishida
  buyum: {
    // kod: src/namuna.js dagi buyum | glb: assets/model/ dagi fayl | bur: oldini kameraga qaratish (gradus) | yaqin: yaqin kadr nuqtasi (buyum birligida)
    bosh: { kod: "choynak", bur: [0, 0, 0], yaqin: [0.24, 0.02, 0.16] },
    boshqa: [{ kod: "piyola" }, { kod: "kitoblar" }, { kod: "kaktus" }, { kod: "doppi" }, { kod: "ayiq" }],
  },
  ranglar: [ // buyum rangi, fon ranglari, yozuv rangi
    { rang: "#0f35b8", fon: ["#e3ecff", "#9dbcff"], yozuv: "#0a1440" },
    { rang: "#0b7a4b", fon: ["#ddf7e6", "#7fd6a4"], yozuv: "#06351f" },
    { rang: "#b3202a", fon: ["#ffe6dc", "#ffa58c"], yozuv: "#4a0a10" },
    { rang: "#5a1fb0", fon: ["#fff1b8", "#ffcf3f"], yozuv: "#2a0a5c" },
  ],
  sahnalar: [
    { tur: "suyuq", davom: 2.5 },
    { tur: "otilish", davom: 4, otish: "erish", yozuv: [["Hammasi bor.", 0.25, 1.9], ["Choynak ham.", 2.3, 3.8]] },
    { tur: "studiya", davom: 4, otish: "erish", yozuv: [["Har tomondan ko‘r.", 0.3, 1.9], ["Naqshi yaqindan.", 2.5, 3.8, "past"]] },
    { tur: "ranglar", davom: 3, otish: "yuqori", yozuv: [["Rangini tanla.", 0.2, 2.8]] },
    { tur: "qutilash", davom: 3.5, otish: "surish", yozuv: [["Yig‘ildi.", 2.0, 3.3]] },
    { tur: "ochish", davom: 4, otish: "doira", yozuv: [["Keldi.", 0.45, 1.45], ["Och.", 1.65, 3.7]] },
    { tur: "tor", davom: 3, otish: "kattalash", yozuv: [["Hammasi bitta joyda.", 0.7, 2.8]] },
    { tur: "yakun", davom: 3.5, otish: "erish", yozuv: [["Buyurtma ber.", 2.0, 9, "past"]] },
  ],
  musiqa: "dutor", // "dutor" | "elektron" | "yumshoq"
};
