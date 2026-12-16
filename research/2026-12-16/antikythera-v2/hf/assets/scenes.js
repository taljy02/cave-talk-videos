// "They Called It Impossible" (the Antikythera Mechanism, story cut, 2026-12-16): sets far apart in one world, shots timed to the narrator's words (window.TIMING.k).
// Story standard: research/reference/production-standard.md ("Story Shorts"). Camera always moving, places change by cross-dissolve, few hard cuts, no whips or zoom punches.
// U underwater wreck (origin) · S sea surface + sponge boat, 1901 (-80, 0, 60) · L museum workroom, 1902 (+40 x) · M gear train (+80 x) · X scan lab (+120 x)
// Q museum gallery, the 50 years (+160 x) · R Greek courtyard with the reconstructed mechanism, eclipse, bike, ruins (-40 x)
import * as THREE from "three";
import { stage, fitShadow, rng, blob, boot, ease, stone, toScreen, boat, water } from "./stone-kit.js";
import { post, tex2, beam } from "./look.js";
import { puppet, setPuppet } from "./puppet.js";

const T = window.TIMING, K = T.k, END = T.end;
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; let ready; window.__hf.buildReady.sets = new Promise((r) => (ready = r));
const cv = document.getElementById("gl"); const HALF = cv.width < 1000;
const st = stage(cv, { width: cv.width, height: cv.height, sunDir: [0.3, 0.9, 0.3], warmth: 0.4, fog: 0.05, ssaa: +(new URLSearchParams(location.search).get("ssaa") || (HALF ? 1 : 2)) });
const { scene, camera, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z); const R = rng(23);
renderer.shadowMap.type = THREE.PCFSoftShadowMap; const SM = +(new URLSearchParams(location.search).get("sm") || (HALF ? 1024 : 2048)); st.key.shadow.mapSize.set(SM, SM); st.key.shadow.radius = 4;
const hemi = scene.children.find((o) => o.isHemisphereLight); const sky = st.sky.material.uniforms;
const U = V(0, 0, 0), L = V(40, 0, 0), M = V(80, 0, 0), XL = V(120, 0, 0), Q = V(160, 0, 0), RG = V(-40, 0, 0), SS = V(-80, 0, 60);

// ---------------- looks ----------------
const LOOKS = {
  sea: { sun: [0.2, 0.95, 0.25], key: 0x9fe6ff, keyI: 2.4, hs: 0x5ab8d8, hg: 0x0a2a3a, hi: 1.3, top: 0x1a6a8a, bot: 0x08303e, fog: 0x0f4a5e, fd: 0.085, exp: 1.15 },
  surface: { sun: [-0.5, 0.75, 0.45], key: 0xfff0d0, keyI: 3.0, hs: 0xa8d0f0, hg: 0x4a6a7a, hi: 1.2, top: 0x2a6ad0, bot: 0x9ccff0, fog: 0xa8d4f0, fd: 0.004, exp: 0.95 },
  lab: { sun: [0.7, 0.5, 0.5], key: 0xffd6a0, keyI: 1.9, hs: 0xd8c8b0, hg: 0x3a2a1a, hi: 1.05, top: 0x3a2a1a, bot: 0x2a1a10, fog: 0x2a1e14, fd: 0.02, exp: 0.98 },
  museum: { sun: [0.8, 0.55, 0.3], key: 0xffe0b0, keyI: 2.2, hs: 0xd8ccb8, hg: 0x3a2e22, hi: 0.95, top: 0x3a2e22, bot: 0x2a2018, fog: 0x2a2018, fd: 0.02, exp: 1.0 },
  xray: { sun: [0.2, 0.9, 0.5], key: 0x9ad0ff, keyI: 0.6, hs: 0x2a4a7a, hg: 0x05080f, hi: 0.55, top: 0x03060c, bot: 0x06101c, fog: 0x050a14, fd: 0.05, exp: 1.15 },
  macro: { sun: [0.5, 0.6, 0.7], key: 0xffc890, keyI: 2.4, hs: 0x8a7050, hg: 0x1a120a, hi: 0.7, top: 0x0e0a06, bot: 0x1a120a, fog: 0x120c08, fd: 0.06, exp: 1.12 },
  greek: { sun: [-0.7, 0.35, 0.55], key: 0xffc488, keyI: 3.4, hs: 0x9db8e8, hg: 0x6a5040, hi: 1.15, top: 0x4a78c0, bot: 0xffc890, fog: 0xf0d8b8, fd: 0.006, exp: 1.06 },
  eclipse: { sun: [-0.3, 0.8, 0.4], key: 0x8a9ad8, keyI: 1.0, hs: 0x3a4a8a, hg: 0x1a1420, hi: 0.75, top: 0x05060f, bot: 0x2a2440, fog: 0x1a1830, fd: 0.004, exp: 1.2 },
  dusk: { sun: [-0.8, 0.18, 0.5], key: 0xff9a5a, keyI: 2.6, hs: 0x7a6aa8, hg: 0x3a2a30, hi: 0.95, top: 0x1a2250, bot: 0xff9a60, fog: 0xc88a70, fd: 0.006, exp: 1.08 },
};
let lookNow = null;
function setLook(n) { if (lookNow === n) return; lookNow = n; const L_ = LOOKS[n]; st.setSun(L_.sun, { color: L_.key, intensity: L_.keyI }); hemi.color.set(L_.hs); hemi.groundColor.set(L_.hg); hemi.intensity = L_.hi;
  sky.top.value.set(L_.top); sky.bot.value.set(L_.bot); scene.fog.color.set(L_.fog); scene.fog.density = L_.fd; renderer.toneMappingExposure = L_.exp;
  rays.forEach((r) => (r.visible = n === "sea")); snow.visible = n === "sea" || n === "macro" || n === "xray"; caust.visible = n === "sea"; eSky.visible = n === "eclipse" || n === "dusk"; }

// ---------------- helpers ----------------
const cvTex = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } t.userData.c = c; return t; };
const box = (w, h, d, m, x, y, z, parent = scene) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
const softDot = cvTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const bronzeM = new THREE.MeshStandardMaterial({ color: 0xc08a48, metalness: 0.85, roughness: 0.38 });
const corrodeM = new THREE.MeshStandardMaterial({ color: 0x5f7a5c, metalness: 0.35, roughness: 0.85, map: cvTex(128, 128, (g) => { g.fillStyle = "#5f7a5c"; g.fillRect(0, 0, 128, 128); const r = rng(4); for (let i = 0; i < 400; i++) { g.fillStyle = ["#7a9a72", "#4a5e44", "#8a6a3a", "#3a4a38"][i % 4]; g.globalAlpha = 0.5; g.fillRect(r() * 128, r() * 128, 2 + r() * 5, 2 + r() * 5); } }) });
const planks = (rep, color) => new THREE.MeshStandardMaterial({ map: (() => { const t = tex2.planks().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.needsUpdate = true; return t; })(), color, roughness: 0.85 });
function gearGeo(r, teeth, thick = 0.02, hole = 0.25) { const s = new THREE.Shape(), d = r * 0.09;
  for (let i = 0; i < teeth; i++) { const a0 = (i / teeth) * Math.PI * 2, a1 = ((i + 0.25) / teeth) * Math.PI * 2, a2 = ((i + 0.5) / teeth) * Math.PI * 2, a3 = ((i + 0.75) / teeth) * Math.PI * 2;
    const p = (a, rr) => [Math.cos(a) * rr, Math.sin(a) * rr]; if (i === 0) s.moveTo(...p(a0, r - d)); s.lineTo(...p(a1, r - d)); s.lineTo(...p(a1 + 0.02 / teeth, r + d)); s.lineTo(...p(a2, r + d)); s.lineTo(...p(a3, r - d)); s.lineTo(...p(a0 + Math.PI * 2 / teeth, r - d)); }
  const h = new THREE.Path(); h.absarc(0, 0, r * hole, 0, Math.PI * 2, true); s.holes.push(h);
  for (let k = 0; k < 4; k++) { const w = new THREE.Path(), a = k * Math.PI / 2 + 0.4, rr = r * 0.58; w.absarc(Math.cos(a) * rr, Math.sin(a) * rr, r * 0.2, 0, Math.PI * 2, true); s.holes.push(w); }
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.2, bevelSize: thick * 0.2, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -thick / 2); return g; }
function gear(r, teeth, m = bronzeM, thick) { const g = new THREE.Mesh(gearGeo(r, teeth, thick ?? r * 0.12), m); g.castShadow = g.receiveShadow = true; g.userData.teeth = teeth; return g; }
const people = [];
function cast(spec, p) { const q = puppet({ hat: "none", pouches: false, ...spec }); q.position.copy(p); scene.add(q); people.push(q); const b = blob(0.9, 0.6); scene.add(b); q.userData.blob = b; return q; }
function card(w, h, draw, opts = {}) { const t = cvTex(Math.round(w * 400), Math.round(h * 400), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: !!opts.alpha, alphaTest: opts.alpha ? 0.4 : 0, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: opts.glow ?? 0.15 })); m.userData.tex = t; return m; }
function puff(n, color, size) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: softDot, color, size, transparent: true, opacity: 0.8, depthWrite: false })); p.frustumCulled = false; p.visible = false; scene.add(p); p.userData.seed = Array.from({ length: n }, () => [R() - 0.5, R(), R() - 0.5, 0.5 + R()]); return p; }
function puffAt(p, origin, age, spread = 0.6, rise = 0.5, life = 1.2) { if (age < 0 || age > life) { p.visible = false; return; } p.visible = true; const a = p.geometry.attributes.position, k = age / life, e = 1 - (1 - k) ** 2;
  p.userData.seed.forEach(([x, y, z, s], i) => a.setXYZ(i, origin.x + x * spread * e * s * 2, origin.y + y * rise * e - k * k * 0.1, origin.z + z * spread * e * s * 2)); a.needsUpdate = true; p.material.opacity = 0.85 * (1 - k); }

// ================= U: underwater wreck =================
const sandT = cvTex(256, 256, (g, w) => { g.fillStyle = "#c8b48a"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(120,100,70,0.35)"; g.lineWidth = 3; for (let y = 0; y < w; y += 14) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.08 + y) * 4); g.stroke(); } }, [24, 24]);
const seabed = new THREE.Mesh(new THREE.PlaneGeometry(60, 60, 40, 40), new THREE.MeshStandardMaterial({ map: sandT, roughness: 1 })); seabed.rotation.x = -Math.PI / 2;
{ const p = seabed.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 0.3) * 0.25 + Math.cos(p.getY(i) * 0.25) * 0.3); seabed.geometry.computeVertexNormals(); }
seabed.receiveShadow = true; scene.add(seabed);
for (let i = 0; i < 22; i++) { const s = stone(0.8 + R() * 2.5, 0.6 + R() * 1.6, 0.6 + R() * 1.8, i + 3, 0.25); const a = R() * 6.28, r = 4 + R() * 14; s.position.set(Math.cos(a) * r, -0.2, Math.sin(a) * r - 3); s.rotation.y = R() * 3; if (Math.hypot(s.position.x - 0.5, s.position.z - 1.0) < 4.5) continue; scene.add(s); }
const hullM = new THREE.MeshStandardMaterial({ map: (() => { const t = tex2.planks().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); t.needsUpdate = true; return t; })(), color: 0x6a5a48, roughness: 0.95, side: THREE.DoubleSide });
const hull = new THREE.Group(); hull.position.set(-1.5, -0.6, -4.5); hull.rotation.set(0.12, 0.5, 0.18); scene.add(hull);
{ const h = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 9, 24, 1, true, Math.PI * 0.55, Math.PI * 0.9), hullM); h.rotation.z = Math.PI / 2; h.scale.set(1, 1, 1.4); h.castShadow = h.receiveShadow = true; hull.add(h);
  for (let i = 0; i < 9; i++) { const rib = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.08, 6, 20, Math.PI * 0.85), new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 1 })); rib.rotation.set(0, Math.PI / 2, Math.PI * 1.08); rib.position.x = -4 + i; rib.scale.set(1, 1.4, 1); rib.castShadow = true; hull.add(rib); }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 5, 10), new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 1 })); mast.position.set(1, 1.2, 0.4); mast.rotation.z = -0.9; mast.castShadow = true; hull.add(mast); }
