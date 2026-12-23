// "OYNA" KO'RINISHINING ORQASI: tungi stol, noutbukda shu rolikning kodi yozilyapti, yonida mahsulot, oynaning ustida kichkina qahramon yuradi.
// Noutbukdagi buyruqlar: har sahnaning reklama.js dagi "buyruq" matni, yo'q bo'lsa, pastdagi ro'yxatdan.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { c01, seg, lerp, E, hash, canvasTex } from "./asos.js";
import { NAMUNA } from "./namuna.js";
const W = 1080,
  H = 1920,
  OY = 583,
  BUY = {
    suyuq: "Tomchilar logotipga quyilsin",
    otilish: "Hamma tovar otilib chiqsin",
    studiya: "Mahsulotni har tomondan ko‘rsat",
    ranglar: "Har zarbda rangi almashsin",
    qutilash: "Omborda qutiga joyla",
    xarita: "Furgon mijozga yetkazsin",
    ochish: "Quti ochilsin, mahsulot chiqsin",
    tor: "Hammasini bitta sahifaga yig‘",
    quyish: "Banka to‘lib, qopqog‘i yopilsin",
    yakun: "Oxirida yana logotip",
  };
export async function noutbuk(m, Q, DAVOM) {
  const R = new THREE.WebGLRenderer({ canvas: document.getElementById("tash"), antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1);
  R.setSize(W, H, false);
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.05;
  R.autoClear = false;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFShadowMap;
  const S = new THREE.Scene();
  S.background = new THREE.Color("#07050f");
  S.fog = new THREE.Fog("#0a0716", 13, 26);
  S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.05).texture;
  S.environmentIntensity = 0.12;
  const cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 80),
    box = (w, h, d, r, a, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), a);
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      return o;
    },
    yot = (o, x, y, z) => {
      o.rotation.x = -Math.PI / 2;
      o.position.set(x, y, z);
      o.receiveShadow = true;
      S.add(o);
      return o;
    };
  // stol
  const yog = canvasTex(
    1024,
    1024,
    (g) => {
      g.fillStyle = "#3a2117";
      g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 420; i++) {
        const y = hash(i) * 1024,
          a = 0.05 + 0.16 * hash(i + 0.3);
        g.strokeStyle = hash(i + 0.6) > 0.5 ? `rgba(18,8,5,${a})` : `rgba(142,86,52,${a * 0.8})`;
        g.lineWidth = 1 + 5 * hash(i + 0.9);
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(340, y + 26 * (hash(i + 2) - 0.5), 680, y + 34 * (hash(i + 5) - 0.5), 1024, y);
        g.stroke();
      }
    },
    [2.2, 1.6],
  );
  yot(
    new THREE.Mesh(
      new THREE.PlaneGeometry(22, 9),
      new THREE.MeshPhysicalMaterial({ map: yog, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.25 }),
    ),
    0,
    0,
    0.4,
  );
  // noutbuk
  const al = new THREE.MeshPhysicalMaterial({ color: "#6a6879", metalness: 0.85, roughness: 0.36 }),
    LW = 3.3;
  S.add(box(LW, 0.1, 2.25, 0.045, al, 0, 0.06, 0.62));
  const kl = canvasTex(1024, 420, (g) => {
    g.fillStyle = "#08070d";
    g.fillRect(0, 0, 1024, 420);
    const RH = 84,
      tug = (x, y, w, s) => {
        g.shadowColor = "#b79cff";
        g.shadowBlur = 8;
        g.fillStyle = "#c9b6ff";
        g.beginPath();
        g.roundRect(x + 3, y + 5, w - 6, RH - 10, 10);
        g.fill();
        g.shadowBlur = 0;
        g.fillStyle = "#16141f";
        g.beginPath();
        g.roundRect(x + 5, y + 7, w - 10, RH - 14, 9);
        g.fill();
        g.fillStyle = "#efe8ff";
        g.font = '600 30px "Inter Tight"';
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(s, x + w / 2, y + RH / 2 + 1);
      };
    ["`1234567890-=⌫", "⇥qwertyuiop[]\\", "⇪asdfghjkl;'⏎", "⇧zxcvbnm,./⇧"].forEach((s, j) => {
      const c = [...s],
        w = 1024 / (c.length + (j ? 0.6 * (j === 1 ? 0.5 : j) : 0)),
        e = j ? (1024 - (c.length - 2) * w) / 2 : w;
      let x = 0;
      c.forEach((k, i) => {
        const ww = j && (i === 0 || i === c.length - 1) ? e : w;
        tug(x, j * RH, ww, k.toUpperCase());
        x += ww;
      });
    });
    let x = 0;
    for (const w of [80, 80, 80, 100, 404, 100, 80, 100]) {
      tug(x, 4 * RH, w, "");
      x += w;
    }
  });
  yot(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2.86, 1.12),
      new THREE.MeshStandardMaterial({ map: kl, emissiveMap: kl, emissive: "#ffffff", emissiveIntensity: 0.55, roughness: 0.6 }),
    ),
    0,
    0.1125,
    0.24,
  );
  yot(
    new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 0.72),
      new THREE.MeshPhysicalMaterial({ color: "#8a879c", metalness: 0.6, roughness: 0.3 }),
    ),
    0,
    0.1122,
    1.28,
  );
  const qop = new THREE.Group();
  qop.position.set(0, 0.1, -0.5);
  qop.rotation.x = -0.2;
  S.add(qop);
  qop.add(
    box(LW, 2.16, 0.06, 0.03, al, 0, 1.08, -0.03),
    box(LW - 0.05, 2.1, 0.012, 0.005, new THREE.MeshStandardMaterial({ color: "#0b0a10", roughness: 0.7 }), 0, 1.08, 0.004),
  );
  const EW = 1500,
    EH = 960,
    ec = document.createElement("canvas");
  ec.width = EW;
  ec.height = EH;
  const g = ec.getContext("2d"),
    et = new THREE.CanvasTexture(ec);
  et.colorSpace = THREE.SRGBColorSpace;
  et.anisotropy = 16;
  const ek = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.997), new THREE.MeshBasicMaterial({ map: et, toneMapped: false }));
  ek.position.set(0, 1.08, 0.0125);
  qop.add(ek);
  // ekranda shu loyihaning haqiqiy kodi
  const kod = (
    await Promise.all(
      ["reklama.js", ...Q.map((q) => `src/sahna/${{ yakun: "suyuq" }[q.o.tur] || q.o.tur}.js`)]
        .filter((f, i, a) => a.indexOf(f) === i)
        .map((f) => fetch(f).then((r) => (r.ok ? r.text() : ""))),
    )
  )
    .join("\n")
    .split(/;\s|\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 16 && !s.startsWith("import"))
    .map((s) => s.slice(0, 74));
  const rang = (s, x, y) => {
    for (const a of s.matchAll(
      /("[^"]*"|`[^`]*`)|(\/\/.*)|\b(const|let|for|if|else|return|function|new|of|await)\b|(\b\d[\d.]*)|([A-Za-z_]\w*)(?=\()|([\s\S])/g,
    )) {
      g.fillStyle = a[1] ? "#ffd166" : a[2] ? "#7d8a99" : a[3] ? "#c792ff" : a[4] ? "#ff9f6b" : a[5] ? "#7cc7ff" : "#e6e2f2";
      g.fillText(a[0], x, y);
      x += a[0].length * 19.2;
    }
  };
  function ekran(t) {
    g.fillStyle = "#100d1a";
    g.fillRect(0, 0, EW, EH);
    g.font = '700 32px "Space Mono"';
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    const LH = 47,
      p = t * 9 + 21.4,
      n0 = Math.floor(p),
      of = (p - n0) * LH,
      YB = EH - 232;
    g.save();
    g.beginPath();
    g.rect(0, 0, EW, EH - 170);
    g.clip();
    for (let i = 0; i < 17; i++) {
      const n = n0 - i;
      if (n < 0) break;
      const y = YB - i * LH - of + LH,
        s = kod[n % kod.length];
      g.fillStyle = "rgba(74,222,128,.10)";
      g.fillRect(24, y - 35, EW - 48, LH);
      g.fillStyle = "#5fd38a";
      g.fillText("+", 40, y);
      g.fillStyle = "#6d6784";
      g.fillText(String(n + 1).padStart(3, " "), 70, y);
      rang(i ? s : s.slice(0, Math.ceil(s.length * Math.min(1, (p - n0) * 1.4))), 160, y);
    }
    g.restore();
    g.strokeStyle = m.brend.rang2;
    g.lineWidth = 4;
    g.fillStyle = "#17121f";
    g.beginPath();
    g.roundRect(30, EH - 146, EW - 60, 104, 18);
    g.fill();
    g.stroke();
    g.font = '700 36px "Space Mono"';
    g.fillStyle = m.brend.rang2;
    g.fillText(">", 62, EH - 82);
    g.fillStyle = "#fff";
    let q = Q[0];
    for (const x of Q) if (t >= x.a) q = x;
    const s = q.o.buyruq || BUY[q.o.tur] || q.o.tur,
      n = q === Q[0] ? s.length : Math.min(s.length, Math.floor((t - q.a) * 38));
    g.fillText(s.slice(0, n), 104, EH - 82);
    if (n < s.length || Math.floor(t * 2.5) % 2 === 0) g.fillRect(104 + n * 21.7, EH - 112, 20, 40);
    et.needsUpdate = true;
  }
  // stol ustida mahsulot va choyli piyola. Bu yerda boshqa WebGL chizuvchi ishlaydi, shuning uchun mahsulot alohida yuklanadi
  const ma = await m.bosh(),
    pi = NAMUNA.piyola();
  ma.scale.setScalar(1.15);
  ma.position.set(-1.95, (1.15 * ma.userData.olcham.y) / 2, 1.4);
  ma.rotation.y = 0.75;
  pi.scale.setScalar(0.62);
  pi.position.set(2.06, 0.23, 0.05);
  S.add(ma, pi);
  const yum = canvasTex(128, 128, (c) => {
      const r = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, "rgba(255,255,255,1)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = r;
      c.fillRect(0, 0, 128, 128);
    }),
    nuq = canvasTex(128, 128, (c) => {
      const r = c.createRadialGradient(64, 64, 0, 64, 64, 63);
      r.addColorStop(0, "rgba(255,255,255,.62)");
      r.addColorStop(0.82, "rgba(255,255,255,.7)");
      r.addColorStop(0.93, "rgba(255,255,255,1)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = r;
      c.fillRect(0, 0, 128, 128);
    });
  const spr = (map, c, x, y, z, s) => {
      const a = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map,
          color: c,
          opacity: 0,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
          toneMapped: false,
        }),
      );
      a.position.set(x, y, z);
      a.scale.setScalar(s);
      S.add(a);
      return a;
    },
    bug = [0, 1, 2, 3].map(() => spr(yum, "#d9ccff", 0, 0, 0, 0.4)),
    bk = Array.from({ length: 44 }, (_, i) =>
      spr(
        nuq,
        ["#ff9a3c", m.brend.rang, "#ff5d73", "#ffe08a", m.brend.rang2][Math.floor(hash(i * 1.3) * 5)],
        (hash(i * 2.1) - 0.5) * 13,
        0.2 + 2.3 * hash(i * 3.7) ** 1.7,
        -7 - 2 * hash(i + 0.5),
        0.24 + 0.26 * hash(i + 8),
      ),
    );
  const osm = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 24),
    new THREE.MeshBasicMaterial({
      fog: false,
      toneMapped: false,
      map: canvasTex(64, 512, (c) => {
        const r = c.createLinearGradient(0, 0, 0, 512);
        for (const [a, b] of [
          [0, "#05040c"],
          [0.45, "#0e0a22"],
          [0.62, "#251747"],
          [0.7, "#3a2150"],
          [0.74, "#0c0817"],
          [1, "#07050f"],
        ])
          r.addColorStop(a, b);
        c.fillStyle = r;
        c.fillRect(0, 0, 64, 512);
      }),
    }),
  );
  osm.position.set(0, 3, -11);
  S.add(osm);
  const oy = new THREE.SpotLight("#d9c8ff", 60, 14, 0.85, 0.9, 1.6);
  oy.position.set(0, 4.6, 2.2);
  oy.target.position.set(0, 0, 0.5);
  oy.castShadow = true;
  oy.shadow.mapSize.set(1024, 1024);
  oy.shadow.bias = -0.0005;
  oy.shadow.radius = 6;
  S.add(oy, oy.target);
  for (const [c, k, x, y, z] of [
    ["#ff9a3c", 14, -3.4, 2, 1.2],
    [m.brend.rang, 12, 3.4, 1.6, -0.6],
  ]) {
    const l = new THREE.PointLight(c, k, 9, 1.8);
    l.position.set(x, y, z);
    S.add(l);
  }
  // qahramon: sahnadan sahnaga yurib o'tadi, har kadr almashganda sakraydi
  const O = new THREE.Scene(),
    oc = new THREE.OrthographicCamera(0, W, H, 0, -400, 400),
    ok = new THREE.DirectionalLight("#fff", 2.4);
  ok.position.set(-200, 300, 380);
  O.add(new THREE.HemisphereLight("#ffffff", "#6a5a3a", 1.5), ok);
  const am = new THREE.MeshStandardMaterial({ color: m.brend.rang2, roughness: 0.6 }),
    nv = new THREE.MeshBasicMaterial({ color: "#141a3a" }),
    K = new THREE.Group(),
    ta = new THREE.Group();
  O.add(K);
  K.add(ta);
  ta.add(box(76, 48, 46, 9, am, 0, 40, 0));
  for (const s of [-1, 1]) ta.add(box(14, 16, 22, 4, am, s * 43, 36, 0));
  const kz = [-15, 15].map((x) => {
      const o = box(9, 15, 5, 3, nv, x, 44, 24);
      ta.add(o);
      return o;
    }),
    oq = [-27, -11, 11, 27].map((x) => {
      const o = box(10, 20, 14, 2.5, am, x, 9, 0);
      K.add(o);
      return o;
    });
  const YO = Q.flatMap((q, i) => {
    const x = 200 + 680 * hash(i * 2.7 + 1),
      x2 = 200 + 680 * hash(i * 1.9 + 5);
    return [
      [q.a + 0.3, x],
      [q.a + Math.min(1.1, (q.b - q.a) * 0.4), x],
      [q.b - 0.1, x2],
    ];
  });
  YO.push([DAVOM + 1, YO.at(-1)[1]]);
  const SAK = Q.slice(1).map((q) => q.a),
    xq = (t) => {
      let i = 0;
      while (i < YO.length - 2 && t > YO[i + 1][0]) i++;
      return lerp(YO[i][1], YO[i + 1][1], E.sio(seg(t, YO[i][0], YO[i + 1][0])));
    };
  return function kadr(t) {
    cam.position.set(0.45 * Math.sin(t * 0.45 - 0.6), 6.2 + 0.08 * Math.sin(t * 0.6), 11 - 0.25 * E.sio(seg(t, 0, DAVOM)));
    cam.lookAt(0, 2.3, -0.3);
    ekran(t);
    bk.forEach((s, i) => (s.material.opacity = 0.2 * (0.78 + 0.22 * Math.sin(t * (0.8 + hash(i)) + i * 2.3))));
    bug.forEach((s, i) => {
      const u = (t * 0.28 + i * 0.25) % 1;
      s.position.set(2.06 + 0.07 * Math.sin(u * 6 + i), 0.42 + u * 0.85, 0.05);
      s.scale.set(0.26 + u * 0.3, 0.4 + u * 0.45, 1);
      s.material.opacity = 0.17 * Math.sin(u * Math.PI);
    });
    let sk = 0,
      ez = 0;
    for (const a of SAK) {
      const u = seg(t, a, a + 0.3);
      if (u > 0 && u < 1) sk = 88 * u * (1 - u);
      ez += 0.2 * Math.exp(-(((t - a - 0.33) / 0.05) ** 2)) + 0.16 * Math.exp(-(((t - a + 0.02) / 0.05) ** 2));
    }
    const x = xq(t),
      v = (xq(t + 0.02) - xq(t - 0.02)) / 0.04,
      yur = c01(Math.abs(v) / 60) * (sk > 0 ? 0 : 1),
      f = x * 0.115;
    K.position.set(x, H - OY + sk, 0);
    K.scale.set(1 + ez * 0.6, 1 - ez, 1);
    ta.position.y = yur * 2.5 * Math.abs(Math.sin(f));
    ta.rotation.y = c01(Math.abs(v) / 140) * Math.sign(v) * 0.62;
    oq.forEach((o, i) => {
      const q = f + (i % 2) * Math.PI;
      o.position.y = 9 + yur * 6 * Math.max(0, Math.sin(q)) - (sk > 0 ? 3 : 0);
      o.position.x = [-27, -11, 11, 27][i] + yur * 4 * Math.cos(q);
    });
    kz.forEach((o) => (o.scale.y = (t + 1.2) % 2.1 < 0.09 ? 0.15 : 1));
    R.clear();
    R.render(S, cam);
    R.clearDepth();
    R.render(O, oc);
  };
}
