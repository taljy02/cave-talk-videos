// look.js: the quality layer on top of stone-kit.js (2026-12-14), from research/reference/segmentzero-vs-ours.md.
// post(): bloom + depth of field + ambient occlusion · figure(): outlined 3D toon people with posable limbs and face expressions
// props: sandbags, wire, posts, plank crates, lantern (light + glow), rain, light beam · textures: planks, rubber, rich grass.
// Needs an import map in the page: { "three": "./three.module.min.js" } (the addons import "three").
import * as THREE from "three";
import { EffectComposer } from "./addons/postprocessing/EffectComposer.js";
import { RenderPass } from "./addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "./addons/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "./addons/postprocessing/BokehPass.js";
import { GTAOPass } from "./addons/postprocessing/GTAOPass.js";
import { OutputPass } from "./addons/postprocessing/OutputPass.js";
import { rng, fbm } from "./stone-kit.js";

// ---------------- post-processing ----------------
// post(st, {bloom, dof, ao}) replaces the plain render with a composer; boot() calls st.render() when it exists.
export function post(st, { bloom = 0.55, bloomRadius = 0.5, bloomThreshold = 0.82, dof = null, ao = false } = {}) {
  const { renderer, scene, camera } = st;
  const size = renderer.getSize(new THREE.Vector2());
  const comp = new EffectComposer(renderer); comp.setPixelRatio(renderer.getPixelRatio()); comp.setSize(size.x, size.y);
  comp.addPass(new RenderPass(scene, camera));
  if (ao) { const p = new GTAOPass(scene, camera, size.x, size.y); p.output = GTAOPass.OUTPUT.Default; p.blendIntensity = 0.6; p.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1, scale: 1 }); comp.addPass(p); st.ao = p; }
  if (dof) { const p = new BokehPass(scene, camera, { focus: dof.focus || 10, aperture: dof.aperture || 0.0008, maxblur: dof.maxblur || 0.008 }); comp.addPass(p); st.dof = p; }
  if (bloom) { const p = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), bloom, bloomRadius, bloomThreshold); comp.addPass(p); st.bloom = p; }
  comp.addPass(new OutputPass());
  st.composer = comp;
  st.render = () => comp.render();
  st.focus = (d) => { if (st.dof) st.dof.uniforms.focus.value = d; };
  return comp;
}

// ---------------- textures ----------------
function canvasTex(n, fn, rep = 1) {
  const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"); fn(g, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 1; return t;
}
const _t = {};
export const tex2 = {
  planks: () => _t.planks ||= canvasTex(256, (g, n) => { const R = rng(7); g.fillStyle = "#8a6a44"; g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 64) { const base = 120 + R() * 40; g.fillStyle = `rgb(${base},${base * 0.75},${base * 0.5})`; g.fillRect(0, y + 2, n, 60);
      for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(60,38,20,${0.15 + R() * 0.25})`; g.lineWidth = 1 + R() * 1.5; g.beginPath(); const yy = y + 4 + R() * 56; g.moveTo(0, yy); g.bezierCurveTo(n * 0.3, yy + (R() - 0.5) * 6, n * 0.7, yy + (R() - 0.5) * 6, n, yy); g.stroke(); }
      g.fillStyle = "#2b1a0e"; g.fillRect(0, y, n, 3); for (const x of [18, n - 22]) { g.beginPath(); g.arc(x, y + 32, 3.5, 0, 7); g.fill(); } } }),
  rubber: () => _t.rubber ||= canvasTex(256, (g, n) => { const im = g.createImageData(n, n);
    for (let i = 0; i < n * n; i++) { const u = (i % n) / n, v = Math.floor(i / n) / n; const w = fbm(u * 6, v * 18, 2.1, 3) * 0.5 + 0.5, s = Math.sin(v * 60 + fbm(u * 4, v * 4, 9, 2) * 6) * 0.5 + 0.5;
      const k = 200 + 40 * w - 30 * s * s; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = k; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); }),
  grass: () => _t.grass ||= canvasTex(512, (g, n) => { const R = rng(12); g.fillStyle = "#5e7a35"; g.fillRect(0, 0, n, n);
    for (let k = 0; k < 9000; k++) { const x = R() * n, y = R() * n, h = 4 + R() * 9, c = R(); g.strokeStyle = c < 0.33 ? "#7f9a45" : c < 0.66 ? "#4c6a2c" : c < 0.9 ? "#93ad55" : "#a89a5a"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 3, y - h); g.stroke(); } }),
  dirt: () => _t.dirt ||= canvasTex(256, (g, n) => { const R = rng(13); g.fillStyle = "#6b5236"; g.fillRect(0, 0, n, n);
    for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(${40 + R() * 80},${30 + R() * 50},${20 + R() * 30},${0.3 + R() * 0.4})`; const r = 1 + R() * 3; g.beginPath(); g.arc(R() * n, R() * n, r, 0, 7); g.fill(); } }),
};

