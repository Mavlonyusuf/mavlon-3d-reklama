// MAHSULOT: GLB yoki kodda yasalgan buyumni yuklaydi, markazga qo'yadi va eng uzun tomonini 1 birlikka keltiradi.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { NAMUNA } from "./namuna.js";
import { c01 } from "./asos.js";
const L = new GLTFLoader()
    .setDRACOLoader(new DRACOLoader().setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.184.0/examples/jsm/libs/draco/"))
    .setMeshoptDecoder(MeshoptDecoder),
  X = {};
const glb = (f) =>
  (X[f] ||= L.loadAsync(f.includes("/") ? f : "assets/model/" + f).then(
    (g) => g.scene,
    (e) => {
      throw new Error(`3D model ochilmadi: ${f}. ${e.message || e}`);
    },
  ));

function olcha(o) {
  const b = new THREE.Box3();
  o.updateMatrixWorld(true);
  o.traverse((m) => m.isMesh && m.visible && b.expandByObject(m, true));
  return b;
}
function yuza(m) {
  // uchburchaklar yuzasi: eng katta material shu orqali topiladi
  const p = m.geometry.attributes.position,
    i = m.geometry.index,
    n = i ? i.count : p.count,
    a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3(),
    q = Math.max(1, Math.floor(n / 3 / 4000));
  let s = 0;
  for (let k = 0; k + 2 < n; k += 3 * q) {
    const f = (j) => (i ? i.getX(k + j) : k + j);
    a.fromBufferAttribute(p, f(0)).applyMatrix4(m.matrixWorld);
    b.fromBufferAttribute(p, f(1)).applyMatrix4(m.matrixWorld);
    c.fromBufferAttribute(p, f(2)).applyMatrix4(m.matrixWorld);
    s += b.sub(a).cross(c.sub(a)).length() / 2;
  }
  return s * q;
}
// rasmli materialning rangini almashtirish: rasm kulrangga o'tadi, mayda izlari qoladi
function kulrang(map) {
  const r = map.image,
    k = Math.min(1, 1024 / Math.max(r.width, r.height)),
    c = document.createElement("canvas");
  c.width = r.width * k;
  c.height = r.height * k;
  const g = c.getContext("2d");
  g.drawImage(r, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height),
    a = d.data;
  let s = 0;
  for (let i = 0; i < a.length; i += 4) s += a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11;
  s /= a.length / 4;
  for (let i = 0; i < a.length; i += 4) {
    const y = c01(((a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) / s) * 0.85) * 255;
    a[i] = a[i + 1] = a[i + 2] = y;
  }
  g.putImageData(d, 0, 0);
  const t = map.clone();
  t.image = c;
  t.needsUpdate = true;
  return t;
}
function boya(o, rang, qism) {
  o.updateMatrixWorld(true);
  const m = [];
  o.traverse((x) => x.isMesh && m.push(x));
  let nom = qism && new RegExp(qism, "i");
  if (!nom) {
    const y = {};
    for (const x of m) y[x.material.uuid] = (y[x.material.uuid] || 0) + yuza(x);
    const k = Object.entries(y).sort((a, b) => b[1] - a[1])[0][0];
    nom = { test: (_, a) => a.uuid === k };
  }
  const yangi = {};
  let n = 0;
  for (const x of m) {
    const a = x.material;
    if (!(qism ? nom.test(a.name) || nom.test(x.name) : nom.test("", a))) continue;
    n++;
    x.material = yangi[a.uuid] ||= Object.assign(a.clone(), { map: a.map ? kulrang(a.map) : null });
    x.material.color.set(rang);
  }
  if (!n) throw new Error(`"${qism}" degan material yoki qism modelda yo'q. scripts/model.py nomlarini ko'rsatadi`);
}
// Kodda yasalgan buyum (NAMUNA) ikkinchi argumentda { belgi, brend, ...tarif } oladi: logotipli yorliq shundan chiziladi.
// tarif: { kod | glb, bur: [x, y, z] gradus, qism: rangi almashadigan material nomi }. Qaytadi: Group, userData.olcham = o'lchami (eng uzuni 1)
export async function buyum(tarif, rang, m = {}) {
  let o;
  if (tarif.kod) {
    if (!NAMUNA[tarif.kod]) throw new Error(`src/namuna.js da "${tarif.kod}" yo'q. Borlari: ${Object.keys(NAMUNA).join(", ")}`);
    o = NAMUNA[tarif.kod](rang || undefined, { belgi: m.belgi, brend: m.brend, ...tarif });
  } else {
    o = clone(await glb(tarif.glb));
    if (rang) boya(o, rang, tarif.qism);
  }
  const [x, y, z] = (tarif.bur || [0, 0, 0]).map((g) => (g * Math.PI) / 180),
    a = new THREE.Group(),
    b = new THREE.Group(),
    G = new THREE.Group();
  a.rotation.set(x, y, z);
  a.add(o);
  const q = olcha(a),
    s = q.getSize(new THREE.Vector3()),
    k = 1 / Math.max(s.x, s.y, s.z);
  a.position.copy(q.getCenter(new THREE.Vector3())).negate();
  b.add(a);
  b.scale.setScalar(k);
  G.add(b);
  G.traverse((m) => {
    if (!m.isMesh) return;
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    for (const t of [].concat(m.material)) if (t.map) t.map.anisotropy = 8;
  });
  G.userData = { olcham: s.multiplyScalar(k), yaqin: tarif.yaqin };
  return G;
}
