// "The Ancient Greek Computer" (the Antikythera Mechanism): four sets far apart in one world, shots cut on the narrator's words (window.TIMING.k, from build.py).
// U underwater wreck (origin) · L museum workroom, 1902 (+40 x) · M macro gears (+80 x) · R ancient Greek courtyard with the reconstructed mechanism and the eclipse sky (-40 x).
import * as THREE from "three";
import { stage, fitShadow, rng, blob, boot, ease, stone, toScreen } from "./stone-kit.js";
import { post, tex2, beam } from "./look.js";
import { puppet, setPuppet } from "./puppet.js";

const T = window.TIMING, K = T.k, END = T.end;
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; let ready; window.__hf.buildReady.sets = new Promise((r) => (ready = r));
const cv = document.getElementById("gl"); const HALF = cv.width < 1000;
const st = stage(cv, { width: cv.width, height: cv.height, sunDir: [0.3, 0.9, 0.3], warmth: 0.4, fog: 0.05, ssaa: HALF ? 1 : 2 });
const { scene, camera, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z); const R = rng(23);
renderer.shadowMap.type = THREE.PCFSoftShadowMap; st.key.shadow.mapSize.set(HALF ? 1024 : 2048, HALF ? 1024 : 2048); st.key.shadow.radius = 4;
const hemi = scene.children.find((o) => o.isHemisphereLight); const sky = st.sky.material.uniforms;
const U = V(0, 0, 0), L = V(40, 0, 0), M = V(80, 0, 0), RG = V(-40, 0, 0);

// ---------------- looks ----------------
const LOOKS = {
  sea: { sun: [0.2, 0.95, 0.25], key: 0x9fe6ff, keyI: 2.4, hs: 0x5ab8d8, hg: 0x0a2a3a, hi: 1.3, top: 0x1a6a8a, bot: 0x08303e, fog: 0x0f4a5e, fd: 0.085, exp: 1.15 },
  lab: { sun: [0.7, 0.5, 0.5], key: 0xffd6a0, keyI: 1.9, hs: 0xd8c8b0, hg: 0x3a2a1a, hi: 1.0, top: 0x3a2a1a, bot: 0x2a1a10, fog: 0x2a1e14, fd: 0.02, exp: 0.95 },
  macro: { sun: [0.5, 0.6, 0.7], key: 0xffc890, keyI: 2.4, hs: 0x8a7050, hg: 0x1a120a, hi: 0.7, top: 0x0e0a06, bot: 0x1a120a, fog: 0x120c08, fd: 0.06, exp: 1.12 },
  greek: { sun: [-0.7, 0.35, 0.55], key: 0xffc488, keyI: 3.4, hs: 0x9db8e8, hg: 0x6a5040, hi: 1.15, top: 0x4a78c0, bot: 0xffc890, fog: 0xf0d8b8, fd: 0.006, exp: 1.06 },
  eclipse: { sun: [-0.3, 0.8, 0.4], key: 0x8a9ad8, keyI: 1.0, hs: 0x3a4a8a, hg: 0x1a1420, hi: 0.7, top: 0x05060f, bot: 0x2a2440, fog: 0x1a1830, fd: 0.004, exp: 1.2 },
};
let lookNow = null;
function setLook(n) { if (lookNow === n) return; lookNow = n; const L_ = LOOKS[n]; st.setSun(L_.sun, { color: L_.key, intensity: L_.keyI }); hemi.color.set(L_.hs); hemi.groundColor.set(L_.hg); hemi.intensity = L_.hi;
  sky.top.value.set(L_.top); sky.bot.value.set(L_.bot); scene.fog.color.set(L_.fog); scene.fog.density = L_.fd; renderer.toneMappingExposure = L_.exp;
  rays.forEach((r) => (r.visible = n === "sea")); snow.visible = n === "sea" || n === "macro"; caust.visible = n === "sea"; eSky.visible = n === "eclipse"; }

// ---------------- helpers ----------------
const cvTex = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const box = (w, h, d, m, x, y, z, parent = scene) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
const softDot = cvTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const bronzeM = new THREE.MeshStandardMaterial({ color: 0xc08a48, metalness: 0.85, roughness: 0.38 });
const corrodeM = new THREE.MeshStandardMaterial({ color: 0x5f7a5c, metalness: 0.35, roughness: 0.85, map: cvTex(128, 128, (g) => { g.fillStyle = "#5f7a5c"; g.fillRect(0, 0, 128, 128); const r = rng(4); for (let i = 0; i < 400; i++) { g.fillStyle = ["#7a9a72", "#4a5e44", "#8a6a3a", "#3a4a38"][i % 4]; g.globalAlpha = 0.5; g.fillRect(r() * 128, r() * 128, 2 + r() * 5, 2 + r() * 5); } }) });
function gearGeo(r, teeth, thick = 0.02, hole = 0.25) { const s = new THREE.Shape(), d = r * 0.09;
  for (let i = 0; i < teeth; i++) { const a0 = (i / teeth) * Math.PI * 2, a1 = ((i + 0.25) / teeth) * Math.PI * 2, a2 = ((i + 0.5) / teeth) * Math.PI * 2, a3 = ((i + 0.75) / teeth) * Math.PI * 2;
    const p = (a, rr) => [Math.cos(a) * rr, Math.sin(a) * rr]; if (i === 0) s.moveTo(...p(a0, r - d)); s.lineTo(...p(a1, r - d)); s.lineTo(...p(a1 + 0.02 / teeth, r + d)); s.lineTo(...p(a2, r + d)); s.lineTo(...p(a3, r - d)); s.lineTo(...p(a0 + Math.PI * 2 / teeth, r - d)); }
  const h = new THREE.Path(); h.absarc(0, 0, r * hole, 0, Math.PI * 2, true); s.holes.push(h);
  for (let k = 0; k < 4; k++) { const w = new THREE.Path(), a = k * Math.PI / 2 + 0.4, rr = r * 0.58; w.absarc(Math.cos(a) * rr, Math.sin(a) * rr, r * 0.2, 0, Math.PI * 2, true); s.holes.push(w); }
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.2, bevelSize: thick * 0.2, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -thick / 2); return g; }
function gear(r, teeth, m = bronzeM, thick) { const g = new THREE.Mesh(gearGeo(r, teeth, thick ?? r * 0.12), m); g.castShadow = g.receiveShadow = true; g.userData.teeth = teeth; return g; }
const people = [];
function cast(spec, p) { const q = puppet({ hat: "none", pouches: false, ...spec }); q.position.copy(p); scene.add(q); people.push(q); const b = blob(0.9, 0.6); scene.add(b); q.userData.blob = b; return q; }

