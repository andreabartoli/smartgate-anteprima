import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// Un solo vocabolario per tutto il sito: le tessere (le informazioni) e la porta (SmartGate).
const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const caso = seme => () => (seme = (seme * 16807) % 2147483647) / 2147483647;
const GRIGIO = new T.Color('#5d6470'), BLU = new T.Color('#12314c'), VIVO = new T.Color('#3fc5e8').multiplyScalar(1.5), AMBRA = new T.Color('#ffb04a').multiplyScalar(1.7);
const q = new T.Color(), SU = new T.Vector3(0, 1, 0), v = new T.Vector3(), w = new T.Vector3();
// Tavolozza comune: acciaio a terra, blu pieno che schiarisce, ghiaccio per le accensioni (tenuto basso: le tessere non devono abbagliare)
const TERRA = new T.Color('#8a98ad'), BASSO = new T.Color('#1f55ad'), ALTO = new T.Color('#3fb6ea'), GHIACCIO = new T.Color('#d2f5ff').multiplyScalar(1.1), q2 = new T.Color();

// Particelle: puntini luminosi che si sommano allo sfondo. Una sola immagine per tutte le scene
let granello;
function polvere(s, N, misura = 0.16) {
  if (!granello) {
    const tela = document.createElement('canvas'); tela.width = tela.height = 64; const dis = tela.getContext('2d'), sf = dis.createRadialGradient(32, 32, 0, 32, 32, 32);
    sf.addColorStop(0, '#fff'); sf.addColorStop(0.35, 'rgba(255,255,255,.55)'); sf.addColorStop(1, 'rgba(255,255,255,0)'); dis.fillStyle = sf; dis.fillRect(0, 0, 64, 64); granello = tela;
  }
  const p = new Float32Array(N * 3), c = new Float32Array(N * 3), g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
  const o = new T.Points(g, new T.PointsMaterial({ size: misura, map: new T.CanvasTexture(granello), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); o.frustumCulled = false; s.add(o);
  return {
    metti(i, x, y, z, l, ambra) { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; c[i * 3] = (ambra ? 1 : 0.3) * l; c[i * 3 + 1] = (ambra ? 0.62 : 0.8) * l; c[i * 3 + 2] = (ambra ? 0.2 : 1) * l; },
    fine() { g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; }
  };
}

function tessere(s, N) {
  const m = new T.InstancedMesh(new RoundedBoxGeometry(0.54, 0.055, 0.36, 3, 0.026), new T.MeshStandardMaterial({ roughness: 0.38, metalness: 0.15 }), N);
  m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; s.add(m);
  const o = new T.Object3D();
  return {
    o, metti(i, colore) { o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, colore); },
    fine() { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  };
}

function porta(R, H, raggio = 0.035, B = -0.6, forza = 1) {
  const g = new T.Group(), pts = [];
  pts.push(new T.Vector3(0, B, R), new T.Vector3(0, H * 0.4, R));
  for (let i = 0; i <= 28; i++) { const a = Math.PI * i / 28; pts.push(new T.Vector3(0, H + Math.sin(a) * R, Math.cos(a) * R)); }
  pts.push(new T.Vector3(0, H * 0.4, -R), new T.Vector3(0, B, -R));
  const tubo = (p, r, mat) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'centripetal'), 160, r, 12), mat);
  g.add(tubo(pts, raggio, new T.MeshBasicMaterial({ color: new T.Color('#7fe0fa').multiplyScalar(1.7) })));
  g.add(tubo(pts.map(p => new T.Vector3(0, p.y + (p.y > H ? R * 0.074 : 0), p.z * 1.085)), raggio * 2.1, new T.MeshStandardMaterial({ color: '#1a2b44', metalness: 0.8, roughness: 0.3 })));
  const sh = new T.Shape();
  sh.moveTo(-R, B); sh.lineTo(-R, H); sh.absarc(0, H, R, Math.PI, 0, true); sh.lineTo(R, B);
  const velo = new T.Mesh(new T.ShapeGeometry(sh, 40), new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 }, R: { value: R }, H: { value: H }, B: { value: B }, F: { value: forza } },
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p;uniform float t,R,H,B,F;void main(){float d=length(vec2(p.x,max(p.y-H,0.)))/R;float o=.5+.5*sin(p.y*7.-t*1.6+sin(p.x*3.+t)*.8);float a=.05+.20*pow(d,4.)+.045*o;a*=F*smoothstep(B,B+.45*(H-B),p.y);gl_FragColor=vec4(.25,.78,.95,a);}'
  }));
  velo.rotation.y = Math.PI / 2; g.add(velo); g.velo = velo.material.uniforms.t;
  return g;
}

