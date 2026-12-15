// "The Army Made of Rubber": 21 shots cut on the narrator's words (window.TIMING.k, from build.py).
// Sets live far apart in one world: A dawn field (origin), B war room (+300 x), C village & tank park (-300 z), D night sound truck (-300 x).
import * as THREE from "three";
import { stage, fitShadow, rng, blob, boot, ease } from "./stone-kit.js";
import { post, tex2, loadModel, lantern, beam } from "./look.js";
import { puppet, setPuppet, PUPPET_GLOW } from "./puppet.js";

const T = window.TIMING, K = T.k, END = T.end;
const cv = document.getElementById("gl"); const HALF = cv.width < 1000;
const st = stage(cv, { width: cv.width, height: cv.height, sunDir: [-0.6, 0.5, 0.5], warmth: 0.5, fog: 0.01, ssaa: HALF ? 1 : 2 });
const { scene, camera, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z); const R = rng(17);
renderer.shadowMap.type = THREE.PCFSoftShadowMap; st.key.shadow.mapSize.set(HALF ? 2048 : 4096, HALF ? 2048 : 4096); st.key.shadow.radius = 4;
const hemi = scene.children.find((o) => o.isHemisphereLight); const sky = st.sky.material.uniforms;
const A = V(0, 0, 0), B = V(300, 0, 0), C = V(0, 0, -300), D = V(-300, 0, 0);

// ---------------- looks ----------------
const LOOKS = {
  dawn: { sun: [0.55, 0.18, -0.7], key: 0xffb46b, keyI: 3.8, hs: 0x9db6e0, hg: 0x5a4a30, hi: 1.25, top: 0x6f93c8, bot: 0xffc48a, fog: 0xe8c9a6, fd: 0.009, exp: 1.1, warm: 1, glow: 0.24 },
  morning: { sun: [-0.7, 0.32, 0.55], key: 0xffd0a0, keyI: 3.6, hs: 0x9db8e6, hg: 0x5a5030, hi: 1.2, top: 0x5f8fd0, bot: 0xf6d2a8, fog: 0xe0d6c4, fd: 0.007, exp: 1.08, warm: 0.8, glow: 0.22 },
  day: { sun: [-0.45, 0.72, 0.4], key: 0xfff0d8, keyI: 3.3, hs: 0xa8c4ee, hg: 0x5a5030, hi: 1.15, top: 0x5f8fd0, bot: 0xd8e6f2, fog: 0xc8d8e8, fd: 0.0016, exp: 1.05, warm: 0.3, glow: 0.2 },
  room: { sun: [0.7, 0.5, -0.3], key: 0x8fb0f0, keyI: 1.2, hs: 0x7a90c8, hg: 0x5a4028, hi: 1.25, top: 0x0e1834, bot: 0x22365e, fog: 0x1a2236, fd: 0.02, exp: 1.12, warm: 0.1, glow: 0.3 },
  night: { sun: [0.4, 0.62, 0.5], key: 0xa8c2fa, keyI: 2.8, hs: 0x5a78b8, hg: 0x22283a, hi: 1.4, top: 0x0e1a3e, bot: 0x34508a, fog: 0x24365c, fd: 0.012, exp: 1.75, warm: 0.1, glow: 0.34 },
  sunset: { sun: [-0.9, 0.14, 0.4], key: 0xff9a55, keyI: 3.8, hs: 0x8aa0d0, hg: 0x4a3828, hi: 1.15, top: 0x4a6aa8, bot: 0xffb070, fog: 0xe0b090, fd: 0.008, exp: 1.12, warm: 1, glow: 0.24 },
};
let lookNow = null; const glowMats = [];
function setLook(n) { if (lookNow === n) return; lookNow = n; const L = LOOKS[n];
  st.setSun(L.sun, { color: L.key, intensity: L.keyI }); hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
  sky.top.value.set(L.top); sky.bot.value.set(L.bot); sky.warm.value = L.warm; scene.fog.color.set(L.fog); scene.fog.density = L.fd; renderer.toneMappingExposure = L.exp;
  glowMats.forEach((m) => (m.emissiveIntensity = L.glow));
  const F = LOOKFX[n]; cloudM.color.set(F[0]); cloudM.opacity = F[1]; motes.visible = F[2]; stars.visible = moonS.visible = n === "night"; hillM.color.set(n === "night" ? 0x1c2638 : 0x56704c); }

// ---------------- helpers ----------------
const put = async (n, p, s = 1, r = 0, dir = "m") => { const m = await loadModel(`./assets/${dir}/${n}.gltf`); m.position.copy(p); m.scale.setScalar(s); m.rotation.y = r; scene.add(m); return m; };
function ground(at, color, rep = 120, size = 500) { const gt = tex2.grass().clone(); gt.repeat.set(rep, rep); gt.needsUpdate = true;
  const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: gt, color, roughness: 1 })); g.rotation.x = -Math.PI / 2; g.position.copy(at); g.receiveShadow = true; scene.add(g); return g; }
const tufts = (n, at, rx, rz, s, keep) => Promise.all(Array.from({ length: n }, () => { const p = V(at.x + (R() - 0.5) * rx, 0, at.z + (R() - 0.5) * rz); if (keep && keep.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r)) return null; return put("Grass_Common_Tall", p, s * (0.6 + R() * 0.5), R() * 6); }));
const trees = (n, x0, x1, z0, z1, s = 1.5) => Promise.all(Array.from({ length: n }, (_, i) => put(["CommonTree_1", "CommonTree_3", "Pine_2"][i % 3], V(x0 + R() * (x1 - x0), 0, z0 + R() * (z1 - z0)), s * (0.8 + R() * 0.5), R() * 6)));
const CAST = {
  artie: { skin: "#f4dcc2", freckles: true, pencil: true }, sarge: { skin: "#e8c4a0", mustache: true, hair: "#5a3a22", stripes: true, strap: true },
  major: { skin: "#f0d6bc", hat: "cap", uniform: "#7a6a4a", trousers: "#6a5c40", tie: true, glasses: true, pouches: false },
  sparks: { skin: "#c98f62", hat: "none", hair: "#2a1a10", headphones: true, uniform: "#5e6a4a" }, gi: { skin: "#ecd0b4" }, gi2: { skin: "#b07a52" },
  sentry: { skin: "#ecd6c0", uniform: "#6e7268", trousers: "#5e625a", helmet: "#5c6058", pouches: true },
};
const people = [];
function person(who, opts, p) { const q = puppet({ ...CAST[who], ...opts }); q.position.copy(p); scene.add(q); people.push(q); const b = blob(0.9, 0.55); b.position.set(p.x, p.y + 0.03, p.z); scene.add(b); q.userData.blob = b;
  q.traverse((o) => { if (o.isMesh && o.material.emissiveMap) glowMats.push(o.material); }); return q; }

