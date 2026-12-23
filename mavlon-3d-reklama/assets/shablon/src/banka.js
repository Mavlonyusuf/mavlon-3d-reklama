// SHISHA BANKA: olti qirrali shisha, ichida quyuq suyuqlik (asal, murabbo, sous, yog'), metall qopqoq, yorlig'ida brend logotipi. Hammasi kodda.
import * as THREE from "three";
import { canvasTex, lerp, aralash } from "./asos.js";
const PN = 26,
  YON = [Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6]; // qirralari sal yumaloq olti burchak: p-norma
const olti = (q) => 1 / YON.reduce((s, f) => s + Math.abs(Math.cos(q - f)) ** PN, 0) ** (1 / PN);
// halqalar: [apotema, balandlik, 0 = olti qirra … 1 = aylana]
export function loft(H, { n = 120, qirra = 0, tishli = null } = {}) {
  const pos = [],
    uv = [],
    idx = [];
  H.forEach(([a, y, d = 0], j) => {
    for (let i = 0; i <= n; i++) {
      const q = (i / n) * Math.PI * 2,
        r = a * lerp(olti(q), 1, d) * (tishli ? 1 + 0.014 * tishli(y) * Math.cos(q * qirra) : 1);
      pos.push(Math.cos(q) * r, y, -Math.sin(q) * r);
      uv.push(i / n, j / (H.length - 1));
    }
  });
  for (let j = 0; j < H.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  normal(g, n);
  return g;
}
export function normal(g, n) {
  g.computeVertexNormals();
  const N = g.attributes.normal,
    v = new THREE.Vector3();
  for (let k = 0; k < N.count; k += n + 1) {
    v.set(N.getX(k) + N.getX(k + n), N.getY(k) + N.getY(k + n), N.getZ(k) + N.getZ(k + n)).normalize();
    N.setXYZ(k, v.x, v.y, v.z);
    N.setXYZ(k + n, v.x, v.y, v.z);
  }
  N.needsUpdate = true;
}
export const silliq = (p, k = 60) =>
  new THREE.CatmullRomCurve3(
    p.map(([a, y, d = 0]) => new THREE.Vector3(a, y, d)),
    false,
    "centripetal",
  )
    .getPoints(k)
    .map((v) => [v.x, v.y, Math.min(1, Math.max(0, v.z))]);
export const TASH = silliq(
  [
    [0.4, 0, 0],
    [0.445, 0.012, 0],
    [0.46, 0.05, 0],
    [0.46, 0.12, 0],
    [0.46, 0.45, 0],
    [0.46, 0.8, 0],
    [0.452, 0.89, 0.02],
    [0.415, 0.985, 0.3],
    [0.374, 1.04, 0.8],
    [0.36, 1.08, 1],
    [0.36, 1.2, 1],
  ],
  56,
);
export const ICH = silliq(
  [
    [0.36, 0.05, 0],
    [0.41, 0.058, 0],
    [0.43, 0.09, 0],
    [0.432, 0.16, 0],
    [0.432, 0.45, 0],
    [0.432, 0.8, 0],
    [0.424, 0.885, 0.02],
    [0.388, 0.975, 0.3],
    [0.35, 1.03, 0.8],
    [0.336, 1.07, 1],
    [0.336, 1.2, 1],
  ],
  56,
);
// asal: yorug'ni ichidan o'tkazadi, chetlari och, qalin joyi to'q
export function asalM(rang, x = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color: aralash(rang, "#4a1800", 0.22),
    roughness: 0.05,
    metalness: 0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.03,
    envMapIntensity: 0.45,
    transmission: 0.82,
    thickness: 0.5,
    ior: 1.4,
    ...x,
  });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vBy;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvBy = position.y;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vBy;").replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
    float cht = 1. - abs(dot(normalize(vViewPosition), normal)); totalEmissiveRadiance += diffuseColor.rgb * (.10 + .46 * pow(1. - cht, 1.3)) * mix(1.2, .55, smoothstep(.0, 1.15, vBy));`,
    );
  };
  return m;
}
// shishaning o'zi: faqat aks va chet chizig'i. Ichidagi asalni to'smaydi
export function shisha(H = TASH) {
  const G = new THREE.Group(),
    g = loft(H),
    a = new THREE.Mesh(
      g,
      new THREE.MeshPhysicalMaterial({
        color: "#000000",
        roughness: 0.03,
        metalness: 0,
        ior: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        envMapIntensity: 0.42,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
  a.renderOrder = 2;
  a.userData.shisha = true;
  a.material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <dithering_fragment>",
      "#include <dithering_fragment>\nfloat eng = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)); gl_FragColor.rgb *= .5 * (1. - exp(-eng * 2.2)) / max(eng, .001);",
    );
  }; // katta chiroq aksi oppoq dog' bo'lib qolmasin
  const b = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        "varying vec3 n,p; void main(){ vec4 q=modelViewMatrix*vec4(position,1.); p=-q.xyz; n=normalMatrix*normal; gl_Position=projectionMatrix*q; }",
      fragmentShader:
        "varying vec3 n,p; void main(){ float f=pow(1.-abs(dot(normalize(n),normalize(p))),2.6); gl_FragColor=vec4(vec3(.42,.27,.12),f*.55); }",
    }),
  );
  b.renderOrder = 1;
  b.userData.shisha = true;
  G.add(b, a);
  const t = new THREE.Mesh(
    loft([
      [0, 0.004, 0],
      [0.4, 0.004, 0],
      [0.44, 0.016, 0],
      [0.45, 0.05, 0],
      [0.4, 0.05, 0],
      [0, 0.05, 0],
    ]),
    new THREE.MeshPhysicalMaterial({ color: "#ffe7bd", roughness: 0.05, transmission: 0.9, thickness: 0.1, ior: 1.5, clearcoat: 1 }),
  );
  G.add(t);
  return G;
}
export function qopqoq() {
  const g = loft(
    silliq(
      [
        [0, 0.207, 1],
        [0.2, 0.207, 1],
        [0.34, 0.206, 1],
        [0.378, 0.2, 1],
        [0.396, 0.182, 1],
        [0.4, 0.155, 1],
        [0.4, 0.09, 1],
        [0.4, 0.03, 1],
        [0.398, 0.006, 1],
        [0.385, 0, 1],
        [0.36, 0.002, 1],
      ].reverse(),
      70,
    ),
    { n: 360, qirra: 72, tishli: (y) => Math.max(0, 1 - ((y - 0.092) / 0.066) ** 6) },
  );
  const o = new THREE.Mesh(
      g,
      new THREE.MeshPhysicalMaterial({ color: "#ffc659", metalness: 1, roughness: 0.22, clearcoat: 0.5, clearcoatRoughness: 0.15 }),
    ),
    G = new THREE.Group();
  G.add(o);
  return G;
}
export function yorliq(belgi) {
  // old yuzada, shisha shakliga yopishgan oq qog'oz
  const EN = 0.5,
    BO = 0.31,
    Y = 0.44,
    n = 40,
    k = 24,
    pos = [],
    uv = [],
    idx = [];
  for (let j = 0; j <= k; j++)
    for (let i = 0; i <= n; i++) {
      const x = (i / n - 0.5) * EN,
        q = Math.atan2(0.4645, x),
        r = 0.4645 * olti(q);
      pos.push(Math.cos(q) * r, Y + (j / k - 0.5) * BO, Math.sin(q) * r);
      uv.push(i / n, j / k);
    }
  for (let j = 0; j < k; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const T = canvasTex(2000, 1240, (c, w, h) => {
    c.beginPath();
    c.roundRect(0, 0, w, h, 90);
    c.fillStyle = "#fffdf8";
    c.fill();
    const W = Math.min(w * 0.84, h * 0.74 * belgi.nisbat);
    c.imageSmoothingQuality = "high";
    belgi.chiz(c, (w - W) / 2, (h - W / belgi.nisbat) / 2, W);
  });
  const o = new THREE.Mesh(
    g,
    new THREE.MeshPhysicalMaterial({
      map: T,
      color: "#9a9a9a",
      emissive: "#fff8ee",
      emissiveMap: T,
      emissiveIntensity: 0.66,
      alphaTest: 0.5,
      transparent: true,
      roughness: 0.95,
      envMapIntensity: 0.35,
      specularIntensity: 0.25,
      side: THREE.FrontSide,
    }),
  );
  o.renderOrder = 3;
  return o;
}
// belgi berilmasa, yorliqsiz chiqadi
export function banka(rang = "#f0940a", { belgi } = {}) {
  const G = new THREE.Group(),
    a = new THREE.Mesh(loft([[0, 0.05, 0], ...ICH.filter((h) => h[1] < 1.12), [0, 1.12, 1]]), asalM(rang));
  G.add(a, shisha());
  const q = qopqoq();
  q.position.y = 1.075;
  G.add(q);
  if (belgi) G.add(yorliq(belgi));
  return G;
}