const SCENE = {
  // Home: il disordine attraversa la porta ed esce in file ordinate. La porta sta sotto il titolo, al centro
  porta(s) {
    const g = porta(1.75, 1.35); s.add(g); const CHIARO = BLU.clone().lerp(VIVO, 0.2);
    const CO = 34, LA = 7, N = CO * LA, L = 24, dx = L / CO, m = tessere(s, N), rnd = caso(77), d = [];
    for (let i = 0; i < N; i++) d.push({ c: i % CO, l: Math.floor(i / CO), jx: (rnd() - 0.5) * 1.5, y: rnd() * 2.5 - 0.35, z: (rnd() - 0.5) * 6.4, a: rnd() * 6, b: rnd() * 6, k: rnd() * 6, f: 0.3 + rnd() * 0.7, att: rnd() < 0.13 });
    const NP = 240, pv = polvere(s, NP), pd = []; for (let i = 0; i < NP; i++) pd.push({ k: rnd(), y: rnd() * 2.4 - 0.3, z: (rnd() - 0.5) * 5.5, vel: 0.03 + rnd() * 0.04, g: rnd() * 6.283 });
    return {
      luce: [0.5, 1.6, 0, 60], guarda: [0, 1.15, 0], off: W => W < 800 ? [-0.06, -0.3] : [-0.04, -0.275], fov: W => W < 800 ? 50 : 34,
      camera: (W, x, y) => W < 800 ? [6.6 + x * 1.6, 3.2 - y * 0.8, 13.5] : [9.6 + x * 1.6, 4.6 - y * 0.8, 13.4],
      passo(t) {
        for (let i = 0; i < N; i++) {
          const e = d[i], x0 = ((e.c * dx + t * 0.55) % L) - L / 2, b = ss(-0.5, 1.5, x0), u = 1 - b, st = ss(-5, -0.2, x0);
          m.o.position.set(x0 + e.jx * u, e.y * u * (1 - 0.35 * st) - 0.42 * b + Math.sin(t * e.f + e.k) * 0.12 * u, e.z * u * (1 - 0.55 * st) + (e.l - 3) * 0.46 * b);
          m.o.rotation.set((e.a + t * 0.16 * e.f) * u, (e.k + t * 0.1) * u, (e.b + t * 0.13 * e.f) * u);
          m.o.scale.setScalar(Math.max(0.001, ss(0, 1.2, L / 2 - Math.abs(x0))));
          m.metti(i, q.copy(GRIGIO).lerp(e.att ? VIVO : q2.copy(BLU).lerp(BASSO, 0.5).lerp(ALTO, e.l / 6 * 0.3), b).lerp(VIVO, 0.22 * Math.exp(-Math.pow(x0 - 0.6, 2) * 1.5)));
        }
        // le particelle seguono lo stesso viaggio: sparse, strette nella porta, poi basse sulle file
        for (let i = 0; i < NP; i++) {
          const e = pd[i], x = ((t * e.vel + e.k) % 1) * 18 - 9, st = ss(-5, 0, x), fu = ss(0, 4, x);
          pv.metti(i, x, (e.y * (1 - 0.6 * st) + 0.9 * st) * (1 - 0.75 * fu) + Math.sin(t * 0.8 + e.g) * 0.1, e.z * (1 - 0.75 * st) * (1 + 0.5 * fu) + Math.cos(t * 0.7 + e.g) * 0.1, (0.16 + 0.7 * Math.exp(-x * x / 5)) * ss(0, 1.5, 9 - Math.abs(x)));
        }
        pv.fine(); m.fine(); g.velo.value = t;
      }
    };
  },

  // Company brain: le tessere arrivano da fuori e compongono una memoria; ogni domanda la attraversa come un'onda
  nucleo(s) {
    const N = 330, m = tessere(s, N), rnd = caso(19), d = [], onde = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + 0.5) / N, a = i * 2.39996, r = Math.sqrt(1 - y * y);
      d.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, k: rnd(), g: rnd() * 6, f: 0.6 + rnd(), lato: rnd() - 0.5 });
    }
    const cuore = new T.Mesh(new T.IcosahedronGeometry(0.5, 4), new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);f=max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
      fragmentShader: 'varying float f;void main(){gl_FragColor=vec4(vec3(.35,.9,1.15)*(.5+1.1*pow(f,4.)),pow(f,2.2));}'
    })); s.add(cuore);
    const NP = 220, pv = polvere(s, NP, 0.13), pd = []; for (let i = 0; i < NP; i++) pd.push({ a: rnd() * 6.283, r: 2.5 + rnd() * 2.3, y: (rnd() - 0.5) * 4.4, vel: (0.04 + rnd() * 0.09) * (rnd() < 0.5 ? -1 : 1), g: rnd() * 6.283 });
    let ora = 0, prossima = 0;
    const lancia = () => { const a = rnd() * 6.28, y = rnd() * 1.2 - 0.6, r = Math.sqrt(1 - y * y); onde.push({ t: ora, x: Math.cos(a) * r, y, z: Math.sin(a) * r }); if (onde.length > 3) onde.shift(); };
    addEventListener('sg:domanda', () => { lancia(); prossima = ora + 4; });
    return {
      luce: [0, 0, 0, 34], guarda: [0, 0, 0], off: W => [0, W < 800 ? -0.27 : -0.34], fov: W => W < 800 ? 46 : 34,
      camera: (W, x, y) => [x * 2.4, 0.9 - y * 1.6, W < 800 ? 12.6 : 15],
      passo(t) {
        ora = t; if (t > prossima) { lancia(); prossima = t + 3.6; }
        const co = Math.cos(t * 0.12), si = Math.sin(t * 0.12);
        for (let i = 0; i < N; i++) {
          const e = d[i], f = (t * 0.035 + e.k) % 1, arr = ss(0, 0.3, f), via = 1 - ss(0.95, 1, f), u = 1 - arr;
          v.set(e.x * co - e.z * si, e.y, e.x * si + e.z * co);
          const R = 2.05 + 0.05 * Math.sin(t * 0.9 + e.g);
          m.o.position.copy(v).multiplyScalar(R + u * 4.2); m.o.position.x -= u * u * 2.5; m.o.position.y += u * Math.sin(e.g + t * 0.3) * 1.1;
          m.o.quaternion.setFromUnitVectors(SU, v); m.o.rotateY(e.g); if (u > 0.001) { m.o.rotateX(u * e.f * 5); m.o.rotateZ(u * e.lato * 7); }
          m.o.scale.setScalar(Math.max(0.001, 0.66 * ss(0, 0.06, f) * via));
          let l = 0; for (const n of onde) { const a = Math.acos(Math.max(-1, Math.min(1, n.x * v.x + n.y * v.y + n.z * v.z))) - (t - n.t) * 1.15; l = Math.max(l, Math.exp(-a * a * 16) * (1 - ss(2, 3.1, t - n.t))); }
          m.metti(i, q.copy(GRIGIO).lerp(q2.copy(BLU).lerp(BASSO, 0.45 + 0.3 * v.y), arr).lerp(VIVO, l * arr));
        }
        for (let i = 0; i < NP; i++) { const e = pd[i], a = e.a + t * e.vel; pv.metti(i, Math.cos(a) * e.r, e.y + Math.sin(t * 0.5 + e.g) * 0.2, Math.sin(a) * e.r, 0.16 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.3 + e.g * 3))); }
        pv.fine(); m.fine(); cuore.scale.setScalar(1 + 0.05 * Math.sin(t * 1.7));
      }
    };
  },

  // Formazione: un gradino alla volta, fino alla porta
  scala(s) {
    const G = 8, Z = 6, M = 12, N = G * Z * 2 + M, m = tessere(s, N), rnd = caso(5), d = [];
    for (let i = 0; i < M; i++) d.push({ k: i / M, z: (Math.floor(rnd() * Z) - (Z - 1) / 2) * 0.42 });
    const PX = 0.94, PY = 0.44, gx = i => (i - (G - 1) / 2) * PX, gy = i => i * PY - 1.5;
    const g = porta(0.95, 0.75, 0.026, 0); g.position.set(gx(G - 1) + 0.35, gy(G - 1) + 0.03, 0); s.add(g);
    const acc = new Float32Array(G);
    return {
      luce: [gx(G - 1) - 0.6, gy(G - 1) + 1.3, 0.6, 46], guarda: [0.2, 0.7, 0], off: W => W < 800 ? [0.12, -0.25] : [0.02, -0.33], fov: W => W < 800 ? 50 : 34,
      camera: (W, x, y) => [-3.4 + x * 1.6, 3.4 - y * 0.8, W < 800 ? (W > 600 ? 13.5 : 16) : 14],
      passo(t, dt) {
        for (let i = 0; i < G; i++) acc[i] *= Math.pow(0.965, dt * 60);
        for (let i = 0; i < M; i++) {
          const e = d[i], p = ((t * 0.055 + e.k) % 1) * (G + 0.6) - 0.6, a = Math.floor(p), f = p - a, h = ss(0.35, 1, f);
          if (a >= 0 && a < G && f < 0.12) acc[a] = 1;
          const x = gx(a) + PX * h, y = gy(Math.max(a, -0.2)) + PY * h + Math.sin(h * Math.PI) * 0.42 + 0.1, u = p / G;
          m.o.position.set(x, y, e.z * (1 - ss(0.7, 0.95, u))); m.o.rotation.set(0, 0, -Math.PI * h);
          m.o.scale.setScalar(Math.max(0.001, 1.12 * ss(-0.6, 0, p) * (1 - ss(G - 0.75, G - 0.35, p))));
          m.metti(i, q.copy(GRIGIO).lerp(VIVO, ss(0.05, 0.75, u)));
        }
        for (let i = 0; i < G; i++) for (let k = 0; k < Z * 2; k++) {
          m.o.position.set(gx(i) + (k % 2 - 0.5) * 0.46, gy(i), (Math.floor(k / 2) - (Z - 1) / 2) * 0.42 * (1 + 0)); m.o.rotation.set(0, 0, 0); m.o.scale.set(0.8, 1.7, 1.08);
          m.metti(M + i * Z * 2 + k, q.copy(BLU).lerp(VIVO, acc[i] * (0.14 + 0.5 * i / G)));
        }
        m.fine(); g.velo.value = t;
      }
    };
  },

  // Formazione: il gruppo si costruisce la porta da solo. Le tessere sparse a terra salgono una alla volta
  // e compongono l'arco; quando è chiuso si accende, poi torna a terra e ricomincia.
  arco(s) {
    const R = 1.55, H = 1.2, B = -0.9, FILE = 3, PASSO = 0.43, LG = H - B, TOT = 2 * LG + Math.PI * R, PER = Math.floor(TOT / PASSO), N = PER * FILE;
    const m = tessere(s, N), rnd = caso(11), d = [], X = new T.Vector3(1, 0, 0), tg = new T.Vector3(), nr = new T.Vector3(), base = new T.Matrix4(), qa = new T.Quaternion();
    for (let i = 0; i < PER; i++) {
      const l = (i + 0.5) / PER * TOT; let y, z;
      if (l < LG) { y = B + l; z = R; tg.set(0, 1, 0); }
      else if (l < LG + Math.PI * R) { const a = (l - LG) / R; y = H + Math.sin(a) * R; z = Math.cos(a) * R; tg.set(0, Math.cos(a), -Math.sin(a)); }
      else { y = H - (l - LG - Math.PI * R); z = -R; tg.set(0, -1, 0); }
      nr.crossVectors(X, tg); base.makeBasis(tg, nr, X);
      for (let k = 0; k < FILE; k++) {
        const a = rnd() * 6.283, r = 2.2 + rnd() * 3.6;
        d.push({ p: new T.Vector3((k - (FILE - 1) / 2) * 0.27, y, z), q: new T.Quaternion().setFromRotationMatrix(base), u: l / TOT,
          p0: new T.Vector3(Math.cos(a) * r * 0.75 + 0.8, B + 0.03 + rnd() * 0.02, Math.sin(a) * r), q0: new T.Quaternion().setFromAxisAngle(SU, rnd() * 6.283),
          // si parte dai due piedi e ci si incontra in chiave
          rit: Math.min(l, TOT - l) / (TOT / 2) * 7.6 + rnd() * 0.5, giu: rnd() * 0.9 });
      }
    }
    const g = porta(R - 0.11, H, 0.028, B, 1); g.children[1].visible = false; g.children[0].material.transparent = true; s.add(g);
    const forza = g.children[2].material.uniforms.F, CICLO = 18;
    // colori: acciaio chiaro a terra, blu pieno ai piedi dell'arco che schiarisce verso la chiave, ghiaccio quando si accende
    // particelle: pulviscolo che sale da terra, scintille dove una tessera si posa, e una corrente che esce dall'arco acceso
    const NP = 300, pp = new Float32Array(NP * 3), pc = new Float32Array(NP * 3), ps = [];
    for (let i = 0; i < NP; i++) {
      const e = d[Math.floor(rnd() * N)], amb = i % 3 === 0;
      ps.push({ x: amb ? (rnd() - 0.5) * 7 : e.p.x + (rnd() - 0.5) * 0.5, y: amb ? B + rnd() * 0.4 : e.p.y, z: amb ? (rnd() - 0.5) * 11 : e.p.z + (rnd() - 0.5) * 0.2, k: rnd(), v: 0.05 + rnd() * 0.09, g: rnd() * 6.283, amb, rit: e.rit });
    }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('color', new T.BufferAttribute(pc, 3));
    const tela = document.createElement('canvas'); tela.width = tela.height = 64; const dis = tela.getContext('2d'), sf = dis.createRadialGradient(32, 32, 0, 32, 32, 32);
    sf.addColorStop(0, '#fff'); sf.addColorStop(0.35, 'rgba(255,255,255,.55)'); sf.addColorStop(1, 'rgba(255,255,255,0)'); dis.fillStyle = sf; dis.fillRect(0, 0, 64, 64);
    const punti = new T.Points(pg, new T.PointsMaterial({ size: 0.17, map: new T.CanvasTexture(tela), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); punti.frustumCulled = false; s.add(punti);
    return {
      nebbia: [15, 34], luce: [1.4, 1.4, 0, 70], guarda: [0, 1, 0], off: W => W < 800 ? [0, -0.3] : [0, -0.305], fov: W => W < 800 ? 50 : 34,
      camera: (W, x, y) => { const k = W < 800 ? 1.18 : 1; return [14.6 * k, (3.7 - y * 0.8) * k, (5.2 + x * 2.6) * k]; },
      passo(t) {
        const c = fermo ? 11.5 : (t - 20) % CICLO, acc = ss(9.3, 10.4, c) * (1 - ss(13.4, 14.2, c)), onda = ((c - 9.3) * 0.42) % 1;
        for (let i = 0; i < N; i++) {
          const e = d[i], f = ss(0, 1, (c - e.rit) / 1.5) * (1 - ss(0, 1, (c - 14 - e.giu) / 1.6)), du = Math.abs(e.u - onda);
          m.o.position.lerpVectors(e.p0, e.p, f); m.o.position.y += Math.sin(f * Math.PI) * 1.3;
          m.o.quaternion.slerpQuaternions(e.q0, e.q, f); if (f > 0.001 && f < 0.999) m.o.rotateX(Math.sin(f * Math.PI) * 1.4);
          m.o.scale.setScalar(0.74);
          m.metti(i, q.copy(TERRA).lerp(q2.copy(BASSO).lerp(ALTO, (e.p.y - B) / (H + R - B)), f).lerp(VIVO, Math.max(Math.sin(f * Math.PI) * 0.28, acc * 0.12)).lerp(GHIACCIO, acc * (0.03 + 0.42 * Math.exp(-du * du * 90))));
        }
        for (let i = 0; i < NP; i++) {
          const e = ps[i], l = (t * e.v + e.k) % 1, posa = c < 9.5 ? Math.exp(-Math.pow(c - e.rit - 1.5, 2) * 3) : 0;
          const lum = Math.sin(l * Math.PI) * (e.amb ? 0.3 + 0.25 * acc : Math.max(acc, posa));
          pp[i * 3] = e.x + Math.sin(t * 0.7 + e.g) * 0.18 + (e.amb ? 0 : l * 1.1); pp[i * 3 + 1] = e.y + l * (e.amb ? 2.6 : 1.7); pp[i * 3 + 2] = e.z + Math.cos(t * 0.6 + e.g) * 0.18;
          pc[i * 3] = 0.3 * lum; pc[i * 3 + 1] = 0.8 * lum; pc[i * 3 + 2] = lum;
        }
        pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
        m.fine(); g.children[0].material.opacity = acc; g.children[0].visible = acc > 0.01; forza.value = acc; g.velo.value = t;
      }
    };
  },

  // Agente: un campo di dati sotto sorveglianza; l'anomalia si accende e torna a posto
  guardia(s) {
    const CO = 34, RI = 15, N = CO * RI, m = tessere(s, N), amb = new Float32Array(N), rnd = caso(31); let att = -1, desc = 0;
    addEventListener('sg:agente', e => {
      if (e.detail === 'av') { att = Math.floor(10 + rnd() * 2) * CO + Math.floor(11 + rnd() * 12); amb[att] = 1; }
      else if (e.detail === 'ok') att = -1;
    });
    const NP = 200, NA = 30, pv = polvere(s, NP + NA, 0.14), pd = []; for (let i = 0; i < NP + NA; i++) pd.push({ z: (rnd() - 0.5) * RI * 0.56, d: rnd() * 3.2, k: rnd(), vel: 0.25 + rnd() * 0.3, g: rnd() * 6.283 });
    return {
      luce: [0, 2.4, 0, 22], guarda: [0, 0.2, 0], off: () => [0, -0.2], fov: W => W < 800 ? 52 : 34,
      camera: (W, x, y) => [x * 1.4, 3.3 - y * 0.5, 11],
      passo(t, dt) {
        const onda = ((t * 2.1) % 30) - 15;
        for (let i = 0; i < N; i++) {
          const c = i % CO, r = Math.floor(i / CO), x = (c - (CO - 1) / 2) * 0.68, z = (r - RI / 2) * 0.56 + 0.5, dd = x - onda + z * 0.25, l = dd < 0 ? Math.exp(dd * 1.1) : Math.exp(-dd * dd * 14);
          if (i !== att) amb[i] *= Math.pow(0.97, dt * 60);
          m.o.position.set(x, -1.1 + 0.05 * Math.sin(t * 0.8 + x * 0.7 + z) + amb[i] * (0.42 + 0.06 * Math.sin(t * 4)), z); m.o.rotation.set(0, 0, 0); m.o.scale.setScalar(1 + amb[i] * 0.25);
          m.metti(i, q.copy(BLU).lerp(BASSO, 0.22).lerp(VIVO, l * 0.55).lerp(AMBRA, amb[i]));
        }
        // una scia sale dietro l'onda del controllo; sopra l'anomalia, una colonna ambrata
        for (let i = 0; i < NP; i++) { const e = pd[i]; pv.metti(i, onda - e.d - e.z * 0.25, -1.02 + e.d * 0.3 + Math.sin(t + e.g) * 0.04, e.z + 0.5, Math.exp(-e.d * 0.9) * 0.55); }
        const ax = att < 0 ? 0 : (att % CO - (CO - 1) / 2) * 0.68, az = att < 0 ? 0 : (Math.floor(att / CO) - RI / 2) * 0.56 + 0.5;
        for (let i = NP; i < NP + NA; i++) { const e = pd[i], l = (t * e.vel + e.k) % 1; pv.metti(i, ax + Math.sin(e.g) * 0.22, -0.6 + l * 1.7, az + Math.cos(e.g) * 0.22, att < 0 ? 0 : Math.sin(l * Math.PI) * 0.8, true); }
        pv.fine(); m.fine();
      }
    };
  },

  // Fabrizio: lo stesso ordine, prima ingarbugliato e poi dritto. Segue il comando Oggi / Dopo
  linea(s) {
    const N = 150, ST = 7, m = tessere(s, N), archi = []; const gia = document.querySelector('#passi.dopo') ? 1 : 0; let meta = gia, k = gia, fase = 0, prima = null;
    for (let i = 0; i < ST; i++) { const g = porta(0.72, 0.6, 0.03, -0.1); s.add(g); archi.push(g); }
    addEventListener('sg:dopo', e => { meta = e.detail ? 1 : 0; });
    const punto = (u, o) => {
      const a = u * Math.PI * 2, j = 1 - k, bordo = ss(0, 0.1, u) * ss(0, 0.1, 1 - u) * j;
      return o.set((u - 0.5) * 12 + Math.sin(a * 5) * 1.15 * bordo, Math.sin(a * 4 + 1) * 0.85 * bordo + Math.sin(a * 9) * 0.22 * bordo, Math.cos(a * 5) * 1.35 * bordo);
    };
    return {
      luce: [0, 2, 1.5, 60], guarda: [0, 0, 0], off: () => [0, 0], fov: () => 34,
      camera: (W, x, y) => [-2.4 + x * 2, 5.2 - y, 11.2],
      passo(t) {
        const dt = prima === null ? 0 : Math.min(0.1, t - prima); prima = t; k += (meta - k) * (fermo ? 1 : 1 - Math.exp(-dt * 2.2)); fase += dt * (0.014 + 0.03 * k);
        for (let i = 0; i < N; i++) {
          const u = (i / N + fase) % 1; punto(u, v); punto(Math.min(1, u + 0.004), w);
          m.o.position.copy(v); m.o.rotation.set(0, 0, 0); w.sub(v); const l = w.length() || 1;
          m.o.rotation.set(Math.sin(u * 40) * 0.7 * (1 - k), -Math.atan2(w.z, w.x), Math.asin(Math.max(-1, Math.min(1, w.y / l))), 'YZX');
          m.o.scale.setScalar(Math.max(0.001, (0.95 + 0.25 * k) * ss(0, 0.05, u) * ss(0, 0.05, 1 - u))); m.o.scale.x *= 0.62; m.o.scale.z *= 1 + 0.7 * k;
          m.metti(i, q.copy(GRIGIO).lerp(i % 7 === 0 ? VIVO : BLU, 0.12 + 0.88 * k));
        }
        archi.forEach((g, i) => {
          const u = (i + 0.5) / ST, resta = i % 3 === 0; punto(u, v); punto(u + 0.004, w); w.sub(v);
          g.position.copy(v); g.rotation.y = -Math.atan2(w.z, w.x); g.scale.setScalar(Math.max(0.001, resta ? 0.8 + 0.5 * k : 0.8 * (1 - ss(0, 0.6, k)))); g.visible = resta || k < 0.6; g.velo.value = t + i;
        });
        m.fine();
      }
    };
  },

  // Ritratti: un anello di tessere gira attorno alla persona (fusione «screen», quindi fondo nero)
  orbita(s, cv) {
    const N = 64, m = tessere(s, N), rnd = caso(cv.dataset.seme | 0 || 9), d = [], verso = cv.dataset.verso === '-1' ? -1 : 1;
    for (let i = 0; i < N; i++) d.push({ a: i / N * 6.283 + rnd() * 0.06, r: 2.42 + (i % 3) * 0.3, y: (rnd() - 0.5) * 0.22, g: rnd() * 6, att: rnd() < 0.2 });
    return {
      fondo: '#000000', bloom: 0.28, luce: [0, 0.6, 3, 16], guarda: [0, 0, 0], off: () => [0, -0.2], fov: () => 34,
      camera: (W, x, y) => [x * 1.2, 1.9 - y * 0.8, 9.4],
      passo(t) {
        for (let i = 0; i < N; i++) {
          const e = d[i], a = e.a + t * 0.16 * verso * (1.15 - (i % 3) * 0.12), z = Math.sin(a), x = Math.cos(a);
          m.o.position.set(x * e.r, e.y + x * 0.42 * verso + Math.sin(t * 0.7 + e.g) * 0.05, z * e.r); m.o.rotation.set(0.25 * Math.sin(t * 0.4 + e.g), -a + Math.PI / 2, 0.12);
          // dietro la persona le tessere si spengono
          const l = Math.max(ss(-0.1, 0.45, z), ss(0.78, 0.98, Math.abs(x)) * 0.8);
          m.o.scale.setScalar(Math.max(0.001, 0.74 * l)); m.metti(i, q.copy(BLU).lerp(VIVO, e.att ? 1 : 0.1));
        }
        m.fine();
      }
    };
  },

  // Chiusura di ogni pagina: la stessa porta, vista di fronte, con la strada già pronta
  soglia(s) {
    const g = porta(3.1, 1.5, 0.03, -1.3, 0.42); g.rotation.y = Math.PI / 2; s.add(g);
    const CO = 9, RI = 30, N = CO * RI, m = tessere(s, N), rnd = caso(3), att = []; for (let i = 0; i < N; i++) att.push(rnd() < 0.1);
    const PZ = 0.56, L = RI * PZ;
    const NP = 160, pv = polvere(s, NP, 0.13), pd = []; for (let i = 0; i < NP; i++) pd.push({ x: (rnd() - 0.5) * 8, y: -1.2 + rnd() * 4.6, k: rnd(), vel: 0.02 + rnd() * 0.03, g: rnd() * 6.283 });
    return {
      luce: [0, 0, 1, 26], guarda: [0, 1.75, 0], off: () => [0, 0], fov: W => W < 800 ? 60 : 36,
      camera: (W, x, y) => [x * 1.8, 1.6 - y * 0.6, W < 800 ? 10.5 : 12.4],
      misura(W, H) { g.scale.z = W < 800 ? Math.min(1, W / H * 1.75) : Math.min(1.8, W / H * 0.86); },
      passo(t) {
        for (let i = 0; i < N; i++) {
          const c = i % CO, z = 9.5 - ((Math.floor(i / CO) * PZ + t * 0.5) % L), b = ss(-0.3, 1.6, z), riga = Math.abs(c - 4);
          m.o.position.set((c - 4) * 0.64 * (W0 < 800 ? 0.62 : 1), -1.3, z); m.o.rotation.set(0, 0, 0); m.o.scale.setScalar(Math.max(0.001, ss(-6.5, -3, z) * ss(0, 1, 9.5 - z) * (1 - riga * 0.05)));
          m.metti(i, q.copy(VIVO).lerp(q2.copy(BLU).lerp(BASSO, 0.35), att[i] ? 0.1 : 0.45 + 0.55 * b));
        }
        for (let i = 0; i < NP; i++) { const e = pd[i], l = (t * e.vel + e.k) % 1; pv.metti(i, e.x + Math.sin(t * 0.4 + e.g) * 0.2, e.y + Math.sin(t * 0.3 + e.g * 2) * 0.15, l * 15 - 6, Math.sin(l * Math.PI) * (0.14 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.1 + e.g * 3)))); }
        pv.fine(); m.fine(); g.velo.value = t;
      }
    };
  }
};
let W0 = innerWidth; addEventListener('resize', () => { W0 = innerWidth; });

