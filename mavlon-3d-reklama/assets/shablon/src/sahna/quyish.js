// QUYILISH (4 s): quyuq suyuqlik (asal, murabbo, sous, yog') oqimi bo'sh bankaga tushib, o'ralib-o'ralib to'ladi. Oqim uziladi, qopqoq tushadi, yorliq yopishadi. rang: suyuqlikniki.
import * as THREE from "three";
import { seg, lerp, E, dog, ekranFon, v3, aralash } from "../asos.js";
import { loft, normal, ICH, asalM, shisha, qopqoq, yorliq } from "../banka.js";
const n = 144,
  AH = 46,
  TH = 16,
  OQ = 150,
  TOM = 14; // halqalar soni: devor, usti, oqim
const C1 = (m) => m.ranglar[0]?.rang;
const tekisla = (y) => {
  let i = 1;
  while (i < ICH.length - 1 && ICH[i][1] < y) i++;
  const [a, b] = [ICH[i - 1], ICH[i]],
    u = Math.min(1, Math.max(0, (y - a[1]) / (b[1] - a[1] || 1)));
  return [lerp(a[0], b[0], u), lerp(a[2], b[2], u)];
};
export async function quyish(m, o) {
  const S = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(26, m.P, 0.05, 40),
    rang = o.rang || C1(m) || m.brend.suyuq,
    T = { oqim: o.davom * 0.6, qop: o.davom * 0.76, yor: o.davom * 0.85 };
  S.environment = m.env.tun;
  S.environmentIntensity = 0.8;
  for (const [c, k, ...p] of [
    ["#fff0d4", 0.9, -3, 5, 5],
    [aralash(rang, "#ffe2b0", 0.45), 2.4, 4, 2.5, -4],
    [aralash(rang, "#fff0d0", 0.6), 2.0, -4, 1.5, -4],
  ]) {
    const l = new THREE.DirectionalLight(c, k);
    l.position.set(...p);
    S.add(l);
  }
  // fon: iliq qorong'ilik, orqada sekin suzadigan yorug' dog'lar, pastda stol
  const u = {
    t: { value: 0 },
    q: { value: -0.4 },
    A: { value: v3(aralash(rang, "#2a1000", 0.35)) },
    B: { value: v3(aralash(rang, "#050201", 0.92)) },
    C: { value: v3(aralash(rang, "#ffe2a0", 0.45)) },
  };
  ekranFon(
    S,
    m.P,
    `uniform float t,q; uniform vec3 A,B,C; float h(float x){ return fract(sin(x*12.99)*4375.5); }
    vec3 rang(vec2 p){ vec3 c=mix(A,B,smoothstep(.05,1.15,length((p-vec2(0.,.05))*vec2(1.15,.8)))); if(p.y>q) for(int i=0;i<14;i++){ float k=float(i); vec2 s=vec2((h(k)-.5)*1.5+.05*sin(t*.5+k),h(k+7.)*1.5-.45+.04*t*h(k+3.)); float r=.05+.09*h(k+1.), d=length(p-s); c+=C*.13*(1.-smoothstep(r*.82,r,d))*(.35+.65*h(k+5.))*(.55+.45*smoothstep(r*.55,r*.95,d)); }
    float y=smoothstep(q+.015,q-.015,p.y); vec3 s=mix(B*1.5,A*.55,exp(-pow(p.x*1.7,2.))*exp((p.y-q)*2.2)); return mix(c,s,y); }`,
    u,
  );
  // banka
  const G = new THREE.Group(),
    sh = shisha(),
    qp = qopqoq(),
    yo = yorliq(m.belgi),
    M = asalM(rang, { transmission: 0.45, roughness: 0.05, envMapIntensity: 0.22 });
  M.emissive = new THREE.Color(rang).multiplyScalar(0.03);
  G.add(sh, qp, yo);
  S.add(G);
  yo.material.transparent = true;
  // asal: devor halqalari + ustki yuza, har kadrda qayta hisoblanadi
  const H = (h, t) => {
    const R = [[0, 0.05, 0]];
    for (let i = 0; i < AH; i++) {
      const y = lerp(0.05, h, i / (AH - 1));
      R.push([...tekisla(y), y]);
    }
    const [a, d] = tekisla(h),
      oq = 1 - seg(t, T.oqim, T.oqim + 0.35);
    for (let i = 1; i <= TH; i++) {
      const k = 1 - i / TH,
        r = a * k;
      R.push([
        r,
        d,
        h + oq * (0.035 * Math.exp(-((r / 0.13) ** 2)) + 0.006 * Math.sin(r * 46 - t * 15) * Math.exp(-r * 5)) - 0.012 * (1 - k ** 6),
      ]);
    }
    R[0] = [0, 0, 0.05];
    return R.map(([r, d, y]) => [r, y, d]);
  };
  const og = loft(H(0.2, 0), { n }),
    as = new THREE.Mesh(og, M);
  as.frustumCulled = false;
  G.add(as);
  // oqim: tepadan ingichkalashib tushadi, pastda arqondek o'raladi
  const sg = new THREE.BufferGeometry(),
    sp = new Float32Array((OQ + 1) * (TOM + 1) * 3),
    sn = new Float32Array(sp.length),
    si = [];
  for (let j = 0; j < OQ; j++)
    for (let i = 0; i < TOM; i++) {
      const a = j * (TOM + 1) + i,
        b = a + TOM + 1;
      si.push(a, a + 1, b, a + 1, b + 1, b);
    }
  sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  sg.setAttribute("normal", new THREE.BufferAttribute(sn, 3));
  sg.setIndex(si);
  const oqim = new THREE.Mesh(sg, asalM(rang, { transmission: 0.35 }));
  oqim.material.emissive = M.emissive;
  oqim.frustumCulled = false;
  G.add(oqim);
  const P = Array.from({ length: OQ + 1 }, () => new THREE.Vector3()),
    W = new Float32Array(OQ + 1),
    tg = new THREE.Vector3(),
    N = new THREE.Vector3(),
    B = new THREE.Vector3();
  function oqimChiz(t, h) {
    const tepa = lerp(3.4, h, E.i2(seg(t, T.oqim, T.oqim + 0.3))),
      kuch = 1 - 0.45 * seg(t, T.oqim - 0.2, T.oqim + 0.3),
      up = 0.1 * (1 - seg(t, T.oqim, T.oqim + 0.35)),
      w = -t * 8.5,
      AY = 3.2;
    oqim.visible = tepa > h + 0.02;
    for (let j = 0; j <= OQ; j++) {
      const q = j / OQ;
      let x, y, z, r;
      if (q < 0.5) {
        const k = q / 0.5,
          d = (1 - k) * Math.max(0.001, tepa - h - up);
        y = h + up + d;
        const A = 0.045 * Math.exp(-((d / 0.17) ** 2)),
          f = w - d * 9;
        x = A * Math.cos(f) + 0.006 * Math.sin(y * 5 + t * 3);
        z = A * Math.sin(f);
        r = kuch * lerp(0.021, 0.044, Math.min(1, d / 1.6));
      } else {
        const k = (q - 0.5) / 0.5,
          f = w + k * AY * 6.2832,
          A = lerp(0.045, 0.135, k ** 0.8);
        x = A * Math.cos(f);
        z = A * Math.sin(f);
        y = h + up * (1 - k) + 0.018 - 0.03 * k - (0.07 * Math.max(0, k - 0.8)) / 0.2;
        r = kuch * lerp(0.021, 0.027, k);
      }
      P[j].set(x, y, z);
      W[j] = r;
    }
    N.set(1, 0, 0);
    for (let j = 0; j <= OQ; j++) {
      tg.copy(P[Math.min(OQ, j + 1)])
        .sub(P[Math.max(0, j - 1)])
        .normalize();
      N.addScaledVector(tg, -N.dot(tg)).normalize();
      B.crossVectors(tg, N);
      for (let i = 0; i <= TOM; i++) {
        const a = (i / TOM) * 6.2832,
          c = Math.cos(a),
          s = Math.sin(a),
          k = (j * (TOM + 1) + i) * 3;
        for (const [e, x] of [
          [0, "x"],
          [1, "y"],
          [2, "z"],
        ]) {
          sn[k + e] = N[x] * c + B[x] * s;
          sp[k + e] = P[j][x] + sn[k + e] * W[j];
        }
      }
    }
    sg.attributes.position.needsUpdate = sg.attributes.normal.needsUpdate = true;
  }
  const yerS = dog(S, "#0a0300"),
    nur = dog(S, rang, { qosh: true });
  for (const x of [yerS, nur]) x.rotation.x = -Math.PI / 2;
  yerS.position.y = 0.002;
  yerS.scale.set(1.5, 1.3, 1);
  nur.position.set(0, 0.004, 0.3);
  nur.scale.set(2.6, 1.7, 1);
  const p = new THREE.Vector3();
  function kadr(t) {
    u.t.value = t;
    const h = lerp(0.17, 1.1, E.sio(seg(t, -0.6, T.oqim + 0.12)) * 0.55 + 0.45 * seg(t, -0.6, T.oqim + 0.12)),
      R = H(h, t),
      g = loftYangi(R);
    as.geometry.attributes.position.needsUpdate = true;
    oqimChiz(t, h);
    const q = seg(t, T.qop - 0.34, T.qop),
      z = t > T.qop ? Math.exp(-(t - T.qop) * 11) * Math.cos((t - T.qop) * 34) : 0;
    qp.visible = q > 0;
    qp.position.y = lerp(3.0, 1.075, E.i2(q));
    qp.rotation.set(0.35 * (1 - q), -2.6 * (1 - E.o2(seg(t, T.qop - 0.34, T.qop + 0.3))), 0);
    G.scale.set(1 + 0.02 * z, 1 - 0.035 * z, 1 + 0.02 * z);
    const y = seg(t, T.yor - 0.22, T.yor);
    yo.visible = y > 0;
    yo.position.z = 0.9 * (1 - E.i2(y));
    yo.position.y = 0;
    yo.material.opacity = Math.min(1, y * 2);
    nur.material.opacity = 0.16 + 0.34 * seg(h, 0.1, 1.1);
    // kamera: asalning yuzasidan boshlab, butun bankagacha uzoqlashadi
    const k = E.io2(seg(t, 0.2, T.oqim - 0.65)),
      bo = lerp(1.18, 2.42, k) * (1 - 0.02 * seg(t, T.qop, o.davom)),
      D = bo / 2 / Math.tan((13 * Math.PI) / 180),
      el = lerp(0.42, 0.13, k),
      az = lerp(-0.5, 0.0, k) + 0.05 * Math.sin(t * 0.9),
      cy = lerp(h + 0.16, 0.45, k);
    cam.position.set(Math.sin(az) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D);
    cam.lookAt(0, cy, 0);
    cam.updateMatrixWorld();
    p.set(0, 0, -1.2).project(cam);
    u.q.value = p.y;
    S.environmentRotation.y = 0.6 + 0.17 * t;
  }
  function loftYangi(R) {
    const g = loft(R, { n });
    og.attributes.position.array.set(g.attributes.position.array);
    og.attributes.normal.array.set(g.attributes.normal.array);
    og.attributes.normal.needsUpdate = true;
    g.dispose();
  }
  return {
    S,
    cam,
    kadr,
    surat: [0.45, 0.95],
    musiqa: "past",
    yozuv: "#ffffff",
    nur: aralash(rang, "#050201", 0.92) + "cc",
    tovush: [
      [0, "gup", 0.3, { f: 50, d: 1.2 }],
      [0, "vsh", 0.12, { d: T.oqim, f0: 260, f1: 900 }],
      ...Array.from({ length: 11 }, (_, i) => [
        0.1 + i * 0.21,
        "tomchi",
        0.1,
        { m: [50, 53, 57, 55, 57, 60, 62, 60, 65, 67, 69][i], p: i % 2 ? 0.2 : -0.2 },
      ]),
      [T.oqim + 0.32, "tomchi", 0.2, { m: 74 }],
      [T.qop - 0.34, "vsh", 0.24, { d: 0.36, f0: 2200, f1: 500 }],
      [T.qop, "chert", 0.55, { f: 1300 }],
      [T.qop, "gup", 0.45, { f: 62, d: 0.5 }],
      [T.qop + 0.02, "jarang", 0.12, { m: 86 }],
      [T.yor, "pop", 0.3, { m: 77 }],
      [T.yor + 0.1, "jarang", 0.08, { m: 93 }],
    ],
  };
}
