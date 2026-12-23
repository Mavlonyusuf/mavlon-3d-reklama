// QUTIGA JOYLASH (3-3.5 s): omborda quti lentada keladi, mahsulot ichiga tushadi, qopqoqlar yopilib, brend skotchi tortiladi, quti jo'nab ketadi.
import * as THREE from "three";
import { seg, lerp, E, hash, quyosh, canvasTex, masofa, aralash } from "../asos.js";
import { quti, yopiq, qogoz } from "../quti.js";
import { javonlar } from "../ombor.js";
export async function qutilash(m, o) {
  const S = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(30, m.P, 0.1, 80),
    fonR = aralash("#ffffff", m.brend.rang, 0.2);
  S.background = new THREE.Color(fonR);
  S.fog = new THREE.Fog(fonR, 9, 20);
  S.environment = m.env.oq;
  S.environmentIntensity = 0.5;
  quyosh(S, "#fff1dc", 2.6, [-5, 10, 7], 9);
  const pt = canvasTex(
      1024,
      1024,
      (g) => {
        g.fillStyle = aralash("#d6d2dc", m.brend.rang, 0.08);
        g.fillRect(0, 0, 1024, 1024);
        for (let i = 0; i < 900; i++) {
          g.fillStyle = `rgba(${hash(i) > 0.5 ? "255,255,255" : "90,84,110"},.05)`;
          g.beginPath();
          g.arc(hash(i + 0.2) * 1024, hash(i + 0.5) * 1024, 6 + 40 * hash(i + 0.8), 0, 7);
          g.fill();
        }
      },
      [6, 4],
    ),
    pol = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 50),
      new THREE.MeshPhysicalMaterial({ map: pt, roughness: 0.35, clearcoat: 0.4, envMapIntensity: 0.5 }),
    );
  pol.rotation.x = -Math.PI / 2;
  pol.receiveShadow = true;
  S.add(pol);
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.16), new THREE.MeshStandardMaterial({ color: m.brend.rang2, roughness: 0.6 }));
  ch.rotation.x = -Math.PI / 2;
  ch.position.set(0, 0.006, 2.6);
  S.add(ch);
  await javonlar(m, S, { qavat: 5, joy: Array.from({ length: 7 }, (_, i) => [-12.6 + i * 4.2, -5.6]) });
  await javonlar(m, S, { qavat: 6, tovar: false, joy: Array.from({ length: 7 }, (_, i) => [-10.6 + i * 4.2, -10.5]) });
  // lenta
  const KY = 1.72,
    LN = 46,
    br = new THREE.MeshPhysicalMaterial({ color: aralash(m.brend.rang, "#ffffff", 0.18), metalness: 0.25, roughness: 0.4, clearcoat: 0.6 }),
    met = new THREE.MeshStandardMaterial({ color: "#b9b6c6", metalness: 0.8, roughness: 0.35 }),
    qo = (w, h, d, x, y, z, a) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), a);
      b.position.set(x, y, z);
      b.castShadow = b.receiveShadow = true;
      S.add(b);
      return b;
    };
  for (const s of [-1, 1]) qo(LN, 0.3, 0.12, 0, KY - 0.1, s * 0.86, br);
  for (let i = -9; i <= 9; i++) {
    for (const s of [-1, 1]) qo(0.12, KY - 0.2, 0.12, i * 2.5, (KY - 0.2) / 2, s * 0.8, met);
    qo(0.08, 0.08, 1.6, i * 2.5, 0.55, 0, met);
  }
  const rl = new THREE.CylinderGeometry(0.07, 0.07, 1.62, 16);
  rl.rotateX(Math.PI / 2);
  const rm = new THREE.InstancedMesh(rl, met, 150),
    mt = new THREE.Matrix4();
  for (let i = 0; i < 150; i++) rm.setMatrixAt(i, mt.makeTranslation(-22.5 + i * 0.3, KY - 0.14, 0));
  S.add(rm);
  const lt = canvasTex(
      512,
      128,
      (g) => {
        g.fillStyle = "#2a2736";
        g.fillRect(0, 0, 512, 128);
        for (let i = 0; i < 16; i++) {
          g.fillStyle = i % 8 ? "rgba(255,255,255,.055)" : aralash(m.brend.rang, "#ffffff", 0.35);
          g.fillRect(i * 32, 0, i % 8 ? 3 : 5, 128);
        }
      },
      [LN / 1.8, 1],
    ),
    ln = new THREE.Mesh(
      new THREE.PlaneGeometry(LN, 1.58),
      new THREE.MeshPhysicalMaterial({ map: lt, roughness: 0.62, envMapIntensity: 0.4 }),
    );
  ln.rotation.x = -Math.PI / 2;
  ln.position.y = KY + 0.004;
  ln.receiveShadow = true;
  S.add(ln);
  // quti o'lchami mahsulotga qarab
  const g = await m.bosh(),
    s = g.userData.olcham,
    k = Math.min(1.55, 1.15 / Math.max(s.z, 0.1), 1.9 / Math.max(s.y, 0.1)),
    w = k * s.x + 0.4,
    h = Math.max(0.75, k * s.y + 0.12),
    d = Math.min(1.5, Math.max(1, k * s.z + 0.3)),
    Q = quti(m, { w, h, d });
  g.scale.setScalar(k);
  S.add(g, Q);
  const qg = qogoz(Q, 40, w, d, [m.brend.rang2, "#fff6d8", aralash(m.brend.rang, "#ffffff", 0.3)]);
  for (const q of qg) {
    const u = q.userData;
    q.position.set(u.x, 0.06 + 0.16 * u.y, u.z);
    q.rotation.set(...u.r);
  }
  const qosh = [-10.4, -7, -3.7, 3.7, 7.1, 10.3].map((x, i) => {
    const b = yopiq(m, { w: 1.3 + 0.3 * hash(i), h: 0.8 + 0.25 * hash(i + 2), d: 1 });
    b.userData.x = x;
    b.rotation.y = (hash(x) - 0.5) * 0.16;
    S.add(b);
    return b;
  });
  const F = m.tik ? 4.6 : 5.6,
    D = masofa(cam, m.tik ? w + 2.1 : 4, m.tik ? 1 : Math.max(3.6, h + 2.6)),
    T = { tush: 1.0, yop: 1.3, sk: 1.75, ket: Math.max(2.3, o.davom - 1) },
    yurish = (t) => F * E.o3(seg(t, -0.25, 0.6)) + (t > T.ket ? (3.6 * (t - T.ket) ** 2) / (0.8 + (t - T.ket)) : 0);
  S.fog.near = D + 0.4;
  S.fog.far = D + 8.6; // orqadagi javonlar tuman ichida: yozuv ularning ustida o'qiladi
  function kadr(t) {
    const B = yurish(t),
      x = B - F;
    lt.offset.x = -(B / 1.8) % 1;
    qosh.forEach((b) => b.position.set(b.userData.x + x, KY, 0));
    const tu = seg(t, T.tush - 0.5, T.tush),
      ur = Math.exp(-(((t - T.tush - 0.02) / 0.07) ** 2)) + 0.7 * Math.exp(-(((t - T.sk - 0.32) / 0.06) ** 2));
    Q.position.set(x, KY, 0);
    Q.scale.set(1 + 0.05 * ur, 1 - 0.09 * ur, 1 + 0.05 * ur);
    const yt = KY + 0.06 + (k * s.y) / 2;
    g.visible = t < T.yop + 0.5;
    g.position.set(
      x,
      t < T.tush ? lerp(KY + (m.tik ? 6.4 : 4.4), yt, E.i2(tu)) : yt + 0.14 * Math.abs(Math.sin(seg(t, T.tush, T.tush + 0.28) * Math.PI)),
      0,
    );
    g.rotation.set(0.25 * (1 - tu), lerp(2.4, 0, E.o2(tu)), 0.2 * (1 - tu));
    const yo = (a) => 1 - E.io2(seg(t, a, a + 0.26));
    Q.userData.och(yo(T.yop), yo(T.yop + 0.18));
    Q.userData.skotch(E.io2(seg(t, T.sk, T.sk + 0.28)));
    qg.forEach((q) => (q.visible = t < T.sk));
    const ps = E.io2(seg(t, T.tush, T.yop + 0.8)),
      kx = t > T.ket ? x * 0.9 : 0,
      al = lerp(0.62, 0.36, ps),
      yo2 = lerp(-0.3, 0.2, E.io2(seg(t, 0.4, 2.2))),
      DD = D * lerp(1.04, 0.94, ps),
      my = KY + (m.tik ? 0.75 : 0.7);
    cam.position.set(kx + Math.sin(yo2) * Math.cos(al) * DD, my + Math.sin(al) * DD, Math.cos(yo2) * Math.cos(al) * DD);
    cam.lookAt(kx, my + (m.tik ? 0.45 : 0), 0);
  }
  return {
    S,
    cam,
    kadr,
    surat: [0.36, 0.62],
    musiqa: "ombor",
    yozuv: aralash(m.brend.rang, "#0b0716", 0.72),
    nur: fonR,
    tovush: [
      [0, "motor", 0.1, { d: 0.8, f0: 62, f1: 44 }],
      [T.tush - 0.45, "vsh", 0.22, { d: 0.45, f0: 1800, f1: 500 }],
      [T.tush, "urish", 0.55],
      [T.yop + 0.25, "urish", 0.4, { p: -0.2 }],
      [T.yop + 0.43, "urish", 0.42, { p: 0.2 }],
      [T.sk, "lenta", 0.2, { d: 0.3 }],
      [T.sk + 0.32, "urish", 0.5],
      [T.ket, "motor", 0.1, { d: 1.2, f0: 40, f1: 74 }],
    ],
  };
}