// ---------------- props ----------------
const rbt = tex2.rubber().clone(); rbt.repeat.set(3, 3); rbt.needsUpdate = true;
const RUB = new THREE.MeshPhysicalMaterial({ color: 0x5f6838, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.5, bumpMap: rbt, bumpScale: 1.6 });
const RUBD = new THREE.MeshPhysicalMaterial({ color: 0x3f4626, roughness: 0.5, clearcoat: 0.2, bumpMap: rbt, bumpScale: 1.6 });
const STARM = new THREE.MeshStandardMaterial({ color: 0xece6d2, roughness: 0.7 });
function sherman() {
  const g = new THREE.Group(); const b = new THREE.Group(); g.add(b);
  const prof = new THREE.Shape(); prof.moveTo(-2.6, 0); prof.lineTo(2.2, 0); prof.quadraticCurveTo(2.9, 0.1, 2.75, 0.75); prof.lineTo(1.6, 1.55); prof.lineTo(-2.4, 1.55); prof.quadraticCurveTo(-2.8, 1.5, -2.75, 0.9); prof.closePath();
  const hg = new THREE.ExtrudeGeometry(prof, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.28, bevelSegments: 6, curveSegments: 12 }); hg.translate(0, 0, -1.1);
  const hull = new THREE.Mesh(hg, RUB); hull.position.y = 0.55; b.add(hull);
  for (const s of [-1, 1]) { const tr = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 4.6, 10, 20), RUBD); tr.rotation.z = Math.PI / 2; tr.scale.set(1, 1, 0.9); tr.position.set(0, 0.55, s * 1.45); b.add(tr);
    for (let k = 0; k < 6; k++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.07, 8, 20), RUB); w.position.set(-2.1 + k * 0.84, 0.5, s * 1.98); b.add(w); } }
  const tur = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 20), RUB); tur.scale.set(1.35, 0.72, 1.1); tur.position.set(-0.2, 2.42, 0); b.add(tur);
  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.16, 20), RUBD); hatch.position.set(-0.55, 3.0, 0.2); b.add(hatch);
  const gun = new THREE.Group(); gun.position.set(1.0, 2.45, 0); b.add(gun);
  const barrel = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 2.7, 6, 14), RUB); barrel.rotation.z = Math.PI / 2; barrel.position.x = 1.45; gun.add(barrel);
  const mantlet = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 12), RUBD); mantlet.scale.set(0.8, 1, 1.4); gun.add(mantlet);
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.18 : 0.42, a = Math.PI / 2 + (i * Math.PI) / 5; star[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  const sm = new THREE.Mesh(new THREE.ShapeGeometry(star), STARM); sm.position.set(-0.2, 2.45, 1.11); b.add(sm);
  const ci = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.52, 32), STARM); ci.position.copy(sm.position); b.add(ci);
  b.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.userData = { body: b, tur, gun, star: sm, ring: ci };
  g.userData.inflate = (k, wob = 0) => { b.scale.set(1 + (1 - k) * 0.15, (0.3 + 0.7 * k) * (1 + wob), 1 + (1 - k) * 0.12); tur.rotation.z = (1 - k) * 0.35; gun.rotation.z = -(1 - k) * 0.9; };
  return g;
}
function camoNet(w = 9, d = 7, h = 3.2) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  x.strokeStyle = "#3b4524"; x.lineWidth = 5; for (let i = -256; i < 512; i += 22) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.stroke(); x.beginPath(); x.moveTo(i, 256); x.lineTo(i + 256, 0); x.stroke(); }
  const RR = rng(4); for (let k = 0; k < 160; k++) { x.fillStyle = ["#556032", "#6b6a3a", "#3e4a26", "#7a6e45"][k % 4]; x.beginPath(); x.ellipse(RR() * 256, RR() * 256, 6 + RR() * 10, 4 + RR() * 7, RR() * 3, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.6, d / 1.6); t.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(w, d, 24, 20); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2), v = p.getY(i) / (d / 2); p.setZ(i, h - Math.pow(Math.max(Math.abs(u), Math.abs(v)), 2.5) * h * 0.85 - Math.sin(u * 5) * Math.cos(v * 4) * 0.12); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 1 }));
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.35 });
  m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = true; return m;
}
async function house(p, ry, { w = 3, d = 4, brick = false, floors = 1 } = {}) {
  const g = new THREE.Group(); g.position.copy(p); g.rotation.y = ry; scene.add(g);
  const P = (n, px, py, pz, r) => loadModel(`./assets/vm/${n}.gltf`).then((m) => { m.position.set(px, py, pz); m.rotation.y = r; g.add(m); });
  const Wl = brick ? "Wall_UnevenBrick_" : "Wall_Plaster_"; const win = brick ? "Window_Wide_Flat" : "Window_Wide_Round"; const jobs = [];
  for (let fl = 0; fl < floors; fl++) { const y = fl * 3.12;
    for (let i = 0; i < w; i++) { const px = -w + 1 + i * 2; jobs.push(P(fl === 0 && i === Math.floor(w / 2) && !brick ? "Wall_Plaster_Door_Round" : Wl + (i % 2 ? win : "Straight"), px, y, d, 0)); jobs.push(P(Wl + "Straight", px, y, -d, Math.PI)); }
    for (let i = 0; i < d; i++) { const pz = -d + 1 + i * 2; jobs.push(P(Wl + (i % 2 ? win : "Straight"), w, y, pz, Math.PI / 2)); jobs.push(P(Wl + "Straight", -w, y, pz, -Math.PI / 2)); } }
  const top = floors * 3.12; jobs.push(P("Roof_RoundTiles_6x8", 0, top, 0, 0)); jobs.push(P("Roof_Front_Brick6", 0, top, d, 0)); jobs.push(P("Roof_Front_Brick6", 0, top, -d, Math.PI)); jobs.push(P("Prop_Chimney", w - 1.2, top + 1.2, -1, 0));
  await Promise.all(jobs); return g;
}
function truck(mat) { // half-track body; with RUB it's the inflatable decoy, with paint it's the sound truck
  const g = new THREE.Group(); const O = mat || new THREE.MeshStandardMaterial({ color: 0x5b6236, roughness: 0.6, metalness: 0.2 }), Dk = mat ? RUBD : new THREE.MeshStandardMaterial({ color: 0x2b2b26, roughness: 0.7 });
  const box = (w, h, d, x, y, z, m = O) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 2, 2, 2), m); b.position.set(x, y, z); g.add(b); return b; };
  box(2.0, 1.0, 1.9, 1.7, 1.15, 0); box(1.3, 0.7, 1.6, 3.2, 1.0, 0); box(3.4, 0.9, 2.1, -1.0, 1.15, 0);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.35, 20), Dk); w.rotation.x = Math.PI / 2; w.position.set(2.9, 0.48, s * 0.95); g.add(w);
    const tr = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 2.4, 6, 14), Dk); tr.rotation.z = Math.PI / 2; tr.position.set(-1.0, 0.45, s * 0.9); g.add(tr); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g;
}
function mapTex(europe) { const c = document.createElement("canvas"); c.width = 1024; c.height = 720; const x = c.getContext("2d");
  x.fillStyle = "#cdbb8e"; x.fillRect(0, 0, 1024, 720); x.fillStyle = "#b9d2d6";
  if (europe) { x.fillRect(0, 0, 1024, 720); x.fillStyle = "#d6c495"; x.beginPath(); x.moveTo(300, 720); x.lineTo(260, 520); x.bezierCurveTo(200, 420, 330, 360, 380, 300); x.lineTo(480, 180); x.bezierCurveTo(560, 120, 720, 160, 820, 120); x.lineTo(1024, 100); x.lineTo(1024, 720); x.closePath(); x.fill(); x.strokeStyle = "#6a5a3a"; x.lineWidth = 3; x.stroke();
    x.beginPath(); x.ellipse(180, 220, 70, 120, 0.3, 0, 7); x.fillStyle = "#d6c495"; x.fill(); x.stroke(); x.fillStyle = "#3a2e1c"; x.font = "bold 34px Georgia"; x.fillText("FRANCE", 330, 520); x.fillText("BELGIUM", 520, 300); x.fillText("GERMANY", 690, 380); x.font = "italic 24px Georgia"; x.fillText("North Sea", 330, 120); }
  else { x.beginPath(); x.moveTo(0, 0); x.lineTo(1024, 0); x.lineTo(1024, 170); x.bezierCurveTo(800, 230, 640, 150, 520, 240); x.bezierCurveTo(420, 320, 300, 200, 180, 260); x.lineTo(0, 300); x.closePath(); x.fill(); x.strokeStyle = "#6a5a3a"; x.lineWidth = 3; x.stroke();
    x.fillStyle = "#3a2e1c"; x.font = "bold 40px Georgia"; x.fillText("NORMANDIE", 380, 420); x.font = "italic 26px Georgia"; x.fillText("La Manche", 560, 90);
    const arrow = (x0, y0, x1, y1, col) => { x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 12; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2, y0 - 120, x1, y1); x.stroke(); };
    arrow(250, 600, 520, 470, "#b8322a"); arrow(780, 620, 600, 480, "#2a5aa8"); x.strokeStyle = "#b8322a"; x.lineWidth = 6; x.setLineDash([18, 12]); x.strokeRect(640, 300, 240, 160); x.setLineDash([]); x.fillStyle = "#b8322a"; x.font = "bold 30px Georgia"; x.fillText("FAKE?", 690, 395); }
  x.strokeStyle = "rgba(90,70,40,0.22)"; x.lineWidth = 1; for (let i = 0; i < 1024; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 720); x.stroke(); } for (let j = 0; j < 720; j += 64) { x.beginPath(); x.moveTo(0, j); x.lineTo(1024, j); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function folderTex() { const c = document.createElement("canvas"); c.width = 700; c.height = 500; const x = c.getContext("2d");
  x.fillStyle = "#d8b878"; x.fillRect(0, 0, 700, 500); x.fillStyle = "#c9a866"; x.fillRect(0, 0, 220, 50); x.fillStyle = "#3a2e1c"; x.font = "bold 40px Courier New"; x.fillText("23RD HQ SPECIAL TROOPS", 60, 200); x.font = "28px Courier New"; x.fillText("OPERATIONS 1944-45", 60, 250);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function stampTex() { const c = document.createElement("canvas"); c.width = 600; c.height = 200; const x = c.getContext("2d"); x.strokeStyle = "#c0392b"; x.lineWidth = 12; x.strokeRect(10, 10, 580, 180); x.fillStyle = "#c0392b"; x.font = "bold 110px Courier New"; x.textAlign = "center"; x.fillText("SECRET", 300, 140);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function shirtTex(col, kind) { const c = document.createElement("canvas"); c.width = 128; c.height = 128; const x = c.getContext("2d"); x.fillStyle = col; x.strokeStyle = "#1b140f"; x.lineWidth = 5;
  x.beginPath(); if (kind === "pants") { x.moveTo(20, 10); x.lineTo(108, 10); x.lineTo(118, 120); x.lineTo(74, 120); x.lineTo(64, 60); x.lineTo(54, 120); x.lineTo(10, 120); } else { x.moveTo(30, 10); x.lineTo(98, 10); x.lineTo(124, 40); x.lineTo(104, 56); x.lineTo(98, 120); x.lineTo(30, 120); x.lineTo(24, 56); x.lineTo(4, 40); } x.closePath(); x.fill(); x.stroke();
  if (kind === "hearts") { x.fillStyle = "#e85a6a"; for (const [a, b] of [[50, 50], [80, 80], [60, 95]]) { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ================= SET A: dawn field =================
ground(A, 0xe6f0c8);
const hero = sherman(); hero.scale.setScalar(1.35); hero.position.set(1.2, 0, -2.4); hero.rotation.y = -0.6; scene.add(hero);
const pump = new THREE.Group(); { const pm = new THREE.MeshStandardMaterial({ color: 0x8a3a2a, roughness: 0.4, metalness: 0.4 });
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 16), pm); cyl.position.y = 0.26; pump.add(cyl);
  const hdl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0x2a2a26 })); hdl.rotation.z = Math.PI / 2; hdl.position.y = 0.55; pump.add(hdl); pump.userData.hdl = hdl;
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.25), hdl.material); pump.add(base); pump.position.set(-0.05, 0, 1.75); pump.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(pump); }
{ const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.0, 0.12, 1.75), V(0.2, 0.05, 1.0), V(0.4, 0.08, -0.2), V(0.7, 0.5, -1.0)]), 40, 0.04, 8), new THREE.MeshStandardMaterial({ color: 0x1c1c1a, roughness: 0.5 })); hose.castShadow = true; scene.add(hose); }
const artie = person("artie", { pose: "pump", expr: "grin" }, V(-0.7, 0, 1.4));
const crewA = [person("sarge", { pose: "cheer", expr: "smile" }, V(2.6, 0, 1.0)), person("sparks", { pose: "cheer", expr: "grin" }, V(-2.4, 0, 0.6)), person("gi", { pose: "cheer", expr: "smile", facing: -1 }, V(4.0, 0, 0.2))];
const brush = new THREE.Group(); { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 8), new THREE.MeshStandardMaterial({ color: 0x8a5a2a })); h.position.y = 0.12; brush.add(h);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 10), new THREE.MeshStandardMaterial({ color: 0xf2efe6 })); tip.rotation.x = Math.PI; tip.position.y = -0.12; brush.add(tip); }
artie.userData.hold(brush, 1); brush.position.set(0, -0.05, 0.02); brush.visible = false;
const crates = new THREE.Group(); { const cm = new THREE.MeshStandardMaterial({ map: tex2.planks(), color: 0xc8a070, roughness: 0.8 }); [[0, 0.4, 0, 0.8], [0.05, 1.15, 0.05, 0.7]].forEach(([x, y, z, sz]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(sz, sz, sz), cm); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; crates.add(c); }); crates.position.set(C.x + 2.62, 0, C.z + 6.11); scene.add(crates); }
const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe0a0, fog: false })); sunGlow.position.set(40, 14, -60); scene.add(sunGlow);
const fillA = new THREE.DirectionalLight(0xffd9b0, 1.6); fillA.position.set(-4, 3, 8); scene.add(fillA);

