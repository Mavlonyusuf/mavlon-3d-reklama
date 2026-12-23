// XARITA (5-6.5 s): furgon haqiqiy yo'ldan haqiqiy tog'lar orasidan yuradi. Oldin: scripts/xarita.py <loyiha> "Shahar A" "Shahar B" (yo'l va relyefni yuklaydi).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { c01, seg, lerp, E, hash, quyosh, dog, aralash, tekis } from "../asos.js";
export function furgon(m) {
  // kodda yasalgan furgon, uzunligi ~5, oldi +z tomonda
  const G = new THREE.Group(),
    K = new THREE.MeshPhysicalMaterial({ color: m.brend.rang, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12 }),
    Q = new THREE.MeshStandardMaterial({ color: "#17151f", roughness: 0.7 }),
    O = new THREE.MeshPhysicalMaterial({ color: "#10131f", roughness: 0.05, clearcoat: 1 }),
    M = new THREE.MeshStandardMaterial({ color: "#c9c9d4", metalness: 0.9, roughness: 0.25 }),
    b = (w, h, d, r, a, x, y, z) => {
      const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), a);
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      G.add(o);
      return o;
    };
  b(1.96, 1.9, 3.5, 0.16, K, 0, 1.5, -0.8);
  const s = new THREE.Shape();
  s.moveTo(-0.1, 0.5);
  s.lineTo(1.72, 0.5);
  s.quadraticCurveTo(1.86, 0.55, 1.84, 0.85);
  s.quadraticCurveTo(1.8, 1.18, 1.5, 1.26);
  s.lineTo(1.02, 1.38);
  s.lineTo(0.42, 2.2);
  s.quadraticCurveTo(0.3, 2.38, 0, 2.4);
  s.lineTo(-0.1, 2.4);
  const e = new THREE.ExtrudeGeometry(s, { depth: 1.76, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 4 });
  e.translate(0, 0, -0.88);
  e.rotateY(-Math.PI / 2);
  const kb = new THREE.Mesh(e, K);
  kb.position.z = 0.85;
  kb.castShadow = true;
  G.add(kb);
  const old = b(1.62, 0.92, 0.03, 0.01, O, 0, 1.83, 1.68);
  old.rotation.x = -0.63;
  for (const x of [-1, 1]) {
    b(0.03, 0.62, 0.72, 0.01, O, x * 0.965, 1.78, 1.06);
    b(0.34, 0.2, 0.06, 0.03, new THREE.MeshBasicMaterial({ color: "#fff7dc" }), x * 0.68, 0.98, 2.73);
    b(0.14, 0.42, 0.04, 0.02, new THREE.MeshBasicMaterial({ color: "#ff3b3b" }), x * 0.86, 1.25, -2.56);
  }
  b(1.9, 0.26, 0.2, 0.08, Q, 0, 0.5, 2.68);
  b(1.9, 0.22, 0.2, 0.08, Q, 0, 0.5, -2.5);
  const gl = [1.75, -1.65].map((z) => {
    const p = new THREE.Group();
    p.position.set(0, 0.42, z);
    G.add(p);
    for (const x of [-1, 1])
      for (const [r, w, a] of [
        [0.42, 0.3, Q],
        [0.24, 0.32, M],
      ]) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 28), a);
        c.rotation.z = Math.PI / 2;
        c.position.x = x * 0.86;
        c.castShadow = true;
        p.add(c);
      }
    return p;
  });
  const t = m.belgi.tex("#ffffff"),
    w = Math.min(2.7, 1.1 * m.belgi.nisbat);
  for (const x of [1, -1]) {
    const l = tekis(w, w / m.belgi.nisbat, t);
    l.position.set(x * 0.99, 1.62, -0.8);
    l.rotation.y = (x * Math.PI) / 2;
    G.add(l);
  }
  G.userData.gil = (a) => gl.forEach((p) => (p.rotation.x = a));
  return G;
}
export async function xarita(m, o) {
  const ol = async (f, k) => {
      const r = await fetch("assets/xarita/" + f);
      if (!r.ok) throw new Error('Xarita ma\'lumoti yo\'q. Avval: scripts/xarita.py <loyiha> "Toshkent" "Qo\'qon"');
      return r[k]();
    },
    Y = await ol("yol.json", "json"),
    D = new Float32Array(await ol("relyef.bin", "arrayBuffer")),
    { w, h } = Y,
    EN = 14,
    BO = (EN * h) / w;
  let mn = 1e9,
    mx = -1e9;
  for (const v of D) {
    mn = Math.min(mn, v);
    mx = Math.max(mx, v);
  }
  const KB = Math.min(1.05 / Math.max(900, mx - mn), 0.0009),
    bal = (u, v) => {
      const x = Math.min(w - 1.001, Math.max(0, u * w - 0.5)),
        y = Math.min(h - 1.001, Math.max(0, v * h - 0.5)),
        i = Math.floor(x),
        j = Math.floor(y),
        a = x - i,
        b = y - j;
      return (
        ((D[j * w + i] * (1 - a) + D[j * w + i + 1] * a) * (1 - b) + (D[(j + 1) * w + i] * (1 - a) + D[(j + 1) * w + i + 1] * a) * b - mn) *
        KB
      );
    };
  const R = m.brend.rang,
    os = aralash("#ffffff", R, 0.26),
    S = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(32, m.P, 0.02, 80);
  S.background = new THREE.Color(os);
  S.fog = new THREE.Fog(os, 5, 14);
  S.environment = m.env.oq;
  S.environmentIntensity = 0.35;
  quyosh(S, "#fff0d2", 3.5, [-7, 6.5, -5], 8, 4096).shadow.normalBias = 0.012;
  const P0 = () => {
    let q = 9;
    for (const [u, v] of Y.p) q = Math.min(q, bal(u, v));
    return q;
  }; // yo'lning eng past joyi: tekislik yo'lni bosib qolmasin
  // yer: pasti och, tog'i brend rangida, cho'qqisi oq
  const ge = new THREE.PlaneGeometry(EN, BO, w - 1, h - 1);
  ge.rotateX(-Math.PI / 2);
  const p = ge.attributes.position,
    col = new Float32Array(p.count * 3),
    c = new THREE.Color(),
    PL = [
      [0, "#e6f1cf"],
      [0.1, "#f3e8c9"],
      [0.3, aralash("#ffffff", R, 0.45)],
      [0.55, aralash("#ffffff", R, 0.8)],
      [0.74, aralash("#ffffff", R, 0.5)],
      [0.84, "#ffffff"],
      [1.01, "#ffffff"],
    ].map(([a, b]) => [a, new THREE.Color(b)]),
    tk = Math.max(900, mx - mn);
  for (let i = 0; i < p.count; i++) {
    const q = (D[i] - mn) / tk;
    p.setY(i, (D[i] - mn) * KB);
    let k = 0;
    while (k < PL.length - 2 && q > PL[k + 1][0]) k++;
    c.copy(PL[k][1]).lerp(PL[k + 1][1], c01((q - PL[k][0]) / (PL[k + 1][0] - PL[k][0])));
    col.set([c.r, c.g, c.b], i * 3);
  }
  ge.setAttribute("color", new THREE.BufferAttribute(col, 3));
  ge.computeVertexNormals();
  const yer = new THREE.Mesh(ge, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.78, envMapIntensity: 0.35 }));
  yer.castShadow = yer.receiveShadow = true;
  S.add(yer);
  // relyef chetidan narisi ham bo'sh qolmasin: chetidagi o'rtacha balandlik va rangda keng tekislik
  {
    let hy = 0,
      k = 0;
    const r = new THREE.Color(0, 0, 0);
    for (let i = 0; i < p.count; i++) {
      const x = i % w,
        y = (i - x) / w;
      if (x && y && x < w - 1 && y < h - 1) continue;
      hy += p.getY(i);
      r.r += col[i * 3];
      r.g += col[i * 3 + 1];
      r.b += col[i * 3 + 2];
      k++;
    }
    const t = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160),
      new THREE.MeshPhysicalMaterial({ color: r.multiplyScalar(1 / k), roughness: 0.78, envMapIntensity: 0.35 }),
    );
    t.rotation.x = -Math.PI / 2;
    t.position.y = Math.min(hy / k, P0()) - 0.02;
    t.receiveShadow = true;
    S.add(t);
  }
  const n = Y.p.length,
    hb = Y.p.map(([u, v]) => bal(u, v)),
    P = Y.p.map((_, i) => {
      let s = 0,
        k = 0,
        x = 0,
        z = 0;
      for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) {
        s = Math.max(s, hb[j]);
        x += Y.p[j][0];
        z += Y.p[j][1];
        k++;
      }
      return new THREE.Vector3((x / k - 0.5) * EN, s + 0.022, (z / k - 0.5) * BO);
    }),
    EG = new THREE.CatmullRomCurve3(P),
    NT = 1400,
    tub = (r, a) => {
      const q = new THREE.Mesh(new THREE.TubeGeometry(EG, NT, r, 8), new THREE.MeshBasicMaterial({ color: a, toneMapped: false }));
      S.add(q);
      return q;
    };
  tub(0.016, "#ffffff").position.y = -0.003;
  const yp = tub(0.024, m.brend.rang2);
  const F = furgon(m);
  F.scale.setScalar(0.066);
  S.add(F);
  const hal = dog(S, m.brend.rang2);
  hal.rotation.x = -Math.PI / 2;
  hal.scale.setScalar(0.9);
  hal.material.opacity = 0.5;
  hal.renderOrder = 1;
  const uy = new THREE.BoxGeometry(1, 1, 1),
    um = ["#ffffff", aralash(R, "#ffffff", 0.3), m.brend.rang2].map((a) => new THREE.MeshStandardMaterial({ color: a, roughness: 0.55 })),
    shahar = (pt, k, sd) => {
      for (let i = 0; i < k; i++) {
        const a = hash(i + sd) * 6.28,
          r = 0.1 + 0.42 * Math.sqrt(hash(i * 1.7 + sd)),
          x = pt.x + Math.cos(a) * r,
          z = pt.z + Math.sin(a) * r;
        let yq = 9;
        for (const e of P) yq = Math.min(yq, Math.hypot(e.x - x, e.z - z));
        if (yq < 0.06) continue;
        const s = 0.035 + 0.035 * hash(i + 0.3),
          hh = 0.05 + 0.17 * hash(i * 2.3 + sd) ** 2 * (1.2 - r),
          q = new THREE.Mesh(uy, um[hash(i + 0.9) > 0.84 ? 1 + (i % 2) : 0]);
        q.scale.set(s, hh, s);
        q.position.set(x, bal(x / EN + 0.5, z / BO + 0.5) + hh / 2, z);
        q.castShadow = q.receiveShadow = true;
        S.add(q);
      }
    };
  shahar(P[0], 120, 3);
  shahar(P[n - 1], 90, 11);
  // ---------- ekrandagi yozuvlar: shahar nomlari va kuzatuv kartasi ----------
  const uslub = (e, s) => (
      Object.assign(e.style, { position: "absolute", visibility: "hidden", whiteSpace: "nowrap", color: "#16122a", ...s }),
      m.qatlam.append(e),
      e
    ),
    z = m.tik ? 1.35 : 1,
    pin = [Y.a, Y.b].map((s) => {
      const e = uslub(document.createElement("div"), {
        background: "#fff",
        fontWeight: 800,
        fontSize: 32 * z + "px",
        letterSpacing: "-.02em",
        padding: `${9 * z}px ${20 * z}px ${11 * z}px`,
        borderRadius: 16 * z + "px",
        boxShadow: "0 10px 26px #0004",
        left: 0,
        top: 0,
      });
      e.textContent = s;
      return e;
    });
  const kar = uslub(document.createElement("div"), {
    width: 470 * z + "px",
    background: "#fff",
    borderRadius: 28 * z + "px",
    padding: `${20 * z}px ${26 * z}px ${24 * z}px`,
    boxShadow: "0 18px 44px #0005",
    fontWeight: 700,
    fontSize: 31 * z + "px",
    letterSpacing: "-.02em",
    ...(m.tik ? { left: (m.W - 470 * z) / 2 + "px", top: "1400px" } : { right: "30px", bottom: "30px" }),
  });
  kar.innerHTML = `${o.karta || "Buyurtma yo‘lda"}<b style="float:right;font-weight:800;font-variant-numeric:tabular-nums;color:${R}"></b><div style="height:${14 * z}px;border-radius:99px;background:${aralash("#ffffff", R, 0.14)};margin-top:${16 * z}px;overflow:hidden"><i style="display:block;height:100%;border-radius:99px;background:${R}"></i></div>`;
  const TA = 0.9,
    TB = o.davom - 0.65,
    s0 = (t) => {
      const u = seg(t, TA, TB);
      return u < 0.12 ? (u * u) / 0.24 / 0.88 : u > 0.88 ? 1 - (1 - u) ** 2 / 0.24 / 0.88 : (u - 0.06) / 0.88;
    },
    v = new THREE.Vector3(),
    v2 = new THREE.Vector3(),
    cp = new THREE.Vector3(),
    ct = new THREE.Vector3(),
    yn = new THREE.Vector3(),
    up = new THREE.Vector3(0, 1, 0),
    ort = (a, b) => {
      const q = new THREE.Vector3();
      for (let i = 0; i <= 16; i++) q.add(EG.getPointAt(c01(lerp(a, b, i / 16))));
      return q.multiplyScalar(1 / 17);
    };
  const uzoq = m.tik ? 1.7 : 1,
    eA = P[0],
    eB = P[n - 1],
    KC = new THREE.Vector3((eA.x + eB.x) / 2, 0.2, (eA.z + eB.z) / 2),
    keng = Math.max(3, Math.hypot(eA.x - eB.x, eA.z - eB.z)),
    DB = (keng * 0.75) / Math.tan((16 * Math.PI) / 180) / Math.min(1, m.P * 0.95);
  function kadr(t) {
    const s = s0(t);
    EG.getPointAt(s, v);
    const a = ort(s - 0.1, s),
      b = ort(s, s + 0.1),
      dr = b.clone().sub(a);
    dr.y = 0;
    if (dr.lengthSq() < 1e-6) dr.set(1, 0, 0.4);
    dr.normalize();
    const T0 = ort(s, s + 0.05)
      .sub(ort(s - 0.05, s))
      .normalize();
    F.position.copy(v);
    F.position.y += 0.004;
    F.rotation.set(-0.8 * Math.asin(T0.y), Math.atan2(T0.x, T0.z), 0, "YXZ");
    F.userData.gil(s * 900);
    hal.position.set(v.x, v.y + 0.008, v.z);
    yp.geometry.setDrawRange(0, Math.floor(s * NT) * 48);
    // kamera: avval butun yo'l tepadan, keyin furgon orqasidan ergashadi, oxirida shaharga yaqinlashadi
    yn.crossVectors(dr, up);
    const q = ort(s - 0.03, s + 0.03);
    cp.copy(q)
      .addScaledVector(dr, -1.75 * uzoq)
      .addScaledVector(yn, lerp(-0.95, 0.75, E.sio(seg(s, 0.25, 0.75))));
    cp.y = q.y + 1.1 * uzoq;
    cp.y = Math.max(cp.y, bal(cp.x / EN + 0.5, cp.z / BO + 0.5) + 0.45);
    ct.copy(q).addScaledVector(dr, m.tik ? 0.4 : 0.05);
    ct.y = q.y + (m.tik ? 0.1 : -0.06);
    const bs = E.io2(seg(t, 0.65, 1.65)),
      ox = E.io2(seg(t, TB - 0.3, o.davom));
    cam.position.set(KC.x - 0.4 + 0.25 * t, DB * 0.76, KC.z + DB * 0.65).lerp(cp, bs);
    const L = KC.clone().lerp(ct, E.io2(seg(t, 0.55, 1.35)));
    if (ox > 0) {
      cam.position.lerp(v2.set(eB.x - 1.0 * uzoq, eB.y + 0.8 * uzoq, eB.z + 1.35 * uzoq), ox);
      L.lerp(v2.set(eB.x, eB.y + 0.12, eB.z), ox);
    }
    cam.lookAt(L);
    cam.updateMatrixWorld();
    S.fog.near = lerp(DB * 1.4, 4.6 * uzoq, bs);
    S.fog.far = lerp(DB * 3, 13 * uzoq, bs);
  }
  function dom(t, bor) {
    const k = E.back(seg(t, 1.6, 2.05), 1.1) * (1 - E.i2(seg(t, o.davom - 0.35, o.davom - 0.1))),
      s = s0(t),
      km = Math.round(Y.km * (1 - s));
    kar.style.visibility = bor && k > 0 ? "visible" : "hidden";
    kar.style.opacity = c01(k);
    kar.style.transform = `translateY(${(1 - k) * 60}px)`;
    kar.querySelector("b").textContent = km ? km + " km" : "Yetib keldi";
    kar.querySelector("i").style.width = 100 * s + "%";
    pin.forEach((e, i) => {
      const [a, b] = i
          ? [
              [0.35, 0.8],
              [TB - 0.9, o.davom - 0.25],
            ][+(t > 1.2)]
          : [0.15, 1.15],
        u = E.back(seg(t, a, a + 0.35), 1.6) * (1 - E.i2(seg(t, b, b + 0.2)));
      v2.copy(i ? eB : eA);
      v2.y += 0.42;
      v2.project(cam);
      const x = (v2.x * 0.5 + 0.5) * m.W,
        y = (-v2.y * 0.5 + 0.5) * m.H,
        ok = bor && u > 0.01 && v2.z < 1;
      e.style.visibility = ok ? "visible" : "hidden";
      if (!ok) return;
      const g = e.offsetWidth / 2 + 14;
      e.style.opacity = c01(u * 1.5);
      e.style.transform = `translate(${Math.min(m.W - g, Math.max(g, x))}px,${Math.max(m.tik ? 520 : 206, y)}px) translate(-50%,-100%) scale(${u})`;
    });
  }
  return {
    S,
    cam,
    kadr,
    dom,
    surat: [0.62, 0.8],
    musiqa: "yol",
    yozuv: aralash(R, "#0b0716", 0.72),
    nur: os,
    tovush: [
      [0.18, "pop", 0.34, { m: 74, p: -0.4 }],
      [0.38, "pop", 0.34, { m: 79, p: 0.4 }],
      [0.6, "vsh", 0.26, { d: 1, f0: 260, f1: 1400 }],
      [TA, "motor", 0.05, { d: TB - TA, f0: 78, f1: 92 }],
      [TB, "jarang", 0.13, { m: 79 }],
      [TB + 0.15, "jarang", 0.13, { m: 84 }],
    ],
  };
}
