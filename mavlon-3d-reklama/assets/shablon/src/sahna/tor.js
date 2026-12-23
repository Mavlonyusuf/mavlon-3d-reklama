// YAKUNIY SAHIFA (3 s): oldingi sahnalarning suratlari kartalar bo'lib yig'iladi, o'rtadagi kattasida mahsulot aylanadi. Undan oldin kamida 2 ta sahna bo'lsin.
import * as THREE from "three";
import { seg, lerp, E, c01, dog, aralash, v3 } from "../asos.js";
import { yorugFon } from "../fon.js";
const JOY = {
  // [x, y, eni, bo'yi] piksel; birinchisi mahsulotli karta
  tik: [
    [50, 520, 980, 500],
    [50, 1044, 478, 290],
    [552, 1044, 478, 290],
    [50, 1358, 310, 250],
    [385, 1358, 310, 250],
    [720, 1358, 310, 250],
  ],
  tikBaland: [
    [50, 520, 600, 660],
    [674, 520, 356, 660],
    [50, 1204, 310, 404],
    [385, 1204, 310, 404],
    [720, 1204, 310, 404],
  ], // idish, shisha, odam: past kartada boshi kesilib qoladi
  yotiq: [
    [336, 158, 348, 462],
    [20, 158, 300, 223],
    [20, 397, 300, 223],
    [700, 158, 300, 223],
    [700, 397, 300, 223],
  ],
};
export async function tor(m, o) {
  const S = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(28, m.P, 0.1, 60),
    H0 = 6.4,
    D = H0 / 2 / Math.tan((14 * Math.PI) / 180),
    B = H0 / m.H,
    fon = yorugFon(m, S);
  S.environment = m.env.oq;
  S.environmentIntensity = 0.55;
  const l = new THREE.DirectionalLight("#fff3e2", 1.7);
  l.position.set(-3, 6, 7);
  S.add(l);
  const q = await m.bosh(),
    s = q.userData.olcham,
    J = !m.tik ? JOY.yotiq : s.y > 1.15 * s.x ? JOY.tikBaland : JOY.tik,
    R = m.suratlar(J.length - 1);
  const kar = J.map(([x, y, w, h], i) => {
    if (i && !R.length) return null;
    const a = w * B,
      b = h * B,
      r = 34 * B,
      s = new THREE.Shape();
    s.moveTo(-a / 2 + r, -b / 2);
    s.lineTo(a / 2 - r, -b / 2);
    s.absarc(a / 2 - r, -b / 2 + r, r, -Math.PI / 2, 0);
    s.lineTo(a / 2, b / 2 - r);
    s.absarc(a / 2 - r, b / 2 - r, r, 0, Math.PI / 2);
    s.lineTo(-a / 2 + r, b / 2);
    s.absarc(-a / 2 + r, b / 2 - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-a / 2, -b / 2 + r);
    s.absarc(-a / 2 + r, -b / 2 + r, r, Math.PI, Math.PI * 1.5);
    const ge = new THREE.ShapeGeometry(s, 16),
      p = ge.attributes.position,
      uv = ge.attributes.uv,
      mt = i
        ? new THREE.MeshBasicMaterial({ map: R[i - 1], toneMapped: false })
        : new THREE.ShaderMaterial({
            toneMapped: false,
            uniforms: { a: { value: v3(aralash(m.brend.rang2, "#ffffff", 0.35)) }, b: { value: v3(m.brend.rang2) } },
            vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
            fragmentShader:
              "varying vec2 v; uniform vec3 a,b; void main(){ gl_FragColor=vec4(mix(a,b,smoothstep(.1,1.,length(v-vec2(.35,.7)))),1.); }",
          });
    // surat kartani to'ldiradi (cover): ortiqchasi kesiladi, z bilan sekin yaqinlashadi
    const kn = w / h,
      ku = kn > m.P ? 1 : kn / m.P,
      kv = kn > m.P ? m.P / kn : 1,
      uvS = (z, dy) => {
        for (let k = 0; k < p.count; k++) {
          const U = p.getX(k) / a,
            V = p.getY(k) / b;
          i ? uv.setXY(k, 0.5 + U * ku * z, (m.tik ? 0.46 : 0.5) + dy + V * kv * z) : uv.setXY(k, U + 0.5, V + 0.5);
        }
        uv.needsUpdate = true;
      };
    uvS(0.95, 0);
    const g = new THREE.Group();
    g.add(new THREE.Mesh(ge, mt));
    S.add(g);
    const so = dog(S, aralash(m.brend.rang, "#000000", 0.5));
    so.scale.set(a * 1.16, b * 1.22, 1);
    return { g, so, i, uvS, X: (x + w / 2 - m.W / 2) * B, Y: -(y + h / 2 - m.H / 2) * B, a, b };
  }).filter(Boolean);
  const K0 = kar[0],
    QK = Math.min((K0.a * 0.72) / Math.hypot(s.x, s.z * 0.6), (K0.b * 0.8) / Math.max(0.3, s.y)),
    so = dog(S, aralash(m.brend.rang2, "#000000", 0.6), { tartib: 3 });
  S.add(q);
  const ZQ = 0.9,
    kp = 1 - ZQ / D;
  function kadr(t) {
    fon(t);
    for (const k of kar) {
      const a = 0.05 + [0, 0.1, 0.16, 0.22, 0.27, 0.32][k.i],
        u = E.back(seg(t, a, a + 0.55), 1.1);
      k.g.position.set(lerp(k.X * 1.6, k.X, u), lerp(k.Y * 1.5, k.Y, u) + 0.012 * Math.sin(t * 1.4 + k.i), 0.02 * k.i + 1.2 * (1 - c01(u)));
      k.g.scale.setScalar(Math.max(0.001, u));
      k.so.position.set(k.g.position.x, k.g.position.y - 0.07, -0.05);
      k.so.material.opacity = 0.22 * c01(u);
      if (k.i) k.uvS(0.92 - 0.05 * Math.sin(t * 0.7 + k.i), 0.008 * Math.sin(t * 0.9 + k.i * 2));
    }
    const u = E.back(seg(t, 0.35, 0.95), 1.3);
    q.visible = so.visible = u > 0;
    q.scale.setScalar(Math.max(0.001, QK * u * kp));
    q.position.set(K0.X * kp, (K0.Y + K0.b * 0.03) * kp + 0.03 * Math.sin(t * 2), ZQ);
    q.rotation.set(0.16, -0.45 + 0.35 * Math.sin((t - 0.6) * 0.9) - 5 * (1 - E.o3(seg(t, 0.35, 1.5))), 0);
    so.position.set(K0.X, K0.Y - Math.min(K0.b * 0.42, (QK * s.y) / 2 + 0.06), 0.3);
    so.scale.set(QK * 0.95, QK * 0.16, 1);
    so.material.opacity = 0.5 * c01(u);
    cam.position.set(0.07 * Math.sin(t * 0.8), 0.05 * Math.sin(t * 0.6), D * (1.012 - 0.012 * seg(t, 0.5, o.davom)));
    cam.lookAt(0, 0, 0);
  }
  return {
    S,
    cam,
    kadr,
    musiqa: "toliq",
    yozuv: aralash(m.brend.rang, "#0b0716", 0.72),
    nur: "#ffffff",
    tovush: [
      ...kar.map((k) => [0.25 + k.i * 0.06, "pop", 0.2, { m: [74, 77, 79, 81, 84, 86][k.i], p: (k.X / H0) * 1.2 }]),
      [0.35, "vsh", 0.2, { d: 0.7, f0: 500, f1: 1900 }],
    ],
  };
}