// ================= SET B: war room =================
const roomG = new THREE.Group(); roomG.position.copy(B); scene.add(roomG);
{ const floorT = tex2.planks().clone(); floorT.repeat.set(6, 6); floorT.needsUpdate = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; roomG.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshStandardMaterial({ color: 0x8c8f7c, roughness: 0.95 })); back.position.set(0, 3, -3.2); back.receiveShadow = true; roomG.add(back);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshStandardMaterial({ color: 0x9fc0ff, emissive: 0x6f9cff, emissiveIntensity: 1.4 })); win.position.set(2.4, 2.4, -3.18); roomG.add(win); }
const shade = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.32, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x2f5a3a, roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide }));
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffe0a0, emissiveIntensity: 8 }));
const lampKey = new THREE.SpotLight(0xffd29a, 13, 9, 0.95, 0.6, 1.4); lampKey.castShadow = true; lampKey.shadow.mapSize.set(1024, 1024);
const lampRig = new THREE.Group(); lampRig.position.set(B.x + 0.05, 4.3, B.z - 0.1); scene.add(lampRig);
shade.position.y = -1.55; bulb.position.y = -1.68; lampKey.position.y = -1.7; lampRig.add(shade, bulb, lampKey); lampKey.target.position.set(B.x + 0.05, 0, B.z - 0.1); scene.add(lampKey.target);
{ const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.5), new THREE.MeshStandardMaterial({ color: 0x111111 })); cord.position.y = -0.75; lampRig.add(cord); }
const bounce = new THREE.PointLight(0xffb070, 8, 6, 1.5); bounce.position.set(B.x, 1.0, B.z + 1.2); scene.add(bounce);
const moon = new THREE.SpotLight(0x8fb4ff, 40, 14, 0.5, 0.6, 1.5); moon.position.set(B.x + 2.4, 2.6, B.z - 3.0); moon.target.position.set(B.x + 0.5, 0.9, B.z + 0.6); scene.add(moon, moon.target);
const mapN = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.34), new THREE.MeshStandardMaterial({ map: mapTex(false), roughness: 0.9 })); mapN.rotation.x = -Math.PI / 2; mapN.rotation.z = 0.08; mapN.position.set(B.x + 0.1, 1.27, B.z + 0.05); mapN.receiveShadow = true; scene.add(mapN);
const mapE = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.34), new THREE.MeshStandardMaterial({ map: mapTex(true), roughness: 0.9 })); mapE.rotation.x = -Math.PI / 2; mapE.rotation.z = 0.08; mapE.position.copy(mapN.position); mapE.receiveShadow = true; scene.add(mapE); mapE.visible = false;
const toy = sherman(); toy.scale.setScalar(0.06); toy.position.set(B.x + 0.45, 1.28, B.z + 0.05); toy.rotation.y = -0.6; scene.add(toy);
const pins = []; { const PR = rng(33); for (let i = 0; i < 22; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd03a2a, roughness: 0.3 })); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.06), new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.8 })); s.position.y = -0.03; p.add(s);
  p.position.set(B.x - 0.35 + PR() * 1.1, 1.32, B.z - 0.35 + PR() * 0.7); p.userData.t = i; scene.add(p); pins.push(p); } }
const folder = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.5), new THREE.MeshStandardMaterial({ map: folderTex(), roughness: 0.85 })); folder.position.set(B.x - 0.15, 1.29, B.z + 0.25); folder.rotation.y = 0.1; folder.castShadow = true; scene.add(folder); folder.visible = false;
const stampMark = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.14), new THREE.MeshBasicMaterial({ map: stampTex(), transparent: true })); stampMark.rotation.x = -Math.PI / 2; stampMark.rotation.z = -0.15; stampMark.position.set(B.x - 0.15, 1.313, B.z + 0.22); scene.add(stampMark);
const stamp = new THREE.Group(); { const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.16, 14), new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.6 })); hd.position.y = 0.13; stamp.add(hd);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.1), new THREE.MeshStandardMaterial({ color: 0x2a2018 })); stamp.add(base); stamp.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(stamp); }
const major = person("major", { pose: "think", expr: "worried" }, V(B.x - 0.62, 0, B.z - 0.95));
const sarge = person("sarge", { pose: "point", expr: "sly", facing: -1 }, V(B.x + 0.66, 0, B.z - 1.0));