// ================= U: underwater wreck =================
const sandT = cvTex(256, 256, (g, w) => { g.fillStyle = "#c8b48a"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(120,100,70,0.35)"; g.lineWidth = 3; for (let y = 0; y < w; y += 14) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.08 + y) * 4); g.stroke(); } }, [24, 24]);
const seabed = new THREE.Mesh(new THREE.PlaneGeometry(80, 80, 40, 40), new THREE.MeshStandardMaterial({ map: sandT, roughness: 1 })); seabed.rotation.x = -Math.PI / 2;
{ const p = seabed.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 0.3) * 0.25 + Math.cos(p.getY(i) * 0.25) * 0.3); seabed.geometry.computeVertexNormals(); }
seabed.receiveShadow = true; scene.add(seabed);
for (let i = 0; i < 22; i++) { const s = stone(0.8 + R() * 2.5, 0.6 + R() * 1.6, 0.6 + R() * 1.8, i + 3, 0.25); const a = R() * 6.28, r = 4 + R() * 14; s.position.set(Math.cos(a) * r, -0.2, Math.sin(a) * r - 3); s.rotation.y = R() * 3; if (Math.hypot(s.position.x - 0.5, s.position.z - 1.0) < 4.5) continue; scene.add(s); }
// the wreck: a half-buried wooden hull with ribs, a broken mast and amphorae spilled across the sand
const hullM = new THREE.MeshStandardMaterial({ map: (() => { const t = tex2.planks().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); t.needsUpdate = true; return t; })(), color: 0x6a5a48, roughness: 0.95, side: THREE.DoubleSide });
const hull = new THREE.Group(); hull.position.set(-1.5, -0.6, -4.5); hull.rotation.set(0.12, 0.5, 0.18); scene.add(hull);
{ const h = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 9, 24, 1, true, Math.PI * 0.55, Math.PI * 0.9), hullM); h.rotation.z = Math.PI / 2; h.scale.set(1, 1, 1.4); h.castShadow = h.receiveShadow = true; hull.add(h);
  for (let i = 0; i < 9; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.08, 6, 20, Math.PI * 0.85), new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 1 })); rib.rotation.set(0, Math.PI / 2, Math.PI * 1.08); rib.position.x = -4 + i; rib.scale.set(1, 1.4, 1); rib.castShadow = true; hull.add(rib); }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 5, 10), new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 1 })); mast.position.set(1, 1.2, 0.4); mast.rotation.z = -0.9; mast.castShadow = true; hull.add(mast); }
const ampM = new THREE.MeshStandardMaterial({ color: 0xb8643a, roughness: 0.9 });
const ampG = new THREE.LatheGeometry([[0, 0], [0.06, 0.02], [0.12, 0.15], [0.2, 0.4], [0.21, 0.6], [0.14, 0.8], [0.07, 0.9], [0.06, 1.1], [0.08, 1.14]].map(([x, y]) => new THREE.Vector2(x, y)), 16);
for (let i = 0; i < 14; i++) { const a = new THREE.Mesh(ampG, ampM); a.castShadow = true; const x = -2.5 + R() * 5, z = -2.6 + R() * 2.6; a.position.set(x, 0.05, z); a.rotation.set(Math.PI / 2 - 0.15 + R() * 0.3, R() * 6, 0); scene.add(a); }
// the bronze lump (a corroded fragment with a gear edge peeking out), glowing faintly
const lump = new THREE.Group(); scene.add(lump); const LUMP = V(0.8, 0.12, -0.4);
{ const s = stone(0.42, 0.22, 0.32, 77, 0.2); s.traverse((o) => { if (o.isMesh) o.material = corrodeM; }); lump.add(s); const ge = gear(0.2, 30, bronzeM, 0.035); ge.position.set(0.05, 0.16, 0.14); ge.rotation.set(-0.9, 0.2, 0); lump.add(ge); const g2 = gear(0.1, 18, bronzeM, 0.03); g2.position.set(-0.14, 0.12, 0.17); g2.rotation.set(-0.7, -0.4, 0); lump.add(g2); }
const lumpGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0x9fe8c8, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); lumpGlow.scale.set(1.2, 1.2, 1); scene.add(lumpGlow);
// light rays from the surface, drifting caustics on the sand, marine snow, seagrass, a fish school
const rays = [0, 1, 2, 3, 4].map((i) => { const b = beam(16, 0.9 + i * 0.25, 0xbff0ff, 0.12); b.position.set(-4 + i * 2.3, 9, -3 + (i % 2) * 2); b.rotation.z = 0.15 - i * 0.05; scene.add(b); return b; });
const caustT = cvTex(256, 256, (g, w) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(200,255,255,0.9)"; g.lineWidth = 3; const r = rng(6); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * w, s = 14 + r() * 26; g.beginPath(); for (let k = 0; k <= 7; k++) { const a = (k / 7) * 6.28; g.lineTo(x + Math.cos(a) * s * (0.7 + r() * 0.5), y + Math.sin(a) * s * (0.7 + r() * 0.5)); } g.stroke(); } }, [6, 6]);
const caust = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: caustT, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })); caust.rotation.x = -Math.PI / 2; caust.position.set(0, 0.45, -2); scene.add(caust);
const snow = (() => { const n = 260, g = new THREE.BufferGeometry(), RR = rng(14), base = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) base[i] = RR(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: softDot, color: 0xdaf4ff, size: 0.05, transparent: true, opacity: 0.7, depthWrite: false })); p.frustumCulled = false; p.userData.base = base; scene.add(p); return p; })();
function moveSnow(t, box) { const p = snow.geometry.attributes.position, b = snow.userData.base, f = new THREE.Vector3(); camera.getWorldDirection(f); const c = camera.position.clone().addScaledVector(f, box * 0.5);
  for (let i = 0; i < p.count; i++) { const w = (v, d) => (((v + d) % 1) + 1) % 1 - 0.5; p.setXYZ(i, c.x + w(b[i * 3], t * 0.01) * box, c.y + w(b[i * 3 + 1], -t * 0.025) * box * 0.7, c.z + w(b[i * 3 + 2], t * 0.006) * box); } p.needsUpdate = true; }
