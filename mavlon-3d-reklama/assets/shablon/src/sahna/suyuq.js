// SUYUQ LOGOTIP (2.5 s) va YAKUN (3.5 s): yaltiroq tomchi sachraydi, donalari brend belgisiga quyiladi. Yakunda yonida mahsulot ham chiqadi.
// Bitta to'liq ekranli raymarch: tomchilar va logotipning masofa maydoni (SDF) silliq qo'shiladi. Istalgan logo yoki nom bilan ishlaydi.
import * as THREE from "three";
import { c01, seg, lerp, E, hash, dog, masofa, aralash, v3 } from "../asos.js";
import { yorugFon } from "../fon.js";
const N = 26,
  PIX = 1000,
  CHET = 70; // tomchilar soni; logo teksturasining eni va cheti (px)
// har pikseldan shaklgacha aniq masofa (Felzenszwalb)
function edt(f, w, h) {
  const INF = 1e12,
    D = new Float64Array(w * h),
    n = Math.max(w, h),
    v = new Int32Array(n),
    z = new Float64Array(n + 1),
    q = new Float64Array(n),
    d = new Float64Array(n);
  const bir = (m) => {
    let k = 0;
    v[0] = 0;
    z[0] = -INF;
    z[1] = INF;
    for (let i = 1; i < m; i++) {
      let s;
      do {
        const r = v[k];
        s = (q[i] + i * i - q[r] - r * r) / (2 * i - 2 * r);
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = i;
      z[k] = s;
      z[k + 1] = INF;
    }
    k = 0;
    for (let i = 0; i < m; i++) {
      while (z[k + 1] < i) k++;
      const r = v[k];
      d[i] = (i - r) ** 2 + q[r];
    }
  };
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) q[y] = f[y * w + x] ? 0 : 1e9;
    bir(h);
    for (let y = 0; y < h; y++) D[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) q[x] = D[y * w + x];
    bir(w);
    for (let x = 0; x < w; x++) D[y * w + x] = Math.sqrt(d[x]);
  }
  return D;
}
// tomchilar tushadigan nuqtalar: har alohida bo'lakka (harfga) kamida bittadan, kattasiga ko'proq
function nuqtalar(F, w, h) {
  const q = 4,
    W = Math.floor(w / q),
    H = Math.floor(h / q),
    B = new Int32Array(W * H).fill(-1),
    at = (i) => F[Math.floor(i / W) * q * w + (i % W) * q],
    L = [];
  for (let i = 0; i < W * H; i++) {
    if (B[i] >= 0 || at(i) >= 0) continue;
    const s = [i],
      a = [];
    B[i] = L.length;
    while (s.length) {
      const j = s.pop();
      a.push(j);
      for (const k of [j - 1, j + 1, j - W, j + W])
        if (k >= 0 && k < W * H && B[k] < 0 && at(k) < 0) {
          B[k] = L.length;
          s.push(k);
        }
    }
    L.push(a);
  }
  L.sort((a, b) => b.length - a.length);
  const K = L.slice(0, N),
    jami = K.reduce((s, a) => s + a.length, 0),
    P = [];
  if (!K.length) throw new Error("Logotip shakli bo'sh");
  const son = K.map((a) => Math.max(1, Math.floor((N * a.length) / jami)));
  while (son.reduce((a, b) => a + b, 0) > N) son[son.indexOf(Math.max(...son))]--;
  for (let i = 0; son.reduce((a, b) => a + b, 0) < N; i++) son[i % son.length]++;
  K.forEach((a, k) => {
    let mn = 0;
    for (const i of a) mn = Math.min(mn, at(i));
    const c = a.filter((i) => at(i) < mn * 0.6).map((i) => [(i % W) * q, Math.floor(i / W) * q]),
      p = [c[0]];
    while (p.length < son[k]) {
      let b = c[0],
        bd = -1;
      for (const x of c) {
        let d = 1e9;
        for (const y of p) d = Math.min(d, Math.hypot(x[0] - y[0], x[1] - y[1]));
        if (d > bd) {
          bd = d;
          b = x;
        }
      }
      p.push(b);
    }
    P.push(...p);
  });
  return P;
}
export async function suyuq(m, o) {
  const yak = o.tur === "yakun",
    S = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(28, m.P, 0.1, 120),
    fon = yorugFon(m, S);
  S.environment = m.env.oq;
  S.environmentIntensity = 0.6;
  // ---------- logotip o'lchami va masofa maydoni ----------
  const LW = Math.min(7.86, 3.4 * m.belgi.nisbat),
    LH = LW / m.belgi.nisbat,
    TW = PIX,
    K = LW / (PIX - 2 * CHET),
    TH = Math.round(LH / K + 2 * CHET),
    cv = document.createElement("canvas");
  cv.width = TW;
  cv.height = TH;
  const g = cv.getContext("2d", { willReadFrequently: true });
  m.belgi.chiz(g, CHET, CHET, PIX - 2 * CHET, "#ffffff");
  const a = g.getImageData(0, 0, TW, TH).data,
    i1 = new Uint8Array(TW * TH),
    i0 = new Uint8Array(TW * TH);
  for (let k = 0; k < TW * TH; k++) {
    i1[k] = a[k * 4 + 3] > 127;
    i0[k] = !i1[k];
  }
  const A = edt(i1, TW, TH),
    B = edt(i0, TW, TH),
    F = new Float32Array(TW * TH);
  let chuq = 0;
  for (let k = 0; k < F.length; k++) {
    F[k] = (A[k] > 0 ? A[k] - 0.5 : 0.5 - B[k]) * K;
    chuq = Math.min(chuq, F[k]);
  }
  const yh = new Uint16Array(F.length);
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) yh[(TH - 1 - y) * TW + x] = THREE.DataUtils.toHalfFloat(F[y * TW + x]);
  const sdf = new THREE.DataTexture(yh, TW, TH, THREE.RedFormat, THREE.HalfFloatType);
  sdf.minFilter = sdf.magFilter = THREE.LinearFilter;
  sdf.needsUpdate = true;
  const X = (p) => (p - TW / 2) * K,
    Y = (p) => -(p - TH / 2) * K,
    T = nuqtalar(F, TW, TH)
      .map(([x, y]) => [X(x), Y(y)])
      .sort((p, q) => p[0] - q[0]);
  // ---------- kamera: logotip kadr enining 80 foizi; yakunda mahsulotga joy qoladi ----------
  const D = yak ? masofa(cam, m.tik ? 9.8 : LW + 9.2, 0.1) : masofa(cam, Math.max(LW / 0.8, 6), 6.4),
    kx = yak && !m.tik ? -3.3 : 0,
    ky = yak && m.tik ? -3.6 : 0;
  // ---------- tomchilar: avval bitta katta tomchi, keyin sachraydi ----------
  const R0 = 0.62,
    bosh = Array.from({ length: N }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / N,
        r = Math.sqrt(1 - y * y),
        q = i * 2.39996;
      return { x: Math.cos(q) * r * 0.95, y: y * 0.95, z: Math.sin(q) * r * 0.85, r: R0 * (0.85 + 0.3 * hash(i)) };
    });
  bosh
    .map((b, i) => i)
    .sort((p, q) => bosh[p].y - bosh[q].y + 0.4 * (hash(p) - hash(q)))
    .forEach((id, k) => {
      bosh[id].a = 0.3 + 0.34 * (k / (N - 1));
    });
  bosh
    .map((b, i) => i)
    .sort((p, q) => bosh[p].x - bosh[q].x)
    .forEach((id, k) => {
      bosh[id].T = T[k];
    });
  const uB = Array.from({ length: N }, () => new THREE.Vector4(0, 9, 0, 0.1)),
    uS = new Float32Array(N).fill(1),
    R = o.rang || m.brend.suyuq,
    u = {
      uSdf: { value: sdf },
      uRc: { value: new THREE.Vector4(X(0), Y(TH), TW * K, TH * K) },
      uB: { value: uB },
      uS: { value: uS },
      uG: { value: 0 },
      uK: { value: 0.02 },
      uFl: { value: 0 },
      uBon: { value: 1 },
      uSw: { value: -9 },
      uCam: { value: new THREE.Vector3() },
      uInv: { value: new THREE.Matrix4() },
      uSh: { value: 1 },
      uGK: { value: -chuq * 1.05 + 0.01 },
      uZ: { value: 1.7 },
      uR: { value: v3(R) },
      uTo: { value: v3(aralash(R, "#000000", 0.5)) },
      uOc: { value: v3(R).multiplyScalar(1.45).addScalar(0.025) },
    };
  const kv = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: "varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,0.,1.); }",
      fragmentShader: `precision highp float; varying vec2 v;
    uniform sampler2D uSdf; uniform vec4 uRc,uB[${N}]; uniform float uS[${N}],uG,uK,uFl,uBon,uSw,uSh,uGK,uZ; uniform vec3 uCam,uR,uTo,uOc; uniform mat4 uInv; float gK;
    float smin(float a,float b,float k){ if(k<.001) return min(a,b); float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
    float harf(vec3 p){ vec2 t=(p.xy-uRc.xy)/uRc.zw, c=clamp(t,.004,.996); float d=texture2D(uSdf,c).r+length((t-c)*uRc.zw), l=smoothstep(0.,1.,clamp(uG*1.55-.55*t.x,0.,1.)); d+=(1.-l)*gK; vec2 w=vec2(d+.045,abs(p.z)-.05); return min(max(w.x,w.y),0.)+length(max(w,0.))-.045; }
    float tom(vec3 p){ float d=1e3; for(int i=0;i<${N};i++){ vec3 q=p-uB[i].xyz; float s=uS[i]; q.y/=s; q.xz*=sqrt(s); d=smin(d,(length(q)-uB[i].w)*min(s,1.),uK); } return d; }
    float mp(vec3 p){ float a=uBon>.5?tom(p):1e3, b=uG>.001?harf(p):1e3; return smin(a,b,min(uK,.25)*1.3); }
    float bx(vec2 p,vec2 c,vec2 s,float e){ vec2 d=s-abs(p-c); return smoothstep(0.,e,d.x)*smoothstep(0.,e,d.y); }
    vec3 env(vec3 r){ vec3 c=mix(uOc*.8+.04,vec3(.95),smoothstep(-.4,.8,r.y)); float f=step(0.,r.z); c+=vec3(1.7)*bx(r.xy,vec2(-.40,.62),vec2(.30,.20),.07)*f; c+=vec3(.9)*bx(r.xy,vec2(.74,.10),vec2(.07,.50),.06)*f; return c; }
    void main(){ gK=uGK; vec4 a=uInv*vec4(v,-1.,1.),b=uInv*vec4(v,1.,1.); vec3 ro=uCam, rd=normalize(b.xyz/b.w-a.xyz/a.w); float t=(uZ-ro.z)/rd.z, te=(-uZ-ro.z)/rd.z; vec3 p; bool hit=false;
      for(int i=0;i<64;i++){ p=ro+rd*t; float d=mp(p); if(d<.0018){hit=true;break;} t+=d*.93; if(t>te) break; }
      vec3 g=ro+rd*((-.6-ro.z)/rd.z); gK=uGK+.8; float sh=uSh*.30*(1.-smoothstep(-.12,.62,mp(vec3(g.xy+vec2(-.10,.30),-.12)))); gK=uGK;
      if(!hit){ gl_FragColor=vec4(uTo*.7,sh); return; }
      vec2 e=vec2(.0025,-.0025); vec3 n=normalize(e.xyy*mp(p+e.xyy)+e.yyx*mp(p+e.yyx)+e.yxy*mp(p+e.yxy)+e.xxx*mp(p+e.xxx));
      float nv=clamp(-dot(n,rd),0.,1.), fr=.05+.95*pow(1.-nv,4.); vec3 L=normalize(vec3(-.45,.75,.6)),r=reflect(rd,n); float df=.5+.5*dot(n,L);
      vec3 to=mix(uTo,uOc,df*df)+uOc*.5*pow(clamp(.5-.6*dot(n,L),0.,1.),1.6)*nv, c=mix(mix(uTo*1.3,uOc,df),to,clamp(1.-uG*1.6,0.,1.)), en=env(r); c+=en*fr*.55+max(en-vec3(.95),0.)*.62; c=mix(c,uR,uFl);
      c+=vec3(.60,.56,.50)*exp(-pow((p.x+p.y*.45-uSw)/.17,2.))*uFl; gl_FragColor=vec4(c,1.); }`,
    }),
  );
  kv.frustumCulled = false;
  kv.renderOrder = 5;
  S.add(kv);
  // logo rasm bo'lsa, oxirida asl ranglari chiqadi
  let asl;
  if (m.belgi.rasm) {
    asl = new THREE.Mesh(
      new THREE.PlaneGeometry(LW, LH),
      new THREE.MeshBasicMaterial({
        map: m.belgi.tex(null, 1600),
        transparent: true,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    asl.position.z = 0.096;
    asl.renderOrder = 6;
    S.add(asl);
  }
  // ---------- yakundagi mahsulot ----------
  let q, so, J;
  if (yak) {
    q = await m.bosh();
    S.add(q);
    so = dog(S, aralash(R, "#000000", 0.55));
    const by = q.userData.olcham.y;
    // mahsulot logotip bilan pastdagi yozuv orasiga sig'adi: uzun idish ham yozuvga tegmaydi
    if (m.tik) {
      const ust = -LH / 2 - 0.4,
        past = ky - (1375 - 960) * (9.8 / 1080),
        w = Math.min(6.4, (ust - past - 0.45) / by);
      J = { w, x: 0, y: Math.min(ust - (w * by) / 2, Math.max(past + 0.4 + (w * by) / 2, -5)) };
    } else J = { w: Math.min(5.4, (m.C.murojaat ? 4.3 : 5.1) / by), x: -LW / 2 - 3.4, y: m.C.murojaat ? 0.75 : 0.2 };
    const l = new THREE.DirectionalLight("#fff3e2", 1.9);
    l.position.set(-4, 7, 7);
    S.add(l);
  }
  function kadr(t) {
    fon(t);
    const s0 = yak ? E.back(seg(t, 0, 0.3), 1.4) : 1;
    cam.position.set(
      kx + 0.1 * Math.sin(t * 0.55),
      ky + 0.08 * Math.sin(t * 0.7 + 1),
      D * (yak ? 1 - 0.02 * seg(t, 1, 3.5) : lerp(m.tik ? 0.56 : 0.86, 1, E.io2(seg(t, 0.12, 0.95)))),
    );
    cam.lookAt(kx, ky, 0);
    cam.updateMatrixWorld();
    u.uCam.value.copy(cam.position);
    u.uInv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
    const yig = seg(t, 1.2, 1.9),
      tb = (1 - seg(t, 0.25, 0.5)) * 1;
    bosh.forEach((b, i) => {
      const w = 0.1 * Math.sin(t * 9 + i * 1.7) * tb,
        bx = b.x * (1 + w) * s0,
        by = 0.35 + b.y * (1 - w * 0.8) * s0 + 0.25 * Math.sin(seg(t, 0.1, 0.42) * Math.PI),
        f = seg(t, b.a, b.a + 0.62),
        pol = -1.6 + 0.3 * hash(i);
      let x = bx,
        y = by,
        z = b.z * s0,
        r = b.r * s0,
        s = 1;
      if (f > 0) {
        const f1 = 0.42;
        x = lerp(bx, b.T[0], E.sio(f));
        z = lerp(b.z, 0, E.o2(f));
        if (f < f1) {
          const k = f / f1;
          y = lerp(by, pol, k * k);
          s = 1 + 0.16 * k;
        } else {
          const k = (f - f1) / (1 - f1);
          y = lerp(pol, b.T[1], E.back(k, 2.3));
          s = 1 - 0.42 * Math.exp(-k * 9) + 0.12 * Math.sin(k * 9) * Math.exp(-k * 3);
        }
        r = lerp(b.r, 0.17, E.io2(f));
      }
      uB[i].set(x, y, z, Math.max(0.001, lerp(r, 0.085, E.io2(yig))));
      uS[i] = s;
    });
    u.uZ.value = t < 1.25 ? 1.75 : 0.5;
    u.uG.value = seg(t, 0.98, 1.78);
    u.uK.value = 0.02 + 0.55 * (1 - E.io2(seg(t, 0.3, 0.8))) + 0.2 * E.io2(seg(t, 0.85, 1.2)) * (1 - E.io2(seg(t, 1.45, 1.86)));
    u.uBon.value = t < 1.92 ? 1 : 0;
    u.uFl.value = E.io2(seg(t, 1.6, 1.95));
    u.uSw.value = lerp(-LW / 2 - 0.8, LW / 2 + 1.4, E.io2(seg(t, 1.98, 2.5)));
    u.uSh.value = 1 - 0.55 * seg(t, 1.7, 2.0);
    if (asl) asl.material.opacity = seg(t, 1.88, 2.08);
    if (yak) {
      const k = E.back(seg(t, 1.35, 1.95), 1.2),
        { w, x, y } = J;
      q.visible = so.visible = k > 0;
      q.scale.setScalar(Math.max(0.001, w * k));
      q.position.set(x, y - (1 - k) * 2 + 0.08 * Math.sin(t * 2.1), 0);
      q.rotation.set(0.12, -0.45 - 3.4 * (1 - E.o3(seg(t, 1.35, 2.4))) + 0.25 * Math.sin(t * 0.9), 0);
      so.position.set(x, y - (w * q.userData.olcham.y) / 2 - 0.35, -0.5);
      so.scale.set(w * 0.95, 0.9, 1);
      so.material.opacity = 0.4 * c01(k);
    }
  }
  const nota = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84],
    tovush = [
      [0.3, "chert", 0.35, { f: 1500 }],
      ...Array.from({ length: 18 }, (_, k) => [
        0.62 + k * 0.022,
        "tomchi",
        0.17,
        { m: nota[Math.floor(k / 2) % 10], p: -0.6 + (1.2 * k) / 17 },
      ]),
      ...Array.from({ length: 9 }, (_, k) => [1.05 + k * 0.075, "tomchi", 0.13, { m: 50 + k * 2.4, p: -0.5 + k * 0.12 }]),
      [1.9, "pop", 0.3, { f: 620 }],
      [2.0, "gup", 0.4],
      [2.02, "jarang", 0.08, { m: 86 }],
    ];
  if (yak) tovush.push([1.4, "vsh", 0.22, { d: 0.5, f0: 500, f1: 1900 }]);
  return { S, cam, kadr, tovush, musiqa: yak ? "yakun" : "kirish", yozuv: aralash(R, "#0b0716", 0.72), nur: "#ffffff" };
}