// ================= SET C: village + tank park =================
ground(C, 0xe8f2c8);
{ const road = new THREE.Mesh(new THREE.PlaneGeometry(5, 160), new THREE.MeshStandardMaterial({ map: (() => { const t = tex2.dirt().clone(); t.repeat.set(2, 50); t.needsUpdate = true; return t; })(), roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.rotation.z = 0.25; road.position.set(C.x - 6, 0.04, C.z - 10); road.receiveShadow = true; scene.add(road); }
const parkTanks = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const t = sherman(); t.position.set(C.x + 4 + c * 8 + (r % 2) * 3, 0, C.z - 10 - r * 9); t.rotation.y = -0.35; scene.add(t); parkTanks.push(t);
  if ((r + c) % 2) { const n = camoNet(8.5, 6.5, 3.4); n.position.copy(t.position); n.rotation.z = -0.35; scene.add(n); } }
const netTank = sherman(); netTank.position.set(C.x + 4, 0, C.z + 4); netTank.rotation.y = -0.5; scene.add(netTank);
const dropNet = camoNet(8.5, 6.5, 3.4); dropNet.position.copy(netTank.position); dropNet.rotation.z = -0.5; scene.add(dropNet);
const netMen = [person("gi", { pose: "carry", expr: "focus" }, V(C.x + 0.9, 0, C.z + 5.6)), person("gi2", { pose: "carry", expr: "grin", facing: -1 }, V(C.x + 7.2, 0, C.z + 5.4))];
const carried = sherman(); carried.scale.setScalar(0.66); scene.add(carried);
const carriers = [[-1.9, 1.1], [1.9, 1.0], [-1.6, -1.1], [2.0, -1.2]].map(([x, z], i) => { const p = person(i ? (i % 2 ? "gi2" : "gi") : "artie", { pose: "carry", expr: ["grin", "smile", "focus", "proud"][i], facing: i % 2 ? -1 : 1 }, V(C.x - 6 + x, 0, C.z + 3 + z)); p.userData.off = [x, z]; return p; });
const decoy = truck(RUB); decoy.position.set(C.x - 12, 0, C.z + 2); decoy.rotation.y = 0.6; scene.add(decoy);
const decoyPumper = person("sparks", { pose: "pump", expr: "focus" }, V(C.x - 9.6, 0, C.z + 4.6));
// laundry line with flapping clothes
const line = new THREE.Group(); line.position.set(C.x + 10, 0, C.z + 10); line.rotation.y = -0.4; scene.add(line);
{ const postM = new THREE.MeshStandardMaterial({ color: 0x5a4630 }); for (const x of [-3, 3]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.4, 8), postM); p.position.set(x, 1.2, 0); p.castShadow = true; line.add(p); }
  const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-3, 2.25, 0), V(0, 2.05, 0), V(3, 2.25, 0)]), 20, 0.012, 5), new THREE.MeshStandardMaterial({ color: 0xd8cfb8 })); line.add(rope); }
const clothes = [["#f2efe6", "shirt"], ["#6d7343", "shirt"], ["#f2efe6", "hearts"], ["#c9b37a", "pants"], ["#f2efe6", "shirt"]].map(([col, kind], i) => {
  const geo = new THREE.PlaneGeometry(0.9, 0.9, 8, 8); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: shirtTex(col, kind), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }));
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.material.map, alphaTest: 0.5 }); m.castShadow = true;
  m.position.set(-2.3 + i * 1.15, 1.68, 0.02); m.userData.base = geo.attributes.position.array.slice(); line.add(m); return m; });
const peeker = person("sarge", { pose: "stand", expr: "sly" }, V(C.x + 10.6, 0, C.z + 9.0));
// ================= SET D: night sound truck =================
ground(D, 0xa6b8a0);
const soundT = truck(); soundT.position.set(D.x + 0.4, 0, D.z - 1.2); soundT.rotation.y = 0.75; scene.add(soundT);
const horns = []; for (const [y, z, r] of [[2.7, -0.55, 0.75], [2.7, 0.55, 0.75], [3.6, 0, 0.6]]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(r, 0.18, 1.3, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a8f6a, roughness: 0.45, metalness: 0.5, side: THREE.DoubleSide })); h.rotation.z = Math.PI / 2; h.position.set(-0.3, y, z); h.castShadow = true; soundT.add(h); horns.push(h); }
{ const rack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.3, 1.6), new THREE.MeshStandardMaterial({ color: 0x2b2b26 })); rack.position.set(-1.2, 2.3, 0); soundT.add(rack);
  for (const s of [-1, 1]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffe6a8, emissiveIntensity: 6 })); hl.position.set(3.86, 1.1, s * 0.6); soundT.add(hl); } }
const amp = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.7, 0.8), new THREE.MeshStandardMaterial({ color: 0x3a3a30, roughness: 0.6 })); amp.position.set(-2.0, 1.95, -0.4); soundT.add(amp);
const dials = [0, 1, 2].map((k) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), new THREE.MeshStandardMaterial({ color: 0xffb040, emissive: 0xffa030, emissiveIntensity: 1 })); l.position.set(-0.3 + k * 0.3, 0.05, 0.41); amp.add(l); return l; });
const rings = []; const ringM = new THREE.MeshBasicMaterial({ color: 0xffd88a, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
for (let k = 0; k < 6; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.03, 6, 72), ringM.clone()); r.rotation.y = Math.PI / 2; soundT.add(r); rings.push(r); }
const bigRings = []; for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 96), ringM.clone()); r.rotation.x = Math.PI / 2; r.position.set(D.x + 0.4, 0.4, D.z - 1.2); scene.add(r); bigRings.push(r); }
const headB = beam(18, 2.2, 0xfff0c8, 0.14); headB.position.set(3.5, 1.1, 0.8); headB.rotation.set(0, 0, Math.PI / 2 + 0.08); soundT.add(headB);
const ampLight = new THREE.PointLight(0xffa040, 6, 4, 2); ampLight.position.set(D.x - 1.6, 2.2, D.z + 0.6); scene.add(ampLight);
const sparks = person("sparks", { pose: "hands", expr: "grin" }, V(D.x - 1.6, 0, D.z + 1.6));
const giD = person("gi", { pose: "shrug", expr: "surprise", facing: -1 }, V(D.x + 2.4, 0, D.z + 2.4));
const sentry = person("sentry", { pose: "stand", expr: "neutral" }, V(D.x + 39.4, 0, D.z - 17.9));
for (let i = 0; i < 4; i++) { const t = sherman(); t.position.set(D.x - 14 + i * 8, 0, D.z - 16 - (i % 2) * 5); t.rotation.y = -0.4; scene.add(t); }