const grassM = new THREE.MeshStandardMaterial({ color: 0x3a7a4a, roughness: 0.9, side: THREE.DoubleSide });
const grass = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.7).translate(0, 0.35, 0), grassM, 300); scene.add(grass); const GR = Array.from({ length: 300 }, () => [(R() - 0.5) * 14, -1 - R() * 9, R() * 6, 0.6 + R() * 0.8]);
const fishT = cvTex(64, 32, (g) => { g.fillStyle = "#d8e8f0"; g.beginPath(); g.ellipse(26, 16, 20, 9, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(44, 16); g.lineTo(62, 6); g.lineTo(62, 26); g.fill(); g.fillStyle = "#1a2a3a"; g.beginPath(); g.arc(14, 14, 2.5, 0, 7); g.fill(); });
const fish = Array.from({ length: 18 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fishT, transparent: true, depthWrite: false })); s.scale.set(0.3, 0.15, 1); s.userData.o = [R() * 3, R() * 1.2, R() * 2]; scene.add(s); return s; });
const bub = (() => { const n = 60, g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: softDot, color: 0xffffff, size: 0.07, transparent: true, opacity: 0.85, depthWrite: false })); p.frustumCulled = false; scene.add(p); return p; })();
// divers in canvas suits with brass helmets (glass sphere, brass collar, top valve)
const SUIT = { uniform: "#b8a47a", trousers: "#a89468", hair: "#3a2a1a", tunic: false };
const diver1 = cast({ ...SUIT, skin: "#e8c8a8" }, V(0, 0, 0)), diver2 = cast({ ...SUIT, skin: "#c89068", hair: "#1a1a1a", mustache: true }, V(0, 0, 0));
const brass = new THREE.MeshStandardMaterial({ color: 0xc89a48, metalness: 0.9, roughness: 0.3 });
for (const d of [diver1, diver2]) { const h = new THREE.Group(); h.position.set(0, 0.32, 0.05); d.userData.head.add(h);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 16), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, depthWrite: false })); h.add(glass);
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 10, 28), brass); col.rotation.x = Math.PI / 2; col.position.y = -0.36; h.add(col);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 12), brass); top.position.y = 0.48; h.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.025, 8, 32, Math.PI * 1.15), brass); rim.rotation.z = -0.07 * Math.PI; rim.position.z = 0.0; h.add(rim); d.userData.helmet = h; }

// ================= L: museum workroom, 1902 =================
{ const wallM = new THREE.MeshStandardMaterial({ color: 0x8a7a62, roughness: 0.95 }); const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ map: (() => { const t = tex2.planks().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); t.needsUpdate = true; return t; })(), color: 0x8a6a48, roughness: 0.85 }));
  fl.rotation.x = -Math.PI / 2; fl.position.copy(L); fl.receiveShadow = true; scene.add(fl); const bw = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), wallM); bw.position.set(L.x, 2.5, -2.5); bw.receiveShadow = true; scene.add(bw);
  const woodM = new THREE.MeshStandardMaterial({ color: 0x6a4428, roughness: 0.6 }); box(2.0, 0.07, 1.0, woodM, L.x, 0.9, 0); for (const [x, z] of [[-0.9, -0.42], [0.9, -0.42], [-0.9, 0.42], [0.9, 0.42]]) box(0.07, 0.9, 0.07, woodM, L.x + x, 0.45, z);
  box(0.9, 0.02, 0.6, new THREE.MeshStandardMaterial({ color: 0x2a3a2a, roughness: 0.9 }), L.x, 0.945, 0.05); // green felt
  for (let s = 0; s < 3; s++) { box(2.6, 0.05, 0.4, woodM, L.x - 0.2, 1.3 + s * 0.6, -2.3); for (let i = 0; i < 5; i++) { const a = new THREE.Mesh(ampG, ampM); a.scale.setScalar(0.4); a.position.set(L.x - 1.3 + i * 0.5, 1.33 + s * 0.6, -2.3); a.castShadow = true; scene.add(a); } }
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), new THREE.MeshBasicMaterial({ color: 0xfff2d8 })); win.position.set(L.x + 2.4, 2.4, -2.48); scene.add(win);
  const lampL = new THREE.PointLight(0xffc070, 3.5, 5, 1.6); lampL.position.set(L.x - 0.6, 1.9, 0.4); scene.add(lampL); }
const frag = new THREE.Group(); frag.position.set(L.x + 0.05, 0.97, 0.1); scene.add(frag);
{ const s = stone(0.34, 0.12, 0.26, 78, 0.2); s.traverse((o) => { if (o.isMesh) o.material = corrodeM; }); frag.add(s); const g1 = gear(0.12, 40, bronzeM, 0.02); g1.rotation.x = -Math.PI / 2; g1.position.set(0.02, 0.08, 0.02); frag.add(g1); frag.userData.g = g1; }
const lens = new THREE.Group(); scene.add(lens);
{ const rim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 10, 32), brass); lens.add(rim); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.11, 32), new THREE.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.25, roughness: 0 })); lens.add(gl);
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.2, 8), new THREE.MeshStandardMaterial({ color: 0x3a2418 })); hd.position.y = -0.2; lens.add(hd); }
const scholar = cast({ skin: "#ecd0b4", hair: "#5a4a3a", uniform: "#3a3226", trousers: "#2e2820", tie: true, glasses: true, mustache: true, tunic: false }, V(L.x + 0.1, 0, -0.75));

// ================= M: macro gears =================
const gearSet = new THREE.Group(); gearSet.position.set(M.x, 1.2, 0); scene.add(gearSet);
const GEARS = [];
{ const spec = [[0, 0, 0.5, 64, 1], [0.5 + 0.22, 0.08, 0.22, 28, -1], [-0.5 - 0.3, -0.1, 0.3, 38, -1], [0.18, 0.5 + 0.2, 0.2, 26, -1], [-0.1, -0.5 - 0.17, 0.17, 22, -1], [0.72 + 0.22 + 0.14, 0.32, 0.14, 18, 1], [-0.8 - 0.3 - 0.18, 0.2, 0.18, 24, 1], [0.95, -0.45, 0.26, 34, 1], [-0.55, 0.72, 0.16, 20, 1], [0.6, 0.9, 0.12, 16, 1], [-1.0, -0.55, 0.2, 26, 1]];
  spec.forEach(([x, y, r, n, dir], i) => { const g = gear(r, n, i % 3 === 2 ? corrodeM : bronzeM, 0.03 + (i % 2) * 0.015); g.position.set(x, y, (i % 3) * 0.05 - 0.05); gearSet.add(g); GEARS.push({ g, dir, r, ph: R() * 6 }); }); }
const macroLight = new THREE.PointLight(0xffb060, 3.5, 6, 1.6); macroLight.position.set(M.x + 0.6, 2.3, 1.4); scene.add(macroLight);
const macroBack = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshStandardMaterial({ color: 0x1a120a, roughness: 1 })); macroBack.position.set(M.x, 1.2, -0.6); scene.add(macroBack);