// quanto risparmiare sui PC lenti: si ricorda passando da una pagina all'altra
let LIV = 0; try { LIV = +sessionStorage.getItem('sg-liv') || 0; } catch (e) { /* memoria non disponibile */ }

let mx = 0, my = 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

function avvia(cv) {
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, cv.dataset.scena === 'porta' ? 1.75 : 1.5));
  const s = new T.Scene(), S = SCENE[cv.dataset.scena](s, cv), fondo = S.fondo || '#04070d';
  s.background = new T.Color(fondo); s.fog = new T.Fog(fondo, ...(S.nebbia || [10, 23]));
  const c = new T.PerspectiveCamera(34, 1, 0.1, 60);
  s.add(new T.HemisphereLight('#9fc4e8', '#05080f', 0.9));
  const l = new T.DirectionalLight('#ffffff', 1.5); l.position.set(-4, 8, 6); s.add(l);
  const luce = new T.PointLight('#3fc5e8', S.luce[3], 11, 1.7); luce.position.set(S.luce[0], S.luce[1], S.luce[2]); s.add(luce);
  const comp = new EffectComposer(r);
  comp.addPass(new RenderPass(s, c));
  comp.addPass(new UnrealBloomPass(new T.Vector2(2, 2), S.bloom || 0.55, 0.55, 0.72));
  comp.addPass(new OutputPass());
  let W = 0, H = 0, cx = 0, cy = 0, vis = true, tp = null, livello = 0;
  const misura = () => {
    W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return;
    r.setSize(W, H, false); comp.setSize(W, H); c.aspect = W / H; c.fov = S.fov(innerWidth);
    const [a, b] = S.off(innerWidth); c.setViewOffset(W, H, W * a, H * b, W, H); if (S.misura) S.misura(innerWidth, H);
  };
  const disegna = t => {
    const dt = tp === null ? 0 : Math.min(0.1, t - tp), a = 1 - Math.pow(0.96, dt * 60); tp = t;
    cx += (mx - cx) * a; cy += (my - cy) * a;
    c.position.set(...S.camera(innerWidth, cx, cy)); c.lookAt(...S.guarda); S.passo(t, dt); comp.render();
  };
  const scala = () => { const p = Math.min(r.getPixelRatio(), livello === 1 ? 1 : 0.7); r.setPixelRatio(p); comp.setPixelRatio(p); misura(); };
  misura(); while (livello < LIV) { livello++; scala(); }
  const k = performance.now();
  new ResizeObserver(() => { misura(); if (fermo) disegna(20); }).observe(cv);
  if (fermo) { disegna(20); for (const e of ['sg:dopo', 'sg:domanda']) addEventListener(e, () => disegna(20)); }
  else {
    new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; }).observe(cv);
    // PC lento: se i fotogrammi arrivano tardi si abbassa la definizione, poi la frequenza
    let ult = 0, lenti = 0, visti = 0, salta = false;
    (function giro(n) {
      requestAnimationFrame(giro);
      if (!vis || document.hidden) { ult = 0; return; }
      if (ult && n - ult < 400) { visti++; if (n - ult > 26) lenti++; }
      ult = n;
      if (visti >= 50) {
        if (lenti > 25 && livello < 2) {
          livello++; if (livello === 1 && r.getPixelRatio() <= 1) livello = 2;
          scala(); LIV = Math.max(LIV, livello); try { sessionStorage.setItem('sg-liv', LIV); } catch (e) { /* idem */ }
        }
        visti = lenti = 0;
      }
      if (livello === 2 && (salta = !salta)) return;
      disegna(20 + (n - k) / 1000);
    })(k);
  }
  cv.classList.add('ok');
}

// Ogni scena nasce poco prima di entrare nello schermo
const attesa = new IntersectionObserver(e => e.forEach(x => {
  if (!x.isIntersecting) return; attesa.unobserve(x.target);
  try { avvia(x.target); } catch (err) { (x.target.closest('.nastro') || x.target).remove(); }
}), { rootMargin: '400px' });
document.querySelectorAll('canvas[data-scena]').forEach(cv => attesa.observe(cv));