// ================= depth & detail (2026-12-15 polish pass) =================
const cvTex = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const softDot = cvTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
// sky: soft clouds around every outdoor set (tinted per look), distant hills in the haze, stars + moon at night
const cloudT = cvTex(512, 200, (x) => { const RR = rng(8); for (let i = 0; i < 26; i++) { const cx = 70 + RR() * 372, cy = 120 - RR() * 50 * Math.sin((cx / 512) * Math.PI), r = 30 + RR() * 45; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, "rgba(255,255,255,0.85)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } });
const cloudM = new THREE.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false });
const RC = rng(21);
for (const c of [A, C, D]) for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + RC() * 0.4, r = 280 + RC() * 160, s = new THREE.Sprite(cloudM); s.position.set(c.x + Math.cos(a) * r, 45 + RC() * 85, c.z + Math.sin(a) * r); const w = 140 + RC() * 120; s.scale.set(w, w * 0.39, 1); scene.add(s); }
const hillM = new THREE.MeshStandardMaterial({ color: 0x4f6a48, roughness: 1, flatShading: true });
for (const c of [A, C, D]) for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2 + RC() * 0.2, r = 105 + RC() * 25, h = new THREE.Mesh(new THREE.ConeGeometry(28 + RC() * 22, 10 + RC() * 14, 9, 1), hillM); h.scale.z = 0.6 + RC() * 0.5; h.position.set(c.x + Math.cos(a) * r, 2, c.z + Math.sin(a) * r); h.rotation.y = RC() * 6; scene.add(h); }
const stars = (() => { const n = 700, p = new Float32Array(n * 3), RS = rng(5); for (let i = 0; i < n; i++) { const u = RS() * Math.PI * 2, v = 0.06 + RS() * 0.94; const y = v, q = Math.sqrt(1 - y * y); p.set([Math.cos(u) * q * 1500, y * 1500, Math.sin(u) * q * 1500], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); const s = new THREE.Points(g, new THREE.PointsMaterial({ map: softDot, color: 0xdfe8ff, size: 7, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false })); scene.add(s); return s; })();
const moonS = new THREE.Sprite(new THREE.SpriteMaterial({ map: cvTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, "rgba(220,230,255,0.55)"); g.addColorStop(1, "rgba(220,230,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.fillStyle = "#f4f1e4"; x.beginPath(); x.arc(128, 128, 34, 0, 7); x.fill(); x.fillStyle = "rgba(170,170,160,0.5)"; [[116, 118, 8], [140, 136, 6], [124, 144, 5]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }); }), transparent: true, depthWrite: false, fog: false }));
moonS.position.set(D.x + 212, 175, D.z - 300); moonS.scale.set(120, 120, 1); scene.add(moonS);
// floating dust in the light: soft motes that ride along with the camera (warm by day and in the lamp, off at night)
const motes = (() => { const n = 110, RM = rng(9), base = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) base[i] = RM();
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: softDot, color: 0xffe2b0, size: 0.035, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.frustumCulled = false; m.userData.base = base; scene.add(m); return m; })();
function moveMotes(t, box) { const p = motes.geometry.attributes.position, b = motes.userData.base, f = new THREE.Vector3(); camera.getWorldDirection(f); const c = camera.position.clone().addScaledVector(f, box * 0.55);
  for (let i = 0; i < p.count; i++) { const w = (v, d) => (((v + d) % 1) + 1) % 1 - 0.5; p.setXYZ(i, c.x + w(b[i * 3], t * 0.012) * box, c.y + w(b[i * 3 + 1], t * 0.02 + Math.sin(t * 0.7 + i) * 0.01) * box * 0.6, c.z + w(b[i * 3 + 2], t * 0.008) * box); } p.needsUpdate = true; }
// war room walls: a wall map, a morale poster, a ticking clock, a filing cabinet; markers, pencil and ruler on the table map
{ const wallMap = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.12), new THREE.MeshStandardMaterial({ map: mapTex(true), roughness: 0.9 })); wallMap.position.set(-1.15, 2.6, -3.17); roomG.add(wallMap);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.24, 0.03), new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.7 })); frame.position.set(-1.15, 2.6, -3.19); roomG.add(frame);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.0), new THREE.MeshStandardMaterial({ roughness: 0.9, map: cvTex(360, 500, (x) => { x.fillStyle = "#e9dcb8"; x.fillRect(0, 0, 360, 500); x.fillStyle = "#a8322a"; x.fillRect(0, 0, 360, 120); x.fillStyle = "#f4ead0"; x.font = "bold 54px Georgia"; x.textAlign = "center"; x.fillText("SHH!", 180, 82);
    x.fillStyle = "#2b3a4a"; x.beginPath(); x.ellipse(180, 270, 85, 95, 0, 0, 7); x.fill(); x.fillStyle = "#e9dcb8"; x.fillRect(165, 190, 30, 110); x.fillStyle = "#1f2a24"; x.font = "bold 40px Georgia"; x.fillText("THE ENEMY", 180, 420); x.fillText("IS LISTENING", 180, 468); }) }));
  poster.position.set(0.75, 2.5, -3.17); poster.rotation.z = 0.03; roomG.add(poster);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(0.24, 40), new THREE.MeshStandardMaterial({ roughness: 0.6, map: cvTex(200, 200, (x) => { x.fillStyle = "#f2ead6"; x.beginPath(); x.arc(100, 100, 96, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = "#2a2018"; x.stroke(); x.fillStyle = "#2a2018"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.fillRect(100 + Math.cos(a) * 78 - 3, 100 + Math.sin(a) * 78 - 3, 6, 6); } }) }));
  clk.position.set(0.75, 3.55, -3.16); roomG.add(clk);
  const hand = (l, w) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(w, l, 0.01), new THREE.MeshStandardMaterial({ color: 0x1a1410 })); m.position.y = l / 2; g.add(m); g.position.set(0.75, 3.55, -3.15); roomG.add(g); return g; };
  const hh = hand(0.12, 0.025), mh = hand(0.18, 0.018); hh.rotation.z = -2.1; mh.rotation.z = -0.6; roomG.userData.sec = hand(0.2, 0.008);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.6), new THREE.MeshStandardMaterial({ color: 0x55604a, roughness: 0.5, metalness: 0.4 })); cab.position.set(-2.7, 0.7, -2.8); cab.castShadow = true; roomG.add(cab);
  const MK = rng(41); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.05), new THREE.MeshStandardMaterial({ color: i < 4 ? 0x2a5aa8 : 0xb8322a, roughness: 0.5 })); b.position.set(B.x - 0.55 + MK() * 0.8, 1.29, B.z - 0.3 + MK() * 0.6); b.rotation.y = MK() * 3; b.castShadow = true; scene.add(b); mapN.userData.marks = (mapN.userData.marks || []).concat(b); }
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), new THREE.MeshStandardMaterial({ color: 0xe8b830 })); pencil.rotation.set(Math.PI / 2, 0, 0.9); pencil.position.set(B.x + 0.75, 1.282, B.z + 0.45); pencil.castShadow = true; scene.add(pencil);
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.006, 0.05), new THREE.MeshStandardMaterial({ color: 0xc8a870, roughness: 0.7 })); ruler.rotation.y = -0.3; ruler.position.set(B.x - 0.45, 1.276, B.z + 0.5); ruler.castShadow = true; scene.add(ruler); }
// village background: soldiers walking across behind the action
const walkers = [0, 6.5, 12].map((o, i) => { const p = person(i % 2 ? "gi2" : "gi", { pose: "stand", expr: "neutral" }, V(C.x - 22 + o, 0, C.z - 7 - i * 0.8)); p.userData.o = o; return p; });
function walkers_(t) { walkers.forEach((p, i) => { p.position.set(C.x - 22 + p.userData.o + t * 1.1, 0, C.z - 7 - i * 0.8); walk(p, t, i + 20, p.position.clone()); }); return walkers; }
const LOOKFX = { dawn: [0xffd2b0, 0.85, true], morning: [0xffffff, 0.9, true], day: [0xffffff, 0.9, false], room: [0xffffff, 0, true], night: [0x50648c, 0.55, false], sunset: [0xffb487, 0.9, true] };

// models (await before the first frame)
const loads = [
  trees(14, -30, 30, -40, -18, 1.6), tufts(34, V(-0.3, 0, 1.8), 9, 5, 0.32, [[-1.6, 4.2, 1.6]]), put("Rock_Medium_1", V(2.6, 0, 2.4), 0.6, 1),
  put("Table_Large", B.clone(), 1.25), put("Bookcase_2", V(B.x - 2.6, 0, B.z - 2.9), 1.2), put("Shelf_Small_Bottles", V(B.x + 0.4, 1.6, B.z - 3.0), 1.1), put("CandleStick_Triple", V(B.x + 0.9, 1.26, B.z), 1),
  put("Barrel", V(B.x + 3.4, 0, B.z - 2.4), 1), put("Crate_Wooden", V(B.x - 3.3, 0, B.z - 1.4), 1, 0.4), put("Book_Stack_1", V(B.x + 0.75, 1.26, B.z), 1, 0.5), put("Mug", V(B.x - 0.8, 1.26, B.z - 0.35), 1.2),
  put("Chair_1", V(B.x + 1.3, 0, B.z + 1.0), 1.15, -2.4), put("Stool", V(B.x - 1.4, 0, B.z + 0.9), 1.1), put("Bottle_1", V(B.x + 0.55, 1.26, B.z + 0.62), 1.1), put("Candle_1", V(B.x - 0.35, 1.26, B.z + 0.68), 1.2),
  house(V(C.x - 8, 0, C.z - 18), 0.35, {}), house(V(C.x - 15, 0, C.z - 24), 0.3, { brick: true }), house(V(C.x - 2, 0, C.z - 27), 0.2, { floors: 2 }), house(V(C.x - 40, 0, C.z + 30), 0.5, {}),
  trees(40, C.x - 70, C.x + 70, C.z - 75, C.z - 40, 2.0), put("Prop_Wagon", V(C.x - 9, 0, C.z - 7), 1, 1.2, "vm"), ...[0, 1, 2, 3].map((i) => put("Prop_WoodenFence_Single", V(C.x - 8.5 + i * 2.05, 0, C.z - 2.5 - i * 0.5), 1, 0.25, "vm")),
  tufts(30, V(C.x, 0, C.z + 6), 30, 10, 0.35), trees(14, D.x - 40, D.x + 30, D.z - 45, D.z - 26, 1.7), tufts(20, V(D.x, 0, D.z + 4), 9, 3, 0.32),
];
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
let ready; window.__hf.buildReady.sets = new Promise((r) => (ready = r));
await Promise.all(loads);
post(st, { bloom: 0.35, bloomThreshold: 0.9, dof: { focus: 5, aperture: 0.0009, maxblur: 0.01 }, ao: false });