// ================= R: ancient Greek courtyard + the reconstructed mechanism =================
const marbleT = cvTex(256, 256, (g, w) => { g.fillStyle = "#e8e0d0"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(150,140,120,0.35)"; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.moveTo(i * 32, 0); g.lineTo(i * 32, w); g.stroke(); } }, [10, 10]);
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: marbleT, roughness: 0.6 })); f.rotation.x = -Math.PI / 2; f.position.copy(RG); f.receiveShadow = true; scene.add(f);
  const colM = new THREE.MeshStandardMaterial({ color: 0xf0e8d8, roughness: 0.55, map: cvTex(128, 32, (g, w, h) => { g.fillStyle = "#f0e8d8"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(120,110,90,0.25)"; for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 2, h); }) });
  for (let i = 0; i < 6; i++) { const x = RG.x - 5 + i * 2, z = -4.5; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.2, 20), colM); c.position.set(x, 2.1, z); c.castShadow = c.receiveShadow = true; scene.add(c); box(0.9, 0.2, 0.9, colM, x, 4.3, z); box(0.9, 0.2, 0.9, colM, x, 0.1, z); }
  box(12.5, 0.6, 1.2, colM, RG.x, 4.7, -4.5); const ped = new THREE.Shape(); ped.moveTo(-6.25, 0); ped.lineTo(6.25, 0); ped.lineTo(0, 1.6); ped.closePath(); const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 1, bevelEnabled: false }), colM); pm.position.set(RG.x, 5.0, -5.0); pm.castShadow = true; scene.add(pm);
  for (let i = 0; i < 6; i++) { const cy = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3 + R() * 1.5, 8), new THREE.MeshStandardMaterial({ color: 0x2f4a2a, roughness: 1 })); cy.position.set(RG.x - 9 + i * 3.6, 1.8, -9 - R() * 2); scene.add(cy); }
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), new THREE.MeshStandardMaterial({ color: 0x3a78a8, roughness: 0.3, metalness: 0.2 })); sea.rotation.x = -Math.PI / 2; sea.position.set(RG.x, -0.4, -45); scene.add(sea);
  box(0.7, 1.0, 0.5, colM, RG.x + 0.3, 0.5, 0.0); } // pedestal
// the mechanism (rebuilt 2026-12-16 after owner feedback: "looks very simple, hard to understand"):
// a wooden case with bronze front and back plates; FRONT: a Greek-lettered zodiac ring + 365-day calendar ring, a golden Sun pointer and a Moon pointer whose half-black ball turns to show the phase;
// BACK: two spiral dials (upper Metonic calendar, lower Saros eclipse dial with eclipse glyphs; its pointer spirals to a glyph that lights up); RIGHT: a hand crank;
// LEFT: cut open behind glass, a train of bronze gears (the big four-spoke main wheel and its neighbours) that mesh and turn with the crank.
const mech = new THREE.Group(); mech.position.set(RG.x + 0.3, 1.0, 0.0); scene.add(mech);
const MW = 0.56, MH = 0.7, MD = 0.26, MC = 0.36; // width, height, depth, dial centre height
const caseM = new THREE.MeshStandardMaterial({ color: 0x6a4024, roughness: 0.55, map: (() => { const t = tex2.planks().clone(); t.needsUpdate = true; return t; })() });
const plateM = (map) => new THREE.MeshStandardMaterial({ map, metalness: 0.75, roughness: 0.42, color: 0xffffff });
for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.035, MH, 0.035, caseM, x * (MW / 2 - 0.017), MH / 2, z * (MD / 2 - 0.017), mech);
box(MW, 0.035, MD, caseM, 0, 0.017, 0, mech); box(MW, 0.035, MD, caseM, 0, MH - 0.017, 0, mech);
box(0.02, MH - 0.07, MD - 0.04, caseM, MW / 2 - 0.01, MH / 2, 0, mech); // right side panel (crank side)
const patina = (g, w, h) => { const r = rng(3); for (let i = 0; i < 260; i++) { g.fillStyle = ["rgba(70,110,80,0.18)", "rgba(60,40,20,0.15)", "rgba(255,220,150,0.08)"][i % 3]; g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 14, 0, 7); g.fill(); } };
// FRONT plate + dial
const ZOD = ["ΚΡΙΟΣ", "ΤΑΥΡΟΣ", "ΔΙΔΥΜΟΙ", "ΚΑΡΚΙΝΟΣ", "ΛΕΩΝ", "ΠΑΡΘΕΝΟΣ", "ΧΗΛΑΙ", "ΣΚΟΡΠΙΟΣ", "ΤΟΞΟΤΗΣ", "ΑΙΓΟΚΕΡΩΣ", "ΥΔΡΟΧΟΟΣ", "ΙΧΘΥΕΣ"];
const frontT = cvTex(560, 700, (g, w, h) => { g.fillStyle = "#b8864a"; g.fillRect(0, 0, w, h); patina(g, w, h); const cx = w / 2, cy = h - MC * 1000; const R = 250;
  g.strokeStyle = "#4a2e14"; g.lineWidth = 5; for (const r of [R, R - 26, R - 78, R - 82]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
  g.lineWidth = 2; for (let i = 0; i < 365; i += 5) { const a = (i / 365) * 6.283; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - 26), cy + Math.sin(a) * (R - 26)); g.lineTo(cx + Math.cos(a) * (R - (i % 30 ? 14 : 4)), cy + Math.sin(a) * (R - (i % 30 ? 14 : 4))); g.stroke(); }
  g.fillStyle = "#2a180a"; g.font = "bold 19px serif"; g.textAlign = "center"; g.textBaseline = "middle";
  ZOD.forEach((z, i) => { const a = (i / 12) * 6.283 - Math.PI / 2 + 0.26; g.save(); g.translate(cx + Math.cos(a) * (R - 52), cy + Math.sin(a) * (R - 52)); g.rotate(Math.sin(a) > 0.1 ? a - Math.PI / 2 : a + Math.PI / 2); g.fillText(z, 0, 0); g.restore();
    const b = (i / 12) * 6.283 - Math.PI / 2; g.beginPath(); g.moveTo(cx + Math.cos(b) * (R - 78), cy + Math.sin(b) * (R - 78)); g.lineTo(cx + Math.cos(b) * (R - 26), cy + Math.sin(b) * (R - 26)); g.lineWidth = 3; g.stroke(); });
  const gr = g.createRadialGradient(cx, cy, 10, cx, cy, R - 84); gr.addColorStop(0, "#d8b070"); gr.addColorStop(1, "#a87a40"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R - 84, 0, 7); g.fill();
  g.fillStyle = "#2a180a"; g.font = "bold 24px serif"; g.fillText("ΗΛΙΟΣ · ΣΕΛΗΝΗ", cx, 46); g.font = "16px serif"; g.fillText("ΚΑΙ ΠΛΑΝΗΤΑΙ", cx, 74);
  g.strokeStyle = "#4a2e14"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); });
const front = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), plateM(frontT)); front.position.set(0, MH / 2, MD / 2 + 0.003); mech.add(front);
const PIV = V(0, MC, MD / 2 + 0.01);
const pointer = (len, color, ball) => { const g = new THREE.Group(); g.position.copy(PIV); mech.add(g); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.01, len, 0.005), new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness: 0.3 })); arm.position.y = len / 2; g.add(arm);
  const b = new THREE.Mesh(new THREE.SphereGeometry(ball, 24, 14), new THREE.MeshStandardMaterial({ color, metalness: 0.5, roughness: 0.25, emissive: color, emissiveIntensity: 0.4 })); b.position.y = len; g.add(b); g.userData.ball = b; return g; };