const ampM = new THREE.MeshStandardMaterial({ color: 0xb8643a, roughness: 0.9 });
const ampG = new THREE.LatheGeometry([[0, 0], [0.06, 0.02], [0.12, 0.15], [0.2, 0.4], [0.21, 0.6], [0.14, 0.8], [0.07, 0.9], [0.06, 1.1], [0.08, 1.14]].map(([x, y]) => new THREE.Vector2(x, y)), 16);
for (let i = 0; i < 14; i++) { const a = new THREE.Mesh(ampG, ampM); a.castShadow = true; const x = -2.5 + R() * 5, z = -2.6 + R() * 2.6; a.position.set(x, 0.05, z); a.rotation.set(Math.PI / 2 - 0.15 + R() * 0.3, R() * 6, 0); scene.add(a); }
// the lump: a corroded rock; a chip on its face falls away on "gears inside" to show a bronze gear
const lump = new THREE.Group(); scene.add(lump); const LUMP = V(0.8, 0.12, -0.4);
{ const s = stone(0.42, 0.22, 0.32, 77, 0.2); s.traverse((o) => { if (o.isMesh) o.material = corrodeM; }); lump.add(s); const ge = gear(0.13, 26, bronzeM, 0.03); ge.position.set(0.04, 0.12, 0.14); ge.rotation.set(-0.5, 0.2, 0); lump.add(ge); lump.userData.gear = ge; }
const chip = new THREE.Group(); lump.add(chip); { const c = stone(0.3, 0.1, 0.22, 91, 0.25); c.traverse((o) => { if (o.isMesh) o.material = corrodeM; }); c.rotation.x = -0.5; chip.add(c); } chip.userData.home = V(0.04, 0.13, 0.19);
const lumpGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0x9fe8c8, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); lumpGlow.scale.set(1.2, 1.2, 1); scene.add(lumpGlow);
const rays = [0, 1, 2, 3, 4].map((i) => { const b = beam(16, 0.9 + i * 0.25, 0xbff0ff, 0.12); b.position.set(-4 + i * 2.3, 9, -3 + (i % 2) * 2); b.rotation.z = 0.15 - i * 0.05; scene.add(b); return b; });
const caustT = cvTex(256, 256, (g, w) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(200,255,255,0.9)"; g.lineWidth = 3; const r = rng(6); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * w, s = 14 + r() * 26; g.beginPath(); for (let k = 0; k <= 7; k++) { const a = (k / 7) * 6.28; g.lineTo(x + Math.cos(a) * s * (0.7 + r() * 0.5), y + Math.sin(a) * s * (0.7 + r() * 0.5)); } g.stroke(); } }, [6, 6]);
const caust = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: caustT, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })); caust.rotation.x = -Math.PI / 2; caust.position.set(0, 0.45, -2); scene.add(caust);
const snow = (() => { const n = 260, g = new THREE.BufferGeometry(), RR = rng(14), base = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) base[i] = RR(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: softDot, color: 0xdaf4ff, size: 0.05, transparent: true, opacity: 0.7, depthWrite: false })); p.frustumCulled = false; p.userData.base = base; scene.add(p); return p; })();
function moveSnow(t, bx) { const p = snow.geometry.attributes.position, b = snow.userData.base, f = new THREE.Vector3(); camera.getWorldDirection(f); const c = camera.position.clone().addScaledVector(f, bx * 0.5);
  for (let i = 0; i < p.count; i++) { const w = (v, d) => (((v + d) % 1) + 1) % 1 - 0.5; p.setXYZ(i, c.x + w(b[i * 3], t * 0.01) * bx, c.y + w(b[i * 3 + 1], -t * 0.025) * bx * 0.7, c.z + w(b[i * 3 + 2], t * 0.006) * bx); } p.needsUpdate = true; }
const grass = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.7).translate(0, 0.35, 0), new THREE.MeshStandardMaterial({ color: 0x3a7a4a, roughness: 0.9, side: THREE.DoubleSide }), 300); scene.add(grass); const GR = Array.from({ length: 300 }, () => [(R() - 0.5) * 14, -1 - R() * 9, R() * 6, 0.6 + R() * 0.8]);
const fishT = cvTex(64, 32, (g) => { g.fillStyle = "#d8e8f0"; g.beginPath(); g.ellipse(26, 16, 20, 9, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(44, 16); g.lineTo(62, 6); g.lineTo(62, 26); g.fill(); g.fillStyle = "#1a2a3a"; g.beginPath(); g.arc(14, 14, 2.5, 0, 7); g.fill(); });
const fish = Array.from({ length: 18 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fishT, transparent: true, depthWrite: false })); s.scale.set(0.3, 0.15, 1); s.userData.o = [R() * 3, R() * 1.2, R() * 2]; scene.add(s); return s; });
const bub = (() => { const n = 60, g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: softDot, color: 0xffffff, size: 0.07, transparent: true, opacity: 0.85, depthWrite: false })); p.frustumCulled = false; scene.add(p); return p; })();
const SUIT = { uniform: "#b8a47a", trousers: "#a89468", hair: "#3a2a1a", tunic: false };
const diver1 = cast({ ...SUIT, skin: "#e8c8a8" }, V(0, 0, 0)), diver2 = cast({ ...SUIT, skin: "#c89068", hair: "#1a1a1a", mustache: true }, V(0, 0, 0));
const brass = new THREE.MeshStandardMaterial({ color: 0xc89a48, metalness: 0.9, roughness: 0.3 });
for (const d of [diver1, diver2]) { const h = new THREE.Group(); h.position.set(0, 0.32, 0.05); d.userData.head.add(h);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 16), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, depthWrite: false })); h.add(glass);
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 10, 28), brass); col.rotation.x = Math.PI / 2; col.position.y = -0.36; h.add(col);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 12), brass); top.position.y = 0.48; h.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.025, 8, 32, Math.PI * 1.15), brass); rim.rotation.z = -0.07 * Math.PI; h.add(rim); }

// ================= S: sea surface, 1901: the sponge boat hauls up a bronze statue =================
const sea = water(90, 90, 0x2a78a8); sea.position.copy(SS); scene.add(sea);
{ const isl = new THREE.MeshStandardMaterial({ color: 0xc8a878, roughness: 1 }), green = new THREE.MeshStandardMaterial({ color: 0x6a8a3a, roughness: 1 });
  [[-34, -6, 30, 16, 9], [-28, 8, 18, 12, 6], [-40, 16, 24, 14, 11]].forEach(([x, z, w, d, h], i) => { const s = stone(w, d, h, 40 + i, 0.3); s.traverse((o) => { if (o.isMesh) o.material = isl; }); s.position.set(SS.x + x, -1, SS.z + z); scene.add(s);
    const cap = stone(w * 0.8, d * 0.8, h * 0.25, 50 + i, 0.4); cap.traverse((o) => { if (o.isMesh) o.material = green; }); cap.position.set(SS.x + x, h * 0.62, SS.z + z); scene.add(cap); }); }
const ship = boat(16, 2); ship.scale.setScalar(0.55); ship.position.copy(SS).add(V(0, 0.42, 0)); scene.add(ship); const DECK = 0.55 * 0.65 + 0.42;
const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0x5a3e28, roughness: 1 })); boom.position.copy(SS).add(V(1.1, 3.1, 0.9)); boom.rotation.set(0.95, 0, 0); boom.castShadow = true; scene.add(boom);
const BOOMTIP = SS.clone().add(V(1.1, 4.05, 2.2));
const ropeM = new THREE.MeshStandardMaterial({ color: 0xc8b088, roughness: 1 }); const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), ropeM); scene.add(rope);
function ropeTo(a, b) { rope.position.copy(a).lerp(b, 0.5); rope.scale.set(1, a.distanceTo(b), 1); rope.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); }
const statue = cast({ skin: "#5f8a6a", uniform: "#5f8a6a", trousers: "#5f8a6a", sash: "#4a6a52", hair: "#3f6a4a", tunic: true }, SS.clone().add(V(1.1, -2, 2.2)));
const SAILOR = { uniform: "#ece6d8", trousers: "#34405a", hat: "flat", tunic: false, pouches: false };
const sail1 = cast({ ...SAILOR, skin: "#c8946a", hair: "#2a1a10", mustache: true }, SS.clone().add(V(0.2, DECK, 0.6))), sail2 = cast({ ...SAILOR, skin: "#e0b890", hair: "#4a3020", hatColor: "#7a2a22" }, SS.clone().add(V(-0.7, DECK, 0.3))),
  sail3 = cast({ ...SAILOR, skin: "#b8845a", hair: "#1a1a1a" }, SS.clone().add(V(-1.6, DECK, 0.7)));
const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.22, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0x9a7a4a, roughness: 1, side: THREE.DoubleSide })); basket.position.copy(SS).add(V(-2.3, DECK + 0.11, 1.15)); basket.castShadow = true; scene.add(basket);
const lump2 = new THREE.Group(); { const s = stone(0.3, 0.16, 0.24, 77, 0.2); s.traverse((o) => { if (o.isMesh) o.material = corrodeM; }); lump2.add(s); } lump2.position.copy(basket.position).add(V(0, 0.08, 0)); scene.add(lump2);
const gullT = cvTex(160, 120, (g) => { g.lineJoin = g.lineCap = "round"; g.strokeStyle = "#1b140f"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(70, 112); g.lineTo(72, 92); g.moveTo(88, 112); g.lineTo(86, 92); g.strokeStyle = "#e08a2a"; g.stroke(); g.strokeStyle = "#1b140f";
  g.beginPath(); g.ellipse(80, 72, 46, 24, -0.1, 0, 7); g.fillStyle = "#fbfbf8"; g.fill(); g.stroke(); g.beginPath(); g.moveTo(48, 64); g.quadraticCurveTo(80, 40, 120, 70); g.quadraticCurveTo(84, 78, 48, 64); g.fillStyle = "#9aa4ae"; g.fill(); g.stroke();
  g.beginPath(); g.arc(122, 44, 20, 0, 7); g.fillStyle = "#fbfbf8"; g.fill(); g.stroke(); g.beginPath(); g.moveTo(138, 42); g.lineTo(158, 48); g.lineTo(138, 52); g.closePath(); g.fillStyle = "#f2a23a"; g.fill(); g.stroke();
  g.beginPath(); g.arc(126, 40, 4, 0, 7); g.fillStyle = "#1b140f"; g.fill(); g.beginPath(); g.moveTo(116, 32); g.lineTo(134, 34); g.stroke(); });
const gull = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32), new THREE.MeshStandardMaterial({ map: gullT, alphaTest: 0.4, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: gullT, emissiveIntensity: 0.3 })); gull.castShadow = true; scene.add(gull);
const drips = puff(40, 0xdff4ff, 0.05);

// ================= L: museum workroom, 1902 =================
{ const wallM = new THREE.MeshStandardMaterial({ color: 0x8a7a62, roughness: 0.95 }); const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), planks([4, 4], 0x8a6a48));
  fl.rotation.x = -Math.PI / 2; fl.position.copy(L); fl.receiveShadow = true; scene.add(fl); const bw = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), wallM); bw.position.set(L.x, 2.5, -2.5); bw.receiveShadow = true; scene.add(bw);
  const woodM = new THREE.MeshStandardMaterial({ color: 0x6a4428, roughness: 0.6 }); box(2.0, 0.07, 1.0, woodM, L.x, 0.9, 0); for (const [x, z] of [[-0.9, -0.42], [0.9, -0.42], [-0.9, 0.42], [0.9, 0.42]]) box(0.07, 0.9, 0.07, woodM, L.x + x, 0.45, z);
  box(0.9, 0.02, 0.6, new THREE.MeshStandardMaterial({ color: 0x2a3a2a, roughness: 0.9 }), L.x, 0.945, 0.05);
  for (let s = 0; s < 3; s++) { box(2.6, 0.05, 0.4, woodM, L.x - 0.6, 1.3 + s * 0.6, -2.3); for (let i = 0; i < 5; i++) { const a = new THREE.Mesh(ampG, ampM); a.scale.setScalar(0.4); a.position.set(L.x - 1.7 + i * 0.5, 1.33 + s * 0.6, -2.3); a.castShadow = true; scene.add(a); } }
  box(1.5, 0.12, 0.12, woodM, L.x + 2.0, 1.55, -2.44); box(1.5, 0.12, 0.12, woodM, L.x + 2.0, 3.25, -2.44); box(0.12, 1.8, 0.12, woodM, L.x + 1.3, 2.4, -2.44); box(0.12, 1.8, 0.12, woodM, L.x + 2.7, 2.4, -2.44); box(0.06, 1.7, 0.06, woodM, L.x + 2.0, 2.4, -2.44);
  const lampL = new THREE.PointLight(0xffc070, 3.5, 5, 1.6); lampL.position.set(L.x - 0.6, 1.9, 0.4); scene.add(lampL); }
