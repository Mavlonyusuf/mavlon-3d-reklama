// KARTON QUTI: to'rtta qopqog'i alohida yopiladi, ustiga skotch tortiladi, yonida brend belgisi. y = 0 tagi.
import * as THREE from "three";
import { hash, canvasTex, c01, lerp, aralash } from "./asos.js";
let T;
const karton = () =>
  (T ||= canvasTex(512, 512, (g) => {
    g.fillStyle = "#cfa371";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const b = hash(i + 0.4);
      g.fillStyle = b > 0.5 ? "rgba(255,235,200,.10)" : "rgba(110,70,30,.09)";
      g.fillRect(hash(i) * 512, hash(i + 0.7) * 512, 14 + 40 * b, 1.2);
    }
    for (let x = 0; x < 512; x += 9) {
      g.fillStyle = "rgba(120,78,36,.05)";
      g.fillRect(x, 0, 3, 512);
    }
  }));
export function quti(m, { w = 2, h = 1.1, d = 1.4, belgisiz } = {}) {
  const G = new THREE.Group(),
    q = 0.035,
    mt = new THREE.MeshPhysicalMaterial({ map: karton(), roughness: 0.82, envMapIntensity: 0.5 }),
    ich = new THREE.MeshPhysicalMaterial({ color: "#a87c4c", roughness: 0.95, envMapIntensity: 0.25 });
  const b = (x, y, z, X, Y, Z, p = G, a = mt) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(x, y, z), a);
    o.position.set(X, Y, Z);
    o.castShadow = o.receiveShadow = true;
    p.add(o);
    return o;
  };
  b(w, q, d, 0, q / 2, 0, G, ich);
  for (const s of [1, -1]) {
    b(w, h, q, 0, h / 2, s * (d / 2 - q / 2));
    b(q, h, d - 2 * q, s * (w / 2 - q / 2), h / 2, 0);
    b(w - 2 * q - 0.004, h - 0.02, 0.006, 0, h / 2, s * (d / 2 - q - 0.004), G, ich);
    b(0.006, h - 0.02, d - 2 * q, s * (w / 2 - q - 0.004), h / 2, 0, G, ich);
  }
  // qopqoqlar: avval yon ikkitasi, keyin old va orqasi
  const qp = [],
    flap = (x, z, l, W, o, s, yy) => {
      const p = new THREE.Group();
      p.position.set(x, h + yy, z);
      G.add(p);
      o === "x" ? b(W, l, q * 0.8, 0, l / 2, 0, p) : b(q * 0.8, l, W, 0, l / 2, 0, p);
      qp.push([p, o, s]);
    };
  for (const s of [1, -1]) flap(s * (w / 2 - q / 2), 0, w * 0.34, d - 2 * q - 0.02, "z", s, 0.002);
  for (const s of [1, -1]) flap(0, s * (d / 2 - q / 2), d / 2 - 0.004, w - 0.01, "x", -s, 0.03);
  // brend skotchi
  const e = Math.min(0.27, d * 0.22),
    n = Math.max(1, Math.round(w / e / (m.belgi.nisbat * 0.62 + 1))),
    sk = canvasTex(1024, Math.round((1024 * e) / w), (g, W, H) => {
      g.fillStyle = m.belgi.rangli ? "#fff8ec" : m.brend.rang;
      g.fillRect(0, 0, W, H);
      const l = Math.min((W / n) * 0.72, H * 0.56 * m.belgi.nisbat);
      for (let i = 0; i < n; i++)
        m.belgi.chiz(g, (W / n) * (i + 0.5) - l / 2, H / 2 - l / m.belgi.nisbat / 2, l, m.belgi.rangli ? null : "#ffffff");
    });
  const sm = new THREE.MeshPhysicalMaterial({ map: sk, roughness: 0.28, clearcoat: 0.9, envMapIntensity: 0.6, side: THREE.DoubleSide }),
    sg = new THREE.Group();
  sg.position.set(-w / 2 - 0.004, h + 0.052, 0);
  G.add(sg);
  const s1 = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.008, e).translate(w / 2 + 0.004, 0, 0), sm);
  s1.rotation.x = -Math.PI / 2;
  s1.receiveShadow = true;
  sg.add(s1);
  const sr = new THREE.MeshPhysicalMaterial({
      color: m.belgi.rangli ? "#fff8ec" : m.brend.rang,
      roughness: 0.28,
      clearcoat: 0.9,
      side: THREE.DoubleSide,
    }),
    uch = [-1, 1].map((s) => {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(e, 0.3), sr);
      o.position.set(s * (w / 2 + 0.005), h + 0.052 - 0.15, 0);
      o.rotation.y = Math.PI / 2;
      G.add(o);
      return o;
    });
  // yon tomondagi belgi
  const L = Math.min(w * 0.56, h * 0.42 * m.belgi.nisbat),
    lt = m.belgi.tex(m.belgi.rangli ? null : aralash(m.brend.rang, "#1a0c00", 0.25));
  for (const s of belgisiz ? [] : [1, -1]) {
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(L, L / m.belgi.nisbat),
      new THREE.MeshPhysicalMaterial({
        map: lt,
        transparent: true,
        roughness: 0.8,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    p.position.set(0, h * 0.5, s * (d / 2 + 0.003));
    p.rotation.y = s > 0 ? 0 : Math.PI;
    G.add(p);
  }
  // och(k): 0 yopiq, 1 ochiq (yon va old qopqoqlar alohida); skotch(k): 0 yo'q, 1 to'liq tortilgan
  G.userData = {
    w,
    h,
    d,
    och(k1, k2 = k1) {
      qp.forEach(([p, o, s], i) => {
        p.rotation[o] = lerp((s * Math.PI) / 2, -s * 2.15, i < 2 ? k1 : k2);
      });
    },
    skotch(k) {
      sg.visible = k > 0.001;
      sg.scale.x = Math.max(0.001, c01(k * 1.12));
      uch[0].visible = k > 0.03;
      uch[1].visible = k > 0.94;
    },
  };
  G.userData.och(1);
  G.userData.skotch(0);
  return G;
}
// yopiq tayyor quti: javon va fon uchun, nusxasi arzon
export const yopiq = (m, x) => {
  const q = quti(m, x);
  q.userData.och(0);
  q.userData.skotch(1);
  return q;
};
// qutining ichidagi rangli qog'ozlar
export function qogoz(p, n, w, d, ranglar) {
  const a = [];
  for (let i = 0; i < n; i++) {
    const o = new THREE.Mesh(
      new THREE.BoxGeometry(0.21 * w, 0.02, 0.035 * w),
      new THREE.MeshPhysicalMaterial({ color: ranglar[i % ranglar.length], roughness: 0.7 }),
    );
    o.userData = {
      x: (hash(i) - 0.5) * w * 0.8,
      y: hash(i + 0.4),
      z: (hash(i + 0.7) - 0.5) * d * 0.75,
      r: [hash(i + 1) * 3, hash(i + 2) * 6, hash(i + 3) * 3],
      u: hash(i + 5),
    };
    o.castShadow = true;
    p.add(o);
    a.push(o);
  }
  return a;
}