const sunP = pointer(0.2, 0xffc040, 0.026), moonP = pointer(0.15, 0xeeeef6, 0.024);
const moonHalf = new THREE.Mesh(new THREE.SphereGeometry(0.0248, 24, 14, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x14141c, roughness: 0.4 })); moonP.userData.ball.add(moonHalf);
const sunRays = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xffd060, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); sunRays.scale.set(0.12, 0.12, 1); sunP.userData.ball.add(sunRays);
{ const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 16), bronzeM); hub.rotation.x = Math.PI / 2; hub.position.copy(PIV).add(V(0, 0, 0.006)); mech.add(hub); }
// BACK plate: Metonic (upper) and Saros eclipse (lower) spiral dials
const SAROS = { cy: 0.2, r0: 0.03, k: 0.0105, turns: 4 }, META = { cy: 0.5, r0: 0.03, k: 0.0095, turns: 5 };
const spiralPt = (sp, a) => [Math.cos(a) * (sp.r0 + sp.k * a), Math.sin(a) * (sp.r0 + sp.k * a)];
const GLYPH_A = 2 * Math.PI * 3 + 1.1; // where the Saros pointer stops: an eclipse glyph
const backT = cvTex(560, 700, (g, w, h) => { g.fillStyle = "#b08048"; g.fillRect(0, 0, w, h); patina(g, w, h); g.strokeStyle = "#3a220c";
  for (const sp of [SAROS, META]) { const cx = w / 2, cy = h - sp.cy * 1000; g.lineWidth = 4; g.beginPath(); for (let a = 0; a <= sp.turns * 6.283; a += 0.05) { const [x, y] = spiralPt(sp, a); g.lineTo(cx + x * 1000, cy - y * 1000); } g.stroke();
    g.lineWidth = 2; for (let a = 0; a < sp.turns * 6.283; a += 0.35) { const [x1, y1] = spiralPt(sp, a), [x2, y2] = spiralPt(sp, a + 6.283); g.beginPath(); g.moveTo(cx + x1 * 1000, cy - y1 * 1000); g.lineTo(cx + x2 * 1000, cy - y2 * 1000); g.stroke(); } }
  const cx = w / 2, cy = h - SAROS.cy * 1000; g.fillStyle = "#7a1a0a"; g.font = "bold 24px serif"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let a = 0.5; a < SAROS.turns * 6.283; a += 1.3) { const [x, y] = spiralPt(SAROS, a + 3.2); g.fillText(a % 2.6 < 1.3 ? "Σ" : "Η", cx + x * 1000, cy - y * 1000); }
  g.font = "bold 22px serif"; g.fillText("ΕΚΛΕΙΨΕΙΣ", cx, h - 24); g.fillText("ΜΕΤΩΝ", cx, 30); g.strokeStyle = "#4a2e14"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); });
const back = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), plateM(backT)); back.rotation.y = Math.PI; back.position.set(0, MH / 2, -MD / 2 - 0.003); mech.add(back);
const sarosP = new THREE.Group(); sarosP.position.set(0, SAROS.cy, -MD / 2 - 0.01); mech.add(sarosP);
{ const arm = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.2, 0.004), new THREE.MeshStandardMaterial({ color: 0x2a1a0a, metalness: 0.6 })); arm.position.y = 0.1; sarosP.add(arm); }
const sarosBall = new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffd060, metalness: 0.6, emissive: 0xffa020, emissiveIntensity: 0.5 })); mech.add(sarosBall);
const glyphGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xffc040, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); mech.add(glyphGlow);
function sarosAt(a) { const [x, y] = spiralPt(SAROS, a); sarosP.rotation.z = Math.atan2(x, y); sarosBall.position.set(-x, SAROS.cy + y, -MD / 2 - 0.016); const [gx, gy] = spiralPt(SAROS, GLYPH_A); glyphGlow.position.set(-gx, SAROS.cy + gy, -MD / 2 - 0.02); }
// RIGHT: hand crank
const crank = new THREE.Group(); crank.position.set(MW / 2 + 0.01, 0.3, 0); mech.add(crank);
{ const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 10), bronzeM); ax.rotation.z = Math.PI / 2; ax.position.x = 0.03; crank.add(ax); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.14, 0.022), bronzeM); arm.position.set(0.06, 0.06, 0); crank.add(arm);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.07, 12), new THREE.MeshStandardMaterial({ color: 0x3a2418 })); knob.rotation.z = Math.PI / 2; knob.position.set(0.095, 0.12, 0); crank.add(knob); crank.userData.knob = knob; }
// LEFT: the gear train behind glass (gears mesh: centre distance = sum of radii; speed ratio = radius ratio)
const train = new THREE.Group(); train.position.set(-MW / 2 + 0.06, MC * 0.38, 0); train.rotation.y = -Math.PI / 2; train.scale.setScalar(0.62); mech.add(train);
const TG = []; function tgear(r, parent, ang, z = 0) { const c = parent ? [parent.c[0] + Math.cos(ang) * (parent.r + r), parent.c[1] + Math.sin(ang) * (parent.r + r)] : [0, MC];
  const n = Math.max(12, Math.round(r * 520)); const g = gear(r, n, bronzeM, 0.01); g.position.set(c[0], c[1], z); train.add(g); const o = { g, r, c, n, ratio: parent ? -parent.ratio * parent.r / r : 1, ph: parent ? Math.PI / n : 0 }; TG.push(o); return o; }
{ const b1 = tgear(0.13, null, 0); const a2 = tgear(0.045, b1, 0.5), a3 = tgear(0.07, a2, -0.3), a4 = tgear(0.04, b1, 2.4), a5 = tgear(0.055, a4, 1.8), a6 = tgear(0.03, b1, -1.2), a7 = tgear(0.05, a6, -0.4), a8 = tgear(0.035, a3, 1.0);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(MD - 0.04, MH - 0.07), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.1, depthWrite: false })); glass.position.set(0, MH / 2, 0.05); glass.visible = false; train.add(glass);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(MD - 0.04, MH - 0.07), new THREE.MeshStandardMaterial({ color: 0x1e140a, roughness: 0.9 })); plate.scale.set(0.8, 0.55, 1); plate.position.set(0, MC, -0.05); train.add(plate); }
const backLight = new THREE.PointLight(0xffd8a0, 0, 2.5, 1.5); backLight.position.set(0.15, 0.5, -0.9); mech.add(backLight);
const trainLight = new THREE.PointLight(0xffc070, 0, 1.2, 1.5); trainLight.position.set(-MW / 2 - 0.25, MC + 0.15, 0.15); mech.add(trainLight);
// one crank angle drives everything: gears by ratio, Sun pointer (1 turn = 1 year), Moon pointer (about 13.4 turns a year), Moon ball phase, Saros pointer
function mechAt(ang) { crank.rotation.x = -ang; TG.forEach((o) => (o.g.rotation.z = o.ph + ang * o.ratio * 0.5)); sunP.rotation.z = -ang * 0.05; moonP.rotation.z = -ang * 0.05 * 13.37;
  moonP.userData.ball.rotation.y = ang * 0.05 * 12.37; }