// ---------------- animation helpers ----------------
const clamp = (x) => Math.min(1, Math.max(0, x));
const prog = (t, a, b, e = ease.inOut) => e(clamp((t - a) / (b - a)));
const lerpV = (a, b, k) => a.clone().lerp(b, k);
let aperture = 0.0009, NOW = 0, FX = { yaw: 0, blur: 0, z: 0 };
// whip-pan on every change of location (blur is applied to the canvas in boot), zoom punch on the key words
const PUNCH = ["hook.rubber", "fool.1944", "plan.fake", "village.eleven", "sound.blasted", "sound.fifteen", "shows.twenty", "secret.secret", "ask.ghost"].map((k) => K[k]);
function camFx(t) { let yaw = 0, blur = 0, z = 0;
  SETCH.forEach((c, i) => { const d = t - c, sg = i % 2 ? 1 : -1, sm = (q) => q * q * (3 - 2 * q); if (d >= -0.2 && d < 0) { yaw = sg * 0.32 * sm((d + 0.2) / 0.2); } else if (d >= 0 && d < 0.28) { yaw = -sg * 0.32 * sm(1 - d / 0.28); } if (d > -0.16 && d < 0.2) blur = Math.max(blur, 14 * sm(1 - Math.abs(d) / (d < 0 ? 0.16 : 0.2))); });
  PUNCH.forEach((p) => { const d = t - p; if (d >= 0 && d < 0.5) z = Math.max(z, d < 0.05 ? d / 0.05 : Math.pow(1 - (d - 0.05) / 0.45, 2)); });
  return { yaw, blur, z }; }
function look(pos, tgt, fov, focusAt, shake = 0, t = 0) {
  const s = shake ? V(Math.sin(t * 37) * shake, Math.sin(t * 41 + 1) * shake, 0) : V(0, 0, 0);
  camera.position.copy(pos).add(s); camera.lookAt(tgt); camera.rotateY(FX.yaw); camera.rotateZ(FX.yaw * 0.2); camera.fov = fov * (1 - 0.07 * FX.z); camera.near = 0.05; camera.updateProjectionMatrix();
  if (st.dof) { st.dof.uniforms.focus.value = camera.position.distanceTo(focusAt || tgt); st.dof.uniforms.aperture.value = aperture; }
}
const blinkAt = (t, seed) => { const p = (t + seed * 1.37) % 3.1; return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0; };
function idle(p, t, i, pose, expr) { setPuppet(p, { pose, expr, blink: blinkAt(t, i), breathe: t + i }); }
function walk(p, t, i, base, dir, speed = 1) { const ph = Math.sin((t + i * 0.3) * 7 * speed); setPuppet(p, { blend: ["walk1", "walk2", (ph + 1) / 2], blink: blinkAt(t, i) }); p.position.y = base.y + Math.abs(ph) * 0.06; }
const allPeople = () => people;
function only(list) { people.forEach((p) => { p.visible = list.includes(p); p.userData.blob.visible = p.visible; }); }

