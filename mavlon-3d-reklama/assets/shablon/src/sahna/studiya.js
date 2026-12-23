// QORONG'I STUDIYA (4 s): mahsulot yaltiroq pol ustida to'liq aylanadi, keyin kamera eng chiroyli joyiga (buyum.bosh.yaqin) kirib boradi. masofa: yaqin kadr uzoqligi (1 = juda yaqin, 1.6 = yorliq to'liq ko'rinadi).
import * as THREE from "three";
import { seg, lerp, E, masofa, aralash, ekranFon, v3 } from "../asos.js";
export async function studiyaS(m, o) {
  const S = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(28, m.P, 0.01, 60),
    G = await m.bosh(),
    A = await m.bosh(),
    { olcham, yaqin } = G.userData,
    g = new THREE.Group(),
    a = new THREE.Group();
  g.add(G);
  a.add(A);
  a.scale.y = -1;
  S.add(g, a);
  S.environment = m.env.tun;
  S.environmentIntensity = 1.25;
  for (const [c, k, ...p] of [
    ["#fff4e0", 1.1, -3, 5, 6],
    [aralash(m.brend.rang, "#ffffff", 0.55), 2.2, 5, 2.5, -4],
    [aralash(m.brend.rang2, "#ffffff", 0.3), 1.8, -5, 1.5, -4],
    ["#ffffff", 0.25, 3, 1, 6],
  ]) {
    const l = new THREE.DirectionalLight(c, k);
    l.position.set(...p);
    S.add(l);
  }
  // pol: aks (ag'darilgan nusxa) ustiga yarim shaffof fon tortiladi. Aksda shisha va nur qatlamlari ko'rsatilmaydi, qolgani qattiq material bo'ladi
  A.traverse((x) => {
    x.renderOrder = -8;
    x.castShadow = x.receiveShadow = false;
    if (!x.isMesh) return;
    const y = x.material;
    if (y.transparent && (y.opacity < 0.95 || y.blending !== THREE.NormalBlending || y.isShaderMaterial)) x.visible = false;
    else x.material = Object.assign(y.clone(), { transparent: false, transmission: 0 }, y.transparent && { alphaTest: 0.5 });
  });
  const Q = m.brend.studiya,
    T = aralash(Q, "#05030a", 0.55),
    u = {
      q: { value: 0 },
      A: { value: v3(aralash(T, Q, 0.22)) },
      B: { value: v3(aralash(T, "#040208", 0.88)) },
      C: { value: v3(aralash(m.brend.rang, "#ffffff", 0.2)) },
      D: { value: v3(m.brend.rang2) },
    };
  const kod = `uniform float q; uniform vec3 A,B,C,D; vec3 rang(vec2 p){ float w=min(1.,P); vec3 k=mix(A,B,smoothstep(0.,1.45,length((p-vec2(0.,.12))*vec2(.72/w,1.)))); k+=C*exp(-pow((p.y-q)*9.,2.))*.12*exp(-p.x*p.x*.5/w); for(int i=0;i<2;i++){ float s=i==0?-1.:1.; k+=(i==0?C:D)*.17*exp(-pow((p.x-s*1.18*w-p.y*s*.10*w)*4.6/w,2.))*smoothstep(-.7,.6,p.y); } return k; }`;
  ekranFon(S, m.P, kod, u);
  ekranFon(S, m.P, kod, u, { alfa: ".78+.4*smoothstep(-.25,-.95,v.y)", tartib: -7 });
  const nq = yaqin ? new THREE.Vector3(...yaqin) : new THREE.Vector3(0, olcham.y * 0.12, olcham.z * 0.45),
    yer = -olcham.y / 2 - 0.015,
    D = masofa(cam, m.tik ? 1.28 : 1.15, m.tik ? olcham.y * 1.5 : olcham.y * 1.75),
    kes = o.davom * 0.55,
    v = new THREE.Vector3(),
    nz = new THREE.Vector3(),
    cp = new THREE.Vector3(),
    ct = new THREE.Vector3(),
    p = new THREE.Vector3(),
    b0 = -0.5;
  const yon = Math.atan2(nq.x, Math.max(0.05, nq.z)); // yaqin nuqta kameraga qaraydigan burilish
  function kadr(t) {
    const mk = E.io3(seg(t, kes - 0.05, kes + 0.6)),
      ry = lerp(b0, b0 + 6.2832, E.io2(seg(t, 0, kes)));
    g.rotation.y = a.rotation.y = lerp(ry, 6.2832 - yon * 0.75 + 0.12 * (t - kes), mk);
    g.position.y = 0;
    a.position.y = 2 * yer;
    a.visible = mk < 0.7;
    g.updateMatrixWorld(true);
    v.copy(nq);
    g.localToWorld(v);
    nz.set(v.x * 0.5, 0.16, 1).normalize();
    cp.set(0, D * lerp(0.17, 0.11, seg(t, 0, kes)), D * (1 - 0.03 * seg(t, 0, kes)));
    ct.set(0, m.tik ? 0.06 : 0.1, 0);
    p.copy(v).addScaledVector(nz, (o.masofa || 1) * lerp(1.02, 0.86, seg(t, kes, o.davom)) * (m.tik ? 1.25 : 1));
    cp.lerp(p, mk);
    ct.lerp(v, mk);
    cam.position.copy(cp);
    cam.lookAt(ct);
    cam.updateMatrixWorld();
    p.set(0, yer, -4).project(cam);
    u.q.value = p.y;
    S.environmentRotation.y = lerp(-1.4, 1.6, seg(t, 0, kes)) + (0.9 + 0.35 * (t - kes)) * mk; // yaqin kadrda katta chiroqning aksi tekis yuzaga oppoq bo'lib tushmasin
  }
  return {
    S,
    cam,
    kadr,
    surat: [0.25, 0.9],
    musiqa: "past",
    yozuv: "#ffffff",
    nur: aralash(T, "#000000", 0.4) + "cc",
    tovush: [
      [0, "gup", 0.34, { f: 46, d: 1.4 }],
      [0.2, "vsh", 0.28, { d: kes - 0.2, f0: 220, f1: 900 }],
      [kes - 0.1, "vsh", 0.34, { d: 0.75, f0: 350, f1: 3000 }],
      [kes + 0.62, "jarang", 0.1, { m: 93 }],
    ],
  };
}