// labels on screen follow these points
const ANCH = { dial: () => mech.localToWorld(PIV.clone()), crank: () => crank.userData.knob.getWorldPosition(V(0, 0, 0)), gears: () => mech.localToWorld(V(-MW / 2 - 0.02, MC + 0.05, 0)),
  sun: () => sunP.userData.ball.getWorldPosition(V(0, 0, 0)), moon: () => moonP.userData.ball.getWorldPosition(V(0, 0, 0)), saros: () => glyphGlow.getWorldPosition(V(0, 0, 0)) };
const greek = cast({ skin: "#d8a878", hair: "#2a1a10", uniform: "#f2ece0", sash: "#3a6ab0", trousers: "#d8a878", tunic: true, mustache: true }, V(RG.x - 0.45, 0, 0.35));
// eclipse sky dome (only in the eclipse shot): stars, the Sun's corona and the Moon's black disc
const eSky = new THREE.Group(); scene.add(eSky);
{ const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(Float32Array.from({ length: 900 }, (_, i) => { const k = Math.floor(i / 3), a = (k * 2.399) % 6.28, y = 0.25 + ((k * 0.618) % 1) * 0.75, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q * 300 + RG.x, y * 300, Math.sin(a) * q * 300][i % 3]; }), 3)), new THREE.PointsMaterial({ map: softDot, color: 0xffffff, size: 4, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false }));
  eSky.add(stars); }
const corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: cvTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(0.3, "rgba(255,240,200,0.8)"); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,250,230,0.6)"; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; g.lineWidth = 1 + (i % 3); g.beginPath(); g.moveTo(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40); g.lineTo(128 + Math.cos(a) * (80 + (i * 37) % 45), 128 + Math.sin(a) * (80 + (i * 37) % 45)); g.stroke(); } }), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
const SUNPOS = V(RG.x + 3.5, 21, -30); corona.position.copy(SUNPOS); corona.scale.set(16, 16, 1); scene.add(corona);
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); sunDisc.position.copy(SUNPOS).add(V(0, 0, -0.5)); sunDisc.lookAt(RG.x, 1.5, 6); scene.add(sunDisc);
const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(3.3, 48), new THREE.MeshBasicMaterial({ color: 0x05050a, fog: false })); moonDisc.lookAt(RG.x, 1.5, 6); scene.add(moonDisc);

post(st, { bloom: 0.55, bloomThreshold: 0.8, dof: { focus: 4, aperture: 0.001, maxblur: 0.01 }, ao: false });

// ---------------- camera + timing helpers ----------------
const clamp = (x) => Math.min(1, Math.max(0, x));
const prog = (t, a, b, e = ease.inOut) => e(clamp((t - a) / (b - a)));
const lerpV = (a, b, k) => a.clone().lerp(b, k);
let aperture = 0.001, FX = { yaw: 0, blur: 0, z: 0 };
const SETCH = [K.found, K.gears, K.mech, K.built].filter((x) => x != null);
const PUNCH = ["hook.computer", "found.bronze", "gears.gears", "mech.antikythera", "mech.eclipses", "built.computer"].map((k) => K[k]).filter((x) => x != null);
function camFx(t) { let yaw = 0, blur = 0, z = 0; const sm = (q) => q * q * (3 - 2 * q);
  SETCH.forEach((c, i) => { const d = t - c, sg = i % 2 ? 1 : -1; if (d >= -0.2 && d < 0) yaw = sg * 0.32 * sm((d + 0.2) / 0.2); else if (d >= 0 && d < 0.28) yaw = -sg * 0.32 * sm(1 - d / 0.28); if (d > -0.16 && d < 0.2) blur = Math.max(blur, 14 * sm(1 - Math.abs(d) / (d < 0 ? 0.16 : 0.2))); });
  PUNCH.forEach((p) => { const d = t - p; if (d >= 0 && d < 0.5) z = Math.max(z, d < 0.05 ? d / 0.05 : Math.pow(1 - (d - 0.05) / 0.45, 2)); });
  return { yaw, blur, z }; }
function look(pos, tgt, fov, focusAt, shake = 0, t = 0) { const s = shake ? V(Math.sin(t * 37) * shake, Math.sin(t * 41 + 1) * shake, 0) : V(0, 0, 0);
  camera.position.copy(pos).add(s); camera.lookAt(tgt); camera.rotateY(FX.yaw); camera.rotateZ(FX.yaw * 0.2); camera.fov = fov * (1 - 0.08 * FX.z); camera.near = 0.03; camera.updateProjectionMatrix();
  if (st.dof) { st.dof.uniforms.focus.value = camera.position.distanceTo(focusAt || tgt); st.dof.uniforms.aperture.value = aperture; } }
const blinkAt = (t, seed) => { const p = (t + seed * 1.37) % 3.1; return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0; };
function idle(p, t, i, pose, expr) { setPuppet(p, { pose, expr, blink: blinkAt(t, i), breathe: t + i }); }
function swim(p, t, i) { const ph = Math.sin((t + i * 0.3) * 4); setPuppet(p, { blend: ["walk1", "walk2", (ph + 1) / 2], expr: "focus", blink: blinkAt(t, i) }); p.position.y = 0.05 + Math.abs(ph) * 0.04; }
function only(list) { people.forEach((p) => { p.visible = list.includes(p); p.userData.blob.visible = p.visible; }); }
const head = (p, up = 1.55) => p.position.clone().add(V(0, up, 0));
const k_ = (name, fallback) => (K[name] != null ? K[name] : fallback);