// the window looks out on the harbour; on "a newer ship!" a steamship chugs past (redrawn only in that shot)
const winT = cvTex(280, 340, () => {}); const winG = winT.userData.c.getContext("2d");
function drawWindow(sx) { const g = winG, w = 280, h = 340; const gr = g.createLinearGradient(0, 0, 0, h * 0.62); gr.addColorStop(0, "#8ec4ec"); gr.addColorStop(1, "#f4ead2"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#3a7ab0"; g.fillRect(0, h * 0.62, w, h); g.fillStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < 9; i++) g.fillRect((i * 53 + 20) % w, h * 0.66 + i * 11, 26, 2);
  if (sx !== null) { const y = h * 0.62; g.fillStyle = "#2a2420"; g.beginPath(); g.moveTo(sx - 70, y - 22); g.lineTo(sx + 80, y - 22); g.lineTo(sx + 64, y + 4); g.lineTo(sx - 58, y + 4); g.closePath(); g.fill();
    g.fillStyle = "#e8e2d4"; g.fillRect(sx - 40, y - 46, 80, 24); g.fillStyle = "#b8322a"; g.fillRect(sx - 8, y - 86, 22, 42); g.fillStyle = "#2a2420"; g.fillRect(sx - 8, y - 92, 22, 8);
    g.fillStyle = "rgba(90,90,96,0.55)"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(sx + 2 - i * 20, y - 104 - i * 9, 12 + i * 4, 0, 7); g.fill(); } }
  winT.needsUpdate = true; }
drawWindow(null);
const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), new THREE.MeshBasicMaterial({ map: winT })); win.position.set(L.x + 2.0, 2.4, -2.48); scene.add(win);
// the fragment on the felt: two halves that split on "cracked", a gear wheel inside
const frag = new THREE.Group(); frag.position.set(L.x + 0.05, 0.97, 0.1); scene.add(frag);
const halves = [-1, 1].map((sx, i) => { const s = stone(0.17, 0.12, 0.26, 78 + i, 0.2); s.traverse((o) => { if (o.isMesh) o.material = corrodeM; }); const g = new THREE.Group(); g.add(s); g.userData.sx = sx; frag.add(g); return g; });
const fragGear = gear(0.085, 32, bronzeM, 0.016); fragGear.rotation.set(-1.2, 0, 0); fragGear.position.set(0, 0.06, 0); frag.add(fragGear);
const dust = puff(50, 0xc8b898, 0.06);
const lens = new THREE.Group(); scene.add(lens);
{ const rim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 10, 32), brass); lens.add(rim); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.11, 32), new THREE.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.25, roughness: 0 })); lens.add(gl);
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.2, 8), new THREE.MeshStandardMaterial({ color: 0x3a2418 })); hd.position.y = -0.2; lens.add(hd); }
const scholar = cast({ skin: "#ecd0b4", hair: "#5a4a3a", uniform: "#3a3226", trousers: "#2e2820", tie: true, glasses: true, mustache: true, tunic: false }, V(L.x + 0.1, 0, -0.75));
const EXP = { tie: true, tunic: false, hat: "bowler" };
const ex1 = cast({ ...EXP, skin: "#f0d4bc", hair: "#8a8a8a", uniform: "#2a2a34", trousers: "#22222a", mustache: true }, V(L.x - 1.0, 0, 0.9)),
  ex2 = cast({ ...EXP, skin: "#e2b896", hair: "#2a1a10", uniform: "#4a3a2a", trousers: "#3a2e22", glasses: true, hatColor: "#5a4632" }, V(L.x + 0.9, 0, 1.0)),
  ex3 = cast({ ...EXP, skin: "#f2dcc4", hair: "#c8a060", uniform: "#3a4a3a", trousers: "#2e3a2e", freckles: true, hatColor: "#3a3026" }, V(L.x + 1.9, 0, -0.6));

// ================= Q: museum gallery, the fifty years =================
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: cvTex(256, 256, (g, w) => { g.fillStyle = "#d8cdb8"; g.fillRect(0, 0, w, w); g.fillStyle = "#8a7a62"; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) g.fillRect(x * 32, y * 32, 32, 32); }, [6, 6]), roughness: 0.5 }));
  fl.rotation.x = -Math.PI / 2; fl.position.copy(Q); fl.receiveShadow = true; scene.add(fl);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshStandardMaterial({ color: 0x9a3a30, roughness: 0.95 })); wall.position.set(Q.x, 3, -2.0); wall.receiveShadow = true; scene.add(wall);
  box(12, 1.0, 0.06, new THREE.MeshStandardMaterial({ color: 0x5a3a24, roughness: 0.7 }), Q.x, 0.5, -1.96);
  [[-2.4, 2.6, "#c89a5a"], [2.6, 2.5, "#6a8ab0"]].forEach(([x, y, c], i) => { const p = card(1.0, 0.75, (g, w, h) => { g.fillStyle = "#c8a040"; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(24, 24, w - 48, h - 48); g.fillStyle = "rgba(255,255,255,0.4)"; g.beginPath(); g.arc(w * 0.3, h * 0.4, 40, 0, 7); g.fill(); g.fillStyle = "#3a2a1a"; g.beginPath(); g.moveTo(24, h - 24); g.lineTo(w * 0.5, h * 0.45); g.lineTo(w - 24, h - 24); g.fill(); }); p.position.set(Q.x + x, y, -1.95); scene.add(p); });
  const wood = new THREE.MeshStandardMaterial({ color: 0x4a2e1a, roughness: 0.6 }); box(0.9, 0.95, 0.6, wood, Q.x, 0.475, 0); }
const caseGlass = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.6, 0.56), new THREE.MeshStandardMaterial({ color: 0xdff0ff, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false })); caseGlass.position.set(Q.x, 1.25, 0); scene.add(caseGlass);
const dustLayer = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.56), new THREE.MeshStandardMaterial({ color: 0xb8a888, transparent: true, opacity: 0, roughness: 1, depthWrite: false })); dustLayer.rotation.x = -Math.PI / 2; dustLayer.position.set(Q.x, 1.555, 0); scene.add(dustLayer);
const shards = [[-0.18, 0.03, 0.4], [0.05, 0, -0.3], [0.22, 0.05, 1.2]].map(([x, z, r], i) => { const s = stone(0.18 - i * 0.03, 0.12, 0.16, 81 + i, 0.25); s.traverse((o) => { if (o.isMesh) o.material = corrodeM; }); s.position.set(Q.x + x, 1.0, z); s.rotation.y = r; scene.add(s); return s; });
const tagCard = card(0.24, 0.1, (g, w, h) => { g.fillStyle = "#f2ead6"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a1a10"; g.font = "bold 22px serif"; g.textAlign = "center"; g.fillText("No. 15087", w / 2, 26); g.font = "16px serif"; g.fillText("BRONZE FRAGMENTS", w / 2, 50); g.fillText("ANTIKYTHERA", w / 2, 70); }); tagCard.rotation.x = -0.6; tagCard.position.set(Q.x + 0.18, 0.985, 0.2); scene.add(tagCard);
const calT = cvTex(220, 280, () => {}); const calG = calT.userData.c.getContext("2d"); let calYear = 0;
function drawCal(y) { if (y === calYear) return; calYear = y; const g = calG; g.fillStyle = "#f4eee0"; g.fillRect(0, 0, 220, 280); g.fillStyle = "#b8322a"; g.fillRect(0, 0, 220, 64); g.fillStyle = "#fff"; g.font = "bold 34px serif"; g.textAlign = "center"; g.fillText("ΑΘΗΝΑΙ", 110, 46);
  g.fillStyle = "#1b140f"; g.font = "bold 96px serif"; g.fillText(String(y), 110, 190); g.font = "22px serif"; g.fillText("ΗΜΕΡΟΛΟΓΙΟΝ", 110, 245); calT.needsUpdate = true; }
drawCal(1902); const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.56), new THREE.MeshStandardMaterial({ map: calT, roughness: 0.9, emissive: 0xffffff, emissiveMap: calT, emissiveIntensity: 0.2 })); cal.position.set(Q.x - 1.05, 1.75, -1.94); scene.add(cal);
const webT = cvTex(256, 256, (g, w) => { g.strokeStyle = "rgba(240,240,240,0.85)"; g.lineWidth = 1.6; for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w, Math.sin(a) * w); g.stroke(); } for (let r = 20; r < w; r += 22) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI / 2); g.stroke(); } });
const web = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: webT, transparent: true, depthWrite: false, side: THREE.DoubleSide })); web.position.set(Q.x + 0.43, 1.55, 0.28); web.rotation.set(0, 0, Math.PI); scene.add(web);
const guard = cast({ skin: "#e8c4a0", hair: "#6a6a6a", uniform: "#2e3a52", trousers: "#262e40", hat: "cap", mustache: true, tunic: false }, V(Q.x + 1.15, 0, -0.9));
const zT = cvTex(64, 64, (g) => { g.fillStyle = "#fff"; g.strokeStyle = "#1b140f"; g.lineWidth = 8; g.font = "bold 56px sans-serif"; g.textAlign = "center"; g.strokeText("z", 32, 50); g.fillText("z", 32, 50); });
const zs = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zT, transparent: true, depthWrite: false })); scene.add(s); return s; });
const galleryLamp = new THREE.PointLight(0xffd8a0, 2.2, 6, 1.6); galleryLamp.position.set(Q.x - 0.4, 2.6, 1.2); scene.add(galleryLamp);

// ================= X: scan lab (1971 X-rays, 2005 CT) =================
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ color: 0x1a2230, roughness: 0.4, metalness: 0.3 })); fl.rotation.x = -Math.PI / 2; fl.position.copy(XL); fl.receiveShadow = true; scene.add(fl);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshStandardMaterial({ color: 0x18202c, roughness: 0.9 })); wall.position.set(XL.x, 2.5, -2.5); scene.add(wall);
  const metal = new THREE.MeshStandardMaterial({ color: 0x8a96a8, metalness: 0.6, roughness: 0.35 }); box(1.2, 0.8, 0.8, metal, XL.x, 0.4, 0); box(1.4, 0.06, 0.6, metal, XL.x + 1.6, 0.85, -1.4); }
const turntable = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.06, 32), new THREE.MeshStandardMaterial({ color: 0x2a2e36, metalness: 0.5, roughness: 0.3 })); turntable.position.set(XL.x, 0.83, 0); scene.add(turntable);
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 16, 64), new THREE.MeshStandardMaterial({ color: 0xe8ecf2, metalness: 0.2, roughness: 0.35 })); ring.position.set(XL.x, 1.1, 0); ring.castShadow = true; scene.add(ring);
const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(0.535, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: 0x5ad8ff })); ring.add(ringGlow); ringGlow.position.z = 0.0;
const xfrag = new THREE.Group(); xfrag.position.set(XL.x, 1.0, 0); scene.add(xfrag);
const xStone = stone(0.36, 0.16, 0.28, 77, 0.2); xStone.traverse((o) => { if (o.isMesh) o.material = corrodeM; }); xfrag.add(xStone);
const ghostM = new THREE.MeshBasicMaterial({ color: 0x5ad8ff, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false });
const xGhost = stone(0.36, 0.16, 0.28, 77, 0.2); xGhost.traverse((o) => { if (o.isMesh) o.material = ghostM; }); xfrag.add(xGhost);
const lineM = new THREE.LineBasicMaterial({ color: 0x7ae8ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
const ctGears = Array.from({ length: 30 }, (_, i) => { const r = 0.02 + ((i * 7) % 11) * 0.007, n = Math.max(12, Math.round(r * 560)); const g = new THREE.LineSegments(new THREE.EdgesGeometry(gearGeo(r, n, 0.004), 30), lineM); g.userData.r = r;
  const a = i * 2.399, rr = 0.05 + (i % 6) * 0.012; g.userData.home = V(Math.cos(a) * rr, 0.0 + ((i * 0.37) % 1 - 0.5) * 0.1, Math.sin(a) * rr * 0.6); // packed inside the fragment
  const ea = (i / 30) * Math.PI * 2 * 2.0, er = 0.35 + (i % 3) * 0.12; g.userData.out = V(Math.cos(ea) * er, 0.15 + (i / 30) * 0.8 - 0.3, Math.sin(ea) * er * 0.5); g.rotation.y = (i % 4) * 0.4; xfrag.add(g); return g; });
const WORDS = ["ΗΛΙΟΣ", "ΣΕΛΗΝΗ", "ΕΚΛΕΙΨΙΣ", "ΑΦΡΟΔΙΤΗ", "ΜΗΝΕΣ", "ΚΥΚΛΟΣ"].map((w) => cvTex(256, 64, (g) => { g.fillStyle = "#9af0ff"; g.font = "bold 40px serif"; g.textAlign = "center"; g.shadowColor = "#5ad8ff"; g.shadowBlur = 12; g.fillText(w, 128, 46); }));
const letters = Array.from({ length: 30 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: WORDS[i % 6], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.set(0.16, 0.04, 1); s.visible = false; scene.add(s); return s; });
const manual = card(0.62, 0.8, (g, w, h) => { g.fillStyle = "rgba(10,40,60,0.85)"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7ae8ff"; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#9af0ff"; g.font = "bold 22px serif";
  const r = rng(9), al = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ"; for (let y = 40; y < h - 140; y += 26) { let line = ""; for (let k = 0; k < 18; k++) line += r() < 0.15 ? " " : al[Math.floor(r() * al.length)]; g.fillText(line, 24, y); }
  g.strokeStyle = "#9af0ff"; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h - 75, 55, 0, 7); g.stroke(); g.beginPath(); g.arc(w / 2, h - 75, 30, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w / 2, h - 75); g.lineTo(w / 2 + 50, h - 100); g.stroke(); }, { glow: 1.2 });
manual.material.transparent = true; manual.material.blending = THREE.AdditiveBlending; manual.material.depthWrite = false; manual.visible = false; scene.add(manual);
const scanBar = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.02), new THREE.MeshBasicMaterial({ color: 0x7ae8ff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); scanBar.rotation.x = -Math.PI / 2; scene.add(scanBar);
const monT = cvTex(320, 240, (g, w, h) => { g.fillStyle = "#0c1014"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(220,230,240,0.85)"; g.lineWidth = 3; const r = rng(2);
  for (let i = 0; i < 7; i++) { const cx = 60 + r() * 200, cy = 50 + r() * 140, rr = 18 + r() * 40; g.beginPath(); for (let k = 0; k <= 64; k++) { const a = (k / 64) * 6.283, q = rr + (k % 2 ? 4 : 0); g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.stroke(); }
  g.fillStyle = "#7ae8ff"; g.font = "16px monospace"; g.fillText("FRAGMENT A  ·  X-RAY", 10, 228); });
const monitor = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.6), new THREE.MeshBasicMaterial({ map: monT })); monitor.position.set(XL.x + 1.6, 1.25, -1.55); monitor.rotation.y = -0.35; scene.add(monitor);
box(0.86, 0.66, 0.06, new THREE.MeshStandardMaterial({ color: 0x2a2e36 }), XL.x + 1.6, 1.25, -1.6).rotation.y = -0.35;
const labBlue = new THREE.PointLight(0x5ad8ff, 0, 4, 1.4); labBlue.position.set(XL.x + 0.3, 1.9, 1.0); scene.add(labBlue);