// ---------------- outlined toon figure ----------------
const INK = 0x16110c;
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
function outlined(geo, mat, w = 0.035) { // inverted hull: a slightly fatter black back-face copy draws the ink line
  const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m);
  const o = new THREE.Mesh(geo, inkMat); geo.computeBoundingSphere(); const r = geo.boundingSphere.radius; o.scale.setScalar(1 + w / r); o.position.copy(geo.boundingSphere.center).multiplyScalar(-w / r); g.add(o);
  return g;
}
const FACES = {};
function faceTex(expr) {
  if (FACES[expr]) return FACES[expr];
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d"); g.clearRect(0, 0, 512, 256);
  g.strokeStyle = g.fillStyle = "#16110c"; g.lineCap = g.lineJoin = "round";
  const X = 256, Y = 140; // face centre on the texture (front of the head)
  const eye = (x, y, open, look = 0) => { g.fillStyle = "#fff"; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, 24, open * 1.45, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#16110c"; g.beginPath(); g.arc(x + look, y + 3, Math.min(12, open * 1.45 - 5), 0, 7); g.fill(); };
  const lid = (x, y, a) => { g.lineWidth = 7; g.beginPath(); g.moveTo(x - 20, y - 4 + a); g.lineTo(x + 20, y - 4 - a); g.stroke(); };
  const brow = (x, y, a) => { g.lineWidth = 8; g.beginPath(); g.moveTo(x - 18, y + a); g.lineTo(x + 18, y - a); g.stroke(); };
  const E = { neutral: 14, smile: 12, smirk: 9, surprise: 20, worried: 15, shout: 16, sly: 8 }[expr] || 14;
  eye(X - 58, Y - 10, E, expr === "sly" ? 8 : 0); eye(X + 58, Y - 10, E, expr === "sly" ? 8 : 0);
  if (expr === "smirk" || expr === "sly") { lid(X - 58, Y - 14, 2); lid(X + 58, Y - 14, -2); }
  if (expr === "worried") { brow(X - 58, Y - 46, -6); brow(X + 58, Y - 46, 6); } else if (expr === "surprise" || expr === "shout") { brow(X - 58, Y - 54, 3); brow(X + 58, Y - 54, -3); } else if (expr === "smirk") brow(X + 58, Y - 46, -5);
  g.lineWidth = 7; g.fillStyle = "#16110c";
  if (expr === "smile") { g.beginPath(); g.arc(X, Y + 30, 30, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  else if (expr === "smirk" || expr === "sly") { g.beginPath(); g.moveTo(X - 24, Y + 44); g.quadraticCurveTo(X + 6, Y + 52, X + 30, Y + 34); g.stroke(); }
  else if (expr === "surprise") { g.beginPath(); g.ellipse(X, Y + 46, 13, 18, 0, 0, 7); g.fill(); }
  else if (expr === "shout") { g.beginPath(); g.ellipse(X, Y + 36, 18, 16, 0, 0, 7); g.fill(); g.fillStyle = "#c0504a"; g.beginPath(); g.ellipse(X, Y + 44, 10, 6, 0, 0, 7); g.fill(); }
  else if (expr === "worried") { g.beginPath(); g.moveTo(X - 16, Y + 36); g.quadraticCurveTo(X, Y + 28, X + 16, Y + 36); g.stroke(); }
  else { g.beginPath(); g.moveTo(X - 14, Y + 32); g.lineTo(X + 14, Y + 32); g.stroke(); }
  g.fillStyle = "rgba(220,110,90,0.35)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X + s * 92, Y + 26, 20, 11, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1;
  return (FACES[expr] = t);
}
const POSES = { // [left shoulder x,z], [right shoulder x,z], [left hip x], [right hip x], lean
  stand: { la: [0, 0.12], ra: [0, -0.12], ll: 0, rl: 0, lean: 0 },
  point: { la: [0, 0.12], ra: [-1.45, -0.2], ll: 0, rl: 0, lean: 0 },
  cheer: { la: [0, 2.7], ra: [0, -2.7], ll: 0, rl: 0, lean: 0 },
  carry: { la: [-1.2, 0.2], ra: [-1.2, -0.2], ll: 0.1, rl: -0.1, lean: 0.08 },
  push: { la: [-1.4, 0.1], ra: [-1.4, -0.1], ll: 0.45, rl: -0.35, lean: 0.3 },
  walk1: { la: [0.5, 0.1], ra: [-0.5, -0.1], ll: -0.45, rl: 0.45, lean: 0.04 },
  walk2: { la: [-0.5, 0.1], ra: [0.5, -0.1], ll: 0.45, rl: -0.45, lean: 0.04 },
  salute: { la: [0, 0.12], ra: [-2.3, -0.9], ll: 0, rl: 0, lean: 0 },
  shrug: { la: [0.2, 1.1], ra: [0.2, -1.1], ll: 0, rl: 0, lean: 0 },
};
// figure({skin, uniform, helmet, expr, pose, scale}) -> Group standing on y=0, facing +z. setFigure(f, {pose, expr}).
export function figure({ skin = 0xf1e3cf, uniform = 0x5b6236, helmet = 0x4c5530, expr = "neutral", pose = "stand", scale = 1, cap = "helmet" } = {}) {
  const f = new THREE.Group(); f.scale.setScalar(scale);
  const cloth = new THREE.MeshStandardMaterial({ color: uniform, roughness: 0.85 }), skinM = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.7 });
  const body = new THREE.Group(); body.position.y = 0.72; f.add(body);
  const torso = outlined(new THREE.CapsuleGeometry(0.27, 0.34, 6, 16), cloth); torso.position.y = 0.3; torso.scale.set(1, 1, 0.82); body.add(torso);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.035, 6, 20), new THREE.MeshStandardMaterial({ color: 0x3a2e1c, roughness: 0.7 })); belt.rotation.x = Math.PI / 2; belt.position.y = 0.12; belt.scale.set(1, 0.82, 1); body.add(belt);
  const head = new THREE.Group(); head.position.y = 0.98; body.add(head);
  head.add(outlined(new THREE.SphereGeometry(0.36, 32, 20), skinM, 0.03));
  // front half of a slightly bigger sphere carries the face (phi 0..pi spans -x..+x through +z, so the texture centre faces +z)
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.363, 32, 20, 0, Math.PI, Math.PI * 0.18, Math.PI * 0.62), new THREE.MeshStandardMaterial({ map: faceTex(expr), transparent: true, roughness: 0.7, depthWrite: false }));
  head.add(face);
  if (cap === "helmet") { const h = outlined(new THREE.SphereGeometry(0.4, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), new THREE.MeshStandardMaterial({ color: helmet, roughness: 0.55 }), 0.03); h.position.y = 0.06; head.add(h);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 6, 24), new THREE.MeshStandardMaterial({ color: helmet, roughness: 0.55 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.06; head.add(rim); }
  const limb = (len, r, m) => { const g = new THREE.Group(); const l = outlined(new THREE.CapsuleGeometry(r, len, 4, 10), m, 0.025); l.position.y = -len / 2 - r * 0.5; g.add(l); return g; };
  const arms = [1, -1].map((s) => { const a = limb(0.42, 0.075, cloth); a.position.set(0.33 * s, 0.5, 0); const hand = outlined(new THREE.SphereGeometry(0.09, 12, 8), skinM, 0.02); hand.position.y = -0.62; a.add(hand); body.add(a); return a; });
  const legs = [1, -1].map((s) => { const l = limb(0.48, 0.085, cloth); l.position.set(0.13 * s, 0.05, 0); const boot = outlined(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.6 }), 0.02); boot.scale.set(1, 0.7, 1.5); boot.position.set(0, -0.66, 0.05); l.add(boot); body.add(l); return l; });
  f.userData = { body, head, face, arms, legs, expr };
  setFigure(f, { pose, expr });
  return f;
}
export function setFigure(f, { pose, expr, look = 0 } = {}) {
  const d = f.userData;
  if (pose) { const p = POSES[pose] || POSES.stand; d.arms[0].rotation.set(p.la[0], 0, p.la[1]); d.arms[1].rotation.set(p.ra[0], 0, p.ra[1]); d.legs[0].rotation.x = p.ll; d.legs[1].rotation.x = p.rl; d.body.rotation.x = p.lean; }
  if (expr && expr !== d.expr) { d.face.material.map = faceTex(expr); d.expr = expr; }
  d.head.rotation.y = look;
}

