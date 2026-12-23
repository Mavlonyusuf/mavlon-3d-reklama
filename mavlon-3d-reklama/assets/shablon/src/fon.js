// YORUG' STUDIYA FONI: brend rangidan olingan yumshoq gradient, ustida barg soyalari sekin suriladi. Tekis rang emas.
import * as THREE from "three";
import { canvasTex, hash, ekranFon, aralash, v3 } from "./asos.js";
let T;
const soya = () => {
  if (T) return T;
  T = canvasTex(1024, 1024, (g) => {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 1024, 1024);
    g.filter = "blur(9px)";
    g.fillStyle = g.strokeStyle = "#000";
    g.lineWidth = 7;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(-40, 120 + i * 200);
      g.bezierCurveTo(300, 40 + i * 220, 620, 260 + i * 180, 1070, 90 + i * 210);
      g.stroke();
    }
    for (let i = 0; i < 70; i++) {
      const s = 0.6 + 0.6 * hash(i + 9);
      g.save();
      g.translate(hash(i * 1.7) * 1024, hash(i * 3.1 + 2) * 1024);
      g.rotate(hash(i + 4) * 6.3);
      g.scale(s, s);
      g.beginPath();
      g.moveTo(0, -78);
      g.bezierCurveTo(40, -36, 34, 34, 0, 78);
      g.bezierCurveTo(-34, 34, -40, -36, 0, -78);
      g.fill();
      g.restore();
    }
  });
  T.wrapS = T.wrapT = THREE.MirroredRepeatWrapping;
  return T;
};
export function yorugFon(m, S, rang = m.brend.fon) {
  const q = (u) => ({ value: v3(aralash("#ffffff", rang, u)) }),
    u = { s: { value: soya() }, t: { value: 0 }, A: q(0.02), B: q(0.24), C: q(0.13) };
  ekranFon(
    S,
    m.P,
    `uniform sampler2D s; uniform float t; uniform vec3 A,B,C; vec3 rang(vec2 p){ float k=1./max(1.,P); vec3 c=mix(A,B,smoothstep(.1,2.1,length(p*vec2(1.,.85)-vec2(-.35,.35)))); c=mix(c,C,smoothstep(-.55,-.98,v.y)*.55);
    float g=1.-texture2D(s,p*.34+vec2(.50+t*.010+sin(t*.8)*.006,.42+cos(t*.7)*.007)).r, w=smoothstep(-1.9,.9,p.x*.7+p.y)*.6+.4; c*=mix(vec3(1.),mix(C,vec3(1.),.35),g*w); return c+vec3(.05,.045,.02)*smoothstep(.55,.0,abs(p.x*.55+p.y*.9-.35))*(1.-g); }`,
    u,
  );
  return (t) => {
    u.t.value = t;
  };
}