// ---------------- shots (cut on the narrator's words) ----------------
const kDozens = k_("gears.dozens", (K.gears + K.mech) / 2), kInter = k_("gears.interconnected", kDozens + 1), kAnc = k_("mech.ancient", K.mech + 1.6), kSun = k_("mech.sun", kAnc + 2), kEcl = k_("mech.eclipses", kSun + 1.6), kBronze = k_("found.bronze", K.found + 1.6);
const S = [
  { a: 0, b: K.found, set: "U1" }, { a: K.found, b: kBronze, set: "U2" }, { a: kBronze, b: K.gears, set: "U3" },
  { a: K.gears, b: kDozens, set: "L1" }, { a: kDozens, b: kInter + 0.6, set: "M1" }, { a: kInter + 0.6, b: K.mech, set: "L2" },
  { a: K.mech, b: kAnc, set: "R1" }, { a: kAnc, b: kAnc + 1.0, set: "R2" }, { a: kAnc + 1.0, b: kSun, set: "R2b" }, { a: kSun, b: kSun + 0.85, set: "R3" }, { a: kSun + 0.85, b: kEcl + 0.3, set: "R3b" },
  { a: kEcl + 0.3, b: K.built + 1.0, set: "R4" }, { a: K.built + 1.0, b: END + 1, set: "R5" },
];
window.MECH_SHOTS = { kAnc, kSun, kEcl };
// crank angle over the whole film: slow in the reveal, fast while cranked, keeps going in the dial shots, lands the Saros pointer on its glyph at "eclipses"
const crankAng = (t) => t < kAnc ? t * 0.4 : t < kEcl ? kAnc * 0.4 + (t - kAnc) * 7 : kAnc * 0.4 + (kEcl - kAnc) * 7;
function draw(t) {
  FX = camFx(t); const s = S.find((x) => t >= x.a && t < x.b) || S[S.length - 1]; const u = (a, b, e) => prog(t, a, b, e), k = u(s.a, s.b, ease.linear), ke = u(s.a, s.b, ease.out);
  const set = s.set[0]; setLook(set === "U" ? "sea" : set === "L" ? "lab" : set === "M" ? "macro" : s.set === "R4" ? "eclipse" : "greek"); if (set === "R") mechAt(crankAng(t)); trainLight.intensity = s.set === "R2b" ? 2.5 : 0; backLight.intensity = 0; glyphGlow.material.opacity = 0; sarosAt(GLYPH_A * clamp((t - K.mech) / (kEcl - K.mech)));
  aperture = 0.001; bub.visible = set === "U"; corona.visible = sunDisc.visible = moonDisc.visible = s.set === "R4"; fish.forEach((f) => (f.visible = set === "U"));
  lump.position.copy(LUMP); lump.rotation.set(0, 0, 0); lumpGlow.position.copy(LUMP).add(V(0, 0.15, 0)); lumpGlow.visible = set === "U"; lumpGlow.material.opacity = 0.35 + Math.sin(t * 3) * 0.15;
  if (set === "U") { caust.material.map.offset.set(t * 0.03, t * 0.02); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V(1, 1, 1);
    GR.forEach(([x, z, ph, h], i) => { q.setFromEuler(new THREE.Euler(Math.sin(t * 1.2 + ph) * 0.25, i, 0)); sc.set(1, h, 1); m4.compose(V(x, 0, z), q, sc); grass.setMatrixAt(i, m4); }); grass.instanceMatrix.needsUpdate = true;
    fish.forEach((f, i) => { const o = f.userData.o, a = t * 0.35 + o[0]; f.position.set(-3 + ((t * 0.6 + o[0] * 2) % 8), 1.6 + o[1] + Math.sin(t * 2 + i) * 0.08, -2.5 + o[2] * 0.6 + Math.sin(a) * 0.2); }); }
  grass.visible = set === "U";
  switch (s.set) {
    case "U1": { // HOOK: dramatic dive from murky blue down onto the glowing bronze lump in the wreck; a diver's gloved hand reaches in
      only([diver1]); diver1.position.set(1.35, 0, 0.05); idle(diver1, t, 1, "point", "surprise"); fitShadow(st, [0, 0, -1], 6);
      const e = ease.inOut(clamp(t / Math.max(0.5, s.b - 0.4)));
      look(lerpV(V(3.5, 7.5, 7.0), V(1.05, 0.85, 1.4), e), lerpV(V(-0.5, 0, -3), LUMP.clone().add(V(0, 0.1, 0)), e), 52, LUMP); aperture = 0.0006 + e * 0.0016; break; }
    case "U2": { // two divers walk along the wreck past spilled amphorae (side track)
      only([diver1, diver2]); diver1.position.set(-1.2 + k * 1.6, 0, 0.3); diver2.position.set(-2.4 + k * 1.6, 0, -0.2); swim(diver1, t, 1); swim(diver2, t, 2); fitShadow(st, [0, 0, -1], 7);
      look(lerpV(V(-2.6, 1.6, 4.4), V(-0.8, 1.5, 4.0), k), V(-0.6 + k * 1.2, 1.0, -0.6), 54, diver1.position.clone().add(V(0, 1.2, 0))); aperture = 0.0008; break; }
    case "U3": { // "bronze object": diver1 lifts the lump into the light, diver2 points at it
      only([diver1, diver2]); diver1.position.set(0.95, 0, 0.1); diver2.position.set(-0.3, 0, -0.2); const lift = u(s.a, s.a + 0.8, ease.out);
      idle(diver1, t, 1, "carry", "wow"); idle(diver2, t, 2, "point", "surprise"); diver1.updateMatrixWorld(true);
      const a = diver1.userData.arms[0].hand.getWorldPosition(V(0, 0, 0)), b = diver1.userData.arms[1].hand.getWorldPosition(V(0, 0, 0)); lump.position.copy(LUMP.clone().lerp(a.add(b).multiplyScalar(0.5).add(V(0, 0.1, 0.1)), lift)); lump.rotation.y = t * 0.6;
      lumpGlow.position.copy(lump.position).add(V(0, 0.1, 0)); fitShadow(st, [0.5, 0, 0], 5);
      look(lerpV(V(0.4, 1.3, 3.4), V(0.5, 1.45, 3.0), ke), V(0.6, 1.4, 0), 50, lump.position); aperture = 0.0014; break; }
    case "L1": { // 1902 museum workroom: a scholar leans over the corroded lump with a magnifying glass (slow push)
      only([scholar]); idle(scholar, t, 3, "think", "focus"); lens.position.set(L.x + 0.15, 1.18 + Math.sin(t * 2) * 0.01, 0.2); lens.rotation.set(-1.2, 0, 0); fitShadow(st, [L.x, 0, 0], 3);
      look(lerpV(V(L.x + 0.9, 1.7, 2.0), V(L.x + 0.6, 1.55, 1.4), ke), V(L.x + 0.05, 1.1, 0.05), 46, frag.position); aperture = 0.0018; break; }
    case "M1": { // "dozens of tiny, interconnected gears": macro close-up, gears turning, slow push and slide
      only([]); GEARS.forEach((g, i) => (g.g.rotation.z = g.dir * (t * 0.5 * 0.5) / g.r * 0.5 + (i === 0 ? 0 : 0.06))); fitShadow(st, [M.x, 1, 0], 2);
      look(lerpV(V(M.x - 0.5, 1.6, 2.1), V(M.x + 0.4, 1.3, 1.5), ke), V(M.x + 0.05 + k * 0.2, 1.2, 0), 44, V(M.x, 1.2, 0)); aperture = 0.0022; break; }
    case "L2": { // back to the scholar: he jerks back, glasses up, astonished
      only([scholar]); idle(scholar, t, 3, "shrug", "wow"); lens.position.set(L.x + 0.45, 1.3, 0.3); lens.rotation.set(-0.3, 0, 0.4); frag.userData.g.rotation.z = t; fitShadow(st, [L.x, 0, 0], 3);
      look(lerpV(V(L.x + 0.4, 1.75, 1.7), V(L.x + 0.35, 1.8, 1.45), ke), head(scholar, 1.45), 44, head(scholar, 1.5)); aperture = 0.002; break; }
    case "R1": { // "the Antikythera Mechanism": hero reveal, a slow orbit from the front dial round to the open, glass-covered side
      only([greek]); greek.position.set(RG.x - 0.45, 0, 0.35); idle(greek, t, 4, "hands", "proud"); fitShadow(st, [RG.x, 0, 0], 4);
      const an = -0.35 + 0.95 * ke, rr = 1.25; const c = mech.position.clone().add(V(0, MC, 0)); look(V(c.x + Math.sin(an) * rr, c.y + 0.25, c.z + Math.cos(an) * rr), c, 44, c); aperture = 0.0014; break; }
    case "R2": { // the Greek grips the crank and turns it
      only([greek]); greek.position.set(RG.x + 1.15, 0, -0.95); setPuppet(greek, { blend: ["hands", "pump", (Math.sin(t * 14) + 1) / 2], expr: "focus", blink: blinkAt(t, 4) }); fitShadow(st, [RG.x, 0, 0], 3);
      const c = mech.position.clone().add(V(MW / 2 + 0.06, 0.36, 0)); look(lerpV(V(RG.x + 1.2, 1.5, 0.8), V(RG.x + 1.1, 1.46, 0.65), ke), c.clone().add(V(0, 0.08, -0.1)), 46, c); aperture = 0.0012; break; }
    case "R2b": { // inside: the gear train behind the glass, every wheel turning at its own speed
      only([]); fitShadow(st, [RG.x, 0, 0], 2); const c = mech.localToWorld(V(-MW / 2, MC, 0));
      look(lerpV(V(c.x - 1.0, c.y + 0.1, c.z + 0.3), V(c.x - 0.85, c.y + 0.06, c.z + 0.18), ke), c, 44, c); aperture = 0.0012; break; }
    case "R3": { // front dial close: the golden Sun and the silver Moon sweep round the Greek zodiac, the Moon ball turns through its phases
      only([]); fitShadow(st, [RG.x, 0, 0], 2); const d = mech.localToWorld(PIV.clone()); look(lerpV(V(d.x + 0.12, d.y + 0.05, d.z + 0.62), V(d.x + 0.08, d.y + 0.03, d.z + 0.5), ke), d, 42, d); aperture = 0.0012; break; }
    case "R3b": { // back: the Saros eclipse dial; the pointer spirals onto an eclipse glyph, which flares on "eclipses"
      only([]); fitShadow(st, [RG.x, 0, 0], 2); const g = ANCH.saros(); const hit = t >= kEcl ? Math.max(0, 1 - (t - kEcl) / 0.5) : 0; glyphGlow.material.opacity = t >= kEcl ? 0.5 + hit * 0.5 : 0; glyphGlow.scale.setScalar(0.035 + hit * 0.05); backLight.intensity = 0.9; renderer.toneMappingExposure = 0.82;
      const d = mech.localToWorld(V(0, SAROS.cy + 0.03, -MD / 2)); look(lerpV(V(d.x - 0.1, d.y + 0.06, d.z - 0.6), V(g.x - 0.04, g.y + 0.02, d.z - 0.36), u(s.a, kEcl, ease.inOut)), lerpV(d, g, u(s.a, kEcl, ease.inOut)), 42, g); aperture = 0.001; break; }
    case "R4": { // ECLIPSE: the sky goes dark over the temple, the Moon slides over the Sun, the corona blazes; the Greek looks up in awe
      only([greek]); greek.position.set(RG.x - 0.45, 0, 0.35); idle(greek, t, 4, "pointUp", "wow"); fitShadow(st, [RG.x, 0, 0], 4);
      const c = u(s.a, s.a + 1.3, ease.inOut); moonDisc.position.copy(SUNPOS).add(V(5.5 * (1 - c), 1.2 * (1 - c), 0.5)); corona.material.opacity = c; corona.scale.setScalar(10 + 8 * c);
      renderer.toneMappingExposure = 1.2 - 0.25 * c;
      look(lerpV(V(RG.x - 1.3, 0.9, 3.2), V(RG.x - 1.4, 0.7, 3.8), ke), lerpV(V(RG.x + 0.6, 8.5, -14), V(RG.x + 1.2, 10.5, -18), ke), 58, SUNPOS); aperture = 0.0002; break; }
    default: { // R5: pull back to the whole mechanism on its pedestal, the Greek points at it; temple behind
      only([greek]); greek.position.set(RG.x - 0.45, 0, 0.35); idle(greek, t, 4, "point", "proud"); fitShadow(st, [RG.x, 0, 0], 6);
      look(lerpV(V(RG.x + 0.1, 1.5, 2.4), V(RG.x + 0.2, 2.0, 6.0), u(s.a, Math.min(END, s.a + 3.2), ease.inOut)), V(RG.x, 1.5, -1), 50, mech.position); aperture = 0.0006; }
  }
  // diver bubbles
  if (set === "U") { const p = bub.geometry.attributes.position; [diver1, diver2].forEach((d, di) => { for (let i = 0; i < 30; i++) { const ph = ((t * 0.7 + i / 30) % 1); const hp = d.position.clone().add(V(0.15, 2.0, 0)); p.setXYZ(di * 30 + i, hp.x + Math.sin(i * 3 + t * 2) * 0.08, hp.y + ph * 2.2, hp.z + Math.cos(i * 2) * 0.06); } }); p.needsUpdate = true; }
  return null;
}

