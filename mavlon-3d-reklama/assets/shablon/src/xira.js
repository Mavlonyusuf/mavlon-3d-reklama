// HARAKAT XIRALIGI: bir kadr ichidagi bir necha lahza video kartaning o'zida qo'shiladi (chiziqli yorug'likda), ekran surati esa bir marta olinadi.
import * as THREE from "three";
export function xira(R) {
  const w = R.domElement.width,
    h = R.domElement.height,
    nusxa = new THREE.FramebufferTexture(w, h),
    jam = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }),
    cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    V = "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }";
  const qat = (map, kod, x = {}) => {
    const S = new THREE.Scene(),
      a = new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        uniforms: { m: { value: map }, k: { value: 1 } },
        vertexShader: V,
        fragmentShader: `varying vec2 v; uniform sampler2D m; uniform float k; void main(){ ${kod} }`,
        ...x,
      }),
      q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), a);
    q.frustumCulled = false;
    S.add(q);
    return { S, a };
  };
  const qosh = qat(nusxa, "gl_FragColor=vec4(pow(texture2D(m,v).rgb,vec3(2.2)),1.);", {
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    }),
    chiq = qat(jam.texture, "gl_FragColor=vec4(pow(texture2D(m,v).rgb*k,vec3(1./2.2)),1.);"),
    kich = document.createElement("canvas");
  kich.width = 108;
  kich.height = Math.round((108 * h) / w);
  const g = kich.getContext("2d", { willReadFrequently: true });
  const oqi = () => {
      g.drawImage(R.domElement, 0, 0, kich.width, kich.height);
      return g.getImageData(0, 0, kich.width, kich.height).data;
    },
    ol = () => {
      R.copyFramebufferToTexture(nusxa);
      R.setRenderTarget(jam);
      const c = R.autoClear;
      R.autoClear = false;
      R.render(qosh.S, cam);
      R.autoClear = c;
      R.setRenderTarget(null);
    };
  // chiz(t) sahnani chizadi. Avval ikki chekka lahza: farqi katta bo'lsa, orasidan ko'proq lahza olinadi
  return (chiz, t0, t1) => {
    R.setRenderTarget(jam);
    R.setClearColor(0, 0);
    R.clear();
    R.setRenderTarget(null);
    chiz(t0);
    ol();
    const a = oqi();
    chiz(t1);
    ol();
    const b = oqi(),
      f = [];
    for (let i = 0; i < a.length; i += 4)
      f.push(Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])));
    f.sort((x, y) => x - y);
    const s = f[Math.floor(f.length * 0.995)],
      K = s < 5 ? 3 : s < 16 ? 5 : s < 50 ? 9 : 17;
    for (let i = 1; i < K - 1; i++) {
      chiz(t0 + ((t1 - t0) * i) / (K - 1));
      ol();
    }
    chiq.a.uniforms.k.value = 1 / K;
    R.render(chiq.S, cam);
    return K;
  };
}