// ---------------- props ----------------
const _m = {};
const M = {
  sand: () => _m.sand ||= new THREE.MeshStandardMaterial({ color: 0xe6d6ae, roughness: 0.95, map: tex2.dirt() }),
  wood: () => _m.wood ||= new THREE.MeshStandardMaterial({ map: tex2.planks(), roughness: 0.85 }),
  post: () => _m.post ||= new THREE.MeshStandardMaterial({ color: 0x5a4630, roughness: 0.9 }),
  wire: () => _m.wire ||= new THREE.MeshStandardMaterial({ color: 0x5c5650, roughness: 0.5, metalness: 0.6 }),
};
function shadowAll(g) { g.traverse((o) => { if (o.isMesh && o.material !== inkMat) o.castShadow = o.receiveShadow = true; }); return g; }
export function sandbags(n = 6, rows = 2, seed = 1) { const g = new THREE.Group(); const R = rng(seed);
  for (let r = 0; r < rows; r++) for (let i = 0; i < n - r; i++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.42, 4, 10), M.sand()); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 1.4);
    b.position.set((i - (n - r) / 2) * 0.68 + r * 0.34, 0.17 + r * 0.3, (R() - 0.5) * 0.06); b.rotation.y = (R() - 0.5) * 0.15; g.add(b); } return shadowAll(g); }
