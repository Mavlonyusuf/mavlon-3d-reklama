// NAMUNA BUYUMLAR: hammasi kodda yasalgan, litsenziyasi erkin. Haqiqiy rolikda o'rniga mahsulotning 3D modeli (GLB) qo'yiladi.
// Yangi buyum qo'shish: Group qaytaradigan funksiya yoz, NAMUNA ro'yxatiga qo'sh. Rangi almashadigan bo'lsa, birinchi argumenti rang bo'lsin.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { hash, canvasTex, aralash } from "./asos.js";
import { banka } from "./banka.js";
const phy = (color, metalness, roughness, x = {}) => new THREE.MeshPhysicalMaterial({ color, metalness, roughness, ...x });
const lathe = (p, s = 72) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(p.map((q) => new THREE.Vector2(q[0], q[1]))).getPoints(p.length * 8), s);
const latheRaw = (p, s = 72) =>
  new THREE.LatheGeometry(
    p.map((q) => new THREE.Vector2(q[0], q[1])),
    s,
  );
const m = (g, mat, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, mat);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
};
const sph = (r, a = 40, b = 28) => new THREE.SphereGeometry(r, a, b);
const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 4, r);

// uchi ingichkalashadigan nay
function nay(pts, r, n = 60, k = 20) {
  const cv = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))),
    fr = cv.computeFrenetFrames(n, false),
    pos = [],
    uv = [],
    idx = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      P = cv.getPointAt(u),
      R = r(u);
    for (let j = 0; j <= k; j++) {
      const a = (j / k) * Math.PI * 2,
        N = fr.normals[i]
          .clone()
          .multiplyScalar(Math.cos(a) * R)
          .add(fr.binormals[i].clone().multiplyScalar(Math.sin(a) * R));
      pos.push(P.x + N.x, P.y + N.y, P.z + N.z);
      uv.push(j / k, u);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < k; j++) {
      const a = i * (k + 1) + j,
        b = a + k + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// ---------- paxta guli naqshi (ko'k zamin, oq paxta, tilla hoshiya) ----------
const OLTIN = "#e2b04a";
function paxta(g, x, y, sx, sy, kok) {
  g.save();
  g.translate(x, y);
  g.scale(sx, sy);
  // oq medalyon: tishli chet
  g.beginPath();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2,
      r = 100 + 7 * Math.abs(Math.sin(a * 6));
    const X = Math.cos(a) * r * 0.92,
      Y = Math.sin(a) * r * 1.08;
    i ? g.lineTo(X, Y) : g.moveTo(X, Y);
  }
  g.closePath();
  g.fillStyle = "#fdfcf7";
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = OLTIN;
  g.stroke();
  // bandi va barglari
  g.strokeStyle = kok;
  g.lineWidth = 6;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(0, 84);
  g.lineTo(0, 30);
  g.stroke();
  for (const q of [-1, 1]) {
    g.fillStyle = kok;
    g.beginPath();
    g.moveTo(0, 70);
    g.bezierCurveTo(q * 22, 40, q * 62, 48, q * 66, 22);
    g.bezierCurveTo(q * 72, 62, q * 34, 84, 0, 70);
    g.fill();
    g.beginPath();
    g.moveTo(q * 8, 32);
    g.bezierCurveTo(q * 40, 30, q * 66, 6, q * 62, -22);
    g.bezierCurveTo(q * 46, 2, q * 22, 14, q * 8, 32);
    g.fill();
  }
  // paxta chanog'i: to'rt momiq
  g.lineWidth = 5.5;
  g.strokeStyle = kok;
  g.fillStyle = "#ffffff";
  for (const [a, b, r] of [
    [-27, -2, 27],
    [27, -2, 27],
    [0, -36, 30],
    [0, 6, 25],
  ]) {
    g.beginPath();
    g.arc(a, b, r, 0, 7);
    g.fill();
    g.stroke();
  }
  g.lineWidth = 3.5;
  for (const [a, b, r, q] of [
    [-27, -2, 15, 2.6],
    [27, -2, 15, -0.9],
    [0, -36, 17, -2.3],
  ]) {
    g.beginPath();
    g.arc(a, b, r, q, q + 1.5);
    g.stroke();
  }
  g.fillStyle = OLTIN;
  for (const [a, b] of [
    [-50, -52],
    [50, -52],
    [0, -80],
    [-70, 0],
    [70, 0],
  ]) {
    g.beginPath();
    g.arc(a, b, 5.5, 0, 7);
    g.fill();
  }
  g.restore();
}
function naqsh(n, kok, toq, yuq = 0.5, sx = 1, sy = 1) {
  return canvasTex(2048, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, kok);
    gr.addColorStop(0.5, kok);
    gr.addColorStop(1, toq);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    const st = w / n;
    for (let i = 0; i < n; i++) {
      const x = st * (i + 0.5);
      paxta(g, x, h * yuq, sx, sy, kok);
      const X = st * i;
      g.fillStyle = OLTIN;
      for (const y of [yuq - 0.16, yuq, yuq + 0.16]) {
        g.beginPath();
        g.moveTo(X, y * h - 26);
        g.quadraticCurveTo(X + 18, y * h, X, y * h + 26);
        g.quadraticCurveTo(X - 18, y * h, X, y * h - 26);
        g.fill();
      }
    }
    for (const [y, t] of [
      [0.985, 16],
      [0.955, 5],
      [0.06, 12],
      [0.095, 4],
    ]) {
      g.fillStyle = OLTIN;
      g.fillRect(0, h * y - t / 2, w, t);
    }
  });
}
export function choynak(kok = "#0f35b8") {
  const toq = aralash(kok, "#000000", 0.5);
  const G = new THREE.Group(),
    gl = { clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.15 };
  const T = naqsh(6, kok, toq, 0.52, 1.36, 2.36),
    K = phy(kok, 0, 0.22, gl),
    A = phy("#e8b64c", 0.95, 0.22),
    C = phy("#ffffff", 0, 0.22, { map: T, ...gl });
  // tana: pastdan tepaga (v: past 0 -> tepa 1)
  const pr = [
    [0.2, -0.44],
    [0.3, -0.42],
    [0.47, -0.27],
    [0.53, -0.05],
    [0.48, 0.16],
    [0.35, 0.31],
    [0.24, 0.37],
  ];
  G.add(m(lathe(pr, 96), C));
  G.add(
    m(
      latheRaw([
        [0, -0.47],
        [0.22, -0.47],
        [0.235, -0.455],
        [0.225, -0.43],
        [0, -0.43],
      ]),
      A,
    ),
  );
  const t1 = m(new THREE.TorusGeometry(0.243, 0.014, 12, 72), A, 0, 0.372, 0);
  t1.rotation.x = Math.PI / 2;
  G.add(t1);
  // qopqoq
  G.add(
    m(
      lathe([
        [0.232, 0.38],
        [0.2, 0.44],
        [0.11, 0.485],
        [0.045, 0.5],
        [0.0, 0.502],
      ]),
      K,
    ),
  );
  G.add(m(sph(0.055), A, 0, 0.545, 0));
  G.add(m(new THREE.CylinderGeometry(0.03, 0.045, 0.05, 24), A, 0, 0.505, 0));
  const t2 = m(new THREE.TorusGeometry(0.17, 0.008, 10, 60), A, 0, 0.457, 0);
  t2.rotation.x = Math.PI / 2;
  G.add(t2);
  // jo'mrak va dasta
  G.add(
    m(
      nay(
        [
          [0.42, -0.2, 0],
          [0.62, -0.13, 0],
          [0.7, 0.05, 0],
          [0.76, 0.24, 0],
          [0.87, 0.36, 0],
        ],
        (u) => 0.115 - 0.068 * Math.pow(u, 0.7),
      ),
      K,
    ),
  );
  const l = m(new THREE.TorusGeometry(0.047, 0.012, 10, 30), A, 0.872, 0.363, 0);
  l.rotation.set(Math.PI / 2, -0.75, 0);
  G.add(l);
  G.add(
    m(
      nay(
        [
          [-0.36, 0.24, 0],
          [-0.55, 0.32, 0],
          [-0.74, 0.2, 0],
          [-0.75, -0.02, 0],
          [-0.62, -0.18, 0],
          [-0.47, -0.2, 0],
        ],
        (u) => 0.043 + 0.012 * Math.sin(u * Math.PI),
      ),
      K,
    ),
  );
  G.add(m(sph(0.03), A, -0.72, 0.22, 0.04));
  G.userData.rang = [K, C];
  return G;
}
export function piyola(kok = "#0f35b8") {
  const toq = aralash(kok, "#000000", 0.5);
  const G = new THREE.Group(),
    gl = { clearcoat: 1, clearcoatRoughness: 0.05 },
    A = phy("#e8b64c", 0.95, 0.22);
  G.add(
    m(
      lathe(
        [
          [0.2, -0.3],
          [0.3, -0.26],
          [0.45, -0.02],
          [0.5, 0.18],
          [0.545, 0.3],
        ],
        80,
      ),
      phy("#fff", 0, 0.24, { map: naqsh(6, kok, toq, 0.47, 1.3, 2.7), ...gl }),
    ),
  );
  G.add(
    m(
      lathe(
        [
          [0.535, 0.3],
          [0.485, 0.17],
          [0.43, -0.01],
          [0.28, -0.22],
          [0, -0.25],
        ],
        80,
      ),
      phy("#fbfaf5", 0, 0.25, { ...gl, side: THREE.DoubleSide }),
    ),
  );
  G.add(
    m(
      latheRaw([
        [0, -0.37],
        [0.2, -0.37],
        [0.215, -0.35],
        [0.2, -0.29],
        [0, -0.29],
      ]),
      A,
    ),
  );
  const t = m(new THREE.TorusGeometry(0.54, 0.013, 10, 80), A, 0, 0.3, 0);
  t.rotation.x = Math.PI / 2;
  G.add(t);
  const c = m(new THREE.CircleGeometry(0.47, 60), phy("#b8741c", 0, 0.08, { transparent: true, opacity: 0.93, clearcoat: 1 }), 0, 0.14, 0);
  c.rotation.x = -Math.PI / 2;
  G.add(c);
  return G;
}
export function doppi() {
  const G = new THREE.Group(),
    N = 128,
    R = 26,
    pos = [],
    uv = [],
    idx = [];
  const ch = (a, p) => 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), p) + Math.pow(Math.abs(Math.sin(a)), p), 1 / p);
  for (let j = 0; j <= R; j++)
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2,
        v = j / R;
      let r, y;
      if (v < 0.42) {
        const q = v / 0.42;
        r = ch(a, 4.2) * (0.5 - 0.035 * q);
        y = -0.26 + 0.34 * q;
      } else {
        const q = Math.min(1, (v - 0.42) / 0.58),
          e = Math.max(0, Math.cos((q * Math.PI) / 2));
        r = ch(a, 4.2 - 1.6 * q) * 0.465 * Math.pow(e, 0.8);
        y = 0.08 + 0.25 * Math.sin((q * Math.PI) / 2) + 0.05 * Math.pow(Math.abs(Math.sin(2 * a)), 8) * Math.sin(q * Math.PI);
      }
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
      uv.push(i / N, v);
    }
  for (let j = 0; j < R; j++)
    for (let i = 0; i < N; i++) {
      const a = j * (N + 1) + i,
        b = a + N + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const T = canvasTex(2048, 1024, (c, w, h) => {
    c.fillStyle = "#0f0f14";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = `rgba(255,255,255,${0.02 + 0.03 * hash(i)})`;
      c.fillRect(hash(i + 0.1) * w, hash(i + 0.7) * h, 3, 1);
    }
    c.strokeStyle = c.fillStyle = "#fbfaf4";
    const Y = (v) => h * (1 - v);
    c.lineWidth = 9;
    for (const v of [0.045, 0.375]) {
      c.beginPath();
      c.moveTo(0, Y(v));
      c.lineTo(w, Y(v));
      c.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const x = ((i + 0.5) * w) / 16;
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(x - 50, Y(0.085));
      c.bezierCurveTo(x - 50, Y(0.36), x + 50, Y(0.36), x + 50, Y(0.085));
      c.stroke();
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(x - 27, Y(0.085));
      c.bezierCurveTo(x - 27, Y(0.25), x + 27, Y(0.25), x + 27, Y(0.085));
      c.stroke();
      for (let k = -1; k <= 1; k++) {
        c.beginPath();
        c.arc(x + k * 13, Y(0.11 + (k ? 0 : 0.035)), 5, 0, 7);
        c.fill();
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = ((i + 0.5) * w) / 4;
      c.save();
      c.translate(x, Y(0.64));
      c.beginPath();
      c.moveTo(-6, 175);
      c.bezierCurveTo(-190, 160, -150, -60, 26, -165);
      c.bezierCurveTo(-18, -90, 175, 60, -6, 175);
      c.fill();
      c.fillStyle = "#0f0f14";
      c.beginPath();
      c.moveTo(-12, 120);
      c.bezierCurveTo(-110, 100, -80, -20, 0, -80);
      c.bezierCurveTo(-10, -20, 90, 70, -12, 120);
      c.fill();
      c.fillStyle = "#fbfaf4";
      for (const [a, b] of [
        [-28, 60],
        [4, 66],
        [-14, 26],
        [-12, 92],
      ]) {
        c.beginPath();
        c.arc(a, b, 11, 0, 7);
        c.fill();
      }
      c.restore();
    }
  });
  const mt = new THREE.MeshStandardMaterial({ map: T, roughness: 0.86, side: THREE.DoubleSide });
  G.add(m(g, mt));
  G.rotation.order = "YXZ";
  return G;
}
export function ayiq() {
  const G = new THREE.Group(),
    T = canvasTex(
      256,
      256,
      (g) => {
        g.fillStyle = "#b8763f";
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 5200; i++) {
          const a = hash(i + 0.4) * 6.3,
            x = hash(i) * 256,
            y = hash(i + 0.9) * 256;
          g.strokeStyle = hash(i + 0.2) > 0.5 ? "rgba(224,164,104,.5)" : "rgba(120,68,30,.42)";
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7);
          g.stroke();
        }
      },
      [3, 2],
    );
  const J = new THREE.MeshPhysicalMaterial({
      map: T,
      bumpMap: T,
      bumpScale: 1.4,
      roughness: 0.95,
      sheen: 1,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color("#ffd2a0"),
    }),
    K = new THREE.MeshPhysicalMaterial({ color: "#f3d9b4", roughness: 0.95, sheen: 1, sheenColor: new THREE.Color("#fff") }),
    Z = phy("#17110e", 0, 0.15, { clearcoat: 1 });
  const e = (r, x, y, z, sx, sy, sz, M = J) => {
    const o = m(sph(r), M, x, y, z);
    o.scale.set(sx, sy, sz);
    G.add(o);
    return o;
  };
  e(0.27, 0, -0.17, 0, 1, 1.05, 0.88);
  e(0.19, 0, -0.17, 0.1, 0.95, 1.1, 0.8, K);
  e(0.235, 0, 0.22, 0.02, 1.06, 0.96, 0.95);
  e(0.1, 0, 0.17, 0.21, 1.15, 0.85, 0.8, K);
  e(0.034, 0, 0.205, 0.285, 1.3, 0.9, 0.8, Z);
  for (const s of [-1, 1]) {
    e(0.085, s * 0.18, 0.41, 0, 1, 1, 0.55);
    e(0.052, s * 0.18, 0.41, 0.035, 1, 1, 0.45, K);
    e(0.026, s * 0.09, 0.265, 0.222, 1, 1.15, 0.7, Z);
    const a = e(0.095, s * 0.28, -0.08, 0.08, 0.9, 1.6, 0.9);
    a.rotation.z = s * 0.75;
    const l = e(0.115, s * 0.17, -0.4, 0.15, 0.95, 0.9, 1.5);
    l.rotation.y = s * 0.35;
    e(0.07, s * 0.225, -0.4, 0.315, 1, 1, 0.3, K).rotation.y = s * 0.35;
  }
  const B = phy("#0f35b8", 0, 0.5);
  for (const s of [-1, 1]) {
    const k = m(new THREE.ConeGeometry(0.07, 0.13, 20), B, s * 0.075, 0.03, 0.235);
    k.rotation.z = (s * Math.PI) / 2;
    k.scale.z = 0.6;
    G.add(k);
  }
  G.add(m(sph(0.032), B, 0, 0.03, 0.245));
  return G;
}
export function kitoblar() {
  const G = new THREE.Group();
  [
    ["#0f35b8", 1, 0.17, 0.12, "O‘TKAN KUNLAR"],
    ["#ffb31a", 0.92, 0.15, -0.16, "MATEMATIKA"],
    ["#0c8f6a", 0.84, 0.18, 0.08, "DASTURLASH"],
  ].reduce((y, [c, w, h, r, t]) => {
    const B = new THREE.Group(),
      T = canvasTex(1024, 180, (g) => {
        g.fillStyle = c;
        g.fillRect(0, 0, 1024, 180);
        g.fillStyle = "#fff";
        g.font = '800 92px "Inter Tight"';
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(t, 512, 96);
        g.fillStyle = "rgba(255,255,255,.65)";
        g.fillRect(60, 24, 10, 132);
        g.fillRect(954, 24, 10, 132);
      });
    const M = phy(c, 0, 0.45, { clearcoat: 0.4 }),
      P = new THREE.MeshStandardMaterial({ color: "#f7f1e2", roughness: 0.9 }),
      d = 0.68;
    for (const s of [-1, 1]) B.add(m(rbox(w, 0.022, d, 0.01), M, 0, s * (h / 2 - 0.011), 0));
    B.add(m(rbox(w - 0.05, h - 0.03, d - 0.05, 0.005), P, 0, 0, -0.012));
    const sp = m(rbox(w, h, 0.03, 0.012), M, 0, 0, d / 2);
    B.add(sp);
    const pl = m(new THREE.PlaneGeometry(w * 0.97, h * 0.8), phy("#fff", 0, 0.45, { map: T }), 0, 0, d / 2 + 0.0165);
    pl.castShadow = false;
    B.add(pl);
    B.position.y = y + h / 2;
    B.rotation.y = r;
    G.add(B);
    return y + h;
  }, -0.25);
  return G;
}
export function kaktus() {
  const G = new THREE.Group(),
    Y = new THREE.MeshPhysicalMaterial({ color: "#2f9e57", roughness: 0.6, sheen: 0.5, sheenColor: new THREE.Color("#c8ffd8") }),
    nq = (r, h) => {
      const g = new THREE.CapsuleGeometry(r, h, 14, 72),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          a = Math.atan2(z, x),
          k = 1 + 0.07 * Math.cos(a * 12);
        p.setX(i, x * k);
        p.setZ(i, z * k);
      }
      g.computeVertexNormals();
      return g;
    };
  G.add(m(nq(0.17, 0.36), Y, 0, 0.1, 0));
  for (const [s, y, h] of [
    [-1, 0.06, 0.14],
    [1, 0.16, 0.12],
  ]) {
    G.add(
      m(
        nay(
          [
            [s * 0.12, y, 0],
            [s * 0.27, y - 0.02, 0],
            [s * 0.31, y + 0.08, 0],
            [s * 0.31, y + 0.08 + h, 0],
          ],
          () => 0.075,
        ),
        Y,
      ),
    );
    G.add(m(sph(0.075), Y, s * 0.31, y + 0.08 + h, 0));
  }
  const sp = new THREE.InstancedMesh(new THREE.ConeGeometry(0.005, 0.05, 5), new THREE.MeshStandardMaterial({ color: "#fff6da" }), 96),
    o = new THREE.Object3D();
  for (let i = 0; i < 96; i++) {
    const a = ((i % 12) / 12) * 6.283,
      y = -0.08 + Math.floor(i / 12) * 0.062;
    o.position.set(Math.cos(a) * 0.195, y, Math.sin(a) * 0.195);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a), 0.3, Math.sin(a)).normalize());
    o.updateMatrix();
    sp.setMatrixAt(i, o.matrix);
  }
  G.add(sp);
  const F = phy("#ff4fa3", 0, 0.5);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283,
      p = m(sph(0.045), F, Math.cos(a) * 0.055, 0.47, Math.sin(a) * 0.055);
    p.scale.set(0.6, 1.3, 0.6);
    p.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
    G.add(p);
  }
  G.add(m(sph(0.03), phy("#ffe600", 0, 0.5), 0, 0.5, 0));
  const D = phy("#ffffff", 0, 0.35, { clearcoat: 0.6 });
  G.add(
    m(
      latheRaw([
        [0, -0.5],
        [0.2, -0.5],
        [0.22, -0.48],
        [0.27, -0.2],
        [0.3, -0.19],
        [0.305, -0.11],
        [0.27, -0.1],
        [0.25, -0.14],
        [0, -0.14],
      ]),
      D,
    ),
  );
  const t = m(new THREE.TorusGeometry(0.245, 0.02, 10, 60), phy("#0f35b8", 0, 0.4), 0, -0.34, 0);
  t.rotation.x = Math.PI / 2;
  G.add(t);
  return G;
}
export const NAMUNA = { banka, choynak, piyola, doppi, ayiq, kitoblar, kaktus };
