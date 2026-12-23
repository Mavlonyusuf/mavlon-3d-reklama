// OMBOR JAVONLARI: temir ustun, yog'och taxta, ustida brend qutilari va tovarlar. Fon bo'sh ko'rinmasligi uchun.
import * as THREE from "three";
import { hash, canvasTex } from "./asos.js";
import { yopiq } from "./quti.js";
export async function javonlar(m, S, { joy, qavat = 4, eni = 3.6, tovar = true }) {
  // joy: [[x, z, burilish], ...]
  const temir = new THREE.MeshStandardMaterial({ color: "#2c2838", metalness: 0.6, roughness: 0.45 }),
    tx = new THREE.MeshStandardMaterial({
      roughness: 0.7,
      map: canvasTex(512, 128, (g) => {
        g.fillStyle = "#c79a68";
        g.fillRect(0, 0, 512, 128);
        for (let i = 0; i < 90; i++) {
          g.fillStyle = `rgba(${hash(i) > 0.5 ? "255,226,180" : "96,58,24"},.12)`;
          g.fillRect(0, hash(i + 0.3) * 128, 512, 1 + 3 * hash(i + 0.6));
        }
      }),
    });
  const qu = [true, false].map((belgisiz) => yopiq(m, { w: 1.3, h: 0.86, d: 1, belgisiz })),
    tv = tovar ? await m.boshqa() : [],
    QB = 1.62;
  // javondagi tovar orqa fonda: ichi ko'rinadigan material og'ir, bu yerda farqi bilinmaydi
  for (const t of tv)
    t.traverse((o) => {
      if (!o.isMesh) return;
      o.frustumCulled = true;
      const a = o.material;
      if (a.transmission > 0) o.material = Object.assign(a.clone(), { transmission: 0, onBeforeCompile: a.onBeforeCompile });
    });
  const J = joy.map(([x, z, b = 0], j) => {
    const G = new THREE.Group();
    G.position.set(x, 0, z);
    G.rotation.y = b;
    S.add(G);
    const qo = (w, h, d, X, Y, Z, a) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), a);
      o.position.set(X, Y, Z);
      o.castShadow = o.receiveShadow = true;
      G.add(o);
    };
    for (const s of [-1, 1])
      for (const d of [-0.62, 0.62]) qo(0.09, qavat * QB + 0.3, 0.09, (s * eni) / 2, (qavat * QB + 0.3) / 2, d, temir);
    for (let q = 0; q < qavat; q++) {
      const y = 0.35 + q * QB;
      qo(eni, 0.07, 1.3, 0, y, 0, tx);
      for (const d of [-0.62, 0.62]) qo(eni, 0.12, 0.05, 0, y - 0.06, d, temir);
      for (let i = 0; i < 2; i++) {
        const h = hash(j * 31 + q * 7 + i * 3),
          X = (i ? 1 : -1) * eni * 0.235;
        if (h > 0.26 || !tv.length) {
          const o = qu[+(hash(j * 5 + q * 3 + i) > 0.72)].clone(true);
          o.scale.setScalar(0.92 + 0.22 * h);
          o.position.set(X, y + 0.035, 0);
          o.rotation.y = (h - 0.5) * 0.3;
          G.add(o);
        } else {
          const t = tv[(j * 3 + q + i) % tv.length],
            o = t.clone(true),
            k = 1.12;
          o.scale.setScalar(k);
          o.position.set(X, y + 0.04 + (k * t.userData.olcham.y) / 2, 0.1);
          o.rotation.y = 0.5 - h;
          G.add(o);
        }
      }
    }
    return G;
  });
  return J;
}