export function crate(s = 0.8) { const c = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), M.wood()); c.position.y = s / 2; const g = new THREE.Group(); g.add(c); return shadowAll(g); }
export function fence(len = 10, seed = 2, wire = true) { const g = new THREE.Group(); const R = rng(seed); const n = Math.max(2, Math.round(len / 2.5));
  for (let i = 0; i <= n; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.4, 6), M.post()); p.position.set(-len / 2 + (i * len) / n, 0.7, 0); p.rotation.z = (R() - 0.5) * 0.12; g.add(p); }
  if (wire) for (const h of [0.45, 0.85, 1.25]) { const pts = []; for (let k = 0; k <= 60; k++) { const x = -len / 2 + (k * len) / 60; pts.push(new THREE.Vector3(x, h - Math.sin((k / 60) * Math.PI * n) ** 2 * 0.06, Math.sin(k * 2.7) * 0.03)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.012, 4), M.wire()));
    for (let k = 0; k < len * 3; k++) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 3, 6), M.wire()); b.position.set(-len / 2 + R() * len, h, 0); b.rotation.set(R() * 3, R() * 3, 0); g.add(b); } }
  return shadowAll(g); }
let _glow;
function glowTex() { return _glow ||= (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,236,200,1)"); gr.addColorStop(0.18, "rgba(255,180,90,0.6)"); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(); }
// lantern(intensity): a warm practical light with a glowing glass and a soft halo; casts shadows
export function lantern(intensity = 30, range = 14) { const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.26, 12), new THREE.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffb060, emissiveIntensity: 3 })); glass.position.y = 0.2; g.add(glass);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.12, 12), new THREE.MeshStandardMaterial({ color: 0x2a2520, roughness: 0.5, metalness: 0.5 })); top.position.y = 0.39; g.add(top);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 12), top.material); base.position.y = 0.05; g.add(base);
  const l = new THREE.PointLight(0xffa34a, intensity, range, 1.7); l.position.y = 0.22; l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.002; g.add(l);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 })); halo.scale.set(1.6, 1.6, 1); halo.position.y = 0.22; g.add(halo);
  g.userData = { light: l, halo, glass }; return g; }