// ================= M: the gear train (thirty gears chained, each meshing its neighbour) =================
const chainG = []; const chainSet = new THREE.Group(); chainSet.position.set(M.x, 1.2, 0); scene.add(chainSet);
{ let prev = null; const r_ = rng(31); for (let i = 0; i < 30; i++) { const r = 0.12 + r_() * 0.28, n = Math.max(12, Math.round(r * 110)); let c;
    if (!prev) c = [0, 0]; else { const a = (i % 2 ? 0.35 : -0.35) + (r_() - 0.5) * 0.4; c = [prev.c[0] + Math.cos(a) * (prev.r + r), prev.c[1] + Math.sin(a) * (prev.r + r)]; }
    const g = gear(r, n, i % 4 === 3 ? corrodeM : bronzeM, 0.04); g.position.set(c[0], c[1], (i % 2) * 0.012); chainSet.add(g);
    const o = { g, r, c, n, ratio: prev ? -prev.ratio * prev.r / r : 1, ph: prev ? Math.PI / n + (prev.ph * prev.r / r) : 0 }; chainG.push(o); prev = o; } }
const CHAIN_END = chainG[chainG.length - 1].c; const macroLight = new THREE.PointLight(0xffb060, 3.5, 6, 1.6); scene.add(macroLight);
const macroBack = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), new THREE.MeshStandardMaterial({ color: 0x1a120a, roughness: 1 })); macroBack.position.set(M.x + CHAIN_END[0] / 2, 1.2, -0.5); scene.add(macroBack);
const chainCrank = new THREE.Group(); chainSet.add(chainCrank); { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.4, 0.05), bronzeM); arm.position.y = 0.2; chainCrank.add(arm); const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0x3a2418 })); knob.rotation.x = Math.PI / 2; knob.position.set(0, 0.4, 0.08); chainCrank.add(knob); } chainCrank.position.z = 0.08;

// ================= R: ancient Greek courtyard + the reconstructed mechanism =================
const marbleT = cvTex(256, 256, (g, w) => { g.fillStyle = "#e8e0d0"; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(150,140,120,0.35)"; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.moveTo(i * 32, 0); g.lineTo(i * 32, w); g.stroke(); } }, [10, 10]);
const colM = new THREE.MeshStandardMaterial({ color: 0xf0e8d8, roughness: 0.55, map: cvTex(128, 32, (g, w, h) => { g.fillStyle = "#f0e8d8"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(120,110,90,0.25)"; for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 2, h); }) });
const columns = [], roof = new THREE.Group(); scene.add(roof);
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: marbleT, roughness: 0.6 })); f.rotation.x = -Math.PI / 2; f.position.copy(RG); f.receiveShadow = true; scene.add(f);
  for (let i = 0; i < 6; i++) { const x = RG.x - 5 + i * 2, z = -4.5, dir = i < 3 ? -1 : 1; const pv = new THREE.Group(); pv.position.set(x + dir * 0.38, 0, z); scene.add(pv);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.2, 20), colM); c.position.set(-dir * 0.38, 2.1, 0); c.castShadow = c.receiveShadow = true; pv.add(c); box(0.9, 0.2, 0.9, colM, -dir * 0.38, 4.3, 0, pv); box(0.9, 0.2, 0.9, colM, -dir * 0.38, 0.1, 0, pv); pv.userData.dir = dir; columns.push(pv); }
  box(12.5, 0.6, 1.2, colM, RG.x, 4.7, -4.5, roof); const ped = new THREE.Shape(); ped.moveTo(-6.25, 0); ped.lineTo(6.25, 0); ped.lineTo(0, 1.6); ped.closePath(); const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 1, bevelEnabled: false }), colM); pm.position.set(RG.x, 5.0, -5.0); pm.castShadow = true; roof.add(pm);
  for (let i = 0; i < 6; i++) { const cy = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3 + R() * 1.5, 8), new THREE.MeshStandardMaterial({ color: 0x2f4a2a, roughness: 1 })); cy.position.set(RG.x - 9 + i * 3.6, 1.8, -9 - R() * 2); scene.add(cy); }
  const sea2 = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), new THREE.MeshStandardMaterial({ color: 0x3a78a8, roughness: 0.3, metalness: 0.2 })); sea2.rotation.x = -Math.PI / 2; sea2.position.set(RG.x, -0.4, -45); scene.add(sea2);
  box(0.7, 1.0, 0.5, colM, RG.x + 0.3, 0.5, 0.0); }
const rubble = []; for (let i = 0; i < 8; i++) { const s = stone(0.5 + R() * 0.7, 0.4 + R() * 0.5, 0.3 + R() * 0.4, 60 + i, 0.2); s.traverse((o) => { if (o.isMesh) o.material = colM; }); s.position.set(RG.x - 5 + R() * 10, 0.1, -3.6 - R() * 1.6); s.visible = false; scene.add(s); rubble.push(s); }
const mech = new THREE.Group(); mech.position.set(RG.x + 0.3, 1.0, 0.0); scene.add(mech);
const MW = 0.56, MH = 0.7, MD = 0.26, MC = 0.36;
const caseM = new THREE.MeshStandardMaterial({ color: 0x6a4024, roughness: 0.55, map: (() => { const t = tex2.planks().clone(); t.needsUpdate = true; return t; })() });
const plateM = (map) => new THREE.MeshStandardMaterial({ map, metalness: 0.75, roughness: 0.42, color: 0xffffff });
for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.035, MH, 0.035, caseM, x * (MW / 2 - 0.017), MH / 2, z * (MD / 2 - 0.017), mech);
box(MW, 0.035, MD, caseM, 0, 0.017, 0, mech); box(MW, 0.035, MD, caseM, 0, MH - 0.017, 0, mech);
box(0.02, MH - 0.07, MD - 0.04, caseM, MW / 2 - 0.01, MH / 2, 0, mech);
const patina = (g, w, h) => { const r = rng(3); for (let i = 0; i < 260; i++) { g.fillStyle = ["rgba(70,110,80,0.18)", "rgba(60,40,20,0.15)", "rgba(255,220,150,0.08)"][i % 3]; g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 14, 0, 7); g.fill(); } };
const ZOD = ["ΚΡΙΟΣ", "ΤΑΥΡΟΣ", "ΔΙΔΥΜΟΙ", "ΚΑΡΚΙΝΟΣ", "ΛΕΩΝ", "ΠΑΡΘΕΝΟΣ", "ΧΗΛΑΙ", "ΣΚΟΡΠΙΟΣ", "ΤΟΞΟΤΗΣ", "ΑΙΓΟΚΕΡΩΣ", "ΥΔΡΟΧΟΟΣ", "ΙΧΘΥΕΣ"];
const frontT = cvTex(560, 700, (g, w, h) => { g.fillStyle = "#b8864a"; g.fillRect(0, 0, w, h); patina(g, w, h); const cx = w / 2, cy = h - MC * 1000; const R_ = 250;
  g.strokeStyle = "#4a2e14"; g.lineWidth = 5; for (const r of [R_, R_ - 26, R_ - 78, R_ - 82]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
  g.lineWidth = 2; for (let i = 0; i < 365; i += 5) { const a = (i / 365) * 6.283; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R_ - 26), cy + Math.sin(a) * (R_ - 26)); g.lineTo(cx + Math.cos(a) * (R_ - (i % 30 ? 14 : 4)), cy + Math.sin(a) * (R_ - (i % 30 ? 14 : 4))); g.stroke(); }
  g.fillStyle = "#2a180a"; g.font = "bold 19px serif"; g.textAlign = "center"; g.textBaseline = "middle";
  ZOD.forEach((z, i) => { const a = (i / 12) * 6.283 - Math.PI / 2 + 0.26; g.save(); g.translate(cx + Math.cos(a) * (R_ - 52), cy + Math.sin(a) * (R_ - 52)); g.rotate(Math.sin(a) > 0.1 ? a - Math.PI / 2 : a + Math.PI / 2); g.fillText(z, 0, 0); g.restore();
    const b = (i / 12) * 6.283 - Math.PI / 2; g.beginPath(); g.moveTo(cx + Math.cos(b) * (R_ - 78), cy + Math.sin(b) * (R_ - 78)); g.lineTo(cx + Math.cos(b) * (R_ - 26), cy + Math.sin(b) * (R_ - 26)); g.lineWidth = 3; g.stroke(); });
  const gr = g.createRadialGradient(cx, cy, 10, cx, cy, R_ - 84); gr.addColorStop(0, "#d8b070"); gr.addColorStop(1, "#a87a40"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R_ - 84, 0, 7); g.fill();
  g.fillStyle = "#2a180a"; g.font = "bold 24px serif"; g.fillText("ΗΛΙΟΣ · ΣΕΛΗΝΗ", cx, 46); g.font = "16px serif"; g.fillText("ΚΑΙ ΠΛΑΝΗΤΑΙ", cx, 74);
  g.strokeStyle = "#4a2e14"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); });
const frontMat = plateM(frontT); const front = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), frontMat); front.position.set(0, MH / 2, MD / 2 + 0.003); mech.add(front);
const PIV = V(0, MC, MD / 2 + 0.01);
const pointer = (len, color, ball) => { const g = new THREE.Group(); g.position.copy(PIV); mech.add(g); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.01, len, 0.005), new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness: 0.3 })); arm.position.y = len / 2; g.add(arm);
  const b = new THREE.Mesh(new THREE.SphereGeometry(ball, 24, 14), new THREE.MeshStandardMaterial({ color, metalness: 0.5, roughness: 0.25, emissive: color, emissiveIntensity: 0.4 })); b.position.y = len; g.add(b); g.userData.ball = b; return g; };