// ---------------- per frame ----------------
const BASEF = getComputedStyle(cv).filter;
st.after = [() => { for (const el of document.querySelectorAll(".tag")) { const f = ANCH[el.dataset.anchor]; if (!f) continue; const p = toScreen(st, f().toArray(), 1080, 1920);
  el.style.left = Math.min(1000, Math.max(80, p.x)) + "px"; el.style.top = Math.min(1250, Math.max(470, p.y)) + "px"; } }];
boot(st, (t) => { const r = draw(t);
  const hitD = PUNCH.reduce((m, x) => (t >= x && t - x < m ? t - x : m), 9), hit = hitD < 0.45 ? Math.sin((hitD / 0.45) * Math.PI) : 0;
  people.forEach((p, i) => { if (!p.visible) return; p.userData.faceCam(camera); p.userData.blob.position.set(p.position.x, 0.02, p.position.z);
    p.userData.rig.rotation.z = Math.sin(t * 1.6 + i * 1.1) * 0.03; p.userData.headCard.rotation.z = Math.sin(t * 2.4 + i * 0.7) * 0.05 + hit * 0.08 * (i % 2 ? 1 : -1); p.userData.headCard.position.y = hit * 0.06 + Math.abs(Math.sin(t * 3.1 + i)) * 0.012;
    setPuppet(p, { look: [0, 0.6, 0, -0.6][Math.floor(t / 1.3 + i * 0.7) % 4] }); });
  if (snow.visible) moveSnow(t, 6);
  cv.style.filter = FX.blur > 0.5 ? `url(#whip) ${BASEF}` : BASEF; document.getElementById("wb")?.setAttribute("stdDeviation", `${FX.blur.toFixed(1)} 0`); return r; });
ready();
