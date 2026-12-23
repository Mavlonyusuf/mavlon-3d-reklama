// Studiya yorug'ligi: katta yumshoq chiroqlar (softbox). Suratdagi HDR o'rniga: yaltiroq buyumda shtativ yoki xona ko'rinib qolmaydi.
import * as THREE from "three";
export function studiya(R, tur = "oq", chap = "#dfe6ff", ong = "#ffedc8") {
  const s = new THREE.Scene(),
    qut = new THREE.Mesh(
      new THREE.SphereGeometry(20, 48, 32),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        uniforms: {
          a: { value: new THREE.Color(tur === "oq" ? "#55524f" : "#0b0a0c") },
          b: { value: new THREE.Color(tur === "oq" ? "#c4c0bd" : "#1b181d") },
        },
        vertexShader:
          "varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: "varying vec3 v; uniform vec3 a,b; void main(){ gl_FragColor=vec4(mix(a,b,smoothstep(-.6,.8,v.y)),1.); }",
      }),
    );
  s.add(qut);
  const ch = (x, y, z, w, h, k, c = "#ffffff") => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { c: { value: new THREE.Color(c).multiplyScalar(k * 1.25) } },
        vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader:
          "varying vec2 v; uniform vec3 c; void main(){ vec2 e=smoothstep(vec2(0.),vec2(.34,.22),min(v,1.-v)); gl_FragColor=vec4(c*e.x*e.y,1.); }",
      }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  if (tur === "oq") {
    ch(0, 11, 2, 13, 8, 7);
    ch(-12, 5, 6, 5, 11, 5, "#fff3e2");
    ch(12, 4, 3, 3, 12, 2.6, "#f3f0f4");
    ch(3, 3, 14, 7, 3, 1.6);
    ch(0, 2, -13, 16, 3, 0.9, "#eeeaf0");
  } else {
    ch(0, 12, -2, 15, 4.4, 20);
    ch(-13, 3, -4, 4, 15, 21, chap);
    ch(13, 3, -4, 4, 15, 18, ong);
    ch(-5, 7, 10, 7, 2.6, 7);
    ch(9, 1, 9, 1.2, 9, 4, ong);
  }
  const t = new THREE.PMREMGenerator(R).fromScene(s, 0.012, 0.1, 60);
  return t.texture;
}