const sunP = pointer(0.2, 0xffc040, 0.026), moonP = pointer(0.15, 0xeeeef6, 0.024);
const moonHalf = new THREE.Mesh(new THREE.SphereGeometry(0.0248, 24, 14, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x14141c, roughness: 0.4 })); moonP.userData.ball.add(moonHalf);
const sunRays = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xffd060, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); sunRays.scale.set(0.12, 0.12, 1); sunP.userData.ball.add(sunRays);
{ const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 16), bronzeM); hub.rotation.x = Math.PI / 2; hub.position.copy(PIV).add(V(0, 0, 0.006)); mech.add(hub); }
const SAROS = { cy: 0.2, r0: 0.03, k: 0.0105, turns: 4 }, META = { cy: 0.5, r0: 0.03, k: 0.0095, turns: 5 };
const spiralPt = (sp, a) => [Math.cos(a) * (sp.r0 + sp.k * a), Math.sin(a) * (sp.r0 + sp.k * a)];
const GLYPH_A = 2 * Math.PI * 3 + 1.1;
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
const crank = new THREE.Group(); crank.position.set(MW / 2 + 0.01, 0.3, 0); mech.add(crank);
{ const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 10), bronzeM); ax.rotation.z = Math.PI / 2; ax.position.x = 0.03; crank.add(ax); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.14, 0.022), bronzeM); arm.position.set(0.06, 0.06, 0); crank.add(arm);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.07, 12), new THREE.MeshStandardMaterial({ color: 0x3a2418 })); knob.rotation.z = Math.PI / 2; knob.position.set(0.095, 0.12, 0); crank.add(knob); crank.userData.knob = knob; }
const train = new THREE.Group(); train.position.set(-MW / 2 + 0.06, MC * 0.38, 0); train.rotation.y = -Math.PI / 2; train.scale.setScalar(0.62); mech.add(train);
const TG = []; function tgear(r, parent, ang, z = 0) { const c = parent ? [parent.c[0] + Math.cos(ang) * (parent.r + r), parent.c[1] + Math.sin(ang) * (parent.r + r)] : [0, MC];
  const n = Math.max(12, Math.round(r * 520)); const g = gear(r, n, bronzeM, 0.01); g.position.set(c[0], c[1], z); train.add(g); const o = { g, r, c, n, ratio: parent ? -parent.ratio * parent.r / r : 1, ph: parent ? Math.PI / n : 0 }; TG.push(o); return o; }
{ const b1 = tgear(0.13, null, 0); const a2 = tgear(0.045, b1, 0.5), a3 = tgear(0.07, a2, -0.3), a4 = tgear(0.04, b1, 2.4); tgear(0.055, a4, 1.8); const a6 = tgear(0.03, b1, -1.2); tgear(0.05, a6, -0.4); tgear(0.035, a3, 1.0);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(MD - 0.04, MH - 0.07), new THREE.MeshStandardMaterial({ color: 0x1e140a, roughness: 0.9 })); plate.scale.set(0.8, 0.55, 1); plate.position.set(0, MC, -0.05); train.add(plate); }
const backLight = new THREE.PointLight(0xffd8a0, 0, 2.5, 1.5); backLight.position.set(0.15, 0.5, -0.9); mech.add(backLight);
const trainLight = new THREE.PointLight(0xffc070, 0, 1.2, 1.5); trainLight.position.set(-MW / 2 - 0.25, MC + 0.15, 0.15); mech.add(trainLight);
function mechAt(ang) { crank.rotation.x = -ang; TG.forEach((o) => (o.g.rotation.z = o.ph + ang * o.ratio * 0.5)); sunP.rotation.z = -ang * 0.05; moonP.rotation.z = -ang * 0.05 * 13.37; moonP.userData.ball.rotation.y = ang * 0.05 * 12.37; }
const greek = cast({ skin: "#d8a878", hair: "#2a1a10", uniform: "#f2ece0", sash: "#3a6ab0", trousers: "#d8a878", tunic: true, mustache: true }, V(RG.x - 0.45, 0, 0.35));
const town1 = cast({ skin: "#e0b088", hair: "#5a3a20", uniform: "#d8b878", sash: "#8a3a2a", trousers: "#e0b088", tunic: true }, V(RG.x - 1.6, 0, 1.2)),
  town2 = cast({ skin: "#c89068", hair: "#1a1a1a", uniform: "#b8c8d8", sash: "#2a5a3a", trousers: "#c89068", tunic: true, freckles: true }, V(RG.x + 1.5, 0, 1.4));
// the eclipse / time-lapse sky: stars, the Sun's corona and disc, the Moon's disc
const eSky = new THREE.Group(); scene.add(eSky);
{ const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(Float32Array.from({ length: 900 }, (_, i) => { const k = Math.floor(i / 3), a = (k * 2.399) % 6.28, y = 0.25 + ((k * 0.618) % 1) * 0.75, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q * 300 + RG.x, y * 300, Math.sin(a) * q * 300][i % 3]; }), 3)), new THREE.PointsMaterial({ map: softDot, color: 0xffffff, size: 4, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false }));
  eSky.add(stars); eSky.userData.stars = stars; }
const corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: cvTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(0.3, "rgba(255,240,200,0.8)"); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,250,230,0.6)"; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; g.lineWidth = 1 + (i % 3); g.beginPath(); g.moveTo(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40); g.lineTo(128 + Math.cos(a) * (80 + (i * 37) % 45), 128 + Math.sin(a) * (80 + (i * 37) % 45)); g.stroke(); } }), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
const SUNPOS = V(RG.x + 3.5, 21, -30); corona.position.copy(SUNPOS); corona.scale.set(16, 16, 1); scene.add(corona);
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); sunDisc.position.copy(SUNPOS).add(V(0, 0, -0.5)); sunDisc.lookAt(RG.x, 1.5, 6); scene.add(sunDisc);
const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(3.3, 48), new THREE.MeshBasicMaterial({ color: 0x05050a, fog: false })); moonDisc.lookAt(RG.x, 1.5, 6); scene.add(moonDisc);
// the bicycle (anachronism gag): chainring 3x the rear sprocket, so one pedal turn = three wheel turns
const bike = new THREE.Group(); scene.add(bike); const WR = 0.3, BB = V(0, 0.3, 0), RH = V(-0.48, WR, 0), FH = V(0.5, WR, 0), SEAT = V(-0.16, 0.66, 0), HB = V(0.36, 0.74, 0);
const frameM = new THREE.MeshStandardMaterial({ color: 0xb8322a, metalness: 0.4, roughness: 0.35 }), tyreM = new THREE.MeshStandardMaterial({ color: 0x1b1b1e, roughness: 0.8 }), steelM = new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 0.9, roughness: 0.25 });
function tube(a, b, r = 0.018, m = frameM) { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8), m); t.position.copy(a).lerp(b, 0.5); t.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); t.castShadow = true; bike.add(t); return t; }
const wheels = [RH, FH].map((p) => { const w = new THREE.Group(); w.position.copy(p); bike.add(w); const ty = new THREE.Mesh(new THREE.TorusGeometry(WR - 0.02, 0.022, 8, 40), tyreM); ty.castShadow = true; w.add(ty);
  for (let k = 0; k < 10; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.006, WR - 0.03, 0.006), steelM); s.position.y = (WR - 0.03) / 2; const h = new THREE.Group(); h.rotation.z = (k / 10) * Math.PI * 2; h.add(s); w.add(h); }
  const valve = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.03), new THREE.MeshStandardMaterial({ color: 0xffd23f })); valve.position.y = WR - 0.05; w.add(valve); return w; });
tube(BB, RH); tube(BB, SEAT); tube(SEAT, RH); tube(BB, V(0.3, 0.66, 0)); tube(SEAT.clone().add(V(0.02, -0.04, 0)), V(0.3, 0.66, 0)); tube(V(0.3, 0.66, 0), FH, 0.016, steelM); tube(V(0.3, 0.66, 0), HB, 0.016, steelM);
{ const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 8), steelM); bar.rotation.x = Math.PI / 2; bar.position.copy(HB); bike.add(bar); const seat = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.1), new THREE.MeshStandardMaterial({ color: 0x3a2418 })); seat.position.copy(SEAT).add(V(0, 0.02, 0)); bike.add(seat); }
const ringG = gear(0.12, 36, steelM, 0.012); ringG.position.copy(BB).add(V(0, 0, 0.05)); bike.add(ringG); const sprocket = gear(0.04, 12, steelM, 0.012); sprocket.position.copy(RH).add(V(0, 0, 0.05)); bike.add(sprocket);
const pedals = new THREE.Group(); pedals.position.copy(BB).add(V(0, 0, 0.07)); bike.add(pedals); { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 0.015), steelM); pedals.add(arm); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.05), tyreM); p.position.y = s * 0.15; p.position.z = s * 0.03; pedals.add(p); } }
const links = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.008, 0.01), new THREE.MeshStandardMaterial({ color: 0x4a4a50, metalness: 0.8, roughness: 0.4 }), 64); links.position.z = 0.05; bike.add(links);
function chainPt(s) { // s in [0,1) around the loop: top run, sprocket arc, bottom run, ring arc
  const rr = 0.04, rb = 0.12, L1 = RH.distanceTo(BB), tot = 2 * L1 + Math.PI * (rr + rb); let d = s * tot;
  if (d < L1) return V(BB.x - d * (BB.x - RH.x) / L1, BB.y + rb - d * (rb - rr) / L1, 0); d -= L1;
  if (d < Math.PI * rr) { const a = Math.PI / 2 + d / rr; return V(RH.x + Math.cos(a) * rr, RH.y + Math.sin(a) * rr, 0); } d -= Math.PI * rr;
  if (d < L1) return V(RH.x + d * (BB.x - RH.x) / L1, RH.y - rr - d * (rb - rr) / L1, 0); d -= L1; const a = -Math.PI / 2 + d / rb; return V(BB.x + Math.cos(a) * rb, BB.y + Math.sin(a) * rb, 0); }
function bikeAt(ang) { pedals.rotation.z = -ang; ringG.rotation.z = -ang; sprocket.rotation.z = -ang * 3; wheels.forEach((w) => (w.rotation.z = -ang * 3)); const m4 = new THREE.Matrix4();
  const off = (ang * 0.12) / (2 * RH.distanceTo(BB) + Math.PI * 0.16); for (let i = 0; i < 64; i++) { const s = (((i / 64 + off) % 1) + 1) % 1; m4.setPosition(chainPt(s)); links.setMatrixAt(i, m4); } links.instanceMatrix.needsUpdate = true; }
const ruinDust = puff(60, 0xe8dcc8, 0.4);

post(st, { bloom: 0.55, bloomThreshold: 0.8, dof: { focus: 4, aperture: 0.001, maxblur: 0.01 }, ao: false });

// ---------------- camera + timing helpers ----------------
const clamp = (x) => Math.min(1, Math.max(0, x));
const prog = (t, a, b, e = ease.inOut) => e(clamp((t - a) / (b - a)));
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const backOut = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
let aperture = 0.001;
function look(pos, tgt, fov, focusAt) { camera.position.copy(pos); camera.lookAt(tgt); camera.fov = fov; camera.near = Math.max(0.02, Math.min(0.2, pos.distanceTo(tgt) * 0.05)); camera.updateProjectionMatrix();
  if (st.dof) { st.dof.uniforms.focus.value = camera.position.distanceTo(focusAt || tgt); st.dof.uniforms.aperture.value = aperture; } }
const blinkAt = (t, seed) => { const p = (t + seed * 1.37) % 3.1; return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0; };
function idle(p, t, i, pose, expr) { setPuppet(p, { pose, expr, blink: blinkAt(t, i), breathe: t + i }); }
// three-beat gesture: a small counter-move, the move with overshoot, the settle (cartoon-shorts rule 7)
function act(p, t, i, a, from, to, expr) { const x = clamp((t - a) / 0.5); const k = x < 0.2 ? -0.12 * Math.sin((x / 0.2) * Math.PI) : backOut((x - 0.2) / 0.8);
  setPuppet(p, { blend: [from, to, k], expr, blink: blinkAt(t, i), breathe: t + i }); if (x >= 1) p.userData.pose = to; }
function swim(p, t, i) { const ph = Math.sin((t + i * 0.3) * 4); setPuppet(p, { blend: ["walk1", "walk2", (ph + 1) / 2], expr: "focus", blink: blinkAt(t, i) }); p.position.y = 0.05 + Math.abs(ph) * 0.04; }
function only(list) { people.forEach((p) => { p.visible = list.includes(p); p.userData.blob.visible = p.visible && p.position.y < 0.2; }); }
const head = (p, up = 1.55) => p.position.clone().add(V(0, up, 0));
const k_ = (name, fallback) => (K[name] != null ? K[name] : fallback);

