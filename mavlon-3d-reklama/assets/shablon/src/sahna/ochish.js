// QUTI OCHILISHI (3.5-4 s): quti stolga tushadi, skotchi ko'chadi, ichidan nur chiqadi, mahsulot aylanib ko'tariladi.
import * as THREE from "three";
import { seg, lerp, E, quyosh, dog, masofa, aralash, v3 } from "../asos.js";
import { quti, qogoz } from "../quti.js";
import { javonlar } from "../ombor.js";
export async function ochish(m, o) {
  const S = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(30, m.P, 0.02, 80),
    R = m.brend.rang;
  S.background = new THREE.Color(R);
  S.environment = m.env.oq;
  S.environmentIntensity = 0.45;
  quyosh(S, "#fff0d8", 2.7, [-4, 9, 6], 8);
  // xona: brend rangidagi panelli devor, yonlarida javonlar, oq stol
  const dv = new THREE.Mesh(
    new THREE.PlaneGeometry(44, 30),
    new THREE.ShaderMaterial({
      toneMapped: false,
      uniforms: { a: { value: v3(aralash(R, "#ffffff", 0.16)) }, b: { value: v3(aralash(R, "#000000", 0.5)) } },
      vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader:
        "varying vec2 v; uniform vec3 a,b; void main(){ vec2 p=(v-vec2(.5,.40))*vec2(4.4,3.); vec3 c=mix(a,b,smoothstep(.0,1.25,length(p))); c*=1.-.12*smoothstep(.485,.5,abs(fract(v.x*28.)-.5)); gl_FragColor=vec4(c,1.); }",
    }),
  );
  dv.position.set(0, 6, -5.4);
  S.add(dv);
  const oq = new THREE.MeshPhysicalMaterial({
      color: "#f8f5fb",
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.6,
    }),
    st = new THREE.Mesh(new THREE.BoxGeometry(30, 1, 5.4), oq);
  st.position.set(0, -0.5, 0.4);
  st.receiveShadow = true;
  S.add(st);
  const qr = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.07, 0.06),
    new THREE.MeshBasicMaterial({ color: m.brend.rang2, toneMapped: false }),
  );
  qr.position.set(0, -0.12, 3.12);
  S.add(qr);
  const yn = m.tik ? 3.5 : 5.6;
  for (const j of await javonlar(m, S, {
    qavat: 5,
    joy: [
      [-yn, -4.2],
      [yn, -4.2],
    ],
  }))
    j.position.y = -1.9;
  const g = await m.bosh(),
    s = g.userData.olcham,
    k = Math.min(2, 1.5 / Math.max(s.z, 0.1), 2.3 / Math.max(s.y, 0.1)),
    w = k * s.x + 0.5,
    h = Math.max(0.95, k * s.y + 0.15),
    d = Math.min(1.9, Math.max(1.3, k * s.z + 0.35)),
    Q = quti(m, { w, h, d });
  S.add(g, Q);
  const qg = qogoz(S, 70, w, d, [m.brend.rang2, "#fff3c4", aralash(R, "#ffffff", 0.35)]);
  const nur = dog(S, "#ffe9a0", { qosh: true, tartib: 4 }),
    pl = new THREE.PointLight("#ffe89a", 0, 8, 1.6);
  pl.position.set(0, h + 0.5, 0.6);
  S.add(pl);
  const KB = k * (s.y > 1.15 * s.x ? 1.15 : m.tik ? 1.45 : 1.3),
    YB = h + 0.75 + (KB * s.y) / 2;
  // vaqtlar: tushish, skotch, ochilish
  const T = { t: 0.5, s: o.davom * 0.4 - 0.1, o: o.davom * 0.4 + 0.2 },
    UZ = o.davom - T.o,
    jami = YB + (KB * s.y) / 2,
    tg = Math.tan((cam.fov * Math.PI) / 360),
    D0 = masofa(cam, Math.max(w, KB * Math.hypot(s.x, s.z)) + 1.0, (jami + 0.6) * (m.tik ? 1 : 1.32)),
    m0 = jami / 2 + (m.tik ? 0.55 : 0.5);
  // tepadagi yozuv kadrning birinchi choragida: mahsulot ko'tarilganda unga tegmasin
  const TP = 0.27,
    sig = !m.tik || (m0 + D0 * tg - jami) / (2 * D0 * tg) > TP - 0.03,
    D = sig ? D0 : Math.max(D0, (jami + 0.5) / (1 - TP) / 2 / tg),
    my = sig ? m0 : jami - (0.5 - TP) * 2 * D * tg;
  function kadr(t) {
    const f = seg(t, T.t - 0.45, T.t),
      ur = t > T.t ? Math.exp(-(t - T.t) * 8) * Math.cos((t - T.t) * 24) : 0,
      sak = t > T.t ? 0.2 * Math.sin(seg(t, T.t, T.t + 0.26) * Math.PI) : 0;
    Q.position.set(0, lerp(m.tik ? 12 : 8, 0, f * f) + sak, 0);
    Q.rotation.set(0, 0.32 - 0.6 * (1 - E.o2(f)), 0.1 * (1 - f));
    Q.scale.set(1 + 0.05 * ur, 1 - 0.08 * ur, 1 + 0.05 * ur);
    Q.userData.och(E.back(seg(t, T.o + 0.18, T.o + 0.6), 1.1), E.back(seg(t, T.o, T.o + 0.42), 1.2));
    Q.userData.skotch(1 - E.i2(seg(t, T.s, T.s + 0.28)));
    const c = E.o3(seg(t, T.o + 0.4, T.o + 1.2));
    g.visible = t > T.o - 0.05;
    g.scale.setScalar(lerp(k * 0.96, KB, c));
    g.position.set(0, lerp(0.08 + (k * s.y) / 2, YB, c) + 0.05 * Math.sin(t * 2.1) * c, 0.2 * c);
    g.rotation.set(0.1 * c, lerp(0.32, 6.2832 - 0.4, E.io2(seg(t, T.o + 0.4, T.o + 1.6))) + 0.3 * Math.max(0, t - T.o - 1.4), 0);
    const nk = Math.sin(seg(t, T.o, T.o + 1.9) * Math.PI) ** 0.7;
    nur.position.set(0, h + 0.35, 0.1);
    nur.scale.set(w * 2.1, w * 1.6, 1);
    nur.material.opacity = 0.75 * nk;
    pl.intensity = 26 * nk;
    qg.forEach((q) => {
      const e = q.userData,
        u = Math.max(0, t - T.o - 0.22 - 0.1 * e.u);
      q.visible = t > T.o;
      let y = h * 0.4 + 0.3 * e.y + (5.2 + 3 * e.u) * u - 5.4 * u * u;
      const yer = u > 0.2 && y < 0.03,
        v = yer ? (5.2 + 3 * e.u + Math.sqrt((5.2 + 3 * e.u) ** 2 + 21.6 * h * 0.4)) / 10.8 : u;
      q.position.set(e.x * (1 + 2.2 * v), Math.max(0.03, y), e.z * (1 + 1.6 * v));
      q.rotation.set(e.r[0] + (yer ? 0 : u * 7), e.r[1] + v * 5, yer ? 0 : e.r[2]);
      if (yer) q.rotation.x = 0;
    });
    const e = E.io2(seg(t, T.o, T.o + 1.4)),
      b = lerp(-0.22, 0.05, e) + 0.03 * Math.sin(t * 0.8);
    cam.position.set(Math.sin(b) * D, my + D * lerp(0.24, 0.15, e) + 0.04 * ur, Math.cos(b) * D * lerp(1.02, 0.97, seg(t, 0, o.davom)));
    cam.lookAt(0, my, 0);
  }
  return {
    S,
    cam,
    kadr,
    surat: [0.92, 0.6],
    musiqa: "quti",
    yozuv: "#ffffff",
    nur: aralash(R, "#000000", 0.45) + "88",
    tovush: [
      [T.t - 0.45, "vsh", 0.26, { d: 0.45, f0: 2400, f1: 350 }],
      [T.t, "urish", 0.9],
      [T.t, "gup", 0.55, { f: 50, d: 0.8 }],
      [T.t + 0.26, "urish", 0.35],
      [T.s, "lenta", 0.24, { d: 0.28 }],
      [T.o + 0.02, "urish", 0.42, { p: -0.2 }],
      [T.o + 0.2, "urish", 0.42, { p: 0.2 }],
      [T.o + 0.1, "vsh", 0.32, { d: 0.9, f0: 400, f1: 4200 }],
      ...[77, 81, 84, 89, 93, 96].map((n, i) => [T.o + 0.25 + i * 0.09, "jarang", 0.075, { m: n, p: -0.4 + 0.16 * i }]),
    ],
  };
}
