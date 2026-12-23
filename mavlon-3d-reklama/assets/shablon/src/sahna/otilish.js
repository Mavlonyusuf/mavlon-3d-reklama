// OTILIB CHIQISH (3.5-4 s): hamma tovar o'rtadan otilib chiqib, joy-joyiga tushadi. Keyin qolganlari ketadi, bosh mahsulot aylanib oldinga keladi.
import * as THREE from "three";
import { seg, lerp, E, dog, masofa, aralash } from "../asos.js";
import { yorugFon } from "../fon.js";
export async function otilish(m, o) {
  const S = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(28, m.P, 0.1, 60),
    fon = yorugFon(m, S);
  S.environment = m.env.oq;
  S.environmentIntensity = 0.6;
  const l = new THREE.DirectionalLight("#fff3e2", 1.9),
    l2 = new THREE.DirectionalLight(aralash(m.brend.rang, "#ffffff", 0.4), 1);
  l.position.set(-4, 7, 7);
  l2.position.set(6, 2, -4);
  S.add(l, l2);
  const KH = m.tik ? 5.9 : 3.4,
    D = masofa(cam, 0.1, KH),
    s = m.soha(KH),
    bosh = await m.bosh(),
    boshqa = (await m.boshqa()).slice(0, 8),
    hammasi = [...boshqa];
  hammasi.splice(Math.ceil(boshqa.length / 2), 0, bosh);
  const n = hammasi.length;
  // eng katta katak chiqadigan ustunlar soni
  let U = 1,
    kat = 0;
  for (let c = 1; c <= n; c++) {
    const k = Math.min(s.w / c, s.h / Math.ceil(n / c));
    if (k > kat) {
      kat = k;
      U = c;
    }
  }
  const Q = Math.ceil(n / U),
    dx = Math.min(s.w / U, kat * 1.25),
    dy = Math.min(s.h / Q, kat * 1.2);
  const B = hammasi.map((g, i) => {
    const r = Math.floor(i / U),
      b = Math.min(U, n - r * U),
      y0 = s.y + (Q - 1) * dy * 0.5 - r * dy;
    S.add(g);
    return {
      g,
      i,
      bosh: g === bosh,
      x: ((i % U) - (b - 1) / 2) * dx,
      y: y0,
      k: kat * (g === bosh ? 0.92 : 0.8),
      a: 0.05 + ((i * 5) % n) * 0.055,
      s: dog(S, aralash(m.brend.rang, "#000000", 0.6)),
      b: -0.25 + 0.5 * ((i * 0.37) % 1),
    };
  });
  const ket = n > 1 ? Math.min(2.1, o.davom * 0.52) : 0.2,
    KB = Math.min(s.w * 0.95, (s.h * 0.9) / Math.max(0.45, bosh.userData.olcham.y));
  function kadr(t) {
    fon(t);
    cam.position.set(0.16 * Math.sin(t * 0.6), 0.1 * Math.sin(t * 0.7 + 1), D * (1.02 - 0.02 * seg(t, 0, o.davom)));
    cam.lookAt(0, 0, 0);
    for (const b of B) {
      const u = seg(t, b.a, b.a + 0.62),
        e = E.o3(u),
        kt = b.bosh ? 0 : E.i3(seg(t, ket + b.i * 0.022, ket + 0.32 + b.i * 0.022)),
        ol = b.bosh ? E.back(seg(t, ket + 0.06, ket + 0.72), 1) : 0;
      b.g.visible = b.s.visible = u > 0 && kt < 1;
      if (!b.g.visible) continue;
      let x = lerp(0, b.x, e),
        y = lerp(0, b.y, e) + Math.sin(e * Math.PI) * 0.5 + 0.03 * Math.sin(t * 2.2 + b.i * 1.3),
        z = Math.sin(e * Math.PI) * 1.2,
        k = b.k * Math.max(0.01, E.back(u, 1.5));
      x += kt * Math.sign(b.x || 1) * s.w * 0.9;
      y += kt * Math.sign(b.y - s.y || 1) * KH * 0.6;
      k *= 1 - 0.4 * kt;
      x = lerp(x, 0, ol);
      y = lerp(y, s.y, ol);
      z = lerp(z, 0.4, ol);
      k = lerp(k, KB, ol);
      b.g.position.set(x, y, z);
      b.g.scale.setScalar(k);
      b.g.rotation.set(
        lerp(0.28, 0.16, ol),
        b.b -
          (1 - e) * 5 +
          0.2 * Math.sin(t * 0.9 + b.i) * (1 - ol) +
          (b.bosh ? 6.2832 * E.io2(seg(t, ket + 0.06, ket + 1.0)) + 0.35 * (t - ket) * ol : 0),
        (1 - e) * 0.9,
      );
      b.s.position.set(x + 0.03 * k, y - k * (b.g.userData.olcham.y / 2 + 0.07), -0.5);
      b.s.scale.set(k * 1.15, k * 0.26, 1);
      b.s.material.opacity = 0.36 * e * (1 - kt);
    }
  }
  const nota = [74, 77, 79, 81, 84, 86, 89, 91, 93];
  const tovush = B.flatMap((b) => [
    [b.a, "vsh", 0.1, { d: 0.22, f0: 700, f1: 2400, p: b.x / s.w }],
    [b.a + 0.34, "pop", 0.26, { m: nota[b.i % 9], p: b.x / s.w }],
  ]);
  if (n > 1) tovush.push([ket, "vsh", 0.32, { d: 0.5, f0: 2600, f1: 500 }]);
  tovush.push([ket + 0.1, "vsh", 0.24, { d: 0.9, f0: 450, f1: 2200 }], [ket + 0.75, "jarang", 0.12, { m: 90 }]);
  return { S, cam, kadr, tovush, musiqa: "toliq", surat: [0.4, 0.85], yozuv: aralash(m.brend.rang, "#0b0716", 0.72), nur: "#ffffff" };
}