// ---------------- shots (timed to the narrator's words) ----------------
const kAnd = k_("hook.and", 2.6), kGears0 = k_("hook.gears", kAnd + 0.9), kStat = k_("boat.statues", K.boat + 5), kNobody = k_("boat_2", kStat + 1), kLumpW = k_("boat.lump", kNobody + 2);
const kCracked = k_("crack.cracked", K.crack + 0.6), kArch = k_("crack.archaeologist", K.crack + 1.6), kGear = k_("crack.gear", kArch + 1);
const kGears2 = k_("laugh.gears", K.laugh_2), kImp = k_("laugh.impossible", kGears2 + 1.8), kFallen = k_("laugh.fallen", kImp + 1);
const kXray = k_("scan.xrays", K.scan + 0.6), k2005 = k_("scan.2005", K.scan + 2), kThirty = k_("scan_2", k2005 + 2), kLetters = k_("scan.letters", kThirty + 1.2), kManual = k_("scan.manual", kLetters + 1.2);
const kTurn = k_("sky.turn", K.sky + 2), kSun = k_("sky.sun", kTurn + 1.6), kEcl = k_("sky.eclipses", kSun + 2);
const kBTurn = k_("bike.turn", K.bike + 1.6), kBack = k_("bike.back", kBTurn + 1.2), kTwo = k_("bike.two", kBack + 1.2), kHandle = k_("bike.handle", K.bike_2 + 2.8), kWhole = k_("bike.whole", kHandle + 0.6);
const kTurns = k_("end.turns", K.end_2), kWeren = k_("end.impossible", kTurns + 1.2), kJust = k_("end.just", kWeren + 1);
const S = [
  { a: -1, b: K.boat, set: "U1" },
  { a: K.boat, b: kStat - 0.25, set: "S1", dis: 1 }, { a: kStat - 0.25, b: kNobody, set: "S2" }, { a: kNobody, b: K.crack, set: "S3" },
  { a: K.crack, b: kArch, set: "L1", dis: 1 }, { a: kArch, b: K.laugh, set: "L2" }, { a: K.laugh, b: K.laugh_2, set: "L4" }, { a: K.laugh_2, b: kImp, set: "L5" }, { a: kImp, b: kFallen, set: "L6" }, { a: kFallen, b: K.shelf, set: "L7" },
  { a: K.shelf, b: K.scan, set: "Q1", dis: 1 },
  { a: K.scan, b: K.sky, set: "X1", dis: 1 },
  { a: K.sky, b: kTurn, set: "R1", dis: 1 }, { a: kTurn, b: kSun, set: "R2" }, { a: kSun, b: kEcl - 0.25, set: "R3" }, { a: kEcl - 0.25, b: kEcl + 0.85, set: "R3b" }, { a: kEcl + 0.85, b: K.bike, set: "R4" },
  { a: K.bike, b: kBTurn, set: "B1", dis: 1 }, { a: kBTurn, b: K.bike_2, set: "B2" },
  { a: K.bike_2, b: kHandle, set: "M1", dis: 1 }, { a: kHandle, b: K.end, set: "R6", dis: 1 },
  { a: K.end, b: K.end_2, set: "R7", dis: 1 }, { a: K.end_2, b: kJust, set: "L8", dis: 1 }, { a: kJust, b: END + 1, set: "R8", dis: 1 },
];
const DIS = 0.5;
const crankAng = (t) => t < kTurn ? t * 0.3 : t < kEcl ? kTurn * 0.3 + (t - kTurn) * 6 : kTurn * 0.3 + (kEcl - kTurn) * 6 + (t - kEcl) * 0.6;
const LOOKOF = { U: "sea", S: "surface", L: "lab", Q: "museum", X: "xray", M: "macro", B: "greek" };
function draw(t, idx) {
  const s = idx != null ? S[idx] : S.find((x) => t >= x.a && t < x.b) || S[S.length - 1]; const u = (a, b, e) => prog(t, a, b, e), k = u(s.a, s.b, ease.linear), ke = u(s.a, s.b, ease.out), kio = u(s.a, s.b, ease.inOut);
  const set = s.set[0]; setLook(LOOKOF[set] || (s.set === "R4" ? "eclipse" : s.set === "R7" ? "dusk" : s.set === "R8" ? "dusk" : "greek"));
  mechAt(crankAng(t)); trainLight.intensity = s.set === "R2" ? 2.0 : 0; backLight.intensity = 0; glyphGlow.material.opacity = 0; sarosAt(GLYPH_A * clamp((t - K.sky) / (kEcl - K.sky)));
  aperture = 0.001; bub.visible = set === "U"; corona.visible = sunDisc.visible = moonDisc.visible = s.set === "R4" || s.set === "R6"; fish.forEach((f) => (f.visible = set === "U"));
  lumpGlow.visible = set === "U"; grass.visible = set === "U"; letters.forEach((l) => (l.visible = false)); manual.visible = false; scanBar.visible = false; labBlue.intensity = 0; macroLight.intensity = 0;
  sunDisc.scale.setScalar(1); moonDisc.scale.setScalar(1); const ruined = s.set === "R7" || s.set === "R8"; roof.visible = !ruined; rubble.forEach((r) => (r.visible = ruined)); columns.forEach((c) => (c.rotation.z = 0)); ruinDust.visible = false;
  sunDisc.lookAt(RG.x, 1.5, 6); moonDisc.lookAt(RG.x, 1.5, 6); frontMat.color.set(0xffffff); eSky.userData.stars.material.opacity = 1; moonDisc.material.color.set(0x05050a); bike.visible = set === "B"; drips.visible = false; dust.visible = false;
  if (set === "U") { caust.material.map.offset.set(t * 0.03, t * 0.02); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V(1, 1, 1);
    GR.forEach(([x, z, ph, h], i) => { q.setFromEuler(new THREE.Euler(Math.sin(t * 1.2 + ph) * 0.25, i, 0)); sc.set(1, h, 1); m4.compose(V(x, 0, z), q, sc); grass.setMatrixAt(i, m4); }); grass.instanceMatrix.needsUpdate = true;
    fish.forEach((f, i) => { const o = f.userData.o; f.position.set(-3 + ((t * 0.6 + o[0] * 2) % 8), 1.6 + o[1] + Math.sin(t * 2 + i) * 0.08, -2.5 + o[2] * 0.6 + Math.sin(t * 0.35 + o[0]) * 0.2); }); }
  if (set === "S") sea.userData.update(t);
  switch (s.set) {
    case "U1": { // HOOK: frame 0 = the diver already lifting the rock toward us; on "and the rock had gears inside" a chip falls away and a bronze gear glints
      only([diver1, diver2]); diver1.position.set(0.95, 0, 0.1); diver2.position.set(-0.4, 0, -0.5); swim(diver2, t, 2); const lift = u(-0.6, 1.6, ease.out);
      idle(diver1, t, 1, "hands", t < kGears0 ? "focus" : "wow"); diver1.updateMatrixWorld(true);
      const a = diver1.userData.arms[0].hand.getWorldPosition(V(0, 0, 0)), b = diver1.userData.arms[1].hand.getWorldPosition(V(0, 0, 0)); lump.position.copy(LUMP.clone().lerp(a.add(b).multiplyScalar(0.5).add(V(0, 0.05, 0.25)), lift)); lump.rotation.set(0, 0.5 + t * 0.12, 0);
      const fall = u(kGears0 - 0.1, kGears0 + 1.2, ease.in); chip.position.copy(chip.userData.home).add(V(0.05 * fall, -0.5 * fall, 0.3 * fall)); chip.rotation.set(fall * 1.4, fall * 0.6, 0); chip.visible = fall < 0.98;
      lump.userData.gear.rotation.z = t * 0.4; lumpGlow.position.copy(lump.position).add(V(0, 0.1, 0.1)); lumpGlow.material.opacity = 0.18 + Math.sin(t * 3) * 0.06 + u(kGears0, kGears0 + 0.4) * 0.25; lumpGlow.scale.setScalar(0.7); lumpGlow.material.color.set(t > kGears0 ? 0xffd890 : 0x9fe8c8); fitShadow(st, [0.5, 0, 0], 5);
      const e = u(-0.3, s.b, ease.inOut); look(lerpV(V(2.3, 1.05, 3.8), V(1.75, 1.15, 2.2), e), lerpV(V(0.8, 1.35, 0), lump.position.clone().add(V(0, 0.18, 0)), clamp(e * 1.4)), 48, lump.position); aperture = 0.001 + e * 0.001; break; }
    case "S1": { // 1901, the surface: a wide crane down over the island to the sponge boat; the rope tightens, the statue rises
      only([sail1, sail2, sail3, statue]); const rise = u(s.a, s.b + 0.6, ease.inOut); statue.position.copy(SS).add(V(1.1, -2.4 + rise * 2.0, 2.2)); idle(statue, 0, 9, "point", "neutral");
      act(sail1, t, 5, s.a + 0.2, "stand", "carry", "focus"); act(sail2, t, 6, s.a + 0.5, "stand", "carry", "focus"); idle(sail3, t, 7, "point", "surprise"); ropeTo(BOOMTIP, head(statue, 1.75)); fitShadow(st, [SS.x, 0, SS.z + 0.6], 5);
      look(lerpV(SS.clone().add(V(6.5, 6.5, 9.5)), SS.clone().add(V(3.4, 2.2, 6.4)), kio), lerpV(SS.clone().add(V(-6, 1, -4)), SS.clone().add(V(0.4, 1.2, 1.3)), kio), 50, SS.clone().add(V(0.5, 1, 1.5))); aperture = 0.0004; break; }
    case "S2": { // "bronze statues": the statue breaks the surface, water pouring off; the crew cheers
      only([sail1, sail2, sail3, statue]); statue.position.copy(SS).add(V(1.1, -0.35 + u(s.a, s.b, ease.out) * 0.5, 2.2)); statue.rotation.z = Math.sin(t * 2.2) * 0.04; idle(statue, 0, 9, "point", "neutral");
      act(sail1, t, 5, s.a + 0.15, "carry", "cheer", "grin"); act(sail2, t, 6, s.a + 0.3, "carry", "cheer", "grin"); act(sail3, t, 7, s.a, "point", "pump", "smile"); ropeTo(BOOMTIP, head(statue, 1.75));
      puffAt(drips, statue.position.clone().add(V(0, 0.9, 0)), (t - s.a) % 0.9, 0.3, -1.2, 0.9); fitShadow(st, [SS.x + 0.5, 0, SS.z + 1], 4);
      look(lerpV(SS.clone().add(V(2.6, 0.6, 4.6)), SS.clone().add(V(2.2, 0.75, 4.1)), ke), lerpV(SS.clone().add(V(0.9, 1.0, 2.0)), SS.clone().add(V(0.9, 1.3, 2.0)), ke), 46, statue.position.clone().add(V(0, 1, 0))); aperture = 0.0008; break; }
    case "S3": { // "Nobody cared about a green, crumbly lump": the lump alone in its basket; a gull hops on, pecks it, and walks off unimpressed; the crew cheers far behind
      only([sail1, sail2, sail3, statue]); sail3.position.copy(SS).add(V(-0.4, DECK, -0.6)); statue.position.copy(SS).add(V(1.1, 0.15, 2.2)); idle(statue, 0, 9, "point", "neutral"); idle(sail1, t, 5, "cheer", "grin"); idle(sail2, t, 6, "pump", "grin"); idle(sail3, t, 7, "cheer", "smile"); ropeTo(BOOMTIP, head(statue, 1.75));
      const g0 = s.a + 0.2, hop = u(g0, g0 + 0.5, ease.out), peck = Math.max(0, Math.sin(Math.max(0, t - g0 - 0.7) * 14)) * (t > g0 + 0.7 && t < g0 + 1.5 ? 1 : 0), leave = u(g0 + 1.7, s.b, ease.in);
      gull.position.copy(lump2.position).add(V(0.55 - hop * 0.3 + leave * 0.9, 0.02 + Math.abs(Math.sin(hop * Math.PI)) * 0.3 + Math.abs(Math.sin(leave * 12)) * 0.04, 0.3)); gull.scale.set(1.5, 1.5, 1.5); 
      gull.lookAt(camera.position.x, gull.position.y, camera.position.z); if (leave <= 0) gull.rotateY(Math.PI); gull.rotateZ(-peck * 0.6); fitShadow(st, [SS.x - 2.3, 0, SS.z + 1.1], 2.5);
      const c = basket.position.clone(); look(lerpV(c.clone().add(V(1.4, 0.55, 2.0)), c.clone().add(V(1.1, 0.45, 1.6)), ke), c.clone().add(V(0.2, 0.25, 0)), 46, c); aperture = 0.0018; break; }
    case "L1": { // 1902: the lump on the felt cracks open in a puff of dust; slow push
      only([scholar]); idle(scholar, t, 3, "hands", t < kCracked ? "focus" : "surprise"); lens.position.set(L.x - 0.6, 0.96, 0.25); lens.rotation.set(-Math.PI / 2, 0, 0.3);
      const sp = u(kCracked, kCracked + 0.5, (x) => backOut(x)); halves.forEach((h) => { h.position.set(h.userData.sx * (0.085 + sp * 0.07), 0, 0); h.rotation.z = -h.userData.sx * sp * 0.25; }); fragGear.rotation.z = t * 0.2;
      dust.visible = true; puffAt(dust, frag.position.clone().add(V(0, 0.05, 0)), t - kCracked, 0.35, 0.3, 1.0); fitShadow(st, [L.x, 0, 0], 3);
      look(lerpV(V(L.x + 0.7, 1.55, 1.3), V(L.x + 0.45, 1.4, 0.95), kio), V(L.x + 0.05, 1.0, 0.1), 42, frag.position); aperture = 0.0022; break; }
    case "L2": { // "an archaeologist spotted a gear wheel": he leans in with the lens; on "gear" we push through the lens onto the gear
      only([scholar]); act(scholar, t, 3, s.a, "hands", "think", t < kGear ? "focus" : "wow"); halves.forEach((h) => { h.position.set(h.userData.sx * 0.155, 0, 0); h.rotation.z = -h.userData.sx * 0.25; }); fragGear.rotation.z = t * 0.2;
      const lp = u(s.a, s.a + 0.6, ease.out); lens.position.set(L.x + 0.05, 1.08 + lp * 0.1, 0.25 + lp * 0.05); lens.rotation.set(-1.0, 0, 0); fitShadow(st, [L.x, 0, 0], 3);
      const push = u(kGear - 0.2, s.b, ease.inOut); look(lerpV(V(L.x + 0.5, 1.75, 1.35), V(L.x + 0.08, 1.28, 0.42), push), lerpV(head(scholar, 1.25), frag.position.clone().add(V(0, 0.06, 0)), clamp(push * 1.6 + 0.3)), 44, lerpV(head(scholar, 1.3), frag.position, clamp(push * 2))); aperture = 0.002; break; }
    case "L4": { // "The experts laughed": low angle up at three experts in bowler hats, doubled over
      only([scholar, ex1, ex2, ex3]); [ex1, ex2, ex3].forEach((p, i) => { act(p, t, 10 + i, s.a + i * 0.12, "stand", ["shrug", "hands", "pointUp"][i], "laugh"); p.userData.rig.position.y = Math.abs(Math.sin(t * 9 + i)) * 0.04; });
      ex1.position.set(L.x - 0.8, 0, 0.7); ex2.position.set(L.x + 0.55, 0, 0.9); ex3.position.set(L.x + 1.6, 0, 0.2); idle(scholar, t, 3, "hands", "worried"); fitShadow(st, [L.x, 0, 0.5], 4);
      look(lerpV(V(L.x + 0.4, 0.6, 4.6), V(L.x + 0.3, 0.55, 4.1), kio), V(L.x + 0.4, 1.5, 0.4), 56, head(ex2, 1.4)); aperture = 0.0008; break; }
    case "L5": { // "Gears? From the ancient Greeks?": over the scholar's shoulder, ex1 jabs a finger at the gear, still laughing
      only([scholar, ex1, ex2, ex3]); ex1.position.set(L.x - 0.55, 0, 0.75); ex2.position.set(L.x + 0.55, 0, 0.9); ex3.position.set(L.x + 1.6, 0, 0.2); act(ex1, t, 10, s.a, "shrug", "point", t < s.a + 0.8 ? "shout" : "laugh"); idle(ex2, t, 11, "hands", "laugh"); idle(ex3, t, 12, "pointUp", "grin"); idle(scholar, t, 3, "hands", "worried");
      ex2.userData.rig.position.y = Math.abs(Math.sin(t * 9)) * 0.04; fitShadow(st, [L.x, 0, 0.3], 4);
      look(lerpV(V(L.x - 1.6, 1.45, 2.7), V(L.x - 1.35, 1.45, 2.35), kio), lerpV(head(ex1, 1.2).add(V(0.2, 0, 0)), head(ex1, 1.2).add(V(0.35, 0, 0)), kio), 48, head(ex1, 1.4)); aperture = 0.0014; break; }
    case "L6": { // "Impossible!": ex2 throws his hands up; the scholar sweats in the foreground
      only([scholar, ex1, ex2, ex3]); ex1.position.set(L.x - 0.55, 0, 0.75); ex2.position.set(L.x + 0.55, 0, 0.9); ex3.position.set(L.x + 1.6, 0, 0.2); act(ex2, t, 11, s.a, "hands", "cheer", "shout"); idle(ex1, t, 10, "hands", "laugh"); idle(ex3, t, 12, "shrug", "grin"); idle(scholar, t, 3, "think", "worried");
      fitShadow(st, [L.x, 0, 0.3], 4); look(lerpV(V(L.x + 1.5, 1.4, 3.3), V(L.x + 1.3, 1.4, 2.95), kio), lerpV(head(ex2, 1.15), head(ex2, 1.15).add(V(-0.15, 0, 0)), kio), 48, head(ex2, 1.4)); aperture = 0.0012; break; }
    case "L7": { // "It must have fallen off a newer ship!": ex3 points out of the window, and a steamship chugs past outside
      only([scholar, ex1, ex2, ex3]); ex1.position.set(L.x - 1.3, 0, 0.6); ex2.position.set(L.x - 0.6, 0, 1.0); ex3.position.set(L.x + 1.25, 0, -0.3); act(ex3, t, 12, s.a, "shrug", "point", "sly"); idle(ex1, t, 10, "hands", "laugh"); idle(ex2, t, 11, "shrug", "laugh"); idle(scholar, t, 3, "think", "worried");
      drawWindow(-90 + u(s.a + 0.2, s.b + 0.6, ease.linear) * 300); fitShadow(st, [L.x + 1, 0, -0.5], 4);
      look(lerpV(V(L.x + 0.3, 1.6, 3.0), V(L.x + 0.5, 1.75, 2.6), kio), lerpV(V(L.x + 1.3, 1.6, -0.6), V(L.x + 1.8, 2.15, -1.8), kio), 50, lerpV(head(ex3, 1.4), win.position, kio)); aperture = 0.0009; break; }
    case "Q1": { // "So for fifty years, it mostly sat in a museum": time-lapse; the calendar runs 1902 -> 1951, the light swings, dust settles, a web grows, the guard sleeps
      only([guard]); const yr = Math.round(1902 + 49 * u(s.a + 0.3, s.b - 0.3, ease.inOut)); drawCal(yr); const day = Math.sin((t - s.a) * 7);
      st.setSun([0.8 * Math.cos(day), 0.55, 0.4 * Math.sin(day)], { color: 0xffe0b0, intensity: 1.8 + 0.5 * Math.cos(day) }); lookNow = null;
      dustLayer.material.opacity = 0.55 * k; web.scale.setScalar(0.2 + 0.8 * k); setPuppet(guard, { pose: "stand", expr: "neutral", blink: 1, breathe: t * 0.6 }); guard.userData.headCard.rotation.z = 0.25;
      zs.forEach((z, i) => { const ph = ((t * 0.6 + i / 3) % 1); z.visible = true; z.position.copy(head(guard, 1.9)).add(V(0.15 + ph * 0.3, ph * 0.5, 0.1)); z.scale.setScalar(0.08 + ph * 0.1); z.material.opacity = 1 - ph; }); fitShadow(st, [Q.x, 0, 0], 3);
      look(lerpV(V(Q.x + 0.9, 1.75, 2.6), V(Q.x + 0.45, 1.5, 1.5), kio), lerpV(V(Q.x + 0.1, 1.3, -0.4), V(Q.x, 1.15, 0), kio), 46, caseGlass.position); aperture = 0.0014; break; }
    case "X1": { // X-rays, then 2005 CT: one continuous move; the fragment turns, turns to glass, thirty gears fly out, Greek letters stream, the manual appears
      only([]); labBlue.intensity = 2.0; turntable.rotation.y = t * 0.5; xfrag.rotation.y = t * 0.5; const xr = t >= kXray; xStone.visible = !xr; xGhost.visible = xr; ghostM.opacity = 0.1 + (xr ? Math.max(0, 1 - (t - kXray) * 2) * 0.5 : 0);
      ring.rotation.set(Math.PI / 2, 0, 0); ring.position.y = 1.0 + Math.sin(t * 1.8) * 0.28; ringGlow.rotation.z = t * 2; ringGlow.material.color.set(t >= k2005 ? 0x9af0ff : 0x5ad8ff);
      scanBar.visible = !xr || t < kThirty; scanBar.position.set(XL.x, 1.0 + Math.sin(t * 2.2) * 0.25, 0);
      const ex = u(kThirty, kThirty + 1.1, ease.inOut); ctGears.forEach((g, i) => { g.visible = xr; g.position.copy(lerpV(g.userData.home, g.userData.out, ex)); g.rotation.z = t * (i % 2 ? 1 : -1) * 0.8 / (g.userData.r * 10); });
      if (t >= kLetters) letters.forEach((l, i) => { const ph = ((t - kLetters) * 0.35 + i / 30) % 1; const a = i * 2.399 + t * 0.2; l.visible = true; l.position.copy(xfrag.position).add(V(Math.cos(a) * (0.2 + ph * 0.9), 0.2 + ph * 1.1, Math.sin(a) * (0.2 + ph * 0.7))); l.material.opacity = Math.sin(ph * Math.PI); });
      if (t >= kManual) { manual.visible = true; const mp = u(kManual, kManual + 0.6, (x) => backOut(x)); manual.position.copy(xfrag.position).add(V(0.0, 0.75, -0.1)); manual.scale.setScalar(Math.max(0.01, mp * 0.75)); manual.lookAt(camera.position); }
      fitShadow(st, [XL.x, 0, 0], 3); const an = -0.5 + 1.0 * kio, rr = 2.6 - 0.6 * kio; const c = xfrag.position.clone().add(V(0, 0.15 + 0.3 * u(kThirty, s.b), 0));
      look(V(c.x + Math.sin(an) * rr, c.y + 0.55, c.z + Math.cos(an) * rr), c, 44, c); aperture = 0.0008; break; }
    case "R1": { // "a calculator for the sky": hero reveal of the reconstruction, slow orbit
      only([greek]); greek.position.set(RG.x - 0.45, 0, 0.35); idle(greek, t, 4, "hands", "proud"); fitShadow(st, [RG.x, 0, 0], 4);
      const an = -0.35 + 0.8 * kio, rr = 1.3 - 0.15 * kio; const c = mech.position.clone().add(V(0, MC, 0)); look(V(c.x + Math.sin(an) * rr, c.y + 0.3, c.z + Math.cos(an) * rr), c, 44, c); aperture = 0.0014; break; }
    case "R2": { // "Turn one handle": he cranks; the gear train behind the glass turns, camera drifts from the crank to the gears
      only([greek]); greek.position.set(RG.x + 1.15, 0, -0.95); setPuppet(greek, { blend: ["hands", "pump", (Math.sin(t * 6) + 1) / 2], expr: "focus", blink: blinkAt(t, 4) }); fitShadow(st, [RG.x, 0, 0], 3);
      const c = mech.position.clone().add(V(MW / 2 + 0.06, 0.36, 0)), g = mech.localToWorld(V(-MW / 2, MC, 0)); look(lerpV(V(RG.x + 1.1, 1.55, 0.95), V(RG.x - 0.2, 1.5, 0.95), kio), lerpV(c, g, kio), 46, lerpV(c, g, kio)); aperture = 0.0012; break; }
    case "R3": { // "the Sun, the Moon and its phases": front dial, the pointers sweep
      only([]); fitShadow(st, [RG.x, 0, 0], 2); const d = mech.localToWorld(PIV.clone()); look(lerpV(V(d.x + 0.14, d.y + 0.06, d.z + 0.66), V(d.x + 0.06, d.y + 0.02, d.z + 0.5), kio), d, 42, d); aperture = 0.0012; break; }
    case "R3b": { // "eclipses": the back dial, the Saros pointer lands on an eclipse glyph that flares
      only([]); fitShadow(st, [RG.x, 0, 0], 2); const g = mech.localToWorld(glyphGlow.position.clone()); const hit = t >= kEcl ? Math.max(0, 1 - (t - kEcl) / 0.5) : 0; glyphGlow.material.opacity = t >= kEcl ? 0.5 + hit * 0.5 : 0; glyphGlow.scale.setScalar(0.035 + hit * 0.05); backLight.intensity = 0.9; renderer.toneMappingExposure = 0.82; lookNow = null;
      const d = mech.localToWorld(V(0, SAROS.cy + 0.03, -MD / 2)); look(lerpV(V(d.x - 0.1, d.y + 0.06, d.z - 0.6), V(g.x - 0.04, g.y + 0.02, d.z - 0.38), kio), lerpV(d, g, kio), 42, g); aperture = 0.001; break; }
    case "R4": { // "years ahead": the predicted eclipse arrives; townsfolk panic, the inventor stays calm
      only([greek, town1, town2]); greek.position.set(RG.x - 0.45, 0, 0.35); idle(greek, t, 4, "hands", "proud"); act(town1, t, 13, s.a + 0.2, "stand", "pointUp", "wow"); act(town2, t, 14, s.a + 0.4, "stand", "cheer", "worried"); fitShadow(st, [RG.x, 0, 0.6], 4);
      const c = u(s.a, s.a + 1.4, ease.inOut); moonDisc.position.copy(SUNPOS).add(V(5.5 * (1 - c), 1.2 * (1 - c), 0.5)); corona.material.opacity = c; corona.scale.setScalar(10 + 8 * c); renderer.toneMappingExposure = 1.2 - 0.25 * c; lookNow = null;
      look(lerpV(V(RG.x - 0.6, 0.8, 4.6), V(RG.x - 0.9, 0.7, 5.2), kio), lerpV(V(RG.x + 0.3, 2.0, -2), V(RG.x + 1.4, 7.5, -14), u(s.a + 0.6, s.b, ease.inOut)), 56, head(greek, 1.3)); aperture = 0.0003; break; }
    case "B1": { // "ever ridden a bike?": the inventor pedals a bicycle across the courtyard (the anachronism gag); camera tracks beside him
      only([greek]); bike.position.set(RG.x - 3 + k * 3.2, 0, 1.6); bike.rotation.y = 0; const ang = (t - s.a) * 5; bikeAt(ang); greek.position.copy(bike.position).add(V(-0.16, 0.08, 0)); greek.scale.setScalar(1);
      setPuppet(greek, { blend: ["walk1", "walk2", (Math.sin(ang) + 1) / 2], expr: "grin", blink: blinkAt(t, 4) }); greek.userData.arms.forEach((a) => (a.sh.rotation.z = a === greek.userData.arms[0] ? -1.1 : 1.1)); fitShadow(st, [bike.position.x, 0, 1.6], 3);
      look(bike.position.clone().add(V(0.9, 1.0, 3.0)), bike.position.clone().add(V(0.1, 0.9, 0)), 46, bike.position.clone().add(V(0, 0.8, 0))); aperture = 0.0012; break; }
    case "B2": { // "Turn the pedals once, the back wheel spins three times. That's two gears.": close on the drive; one pedal turn, three wheel turns; then pull back
      only([greek]); bike.position.set(RG.x + 0.2, 0, 1.6); const turn = u(kBTurn + 0.2, kTwo - 0.2, ease.inOut) * Math.PI * 2; bikeAt(turn); greek.position.copy(bike.position).add(V(-0.16, 0.08, 0));
      setPuppet(greek, { blend: ["walk1", "walk2", (Math.sin(turn) + 1) / 2], expr: t < kTwo ? "focus" : "proud", blink: blinkAt(t, 4) }); greek.userData.arms.forEach((a) => (a.sh.rotation.z = a === greek.userData.arms[0] ? -1.1 : 1.1)); fitShadow(st, [bike.position.x, 0, 1.6], 2);
      const pull = u(kTwo - 0.1, s.b, ease.inOut); const mid = bike.position.clone().add(V(-0.22, 0.32, 0)); look(lerpV(mid.clone().add(V(0.2, 0.15, 1.45)), mid.clone().add(V(0.5, 0.6, 2.8)), pull), lerpV(mid, mid.clone().add(V(0.2, 0.4, 0)), pull), 44, mid); aperture = 0.0015; break; }
    case "M1": { // "Chain thirty of them together": a long gear train, every wheel meshing its neighbour; the camera travels along it
      only([]); macroLight.intensity = 6; renderer.toneMappingExposure = 1.35; lookNow = null; const ang = t * 1.6; chainG.forEach((o) => (o.g.rotation.z = o.ph + ang * o.ratio)); chainCrank.rotation.z = ang; const along = u(s.a - 0.4, s.b + 0.3, ease.inOut);
      const p = V(M.x + along * CHAIN_END[0], 1.2 + along * CHAIN_END[1], 0); macroLight.position.copy(p).add(V(0.6, 1.1, 1.4)); fitShadow(st, [p.x, 1, 0], 3);
      look(p.clone().add(V(-0.9, 0.35, 2.2)), p.clone().add(V(0.4, 0, 0)), 46, p); aperture = 0.0016; break; }
    case "R6": { // "one handle can turn the whole sky": low angle past the mechanism; he cranks and the Sun and Moon race across the sky, day to night to day
      only([greek]); greek.position.set(RG.x + 0.85, 0, -0.55); setPuppet(greek, { blend: ["hands", "pump", (Math.sin(t * 8) + 1) / 2], expr: "proud", blink: blinkAt(t, 4) }); mechAt(t * 8); backLight.intensity = 1.2; fitShadow(st, [RG.x, 0, 0], 4);
      look(lerpV(V(RG.x - 0.5, 0.5, -2.9), V(RG.x - 0.35, 0.48, -2.55), kio), V(RG.x + 0.7, 2.4, 6), 60, mech.position); aperture = 0.0002;
      camera.updateMatrixWorld(); const ax = [V(), V(), V()]; camera.matrixWorld.extractBasis(ax[0], ax[1], ax[2]); const fwd = ax[2].clone().negate();
      const ph = (t - s.a) * 2.4, sa = -0.4 + ph, ma = sa + Math.PI; const at = (a, d) => camera.position.clone().addScaledVector(fwd, d).addScaledVector(ax[0], Math.cos(a) * 9).addScaledVector(ax[1], Math.sin(a) * 13 - 2);
      sunDisc.position.copy(at(sa, 30)); moonDisc.position.copy(at(ma, 29.5)); sunDisc.lookAt(camera.position); moonDisc.lookAt(camera.position); moonDisc.material.color.set(0xe8ecf4); sunDisc.scale.setScalar(0.5); moonDisc.scale.setScalar(0.42);
      corona.position.copy(sunDisc.position); corona.material.opacity = 0.7; corona.scale.setScalar(9); const day = clamp(Math.sin(sa) * 1.3 + 0.25);
      sky.top.value.set(0x060a24).lerp(new THREE.Color(0x3a70c8), day); sky.bot.value.set(0x1a1838).lerp(new THREE.Color(0xffc890), day); hemi.intensity = 0.5 + 0.7 * day; renderer.toneMappingExposure = 0.8 + 0.3 * day; eSky.visible = true; eSky.userData.stars.material.opacity = 1 - day; lookNow = null; break; }
    case "R7": { // "Nothing this complex was built again for over a thousand years": dusk, the temple a ruin, the last columns fall; the bronze slowly turns green
      only([]); columns.forEach((c, i) => { const fall = [0, 1, 4].includes(i) ? 1 : u(s.a + 0.6 + (i % 3) * 0.5, s.a + 1.3 + (i % 3) * 0.5, ease.in); c.rotation.z = -c.userData.dir * fall * 1.45; c.visible = true; });
      ruinDust.visible = true; puffAt(ruinDust, V(RG.x + 1, 0.3, -4.2), t - s.a - 1.3, 2.5, 0.6, 1.6); frontMat.color.set(0xffffff).lerp(new THREE.Color(0x7ab08a), k); fitShadow(st, [RG.x, 0, -1], 7);
      const an = 0.5 - 0.5 * kio; const c = mech.position.clone().add(V(0, 0.5, -1.5)); look(V(c.x + Math.sin(an) * 5.0, 1.4 + kio * 0.5, c.z + Math.cos(an) * 5.0), c, 52, mech.position); aperture = 0.0006; break; }
    case "L8": { // "Turns out, the Greeks weren't impossible": the 1902 experts, speechless
      only([scholar, ex1, ex2, ex3]); ex1.position.set(L.x - 0.55, 0, 0.75); ex2.position.set(L.x + 0.55, 0, 0.9); ex3.position.set(L.x + 1.6, 0, 0.2); [ex1, ex2, ex3].forEach((p, i) => act(p, t, 10 + i, s.a + 0.1 * i, "hands", "stand", i === 1 ? "worried" : "wow"));
      act(scholar, t, 3, kWeren, "hands", "hands", "proud"); halves.forEach((h) => { h.position.set(h.userData.sx * 0.155, 0, 0); h.rotation.z = -h.userData.sx * 0.25; }); fitShadow(st, [L.x, 0, 0.5], 4);
      look(lerpV(V(L.x + 0.4, 1.35, 3.6), V(L.x + 0.4, 1.5, 2.8), kio), V(L.x + 0.4, 1.4, 0.5), 48, head(ex2, 1.4)); aperture = 0.0012; break; }
    default: { // R8: "They were just two thousand years early": the inventor, proud, winks; the camera rises off the ruins into the sunset
      only([greek]); greek.position.set(RG.x - 0.45, 0, 0.35); idle(greek, t, 4, "point", (t - s.a) % 2 < 0.35 ? "sly" : "proud"); columns.forEach((c) => (c.rotation.z = -c.userData.dir * 1.45)); frontMat.color.set(0x7ab08a); fitShadow(st, [RG.x, 0, 0], 6);
      const e = u(s.a, Math.min(END, s.a + 4.5), ease.inOut); look(lerpV(V(RG.x + 0.3, 1.45, 2.4), V(RG.x + 0.5, 2.2, 4.4), e), lerpV(V(RG.x - 0.1, 1.45, 0), V(RG.x - 0.1, 1.7, -2), e), 50, head(greek, 1.3)); aperture = 0.0006; }
  }
  if (s.set !== "Q1") zs.forEach((z) => (z.visible = false));
  if (set === "U") { const p = bub.geometry.attributes.position; [diver1, diver2].forEach((d, di) => { for (let i = 0; i < 30; i++) { const ph = ((t * 0.7 + i / 30) % 1); const hp = d.position.clone().add(V(0.15, 2.0, 0)); p.setXYZ(di * 30 + i, hp.x + Math.sin(i * 3 + t * 2) * 0.08, hp.y + ph * 2.2, hp.z + Math.cos(i * 2) * 0.06); } }); p.needsUpdate = true; }
  return s;
}

