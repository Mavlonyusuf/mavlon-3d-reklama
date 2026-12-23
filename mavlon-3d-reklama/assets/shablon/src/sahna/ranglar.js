// RANGLAR (2-4 s): har zarbda mahsulot aylanib, rangi almashadi, foni doira bo'lib yoyiladi. reklama.js dagi "ranglar" ro'yxatidan.
import * as THREE from "three";
import { seg, lerp, E, dog, masofa, ekranFon, v3, c01 } from "../asos.js";
export async function ranglar(m, o) {
  const RG = m.ranglar;
  if (RG.length < 2) throw new Error("reklama.js dagi ranglar ro'yxatida kamida 2 ta rang bo'lsin");
  const n = RG.length,
    qa = Math.max(0.5, Math.floor((o.davom / n) * 4) / 4);
  const S = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(28, m.P, 0.1, 60);
  S.environment = m.env.oq;
  S.environmentIntensity = 0.75;
  const l = new THREE.DirectionalLight("#fff4e0", 1.6);
  l.position.set(-3, 6, 6);
  S.add(l);
  const B = [];
  for (const r of RG) {
    const g = await m.bosh(r.rang);
    S.add(g);
    B.push(g);
  }
  const u = { r: { value: 9 }, q: { value: -0.3 } };
  for (const k of ["a", "b", "c", "d"]) u[k] = { value: new THREE.Vector3() };
  ekranFon(
    S,
    m.P,
    `uniform vec3 a,b,c,d; uniform float r,q; vec3 f(vec3 x,vec3 y,vec2 p){ return mix(x,y,smoothstep(.1,1.75,length(p-vec2(-.1,.25))))*(1.-.10*smoothstep(q+.02,q-.35,p.y)); } vec3 rang(vec2 p){ return mix(f(c,d,p),f(a,b,p),smoothstep(0.,.02,r-length(p))); }`,
    u,
  );
  const { olcham } = B[0].userData,
    so = dog(S, "#140830"),
    D = masofa(cam, m.tik ? 1.34 : 1.2, olcham.y * 1.9),
    sm = m.tik ? -0.1 : -0.05;
  const nuq = RG.map((r) => {
    const e = document.createElement("i"),
      k = m.tik ? 64 : 46;
    Object.assign(e.style, {
      position: "absolute",
      top: (m.tik ? 1500 : 560) + "px",
      width: k + "px",
      height: k + "px",
      borderRadius: "50%",
      background: r.rang,
      boxShadow: "0 0 0 4px #fff,0 6px 18px #0004",
      left: m.W / 2 + (RG.indexOf(r) - (n - 1) / 2) * k * 1.55 - k / 2 + "px",
    });
    m.qatlam.append(e);
    return e;
  });
  const hol = (t) => Math.min(n - 1, Math.max(0, Math.floor(t / qa)));
  function kadr(t) {
    const i = hol(t),
      p = Math.max(0, i - 1),
      al = E.o3(seg(t, i * qa, i * qa + 0.42));
    let ry = -0.35 + 0.12 * Math.sin(t * 1.6);
    for (let k = 1; k < n; k++) ry += 6.2832 * E.io3(seg(t, k * qa - 0.18, k * qa + 0.3));
    B.forEach((g, k) => {
      g.visible = k === i;
      g.rotation.set(0, ry, 0);
      g.position.y = sm + 0.015 * Math.sin(t * 2.4);
      const z = 1 + 0.06 * Math.exp(-((t - i * qa) * 7)) * (i ? 1 : 0);
      g.scale.setScalar(z);
    });
    so.position.set(0, sm - olcham.y / 2 - 0.1, -0.1);
    so.scale.set(1.15 - 0.3 * Math.abs(Math.sin(ry)), 0.15, 1);
    so.material.opacity = 0.42;
    const [f, g] = [RG[i].fon, RG[p].fon];
    u.a.value.copy(v3(f[0]));
    u.b.value.copy(v3(f[1]));
    u.c.value.copy(v3(g[0]));
    u.d.value.copy(v3(g[1]));
    u.r.value = i ? al * 2.6 : 9;
    cam.position.set(0, D * 0.1, D);
    cam.lookAt(0, 0, 0);
  }
  const dom = (t, bor) =>
    nuq.forEach((e, k) => {
      const j = E.back(seg(t, 0.15 + k * 0.05, 0.5 + k * 0.05), 1.6) * (1 - seg(t, o.davom - 0.15, o.davom));
      e.style.visibility = bor && j > 0 ? "visible" : "hidden";
      e.style.opacity = c01(j);
      e.style.transform = `scale(${Math.max(0, j) * (k === hol(t) ? lerp(1, 1.34, E.back(seg(t, k * qa, k * qa + 0.2), 2)) : 1)})`;
    });
  return {
    S,
    cam,
    kadr,
    dom,
    surat: [0.4, 0.9],
    musiqa: "toliq",
    yozuv: RG[0].yozuv,
    nur: "",
    tovush: RG.slice(1).flatMap((_, i) => [
      [(i + 1) * qa - 0.18, "vsh", 0.28, { d: 0.4, f0: 600, f1: 2600, p: -0.3 + 0.2 * i }],
      [(i + 1) * qa, "pop", 0.4, { m: [77, 79, 81, 84, 86][i % 5] }],
    ]),
  };
}