// ---------------- shot list (cut on the narrator's words) ----------------
const S = [
  { a: 0, b: K["hook.rubber"], set: "A1" }, { a: K["hook.rubber"], b: K.fool, set: "A2" }, { a: K.fool, b: K["fool.fool"], set: "A3" }, { a: K["fool.fool"], b: K.plan, set: "A4" },
  { a: K.plan, b: K["plan.fake"], set: "B1" }, { a: K["plan.fake"], b: K.artists, set: "B2" }, { a: K.artists, b: K["artists.actors"], set: "A5" }, { a: K["artists.actors"], b: K["artists.set"], set: "C1" },
  { a: K["artists.set"], b: K.village, set: "C2" }, { a: K.village, b: K["village.inflatable"], set: "C3" }, { a: K["village.inflatable"], b: K["village.trucks"], set: "C4" },
  { a: K["village.trucks"], b: K["village.laundry"], set: "C5" }, { a: K["village.laundry"], b: K.sound, set: "C6" }, { a: K.sound, b: K["sound.speakers"], set: "D1" },
  { a: K["sound.speakers"], b: K["sound.fifteen"], set: "D2" }, { a: K["sound.fifteen"], b: K.recon, set: "D3" }, { a: K.recon, b: K.shows, set: "C7" },
  { a: K.shows, b: K["shows.shows"], set: "B3" }, { a: K["shows.shows"], b: K.secret, set: "A6" }, { a: K.secret, b: K.ask, set: "B4" }, { a: K.ask, b: END + 1, set: "A7" },
];
window.SHOTS = S.map((s) => [s.a, s.set]);
const SETCH = S.slice(1).filter((s, i) => s.set[0] !== S[i].set[0]).map((s) => s.a);
function draw(t) {
  NOW = t; FX = camFx(t); const s = S.find((x) => t >= x.a && t < x.b) || S[S.length - 1]; const u = (a, b, e) => prog(t, a, b, e), k = u(s.a, s.b, ease.linear), ke = u(s.a, s.b, ease.out);
  // defaults each frame
  hero.userData.inflate(1); hero.position.y = 0; brush.visible = false; mapE.visible = false; mapN.visible = true; folder.visible = false; stampMark.visible = false; stamp.visible = false;
  pins.forEach((p) => (p.visible = false)); artie.position.set(-0.7, 0, 1.4); hero.userData.star.scale.setScalar(1); hero.userData.ring.scale.setScalar(1); decoy.scale.set(1, 1, 1); dropNet.position.y = 0; dropNet.scale.set(1, 1, 1); dropNet.visible = true; headB.visible = true;
  carriers.forEach((p) => p.position.set(C.x - 6 + p.userData.off[0], 0, C.z + 3 + p.userData.off[1])); crates.visible = false; shade.visible = bulb.visible = true; lampKey.intensity = 10;
  rings.forEach((r) => (r.visible = false)); bigRings.forEach((r) => (r.visible = false)); dials.forEach((d) => (d.material.emissiveIntensity = 2)); lampRig.rotation.z = Math.sin(t * 1.3) * 0.05; aperture = 0.0009;
  switch (s.set) {
    case "A1": { // close low: Artie pumps, the tank swells behind him
      setLook("dawn"); only([artie]); fitShadow(st, [0, 0, 0], 9);
      const pumpPh = (Math.sin(t * 9) + 1) / 2; setPuppet(artie, { blend: ["pump", "hands", pumpPh], expr: "grin", blink: blinkAt(t, 1) }); artie.position.y = -pumpPh * 0.05; pump.userData.hdl.position.y = 0.55 - pumpPh * 0.12;
      hero.userData.inflate(0.35 + 0.4 * k, Math.sin(t * 9) * 0.015);
      look(lerpV(V(-1.9, 0.45, 4.6), V(-1.55, 0.5, 3.9), ke), V(0.1, 2.5, -1.0), 62, artie.position.clone().add(V(0, 1.2, 0)));
      return null; }
    case "A2": { // "rubber": BOING, the tank pops to full size, Artie jumps, crane up and back
      setLook("dawn"); only([artie]); fitShadow(st, [0, 0, 0], 10);
      const p = u(s.a, s.a + 0.35, ease.out), w = t > s.a + 0.35 ? Math.sin((t - s.a - 0.35) * 22) * Math.exp(-(t - s.a - 0.35) * 5) * 0.08 : 0;
      hero.userData.inflate(0.75 + 0.25 * p, w); const j = Math.max(0, Math.sin(clamp((t - s.a) / 0.45) * Math.PI)) * 0.35; artie.position.y = j;
      setPuppet(artie, { pose: "cheer", expr: "surprise", blink: 0 });
      look(lerpV(V(-1.55, 0.5, 3.9), V(-3.8, 2.4, 7.8), ke), V(0.3, 2.0, -1.2), 58, artie.position);
      return null; }
    case "A3": { // wide dawn, tracking left: proud salute next to the full tank
      setLook("dawn"); only([artie]); artie.position.y = 0; idle(artie, t, 1, "salute", "proud"); fitShadow(st, [0, 0, 0], 12);
      const an = 0.42 - 0.5 * ke; look(V(Math.sin(an) * 7.8, 1.3 + 0.5 * ke, Math.cos(an) * 7.8), V(-0.2, 1.9, -0.2), 52, artie.position.clone().add(V(0, 1.2, 0)));
      return null; }
    case "A4": { // "fool the German army": push-in on his sly wink
      setLook("dawn"); only([artie]); fitShadow(st, [0, 0, 0], 8);
      setPuppet(artie, { pose: "think", expr: t > s.a + 0.4 ? "sly" : "smile", blink: blinkAt(t, 1), breathe: t, look: 0.4 });
      look(lerpV(V(-0.9, 1.75, 4.6), V(-0.8, 1.78, 3.7), ke), V(-0.7, 1.7, 1.4), 40, artie.position.clone().add(V(0, 1.6, 0)));
      aperture = 0.0016; return null; }
    case "B1": { // "The plan?": top-down on the map, descending
      setLook("room"); only([major, sarge]); fitShadow(st, [B.x, 0, B.z], 5); shade.visible = bulb.visible = false; lampKey.intensity = 4;
      look(lerpV(V(B.x + 0.15, 3.6, B.z + 0.35), V(B.x + 0.15, 2.7, B.z + 0.3), ke), V(B.x + 0.12, 1.27, B.z + 0.04), 46, V(B.x + 0.1, 1.27, B.z));
      return null; }
    case "B2": { // "Fake an entire army.": medium on the major (shock) and the sergeant (sly)
      setLook("room"); only([major, sarge]); fitShadow(st, [B.x, 0, B.z], 5);
      idle(major, t, 2, t < s.a + 0.6 ? "think" : "shrug", t < s.a + 0.6 ? "worried" : "surprise"); idle(sarge, t, 3, "point", "sly");
      look(lerpV(V(B.x + 0.9, 1.62, B.z + 3.6), V(B.x - 0.3, 1.6, B.z + 3.1), ke), V(B.x, 1.4, B.z - 0.8), 54, V(B.x, 1.6, B.z - 0.95));
      aperture = 0.0016; return null; }
    case "A5": { // "artists": Artie paints the white star on the tank
      setLook("morning"); only([artie]); fitShadow(st, [C.x + 3, 0, C.z + 5], 9); brush.visible = true; dropNet.visible = false;
      crates.visible = true; artie.position.set(C.x + 2.62, 1.5, C.z + 6.11); const stroke = Math.sin(t * 8) * 0.25; setPuppet(artie, { blend: ["point", "pointUp", 0.35 + stroke], expr: "focus", blink: blinkAt(t, 1) });
      netTank.userData.star.scale.setScalar(Math.max(0.01, u(s.a, s.b, ease.out))); netTank.userData.ring.scale.setScalar(Math.max(0.01, u(s.a + 0.3, s.b, ease.out)));
      look(lerpV(V(C.x - 0.6, 2.3, C.z + 9.0), V(C.x - 0.2, 2.4, C.z + 8.3), ke), V(C.x + 3.0, 2.4, C.z + 5.2), 52, artie.position.clone().add(V(0, 1.0, 0)));
      return null; }
    case "C1": { // "actors": the GIs strike a theatrical pose
      setLook("morning"); only([carriers[1], carriers[2], ...walkers_(t)]); fitShadow(st, [C.x - 6, 0, C.z + 3], 8);
      carriers[1].position.set(C.x - 6.55, 0, C.z + 3.4); carriers[2].position.set(C.x - 5.45, 0, C.z + 3.1);
      idle(carriers[1], t, 4, "cheer", "grin"); idle(carriers[2], t, 5, "pointUp", "proud");
      look(lerpV(V(C.x - 6, 1.4, C.z + 9.5), V(C.x - 6, 1.6, C.z + 7.2), ke), V(C.x - 6, 1.5, C.z + 2.5), 46);
      return null; }
    case "C2": { // "set designers": two men drop the camouflage net over a tank
      setLook("morning"); only([...netMen, ...walkers_(t)]); fitShadow(st, [C.x + 4, 0, C.z + 4], 10);
      const d = u(s.a, s.a + 0.7, ease.out); dropNet.position.y = (1 - d) * 3.5; dropNet.scale.set(1, 1, 1 + (1 - d) * 0.3);
      netMen.forEach((p, i) => idle(p, t, 6 + i, d < 1 ? "carry" : "cheer", d < 1 ? "focus" : "grin"));
      look(lerpV(V(C.x - 4, 2.2, C.z + 14), V(C.x - 3, 2.6, C.z + 13), ke), V(C.x + 4, 1.6, C.z + 4), 52);
      return null; }
    case "C3": { // "Eleven hundred men": crane up over the tank park and the village
      setLook("morning"); only([carriers[0], carriers[1], carriers[2], carriers[3], peeker, decoyPumper, ...walkers_(t)]); fitShadow(st, [C.x, 0, C.z - 10], 34);
      carriers.forEach((p, i) => idle(p, t, i, "stand", "smile"));
      look(lerpV(V(C.x + 18, 3, C.z + 20), V(C.x + 22, 16, C.z + 26), ke), V(C.x + 4, 1, C.z - 14), 54, V(C.x + 4, 1, C.z - 10));
      aperture = 0.0003; return null; }
    case "C4": { // "inflatable tanks": four men walk a whole tank overhead toward camera (tracking)
      setLook("morning"); only(carriers); fitShadow(st, [C.x - 6, 0, C.z + 3], 12);
      const z0 = C.z - 2 + k * 5; carriers.forEach((p, i) => { const b = V(C.x - 6 + p.userData.off[0], 0, z0 + p.userData.off[1]); p.position.copy(b); setPuppet(p, { pose: "carry", blink: blinkAt(t, i) }); const ph = Math.sin((t + i * 0.3) * 7); p.userData.legs[0].rotation.z = -ph * 0.22; p.userData.legs[1].rotation.z = -ph * 0.22; p.position.y = Math.abs(ph) * 0.05; });
      carried.position.set(C.x - 6.05, 1.62 + Math.abs(Math.sin(t * 7)) * 0.05, z0); carried.rotation.y = Math.PI / 2 + 0.1;
      look(V(C.x - 3.5, 1.2, z0 + 9.5), V(C.x - 6, 1.9, z0), 50, V(C.x - 6, 1.5, z0 + 1));
      return null; }
    case "C5": { // "fake trucks": a rubber truck swelling up
      setLook("morning"); only([decoyPumper, ...walkers_(t)]); fitShadow(st, [C.x - 12, 0, C.z + 2], 9);
      const pumpPh = (Math.sin(t * 9) + 1) / 2; setPuppet(decoyPumper, { blend: ["pump", "hands", pumpPh], expr: "focus", blink: blinkAt(t, 7) });
      decoy.scale.set(1, 0.35 + 0.65 * u(s.a, s.b - 0.2, ease.out), 1);
      look(lerpV(V(C.x - 17.5, 1.6, C.z + 10.5), V(C.x - 16.6, 1.7, C.z + 9.6), ke), V(C.x - 11, 1.4, C.z + 2.8), 54, V(C.x - 9.6, 1.3, C.z + 4.6));
      return null; }
    case "C6": { // "fake laundry on the line": clothes flap, the sergeant peeks out
      setLook("morning"); only([peeker, ...walkers_(t)]); fitShadow(st, [C.x + 10, 0, C.z + 10], 7);
      clothes.forEach((m, i) => { const p = m.geometry.attributes.position, b0 = m.userData.base; for (let v = 0; v < p.count; v++) { const x = b0[v * 3], y = b0[v * 3 + 1]; p.setZ(v, Math.sin(x * 3 + t * 6 + i) * 0.08 * (0.45 - y)); } p.needsUpdate = true; m.geometry.computeVertexNormals(); });
      const peek = u(s.a + 0.3, s.a + 0.8, ease.out); peeker.position.set(C.x + 10.6 - 1.0 * peek, 0, C.z + 9.3); idle(peeker, t, 8, "stand", peek > 0.5 ? "sly" : "neutral");
      look(lerpV(V(C.x + 6.5, 1.6, C.z + 15.5), V(C.x + 8.3, 1.65, C.z + 14.4), ke), V(C.x + 10, 1.6, C.z + 10), 46, V(C.x + 10, 1.6, C.z + 10));
      return null; }
    case "D1": { // "At night, giant speakers": low dolly past the horns
      setLook("night"); only([sparks, giD]); fitShadow(st, [D.x, 0, D.z], 10); dials.forEach((d) => (d.material.emissiveIntensity = 2));
      rings.forEach((r) => (r.visible = false)); bigRings.forEach((r) => (r.visible = false));
      look(lerpV(V(D.x - 5.5, 0.8, D.z + 6.5), V(D.x - 3.6, 1.0, D.z + 7.2), k), V(D.x - 0.2, 2.8, D.z - 1.0), 54);
      return null; }
    case "D2": { // "blasted tank noises": Sparks throws the switch, rings pulse from the horns, the camera shakes
      setLook("night"); only([sparks, giD]); fitShadow(st, [D.x, 0, D.z], 10);
      const on = t > K["sound.blasted"]; dials.forEach((d, i) => (d.material.emissiveIntensity = on ? 5 + Math.sin(t * 20 + i) * 2 : 2));
      idle(sparks, t, 9, on ? "cheer" : "hands", on ? "grin" : "focus"); idle(giD, t, 10, on ? "shrug" : "stand", on ? "surprise" : "neutral");
      rings.forEach((r, i) => { const ph = ((t - K["sound.blasted"]) * 1.6 + i / rings.length) % 1; r.visible = on; r.position.set(-1.0 - ph * 4.5, 2.95, 0); r.scale.setScalar(0.8 + ph * 2.6); r.material.opacity = 0.55 * (1 - ph); });
      look(lerpV(V(D.x - 3.2, 1.2, D.z + 8.4), V(D.x - 2.8, 1.25, D.z + 7.6), ke), V(D.x - 0.6, 2.0, D.z - 0.6), 56, V(D.x - 1.6, 1.4, D.z + 1.6), on ? 0.035 : 0, t);
      return null; }
    case "D3": { // "fifteen miles away": huge rings roll over the land to a far sentry
      setLook("night"); only([sentry]); fitShadow(st, [D.x, 0, D.z - 20], 40);
      headB.visible = false; bigRings.forEach((r, i) => { const ph = ((t - s.a) * 0.45 + i / bigRings.length) % 1; r.visible = true; r.position.y = 3; r.lookAt(camera.position); r.scale.setScalar(4 + ph * 60); r.material.opacity = 0.4 * (1 - ph); });
      idle(sentry, t, 11, t > s.a + 0.8 ? "shrug" : "stand", t > s.a + 0.8 ? "surprise" : "neutral");
      look(lerpV(V(D.x + 44, 1.7, D.z - 21), V(D.x + 43.2, 1.8, D.z - 20.4), ke), V(D.x, 3, D.z - 1), 52, V(D.x + 39.4, 1.5, D.z - 17.9));
      aperture = 0.0006; return null; }
    case "C7": { // "From the air": recon plane view, slow pan
      setLook("day"); only(carriers); fitShadow(st, [C.x + 10, 0, C.z - 20], 46); carriers.forEach((p, i) => { p.position.set(C.x - 6 + p.userData.off[0], 0, C.z + 3 + p.userData.off[1]); walk(p, t, i, p.position.clone()); });
      carried.position.set(C.x - 6.05, 1.62, C.z + 3); dropNet.position.y = 0;
      look(lerpV(V(C.x + 26, 62, C.z + 44), V(C.x + 10, 64, C.z + 40), k), lerpV(V(C.x + 14, 0, C.z - 14), V(C.x + 2, 0, C.z - 14), k), 46, V(C.x + 8, 0, C.z - 14));
      aperture = 0.0001; return null; }
    case "B3": { // "more than twenty shows": pins pop onto the Europe map
      setLook("room"); only([]); fitShadow(st, [B.x, 0, B.z], 5); shade.visible = bulb.visible = false; lampKey.intensity = 4; mapN.visible = false; mapE.visible = true;
      pins.forEach((p, i) => { const at = s.a + 0.1 + i * 0.07; p.visible = t > at; const kk = clamp((t - at) / 0.15); p.scale.setScalar(Math.max(0.01, kk < 1 ? 1.6 - 0.6 * kk : 1)); });
      look(lerpV(V(B.x + 0.2, 2.6, B.z + 1.2), V(B.x + 0.2, 2.25, B.z + 0.95), ke), V(B.x + 0.15, 1.27, B.z + 0.02), 46, V(B.x + 0.15, 1.27, B.z));
      return null; }
    case "A6": { // "shows": the crew takes a bow at sunset like a stage act
      setLook("sunset"); only([artie, ...crewA]); fitShadow(st, [0, 0, 0], 12); [artie, ...crewA].forEach((p, i) => p.position.set(-1.8 + i * 1.2, 0, 1.6 - Math.abs(i - 1.5) * 0.25));
      const bow = Math.max(0, Math.sin(clamp((t - s.a - 0.2) / 1.2) * Math.PI)); [artie, ...crewA].forEach((p, i) => { setPuppet(p, { blend: ["cheer", "salute", bow], expr: bow > 0.3 ? "proud" : "grin", blink: blinkAt(t, i) }); p.userData.hips.rotation.z = -bow * 0.12; });
      look(lerpV(V(0.0, 1.3, 10.8), V(0.0, 1.6, 9.0), ke), V(0.0, 1.8, 0.5), 50, V(0.0, 1.5, 1.5));
      return null; }
    case "B4": { // "secret for fifty years": the SECRET stamp slams onto the folder
      setLook("room"); only([]); fitShadow(st, [B.x, 0, B.z], 5); shade.visible = bulb.visible = false; lampKey.intensity = 4; folder.visible = true; stamp.visible = true;
      const hit = K["secret.secret"]; const down = t < hit ? u(s.a, hit, ease.in) : 1, up = t > hit + 0.15 ? u(hit + 0.15, hit + 0.6, ease.out) : 0;
      stamp.position.set(B.x - 0.15, 1.31 + 0.6 * (1 - down) + 0.5 * up, B.z + 0.22); stampMark.visible = t >= hit; stampMark.scale.setScalar(t >= hit ? 1 + Math.max(0, 0.15 - (t - hit)) * 2 : 1);
      look(lerpV(V(B.x - 0.1, 2.3, B.z + 1.25), V(B.x - 0.12, 2.0, B.z + 0.95), ke), V(B.x - 0.15, 1.3, B.z + 0.22), 46, V(B.x - 0.15, 1.3, B.z + 0.22), t > hit && t < hit + 0.2 ? 0.012 : 0, t);
      return null; }
    default: { // A7: back to the opening: the tank deflates, Artie shrugs (loops to frame 1)
      setLook("dawn"); only([artie]); artie.position.set(-0.7, 0, 1.4); fitShadow(st, [0, 0, 0], 9);
      const d = u(s.a + 0.3, s.a + 2.4, ease.inOut); hero.userData.inflate(1 - 0.65 * d, Math.sin(t * 30) * 0.01 * (d > 0 && d < 1 ? 1 : 0));
      setPuppet(artie, { pose: d > 0.4 ? "shrug" : "hands", expr: d > 0.4 ? "surprise" : "grin", blink: blinkAt(t, 1), breathe: t });
      look(lerpV(V(-1.55, 0.5, 4.0), V(-1.9, 0.45, 4.6), ke), V(0.1, 2.5, -1.0), 62, artie.position.clone().add(V(0, 1.2, 0)));
      return null; }
  }
}
const BASEF = getComputedStyle(cv).filter;
boot(st, (t) => { const r = draw(t); roomG.userData.sec.rotation.z = -Math.floor(t) * Math.PI / 30; mapN.userData.marks.forEach((b) => (b.visible = mapN.visible && !folder.visible));
  if (motes.visible) moveMotes(t, lookNow === "room" ? 2.5 : 5); cv.style.filter = FX.blur > 0.5 ? `url(#whip) ${BASEF}` : BASEF; document.getElementById("wb")?.setAttribute("stdDeviation", `${FX.blur.toFixed(1)} 0`);
  const hitD = PUNCH.reduce((m, x) => (t >= x && t - x < m ? t - x : m), 9), hit = hitD < 0.45 ? Math.sin((hitD / 0.45) * Math.PI) : 0;
  people.forEach((p, i) => { if (p.visible) { p.userData.rig.rotation.z = Math.sin(t * 1.6 + i * 1.1) * 0.03; p.userData.headCard.rotation.z = Math.sin(t * 2.4 + i * 0.7) * 0.05 + hit * 0.08 * (i % 2 ? 1 : -1); p.userData.headCard.position.y = hit * 0.06 + Math.abs(Math.sin(t * 3.1 + i)) * 0.012;
    setPuppet(p, { look: [0, 0.6, 0, -0.6][Math.floor(t / 1.3 + i * 0.7) % 4], ...(hitD < 0.4 && !["grin", "proud", "sly"].includes(p.userData.face.expr) ? { expr: "surprise" } : {}) }); } });
  people.forEach((p) => { if (p.visible) p.userData.faceCam(camera); p.userData.blob.position.set(p.position.x, 0.03, p.position.z); }); return r; });
ready();