// ---------------- per frame: cross-dissolves render the outgoing shot first and lay it over the incoming one ----------------
const prev = document.getElementById("prev"), pctx = prev.getContext("2d");
const ANCH = { boat: () => SS.clone().add(V(-0.5, 2.4, 0.6)), frag: () => frag.position.clone().add(V(0, 0.25, 0)), xray: () => ring.position.clone().add(V(0, 0.75, 0)), ct: () => ring.position.clone().add(V(0, 0.75, 0)),
  pedal: () => pedals.getWorldPosition(V(0, 0, 0)).add(V(0, 0.18, 0)), wheel: () => wheels[0].getWorldPosition(V(0, 0, 0)).add(V(0, 0.36, 0)), museum: () => caseGlass.position.clone().add(V(0, 0.45, 0)), mech: () => mech.position.clone().add(V(0, 0.85, 0)) };
st.after = [() => { for (const el of document.querySelectorAll(".tag")) { const f = ANCH[el.dataset.anchor]; if (!f) continue; const p = toScreen(st, f().toArray(), 1080, 1920);
  el.style.left = Math.min(1000, Math.max(80, p.x)) + "px"; el.style.top = Math.min(790, Math.max(300, p.y)) + "px"; } }];
function life(t) { people.forEach((p, i) => { if (!p.visible) return; p.userData.faceCam(camera); p.userData.blob.position.set(p.position.x, 0.02, p.position.z);
  p.userData.rig.rotation.z = Math.sin(t * 1.6 + i * 1.1) * 0.03; p.userData.headCard.rotation.z += Math.sin(t * 2.4 + i * 0.7) * 0.05; p.userData.headCard.position.y = Math.abs(Math.sin(t * 3.1 + i)) * 0.012;
  setPuppet(p, { look: [0, 0.6, 0, -0.6][Math.floor(t / 1.3 + i * 0.7) % 4] }); });
  if (snow.visible) moveSnow(t, 6); }
function frameAt(t, idx) { people.forEach((p) => { p.userData.headCard.rotation.z = 0; p.userData.rig.position.y = 0; }); const s = draw(t, idx); life(t); return s; }
boot(st, (t) => {
  const i = S.findIndex((x) => t >= x.a && t < x.b), s = S[i]; let fade = 0;
  if (s && s.dis && i > 0 && t < s.a + DIS) { fade = 1 - ease.inOut(clamp((t - s.a) / DIS)); frameAt(t, i - 1); if (st.sky) st.sky.position.copy(camera.position); renderer.shadowMap.needsUpdate = true; st.render();
    pctx.clearRect(0, 0, prev.width, prev.height); pctx.drawImage(cv, 0, 0, prev.width, prev.height); }
  prev.style.opacity = fade.toFixed(3); frameAt(t, i < 0 ? null : i); return null; });
ready();
