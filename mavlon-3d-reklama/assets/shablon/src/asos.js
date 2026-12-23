// Umumiy yordamchilar: vaqt, tezlanish, rang, tekstura, yorug'lik.
import * as THREE from "three";
export const c01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => c01((t - a) / (b - a)); // a..b oralig'ida 0 dan 1 ga
export const lerp = (a, b, u) => a + (b - a) * u;
export const E = {
  // tezlanish: o = oxirida sekinlashadi, i = boshida sekin, io = ikki chetida, back = joyidan sal o'tib qaytadi
  o2: (u) => 1 - (1 - u) ** 2,
  o3: (u) => 1 - (1 - u) ** 3,
  o5: (u) => 1 - (1 - u) ** 5,
  i2: (u) => u * u,
  i3: (u) => u ** 3,
  io2: (u) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2),
  io3: (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2),
  sio: (u) => (1 - Math.cos(Math.PI * u)) / 2,
  back: (u, s = 1.7) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2),
};
export const hash = (x) => {
  const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}; // Math.random o'rniga: har renderda bir xil

// rang: aralashtirish sRGB da, ekranda ko'ringanidek
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const aralash = (a, b, u) => {
  const x = rgb(a),
    y = rgb(b);
  return (
    "#" +
    x
      .map((v, i) =>
        Math.round(lerp(v, y[i], u) * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};
export const v3 = (h) => new THREE.Vector3(...rgb(h)); // shader uchun

export function canvasTex(w, h, chiz, takror) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  chiz(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (takror) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...takror);
  }
  return t;
}
let D;
const dogTex = () =>
  (D ||= canvasTex(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 126);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.45, "rgba(255,255,255,.5)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
  }));
// yumshoq dog': buyum tagidagi soya yoki (qosh: true) nur
export function dog(S, rang, { qosh = false, tartib = -5 } = {}) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: dogTex(),
      color: rang,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      blending: qosh ? THREE.AdditiveBlending : THREE.NormalBlending,
    }),
  );
  m.renderOrder = tartib;
  S.add(m);
  return m;
}
// w x h o'lchamli narsa kadrga to'liq sig'adigan kamera masofasi: tik va yotiq kadrda bir xil ishlaydi
export const masofa = (cam, w, h) => {
  const k = Math.tan((cam.fov * Math.PI) / 360);
  return Math.max(h / 2 / k, w / 2 / (k * cam.aspect));
};
export function quyosh(S, rang, kuch, joy, r, m = 2048) {
  const l = new THREE.DirectionalLight(rang, kuch),
    q = l.shadow.camera;
  l.position.set(...joy);
  l.castShadow = true;
  l.shadow.mapSize.set(m, m);
  Object.assign(q, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 60 });
  l.shadow.bias = -0.0004;
  l.shadow.normalBias = 0.02;
  l.shadow.radius = 6;
  S.add(l, l.target);
  return l;
}
export const tekis = (w, h, map, x = {}) =>
  new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      ...x,
    }),
  );
const EKRAN = "varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,1.,1.); }";
// butun ekranni to'ldiradigan fon. kod: "vec3 rang(vec2 p)" funksiyasi, p.y -1..1, p.x -nisbat..nisbat
export function ekranFon(S, nisbat, kod, uniforms = {}, x = {}) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      uniforms: { P: { value: nisbat }, ...uniforms },
      vertexShader: EKRAN,
      fragmentShader: `varying vec2 v; uniform float P; ${kod} void main(){ vec2 p=vec2(v.x*P,v.y); gl_FragColor=vec4(rang(p),${x.alfa || "1."}); }`,
      ...(x.alfa && {
        blending: THREE.CustomBlending,
        blendSrc: THREE.SrcAlphaFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        blendSrcAlpha: THREE.OneFactor,
        blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      }),
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = x.tartib ?? -10;
  S.add(m);
  return m;
}