// beam(len, radius, color): a visible light cone (searchlight / lighthouse / headlight), brightest at the source
export function beam(len = 30, radius = 4, color = 0xfff2d0, opacity = 0.22) {
  const geo = new THREE.ConeGeometry(radius, len, 32, 1, true); geo.translate(0, -len / 2, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { c: { value: new THREE.Color(color) }, o: { value: opacity }, L: { value: len } },
    vertexShader: "varying float vy; varying vec3 vn; varying vec3 vv; void main(){ vy = position.y; vec4 mv = modelViewMatrix*vec4(position,1.0); vv = normalize(-mv.xyz); vn = normalize(normalMatrix*normal); gl_Position = projectionMatrix*mv; }",
    fragmentShader: "uniform vec3 c; uniform float o; uniform float L; varying float vy; varying vec3 vn; varying vec3 vv; void main(){ float k = 1.0 + vy / L; float edge = pow(abs(dot(vn, vv)), 1.5); gl_FragColor = vec4(c, o * k * k * edge); }" });
  return new THREE.Mesh(geo, m); }
// rain(area, count): falling streaks; call userData.update(t) each frame (pure function of t)
export function rain(w = 40, d = 40, h = 18, count = 1500, seed = 5) {
  const geo = new THREE.BoxGeometry(0.012, 0.55, 0.012); const m = new THREE.MeshBasicMaterial({ color: 0xbcd3ee, transparent: true, opacity: 0.35, depthWrite: false });
  const im = new THREE.InstancedMesh(geo, m, count); const R = rng(seed); const P = []; for (let i = 0; i < count; i++) P.push([(R() - 0.5) * w, R() * h, (R() - 0.5) * d, 14 + R() * 6]);
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.12));
  im.userData.update = (t) => { P.forEach(([x, y, z, v], i) => { const yy = ((y - t * v) % h + h) % h; mx.compose(new THREE.Vector3(x + yy * 0.12, yy, z), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, mx); }); im.instanceMatrix.needsUpdate = true; };
  im.frustumCulled = false; return im; }
// grade(el): CSS colour grade + vignette overlays for the page (teal shadows / warm highlights)
export function gradeCSS() { return `.tone{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(0,70,90,0.16),rgba(0,40,60,0.08));mix-blend-mode:soft-light}
.vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 85% 70% at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,0.5) 100%)}`; }

// ---------------- glTF models (CC0 Quaternius packs, see kit/models/README.md) ----------------
import { GLTFLoader } from "./addons/loaders/GLTFLoader.js";
const _gltf = {}; const _loader = new GLTFLoader();
// loadModel(url) -> Promise<Group>: a fresh clone each call, shadows on. Await all models before window.__hf.buildReady resolves.
export function loadModel(url) {
  _gltf[url] ||= _loader.loadAsync(url);
  return _gltf[url].then((g) => { const c = g.scene.clone(true); c.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 1; } }); return c; });
}
