// "Bird Feeder vs. Squirrel" v3: the owner's production blueprint (../../blueprint.md), 60 s, 30 cuts of 2 s.
// One warm suburban backyard: dense oak with a low branch, black shepherd's hook with a wooden-and-glass feeder, wooden fence, garden beds,
// patio stones, house with kitchen window, patio door and porch. Lighting arc: morning (0-40 s), harder afternoon (40-48), golden hour (48-60).
// Characters: You (stick.js: 2D body, 3D head, olive tee, jeans, green bucket hat) and the orange-brown Squirrel (squirrel.js).
// Every cut: one camera move, one action, one ambient motion (leaves and leaf shadows always sway; dust, hulls, glints per cut).
import * as THREE from "three";
import { stage, fitShadow, rng, boot, ease } from "./stone-kit.js";
import { post } from "./look.js";
import { puppet, setPuppet } from "./stick.js";
import { squirrel, setSquirrel } from "./squirrel.js";
import { head3d, inked } from "./head3d.js";

const T = window.TIMING, END = T.end;
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; let ready; window.__hf.buildReady.sets = new Promise((r) => (ready = r));
const cv = document.getElementById("gl"); const HALF = cv.width < 1000;
const st = stage(cv, { width: cv.width, height: cv.height, sunDir: [-0.55, 0.8, 0.18], warmth: 0.2, fog: 0.006, ssaa: +(new URLSearchParams(location.search).get("ssaa") || (HALF ? 1 : 2)) });
const { scene, camera, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z); const R = rng(17);
renderer.shadowMap.type = THREE.PCFSoftShadowMap; st.key.shadow.mapSize.set(2048, 2048); st.key.shadow.radius = 4; st.key.shadow.bias = -0.0004;
const hemi = scene.children.find((o) => o.isHemisphereLight);

// ---------------- helpers ----------------
const cvTex = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const box = (w, h, d, m, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
const softDot = cvTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const clamp = (x) => Math.min(1, Math.max(0, x)); const lerp = (a, b, k) => a + (b - a) * k; const lerpV = (a, b, k) => a.clone().lerp(b, k);
const backOut = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
const arc = (a, b, h, k) => lerpV(a, b, k).add(V(0, Math.sin(k * Math.PI) * h, 0));
// a sky-and-lawn reflection so metal and glass have something to show
const envT = cvTex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#6fa8f0"); gr.addColorStop(0.48, "#e8f4ff"); gr.addColorStop(0.52, "#9fc070"); gr.addColorStop(1, "#4f7a34"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.ellipse(w * 0.3, h * 0.2, 18, 10, 0, 0, 7); g.fill(); });
envT.mapping = THREE.EquirectangularReflectionMapping;
const metal = (color, rough = 0.32, o = {}) => std(color, { metalness: 0.85, roughness: rough, envMap: envT, envMapIntensity: 1.2, ...o });
// leaf shadows that move: invisible "gobo" sheets high above, seen only by the sun's shadow map
const gobos = [];
function gobo(x, z, w, d, seed) { const t = cvTex(256, 256, (g) => { const r = rng(seed); g.clearRect(0, 0, 256, 256); g.fillStyle = "#000"; for (let i = 0; i < 160; i++) { g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 14, 4 + r() * 9, r() * 3, 0, 7); g.fill(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 })); m.rotation.x = -Math.PI / 2; m.position.set(x, 4.6, z);
  m.castShadow = true; m.receiveShadow = false; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); scene.add(m); gobos.push(m); return m; }

// ---------------- lighting arc ----------------
const LIGHT = {
  morning:   { dir: [-0.55, 0.8, 0.18], col: 0xfff0d4, int: 2.9, hs: 0xc4e2ff, hg: 0x86a85a, hi: 1.25, top: 0x3f8ef0, bot: 0xd4ecff, fog: 0xd6ecff, exp: 1.08 },
  afternoon: { dir: [-0.3, 0.95, 0.12], col: 0xffffff, int: 3.5, hs: 0xb4d6ff, hg: 0x6a8a44, hi: 0.85, top: 0x2b7de8, bot: 0xc4e4ff, fog: 0xcfe6ff, exp: 1.03 },
  late:      { dir: [-0.7, 0.55, 0.2], col: 0xffdcaa, int: 3.3, hs: 0xd8d8f0, hg: 0x6e7a44, hi: 0.9, top: 0x3f74d0, bot: 0xf4d8b0, fog: 0xf0dcc0, exp: 1.06 },
  golden:    { dir: [-0.92, 0.24, 0.25], col: 0xff9f5c, int: 3.4, hs: 0xffcfa0, hg: 0x5e5a38, hi: 0.78, top: 0x4a66b8, bot: 0xff9c64, fog: 0xffb880, exp: 1.06 },
};
let lightNow = null;
function setLight(name) { if (name === lightNow) return; lightNow = name; const L = LIGHT[name]; st.setSun(L.dir, { color: L.col, intensity: L.int }); hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
  st.sky.material.uniforms.top.value.set(L.top); st.sky.material.uniforms.bot.value.set(L.bot); st.sky.material.uniforms.warm.value = name === "golden" ? 1 : name === "late" ? 0.55 : 0.2; scene.fog.color.set(L.fog); renderer.toneMappingExposure = L.exp; }

// ---------------- the yard ----------------
const lawnT = cvTex(512, 512, (g, w) => { g.fillStyle = "#5fae3c"; g.fillRect(0, 0, w, w); const r = rng(3);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "rgba(255,255,200,0.06)" : "rgba(0,60,0,0.06)"; g.fillRect(0, i * 128, w, 128); }
  for (let i = 0; i < 5000; i++) { const c = r(); g.fillStyle = c < 0.4 ? "rgba(30,100,25,0.35)" : c < 0.8 ? "rgba(140,200,80,0.35)" : "rgba(200,190,90,0.3)"; g.fillRect(r() * w, r() * w, 2, 6); } }, [14, 14]);
mesh(new THREE.PlaneGeometry(80, 80), std(0xffffff, { map: lawnT, roughness: 1 })).rotation.x = -Math.PI / 2;
// grass blades near the action, swaying in the vertex shader (no per-frame CPU cost)
const grassU = { uT: { value: 0 } };
function grassField(n, x0, x1, z0, z1, seed, hmul = 1) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([-0.012, 0, 0, 0.012, 0, 0, 0, 0.13, 0], 3)); geo.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.9 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uT = grassU.uT; sh.vertexShader = "uniform float uT;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vec4 gw = instanceMatrix * vec4(0.0,0.0,0.0,1.0); float gh = position.y / 0.13; transformed.x += sin(uT * 2.3 + gw.x * 1.9 + gw.z * 1.3) * 0.025 * gh * gh; transformed.z += cos(uT * 1.7 + gw.x * 1.1) * 0.012 * gh * gh;"); };
  m.normalMap = null; const im = new THREE.InstancedMesh(geo, m, n); im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; const r = rng(seed), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.4, r() * 6.28, (r() - 0.5) * 0.4)); const s = (0.6 + r() * 0.9) * hmul; m4.compose(V(lerp(x0, x1, r()), 0, lerp(z0, z1, r())), q, V(1, s, 1)); im.setMatrixAt(i, m4);
    c.setHSL(0.24 + r() * 0.07, 0.55 + r() * 0.2, 0.3 + r() * 0.16); im.setColorAt(i, c); }
  scene.add(im); return im; }
grassField(26000, -3.2, 4.6, -2.6, 2.6, 5); grassField(6000, 2.2, 4.2, -0.4, 1.8, 6, 1.1);
// wooden fence along the back and the left
const plankT = cvTex(64, 256, (g, w, h) => { g.fillStyle = "#a8743f"; g.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "70,40,15" : "210,160,100"},0.35)`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * w; g.moveTo(x, 0); g.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.6, x + 3, h); g.stroke(); } g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, 0, 3, h); });
const fenceM = std(0xffffff, { map: plankT, roughness: 0.9 });
for (let x = -10; x <= 12; x += 0.16) { const h = 1.7 + (R() - 0.5) * 0.04; box(0.15, h, 0.03, fenceM, x, h / 2, -6.5).material = fenceM; }
for (const y of [0.4, 1.35]) box(22.2, 0.09, 0.05, std(0x8a5a30), 1, y, -6.46);
for (let z = -6.4; z <= 3; z += 0.16) box(0.03, 1.7, 0.15, fenceM, -7.2, 0.85, z);
// raised garden beds with flowers in front of the fence
const bedM = std(0x7a5232, { roughness: 0.9 });
for (const [x0, x1] of [[-6.8, -2.6], [-1.6, 0.4], [7.6, 11.5]]) { const cx = (x0 + x1) / 2, w = x1 - x0; box(w, 0.25, 0.08, bedM, cx, 0.125, -5.0); box(w, 0.25, 0.08, bedM, cx, 0.125, -6.0); box(0.08, 0.25, 1.0, bedM, x0, 0.125, -5.5); box(0.08, 0.25, 1.0, bedM, x1, 0.125, -5.5); box(w, 0.2, 0.95, std(0x4a3222, { roughness: 1 }), cx, 0.12, -5.5); }
const flowerGroups = [];
{ const cols = [0xff5c8a, 0xffd23f, 0xb388ff, 0xffffff, 0xff8a3d, 0xff4f5e]; const leafy = [0x3f9a3a, 0x58b146];
  for (const [x0, x1] of [[-6.7, -2.7], [-1.5, 0.3], [7.7, 11.4]]) { const grp = new THREE.Group(); scene.add(grp); flowerGroups.push(grp);
    for (let i = 0; i < 70; i++) { const x = lerp(x0, x1, R()), z = -5.5 + (R() - 0.5) * 0.8, h = 0.3 + R() * 0.35; mesh(new THREE.CylinderGeometry(0.008, 0.01, h, 5), std(leafy[i % 2]), x, 0.2 + h / 2, z, grp).castShadow = false;
      mesh(new THREE.IcosahedronGeometry(0.06 + R() * 0.04, 0), std(cols[i % cols.length], { roughness: 0.6, flatShading: true }), x, 0.2 + h, z, grp); if (i % 3 === 0) mesh(new THREE.SphereGeometry(0.1, 8, 6).scale(1, 0.6, 1), std(leafy[i % 2], { flatShading: true }), x + 0.05, 0.28, z, grp).castShadow = false; } } }
// house: warm siding wall with a kitchen window and a glass patio door, a wooden porch, patio stones
const HZ = -3.2, WIN = { x: 1.9, y0: 1.0, y1: 2.05, w: 1.1 }, DOOR = { x: 3.55, y0: 0.06, y1: 2.15, w: 1.25 };
const siding = cvTex(128, 128, (g, w) => { g.fillStyle = "#f2dba0"; g.fillRect(0, 0, w, w); g.fillStyle = "rgba(150,105,40,0.3)"; for (let y = 0; y < w; y += 16) g.fillRect(0, y + 13, w, 3); g.fillStyle = "rgba(255,255,255,0.18)"; for (let y = 0; y < w; y += 16) g.fillRect(0, y, w, 2); }, [5, 6]);
const wallM = std(0xffffff, { map: siding, roughness: 0.85 }), trim = std(0xffffff, { roughness: 0.5 });
{ const holes = [WIN, DOOR].sort((a, b) => a.x - b.x); let x = 0.6; for (const h of holes) { const l = h.x - h.w / 2; box(l - x, 3.4, 0.2, wallM, (x + l) / 2, 1.7, HZ); box(h.w, h.y0, 0.2, wallM, h.x, h.y0 / 2, HZ); box(h.w, 3.4 - h.y1, 0.2, wallM, h.x, (h.y1 + 3.4) / 2, HZ); x = h.x + h.w / 2; } box(10 - x, 3.4, 0.2, wallM, (x + 10) / 2, 1.7, HZ);
  for (const h of [WIN, DOOR]) { for (const [w, hh, xx, yy] of [[h.w + 0.16, 0.08, h.x, h.y0], [h.w + 0.16, 0.08, h.x, h.y1], [0.08, h.y1 - h.y0, h.x - h.w / 2, (h.y0 + h.y1) / 2], [0.08, h.y1 - h.y0, h.x + h.w / 2, (h.y0 + h.y1) / 2]]) box(w, hh, 0.26, trim, xx, yy, HZ); }
  box(0.05, DOOR.y1 - DOOR.y0, 0.24, trim, DOOR.x, (DOOR.y0 + DOOR.y1) / 2, HZ); box(0.05, WIN.y1 - WIN.y0, 0.24, trim, WIN.x, (WIN.y0 + WIN.y1) / 2, HZ);
  box(WIN.w + 0.3, 0.07, 0.34, trim, WIN.x, WIN.y0 - 0.05, HZ + 0.08); box(10, 0.1, 0.25, trim, 5.3, 3.4, HZ + 0.1);
  // the kitchen behind the glass: back wall, counter, cupboards, a warm lamp
  box(9, 3.4, 0.1, std(0xf6ead2), 5, 1.7, HZ - 2.6); box(0.1, 3.4, 2.6, std(0xf6ead2), 0.6, 1.7, HZ - 1.3); box(9, 0.1, 2.6, std(0xc9a77c), 5, 0.0, HZ - 1.3);
  box(1.6, 0.9, 0.6, std(0x5f8f7a), 1.4, 0.45, HZ - 2.25); box(1.7, 0.05, 0.65, std(0xe8e2d6), 1.4, 0.92, HZ - 2.25); box(1.6, 0.7, 0.35, std(0x5f8f7a), 1.4, 2.0, HZ - 2.4);
  const lamp = new THREE.PointLight(0xfff0d8, 5, 5, 1.2); lamp.position.set(2.7, 2.2, HZ - 0.6); scene.add(lamp); }
const glassM = new THREE.MeshStandardMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.07, roughness: 0.05, metalness: 0.1, envMap: envT, envMapIntensity: 0.25, depthWrite: false });
for (const h of [WIN, DOOR]) { const g = mesh(new THREE.PlaneGeometry(h.w, h.y1 - h.y0), glassM, h.x, (h.y0 + h.y1) / 2, HZ + 0.07); g.castShadow = false; }
// a soft glare streak that slides across a pane (cuts 3, 12, 21)
const glare = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 1.6), new THREE.MeshBasicMaterial({ map: cvTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
glare.rotation.z = 0.5; glare.visible = false; scene.add(glare);
// porch: a wooden deck with posts, rail and two steps; the patio stones in front of the window and door
const deckM = std(0xb98352, { roughness: 0.85 }); const PORCH = { x0: 4.5, x1: 7.4, z0: HZ + 0.1, z1: HZ + 1.6, y: 0.4 };
box(PORCH.x1 - PORCH.x0, 0.08, PORCH.z1 - PORCH.z0, deckM, (PORCH.x0 + PORCH.x1) / 2, PORCH.y, (PORCH.z0 + PORCH.z1) / 2);
for (let x = PORCH.x0 + 0.1; x < PORCH.x1; x += 0.16) box(0.14, 0.01, PORCH.z1 - PORCH.z0, std(0xa8744a, { roughness: 0.9 }), x, PORCH.y + 0.045, (PORCH.z0 + PORCH.z1) / 2).castShadow = false;
for (const x of [PORCH.x0 + 0.05, PORCH.x1 - 0.05]) box(0.1, 1.4, 0.1, std(0xf4efe6), x, PORCH.y + 0.7 - 0.4, PORCH.z1 - 0.05);
box(PORCH.x1 - PORCH.x0, 0.06, 0.06, std(0xf4efe6), (PORCH.x0 + PORCH.x1) / 2, PORCH.y + 0.9, PORCH.z1 - 0.05); for (let x = PORCH.x0 + 0.6; x < PORCH.x1 - 0.1; x += 0.14) box(0.03, 0.85, 0.03, std(0xf4efe6), x, PORCH.y + 0.46, PORCH.z1 - 0.05);
box(0.9, 0.2, 0.3, deckM, PORCH.x0 + 0.3, 0.1, PORCH.z1 + 0.15); box(0.9, 0.12, 0.3, deckM, PORCH.x0 + 0.3, 0.26, PORCH.z1 + 0.0);
box(0.95, 2.1, 0.08, std(0x2f8a82, { roughness: 0.5 }), 6.1, PORCH.y + 1.05, HZ + 0.12);
{ const r = rng(21); for (let i = 0; i < 14; i++) { const x = 1.15 + (i % 4) * 0.82 + (r() - 0.5) * 0.06, z = HZ + 0.55 + Math.floor(i / 4) * 0.78 + (r() - 0.5) * 0.06; box(0.74 + r() * 0.06, 0.05, 0.7, std([0xd8cfbf, 0xcdc2ae, 0xe0d7c6][i % 3], { roughness: 0.95 }), x, 0.025, z); } }
gobo(2.6, -1.9, 4.5, 3.4, 31); // tree shadows on the patio (cut 7)
// background: houses' roofs and distant trees over the fence, clouds
const cloudT = cvTex(256, 128, (g) => { g.fillStyle = "#fff"; [[70, 80, 46], [125, 60, 58], [185, 82, 44], [128, 92, 50]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); });
const clouds = [[-14, 13, -40, 14], [8, 17, -45, 18], [24, 11, -38, 12], [-30, 18, -50, 16]].map(([x, y, z, s]) => { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false })); c.position.set(x, y, z); c.scale.set(s, s / 2, 1); scene.add(c); c.userData.x = x; return c; });

// ---------------- oaks: trunks, branches and dense leaf clusters (instanced leaf cards that cast real dappled shadows) ----------------
const barkT = cvTex(128, 256, (g, w, h) => { g.fillStyle = "#6e5238"; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 70; i++) { g.strokeStyle = r() < 0.5 ? "rgba(40,28,18,0.6)" : "rgba(150,120,90,0.35)"; g.lineWidth = 2 + r() * 4; g.beginPath(); const x = r() * w; g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + (r() - 0.5) * 10, y); g.stroke(); } }, [2, 2]);
const barkM = std(0xffffff, { map: barkT, roughness: 1 });
const leafT = cvTex(64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(32, 2); for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + (k / 10) * Math.PI * 2, r = k % 2 ? 20 : 28; g.lineTo(32 + Math.cos(a) * r * 0.8, 32 + Math.sin(a) * r); } g.closePath(); g.fill(); g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 6); g.lineTo(32, 60); g.stroke(); });
const leafM = new THREE.MeshStandardMaterial({ map: leafT, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75 }), leafDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafT, alphaTest: 0.5 });
const leafClusters = [];
function leafBall(c, rad, n, size, seed, hues = [0.27, 0.32]) { const r = rng(seed), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(size, size), leafM, n); im.customDepthMaterial = leafDepth; im.castShadow = true; im.receiveShadow = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * 6.28, s = Math.sqrt(1 - u * u), rr = rad * (0.62 + 0.38 * Math.cbrt(r())); const p = V(Math.cos(a) * s * rr, u * rr * 0.75, Math.sin(a) * s * rr);
    q.setFromEuler(new THREE.Euler(r() * 6.28, r() * 6.28, r() * 6.28)); m4.compose(p, q, V(1, 1, 1)); im.setMatrixAt(i, m4); col.setHSL(lerp(hues[0], hues[1], r()), 0.5 + r() * 0.25, 0.26 + r() * 0.18 + (p.y > 0 ? 0.06 : 0)); im.setColorAt(i, col); }
  const g = new THREE.Group(); g.position.copy(c); g.add(im); scene.add(g); leafClusters.push({ g, ph: r() * 6, amp: 0.02 + 0.03 / rad }); return g; }
function limb(a, b, r0, r1) { const m = mesh(new THREE.CylinderGeometry(r1, r0, a.distanceTo(b), 10), barkM); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return m; }
function oak(x, z, s, seed, dense = 1) { const r = rng(seed), base = V(x, 0, z), top = V(x + 0.1 * s, 2.6 * s, z);
  limb(base, top, 0.32 * s, 0.2 * s); const crown = [];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28 + r(), e = V(x + Math.cos(a) * 1.3 * s, (2.9 + r() * 0.9) * s, z + Math.sin(a) * 1.1 * s); limb(V(x, 2.2 * s, z), e, 0.13 * s, 0.06 * s); crown.push(e); }
  crown.push(V(x, 3.9 * s, z)); crown.forEach((c, i) => leafBall(c, (0.9 + r() * 0.4) * s, Math.round(620 * dense), 0.16 * s, seed * 10 + i)); }
// the main oak (left of the feeder) with the low branch the squirrel jumps from
const OAK = V(-2.3, 0, -0.9), BR0 = V(-2.1, 1.95, -0.75), BR1 = V(-0.62, 1.88, -0.2);
oak(OAK.x, OAK.z, 1.0, 3, 1.15);
limb(BR0, BR1, 0.075, 0.035); limb(lerpV(BR0, BR1, 0.55), lerpV(BR0, BR1, 0.55).add(V(0.25, 0.35, 0.2)), 0.03, 0.015);
leafBall(BR1.clone().add(V(-0.2, 0.45, -0.2)), 0.32, 260, 0.13, 77); leafBall(lerpV(BR0, BR1, 0.55).add(V(0.3, 0.45, 0.2)), 0.35, 260, 0.13, 78);
oak(-6.0, -8.5, 1.5, 5, 0.5); oak(5.8, -9.5, 1.7, 7, 0.5); oak(11.0, -4.5, 1.4, 9, 0.5); oak(-9.5, -2.5, 1.3, 11, 0.5);
// sunbeams through the leaves (cuts 9, 17) and floating dust motes everywhere
const beamT = cvTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(255,240,200,0)"); gr.addColorStop(0.5, "rgba(255,240,200,0.5)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(0.3, "rgba(0,0,0,1)"); v.addColorStop(1, "rgba(0,0,0,0)"); g.globalCompositeOperation = "destination-in"; g.fillStyle = v; g.fillRect(0, 0, w, h); });
const beams = [0, 1, 2, 3].map((i) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.35 + i * 0.1, 3.2), new THREE.MeshBasicMaterial({ map: beamT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.35 })); b.visible = false; scene.add(b); return b; });
const DN = 160, dust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(DN * 3), 3)), new THREE.PointsMaterial({ map: softDot, color: 0xfff2c8, size: 0.022, transparent: true, depthWrite: false, opacity: 0.8, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; scene.add(dust);
const dustS = Array.from({ length: DN }, () => [R(), R(), R(), R() * 6.28]);
function motes(t, c, size = 2.5, op = 0.7) { const a = dust.geometry.attributes.position; dustS.forEach(([x, y, z, ph], i) => a.setXYZ(i, c.x + (x - 0.5) * size + Math.sin(t * 0.3 + ph) * 0.15, c.y + (y - 0.5) * size * 0.8 + Math.sin(t * 0.5 + ph * 2) * 0.1, c.z + (z - 0.5) * size + Math.cos(t * 0.25 + ph) * 0.15)); a.needsUpdate = true; dust.material.opacity = op; dust.visible = true; }

// ---------------- the feeders ----------------
// black shepherd's hook; the wooden-and-glass feeder hangs from it (HOOK); the tray is red
const ironM = std(0x1d1f22, { metalness: 0.6, roughness: 0.38, envMap: envT });
const POLE_H = 1.55, HOOK = V(0.42, 1.52, 0);
const pole = mesh(new THREE.CylinderGeometry(0.018, 0.02, POLE_H, 12), ironM, 0, POLE_H / 2, 0);
{ const c = new THREE.CatmullRomCurve3([V(0, POLE_H - 0.02, 0), V(0.02, POLE_H + 0.12, 0), V(0.2, POLE_H + 0.2, 0), V(0.38, POLE_H + 0.14, 0), V(0.42, POLE_H + 0.03, 0), V(0.42, HOOK.y + 0.02, 0)]); mesh(new THREE.TubeGeometry(c, 40, 0.016, 8), ironM);
  mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 20), ironM, 0, 0.18, 0).rotation.x = Math.PI / 2; box(0.22, 0.012, 0.012, ironM, 0, 0.18, 0); }
const feeder = new THREE.Group(); feeder.position.copy(HOOK); scene.add(feeder);
const woodM = std(0xc08a55, { roughness: 0.8 }), redM = std(0xd9413a, { roughness: 0.5 });
const TRAY_DY = -0.52; // tray top, relative to the hook
mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 4), ironM, 0, -0.05, 0, feeder);
{ const roof = new THREE.Group(); roof.position.y = -0.12; feeder.add(roof); for (const sx of [-1, 1]) { const p = box(0.2, 0.02, 0.32, redM, sx * 0.085, -0.04, 0, roof); p.rotation.z = -sx * 0.55; } box(0.02, 0.03, 0.33, woodM, 0, 0.0, 0, roof); }
for (const sx of [-1, 1]) box(0.012, 0.2, 0.26, woodM, sx * 0.1, -0.3, 0, feeder);
for (const sz of [-1, 1]) { const gl = mesh(new THREE.PlaneGeometry(0.2, 0.2), glassM, 0, -0.3, sz * 0.13, feeder); gl.castShadow = false; }
for (const [x, z] of [[0.09, 0.12], [-0.09, 0.12], [0.09, -0.12], [-0.09, -0.12]]) box(0.012, 0.13, 0.012, woodM, x, -0.465, z, feeder); // legs down to the tray
const seedTex = cvTex(64, 64, (g) => { g.fillStyle = "#cfa85e"; g.fillRect(0, 0, 64, 64); const r = rng(5); for (let i = 0; i < 300; i++) { g.fillStyle = ["#2e2117", "#f3e2b8", "#8a6630"][i % 3]; g.fillRect(r() * 64, r() * 64, 3, 2); } }, [2, 2]);
const seedFill = box(0.19, 1, 0.24, std(0xffffff, { map: seedTex, roughness: 1 }), 0, 0, 0, feeder);
box(0.36, 0.035, 0.42, redM, 0, TRAY_DY - 0.02, 0, feeder); for (const [w, d, x, z] of [[0.36, 0.015, 0, 0.205], [0.36, 0.015, 0, -0.205], [0.015, 0.42, 0.175, 0], [0.015, 0.42, -0.175, 0]]) box(w, 0.04, d, redM, x, TRAY_DY + 0.01, z, feeder);
const seedGeo = new THREE.SphereGeometry(0.014, 6, 4).scale(1, 0.55, 1.6), seedM = std(0x2e2117, { roughness: 0.6 });
const traySeeds = new THREE.InstancedMesh(seedGeo, seedM, 60); feeder.add(traySeeds); { const m4 = new THREE.Matrix4(), r = rng(8); for (let i = 0; i < 60; i++) { m4.makeRotationY(r() * 6); m4.setPosition((r() - 0.5) * 0.3, TRAY_DY + 0.008, (r() - 0.5) * 0.36); traySeeds.setMatrixAt(i, m4); } }
const TRAY = HOOK.clone().add(V(0, TRAY_DY, 0)), ROOF = HOOK.clone().add(V(0, -0.1, 0));
function seeds(fillK, trayN) { seedFill.scale.y = 0.02 + 0.2 * fillK; seedFill.position.y = -0.4 + seedFill.scale.y / 2; traySeeds.count = Math.round(trayN); }
// the motorized feeder (turn 5 on): sleek tube, chrome cap, motor housing, black ring perch, battery box with an LED
const moto = new THREE.Group(); moto.position.copy(HOOK); scene.add(moto);
mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 4), ironM, 0, -0.04, 0, moto);
mesh(new THREE.CylinderGeometry(0.06, 0.13, 0.08, 28), metal(0xc9ced6, 0.25), 0, -0.1, 0, moto);
const tubeM = new THREE.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.3, roughness: 0.1, envMap: envT, depthWrite: false, side: THREE.DoubleSide });
mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.34, 28, 1, true), tubeM, 0, -0.31, 0, moto).castShadow = false;
const motoFill = mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 24), std(0xffffff, { map: seedTex, roughness: 1 }), 0, -0.4, 0, moto);
const housing = mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.1, 28), std(0x2c3036, { metalness: 0.4, roughness: 0.4, envMap: envT }), 0, -0.53, 0, moto);
const ring = new THREE.Group(); ring.position.y = -0.56; moto.add(ring);
mesh(new THREE.TorusGeometry(0.28, 0.014, 8, 48), std(0x18191c, { metalness: 0.5, roughness: 0.35, envMap: envT }), 0, 0, 0, ring).rotation.x = Math.PI / 2;
for (let k = 0; k < 4; k++) { const s = box(0.28, 0.012, 0.012, std(0x18191c, { metalness: 0.5 }), 0, 0, 0, ring); s.rotation.y = k * Math.PI / 2; s.position.set(Math.cos(k * Math.PI / 2) * 0.14, 0, -Math.sin(k * Math.PI / 2) * 0.14); }
const MOTO_SEED = new THREE.InstancedMesh(seedGeo, seedM, 24); ring.add(MOTO_SEED); { const m4 = new THREE.Matrix4(), r = rng(12); for (let i = 0; i < 24; i++) { const a = r() * 6.28; m4.makeRotationY(r() * 6); m4.setPosition(Math.cos(a) * 0.12, 0.012, Math.sin(a) * 0.12); MOTO_SEED.setMatrixAt(i, m4); } }
const battery = box(0.12, 0.07, 0.08, std(0x2c3036, { roughness: 0.5 }), 0, -0.64, 0.02, moto); box(0.1, 0.004, 0.06, std(0x555b63), 0, -0.68, 0.02, moto);
const ledM = new THREE.MeshStandardMaterial({ color: 0x55ff77, emissive: 0x33ff66, emissiveIntensity: 1.4 }); const led = mesh(new THREE.SphereGeometry(0.009, 12, 8), ledM, 0.035, -0.635, 0.062, moto);
const ledGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xff3030, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); ledGlow.scale.set(0.035, 0.035, 1); moto.add(ledGlow); ledGlow.position.copy(led.position);
const batLabel = mesh(new THREE.PlaneGeometry(0.05, 0.022), new THREE.MeshBasicMaterial({ map: cvTex(100, 44, (g) => { g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 100, 44); g.strokeStyle = "#1b1f26"; g.lineWidth = 4; g.strokeRect(14, 10, 62, 24); g.fillStyle = "#1b1f26"; g.fillRect(76, 16, 8, 12); g.fillStyle = "#d9413a"; g.fillRect(18, 14, 12, 16); }) }), -0.025, -0.64, 0.061, moto); batLabel.castShadow = false;
const RING = HOOK.clone().add(V(0, -0.56, 0)), MOTO_LED = HOOK.clone().add(V(0.035, -0.635, 0.062));
function motoSeeds(k) { motoFill.scale.y = 0.03 + 0.3 * k; motoFill.position.y = -0.48 + motoFill.scale.y / 2; }
// the baffle dome on the pole (turn 4 on): brushed metal bowl, open side down
const domeT = cvTex(256, 64, (g, w, h) => { g.fillStyle = "#cfd5dc"; g.fillRect(0, 0, w, h); const r = rng(14); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "90,100,110"},0.25)`; g.fillRect(r() * w, 0, 1, h); } }, [6, 1]);
const DOME_Y = 0.82; const dome = new THREE.Group(); dome.position.set(0, DOME_Y, 0); scene.add(dome);
const domeShell = mesh(new THREE.SphereGeometry(0.42, 48, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), std(0xffffff, { map: domeT, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.45, envMap: envT, envMapIntensity: 0.35, color: 0xb4bcc6 }), 0, -0.34, 0, dome);
mesh(new THREE.TorusGeometry(0.405, 0.012, 6, 48), metal(0xd6dbe2, 0.2), 0, -0.235, 0, dome).rotation.x = Math.PI / 2; mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 12), metal(0x9aa2ac, 0.3), 0, 0.05, 0, dome);
// grease on the pole (turn 2 on): a glossy sleeve with drips that glint
const greaseM = new THREE.MeshStandardMaterial({ color: 0xf0e0a0, roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.3, envMap: envT, envMapIntensity: 2.2 });
const grease = mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.15, 12), greaseM, 0, 0.72, 0); grease.castShadow = false;
const drips = [0, 1, 2, 3, 4].map((i) => { const d = mesh(new THREE.SphereGeometry(0.01, 8, 6).scale(1, 1.7, 1), greaseM, Math.cos(i * 1.7) * 0.024, 0.35 + i * 0.2, Math.sin(i * 1.7) * 0.024); d.castShadow = false; return d; });
const glintT = cvTex(64, 64, (g) => { g.translate(32, 32); g.fillStyle = "#fff"; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-2, 0); g.lineTo(0, -30 + (k % 2) * 14); g.lineTo(2, 0); g.lineTo(0, 30 - (k % 2) * 14); g.fill(); } });
const glints = [0, 1, 2, 3].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff6d0 })); s.visible = false; scene.add(s); return s; });
// the cheap squirrel feeder (turn 7 on): low rustic tray on a short post + a painted SQUIRREL sign; peanuts and corn
const SQF = V(3.0, 0, 0.6), SQ_TRAY_Y = 0.58; const sqFeeder = new THREE.Group(); sqFeeder.position.copy(SQF); scene.add(sqFeeder);
const rustic = std(0xffffff, { map: plankT, roughness: 0.9, color: 0xd8b48a });
box(0.08, SQ_TRAY_Y, 0.08, rustic, 0, SQ_TRAY_Y / 2, 0, sqFeeder); box(0.62, 0.035, 0.44, rustic, 0, SQ_TRAY_Y, 0, sqFeeder);
for (const [w, d, x, z] of [[0.62, 0.03, 0, 0.21], [0.62, 0.03, 0, -0.21], [0.03, 0.44, 0.3, 0], [0.03, 0.44, -0.3, 0]]) box(w, 0.06, d, rustic, x, SQ_TRAY_Y + 0.035, z, sqFeeder);
const nutGeo = new THREE.SphereGeometry(0.022, 7, 5).scale(1.5, 0.8, 1), nutM = std(0xd9a65e, { roughness: 0.7 }), cornM = std(0xffc21a, { roughness: 0.5 });
const pile = new THREE.InstancedMesh(nutGeo, nutM, 50), corn = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, 0.012, 0.014), cornM, 50); sqFeeder.add(pile, corn);
{ const m4 = new THREE.Matrix4(), r = rng(12); for (let i = 0; i < 50; i++) { m4.makeRotationY(r() * 6); m4.setPosition((r() - 0.5) * 0.52, SQ_TRAY_Y + 0.03 + r() * 0.03, (r() - 0.5) * 0.36); pile.setMatrixAt(i, m4); m4.makeRotationY(r() * 6); m4.setPosition((r() - 0.5) * 0.52, SQ_TRAY_Y + 0.03 + r() * 0.03, (r() - 0.5) * 0.36); corn.setMatrixAt(i, m4); } }
const sign = new THREE.Group(); sign.position.set(SQF.x + 0.55, 0, SQF.z + 0.2); scene.add(sign); box(0.04, 0.75, 0.04, rustic, 0, 0.375, 0, sign);
const signM = new THREE.MeshStandardMaterial({ roughness: 0.85, map: cvTex(400, 140, (g, w, h) => { g.fillStyle = "#e9d6b0"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(120,80,40,0.35)"; g.lineWidth = 3; for (let y = 20; y < h; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 4); g.stroke(); }
  g.font = "900 78px 'Inter', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#c8342e"; g.save(); g.translate(w / 2, h / 2 + 4); g.rotate(-0.03); g.fillText("SQUIRREL", 0, 0); g.restore(); g.strokeStyle = "#5a3a22"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); }) });
box(0.46, 0.17, 0.025, [std(0xc8a070), std(0xc8a070), std(0xc8a070), std(0xc8a070), signM, std(0xc8a070)], 0, 0.72, 0.02, sign); sign.rotation.y = -0.25;
const TRAY2 = SQF.clone().add(V(0, SQ_TRAY_Y + 0.02, 0));

// ---------------- props in hands ----------------
const oilCan = new THREE.Group(); { const b = inked(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 18), 0xffd23f, 0.06); b.position.y = 0.08; oilCan.add(b); const lab = mesh(new THREE.CylinderGeometry(0.0505, 0.0505, 0.07, 18, 1, true), std(0xd9413a), 0, 0.08, 0, oilCan); lab.castShadow = false; const sp = inked(new THREE.CylinderGeometry(0.008, 0.018, 0.08, 8), 0xc9ced6, 0.1); sp.position.set(0.02, 0.2, 0); sp.rotation.z = -0.4; oilCan.add(sp); }
const rag = mesh(new THREE.SphereGeometry(0.05, 8, 6).scale(1.2, 0.8, 1), std(0xffffff, { map: cvTex(32, 32, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#ffffff" : "#d9413a"; g.fillRect(x * 8, y * 8, 8, 8); } }) }), 0, 0, 0, new THREE.Group());
const wrench = new THREE.Group(); { const h = inked(new THREE.BoxGeometry(0.03, 0.2, 0.012), 0x9aa2ac, 0.08); wrench.add(h); const j = inked(new THREE.TorusGeometry(0.03, 0.012, 6, 12, 4.4), 0x9aa2ac, 0.1); j.position.y = 0.11; wrench.add(j); }
const hammer = new THREE.Group(); { const h = inked(new THREE.BoxGeometry(0.025, 0.3, 0.02), 0xb98352, 0.08); h.position.y = 0.1; hammer.add(h); const hd = inked(new THREE.BoxGeometry(0.12, 0.045, 0.045), 0x5a6068, 0.08); hd.position.y = 0.25; hammer.add(hd); }
const mug = new THREE.Group(); { const c = inked(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 18), 0xffffff, 0.08); mug.add(c); const h = inked(new THREE.TorusGeometry(0.028, 0.008, 6, 14), 0xffffff, 0.15); h.position.x = 0.05; mug.add(h); const cof = mesh(new THREE.CircleGeometry(0.04, 16), std(0x5a3a22), 0, 0.045, 0, mug); cof.rotation.x = -Math.PI / 2; }
const carryFeeder = new THREE.Group(); { box(0.05, 0.5, 0.05, rustic, 0, -0.18, 0, carryFeeder); box(0.5, 0.03, 0.34, rustic, 0, 0.08, 0, carryFeeder); for (const [w, d, x, z] of [[0.5, 0.025, 0, 0.16], [0.5, 0.025, 0, -0.16], [0.025, 0.34, 0.24, 0], [0.025, 0.34, -0.24, 0]]) box(w, 0.05, d, rustic, x, 0.11, z, carryFeeder); }
const ladder = new THREE.Group(); scene.add(ladder); { const lm = metal(0xc0c6ce, 0.35); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = mesh(new THREE.BoxGeometry(0.035, 1.0, 0.025), lm, sx * 0.2, 0.48, sz * 0.18, ladder); l.rotation.x = -sz * 0.2; }
  for (let k = 0; k < 3; k++) box(0.42, 0.025, 0.11, lm, 0, 0.22 + k * 0.25, 0.14 - k * 0.04, ladder); box(0.44, 0.035, 0.2, lm, 0, 0.96, 0, ladder); }

// ---------------- cast ----------------
const you = puppet({ shirt: "#7c8a3a", pants: "#3f63a0", hat: "bucket" }); scene.add(you);
const sq = squirrel({ scale: 0.55 }); scene.add(sq);
const sparrowT = cvTex(200, 160, (g) => { g.lineJoin = g.lineCap = "round"; const I = "#1b140f"; g.strokeStyle = I; g.lineWidth = 6;
  g.beginPath(); g.moveTo(88, 150); g.lineTo(90, 128); g.moveTo(108, 150); g.lineTo(106, 128); g.strokeStyle = "#d9884a"; g.stroke(); g.strokeStyle = I;
  g.beginPath(); g.moveTo(40, 92); g.lineTo(6, 70); g.lineTo(14, 104); g.closePath(); g.fillStyle = "#7a5638"; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(98, 96, 60, 40, -0.1, 0, 7); g.fillStyle = "#b98a5c"; g.fill(); g.stroke(); g.beginPath(); g.ellipse(108, 110, 40, 22, -0.1, 0, 7); g.fillStyle = "#f3e7d3"; g.fill();
  g.beginPath(); g.moveTo(54, 84); g.quadraticCurveTo(96, 62, 128, 92); g.quadraticCurveTo(90, 104, 54, 84); g.fillStyle = "#7a5638"; g.fill(); g.stroke(); });
const jayT = cvTex(200, 160, (g) => { g.lineJoin = g.lineCap = "round"; const I = "#1b140f"; g.strokeStyle = I; g.lineWidth = 6;
  g.beginPath(); g.moveTo(88, 150); g.lineTo(90, 128); g.moveTo(108, 150); g.lineTo(106, 128); g.strokeStyle = "#3a3a3a"; g.stroke(); g.strokeStyle = I;
  g.beginPath(); g.moveTo(40, 92); g.lineTo(0, 78); g.lineTo(8, 108); g.closePath(); g.fillStyle = "#2f6fd0"; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(98, 96, 62, 40, -0.1, 0, 7); g.fillStyle = "#3d8ae6"; g.fill(); g.stroke(); g.beginPath(); g.ellipse(108, 112, 40, 20, -0.1, 0, 7); g.fillStyle = "#eef3f8"; g.fill();
  g.beginPath(); g.moveTo(54, 84); g.quadraticCurveTo(96, 62, 128, 92); g.quadraticCurveTo(90, 104, 54, 84); g.fillStyle = "#2a5fb8"; g.fill(); g.stroke(); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(66 + k * 14, 80); g.lineTo(70 + k * 14, 92); g.strokeStyle = "#1b140f"; g.lineWidth = 3; g.stroke(); } });
function mkBird(jay) { const b = new THREE.Group(), s = jay ? 1.35 : 1; const T2 = jay ? jayT : sparrowT;
  const body = new THREE.Mesh(new THREE.PlaneGeometry(0.2 * s, 0.16 * s), new THREE.MeshStandardMaterial({ map: T2, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: T2, emissiveIntensity: 0.25 })); body.castShadow = true; b.add(body);
  const h = head3d({ r: 0.034 * s, color: jay ? 0x3d8ae6 : 0xb98a5c, outline: 0.09, px: 256 }); h.position.set(0.05 * s, 0.02 * s, 0.01); b.add(h);
  h.userData.redraw((g, W) => { g.fillStyle = jay ? "#eef3f8" : "#8a5f3c"; g.beginPath(); g.ellipse(W / 2, jay ? 200 : 20, 120, jay ? 70 : 90, 0, 0, 7); g.fill(); if (!jay) { g.fillStyle = "#f3e7d3"; g.beginPath(); g.ellipse(W / 2, 200, 110, 60, 0, 0, 7); g.fill(); } else { g.strokeStyle = "#1b140f"; g.lineWidth = 12; g.beginPath(); g.arc(W / 2, 170, 100, 0.2, Math.PI - 0.2); g.stroke(); }
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(W / 2 + sx * 52, 118, 24, 28, 0, 0, 7); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#1b1f26"; g.stroke(); g.beginPath(); g.arc(W / 2 + sx * 52, 122, 13, 0, 7); g.fillStyle = "#1b1f26"; g.fill(); } });
  const beak = inked(new THREE.ConeGeometry(0.012 * s, 0.03 * s, 10), jay ? 0x2a2a2a : 0xf2b03a, 0.15); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.008 * s, 0.035 * s); h.add(beak);
  if (jay) { const crest = inked(new THREE.ConeGeometry(0.016, 0.05, 8), 0x3d8ae6, 0.12); crest.position.set(-0.012, 0.045, -0.005); crest.rotation.z = 0.6; h.add(crest); }
  b.visible = false; scene.add(b); return b; }
const birds = [mkBird(), mkBird(), mkBird(), mkBird(), mkBird(true)];
// effects: dizzy stars, dust puff, dotted leap arc, seed hulls, speed streaks, bokeh
const starT = cvTex(64, 64, (g) => { g.fillStyle = "#ffd23f"; g.strokeStyle = "#1b140f"; g.lineWidth = 4; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283 - Math.PI / 2, r = k % 2 ? 12 : 28; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); });
const stars = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starT, transparent: true, depthWrite: false })); s.scale.set(0.06, 0.06, 1); s.visible = false; scene.add(s); return s; });
const puffN = 24; const puff = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(puffN * 3), 3)), new THREE.PointsMaterial({ map: softDot, color: 0xe8e0c8, size: 0.08, transparent: true, depthWrite: false })); puff.frustumCulled = false; scene.add(puff); const puffSeed = Array.from({ length: puffN }, () => [R() - 0.5, R(), R() - 0.5]);
function puffAt(o, age, spread = 0.3, col = 0xe8e0c8) { if (age < 0 || age > 0.8) { puff.visible = false; return; } puff.visible = true; puff.material.color.set(col); const a = puff.geometry.attributes.position, k = age / 0.8, e = 1 - (1 - k) ** 2; puffSeed.forEach(([x, y, z], i) => a.setXYZ(i, o.x + x * spread * e, o.y + y * 0.2 * e, o.z + z * spread * e)); a.needsUpdate = true; puff.material.opacity = 0.9 * (1 - k); }
const LEAP_TO = ROOF.clone().add(V(0, 0.04, 0.02)), dashN = 26; const dash = new THREE.InstancedMesh(new THREE.SphereGeometry(0.016, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), dashN); dash.frustumCulled = false; scene.add(dash);
{ const m4 = new THREE.Matrix4(); for (let i = 0; i < dashN; i++) { m4.makeTranslation(...arc(BR1.clone().add(V(0, 0.12, 0)), LEAP_TO, 0.35, i / (dashN - 1)).toArray()); dash.setMatrixAt(i, m4); } }
const HN = 16, hull = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(HN * 3), 3)), new THREE.PointsMaterial({ color: 0x6b4423, size: 0.016, map: softDot, alphaTest: 0.35, transparent: true })); hull.frustumCulled = false; scene.add(hull);
const hullS = Array.from({ length: HN }, (_, i) => { const r = rng(90 + i); return [(r() - 0.5) * 0.5, r() * 0.4, (r() - 0.5) * 0.4, r()]; });
function hulls(t, o, spread = 1) { hull.visible = true; const a = hull.geometry.attributes.position; hullS.forEach(([vx, vy, vz, ph], i) => { const u = (t * 0.6 + ph) % 1; a.setXYZ(i, o.x + vx * spread + Math.sin(t * 2 + ph * 9) * 0.04, o.y + 0.3 - u * 0.55 + vy * 0.1, o.z + vz * spread); }); a.needsUpdate = true; }
const streaks = [0, 1, 2, 3, 4, 5].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.012), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const bokehs = Array.from({ length: 14 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: [0xffd890, 0xffb860, 0xfff0c0][i % 3], transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; scene.add(s); return s; });

post(st, { bloom: 0.3, bloomThreshold: 0.9, dof: { focus: 3, aperture: 0.001, maxblur: 0.009 }, ao: false });

// ---------------- camera + acting helpers ----------------
let aperture = 0.001; const G = { t: 0, lt: 0, k: 0 };
function look(pos, tgt, fov, focusAt) { G.tgt = tgt.clone(); G.focus = (focusAt || tgt).clone(); camera.position.copy(pos); camera.lookAt(tgt); camera.fov = fov; camera.near = Math.max(0.02, Math.min(0.2, pos.distanceTo(tgt) * 0.05)); camera.updateProjectionMatrix();
  if (st.dof) { st.dof.uniforms.focus.value = camera.position.distanceTo(focusAt || tgt); st.dof.uniforms.aperture.value = aperture; } }
const move = (p0, p1, t0, t1, k, e = ease.inOut) => [lerpV(p0, p1, e(k)), lerpV(t0, t1, e(k))];
const blinkAt = (t, seed) => { const p = (t + seed * 1.37) % 3.3; return p < 0.12 ? 1 : 0; };
const chewAt = (t) => Math.floor(t * 7) % 2 === 0;
function youAt(x, z, pose, expr, t, o = {}) { you.visible = true; you.position.set(x, o.y || 0, z); you.rotation.set(0, 0, 0); setPuppet(you, { pose, expr, blink: o.noBlink ? 0 : blinkAt(t, 1), breathe: t, look: o.look ?? 0, blend: o.blend, over: o.over }); }
function sqAt(pos, pose, expr, t, o = {}) { sq.visible = true; sq.position.copy(pos); sq.userData.rig.rotation.set(0, 0, o.roll || 0); sq.userData.rig.scale.set(0.55 / Math.sqrt(o.squash || 1), 0.55 * (o.squash || 1), 0.55 / Math.sqrt(o.squash || 1));
  setSquirrel(sq, { pose, expr, chew: expr === "chew" ? chewAt(t) : 0, blink: ["deadpan", "chew", "bored", "smug"].includes(expr) ? blinkAt(t, 5) : 0, seed: !!o.seed, facing: o.facing ?? 1, look: o.look ?? 0, sway: Math.sin(t * 2.6) * 0.08 + (o.sway || 0), paws: o.paws }); }
function bird(i, p, t, peck = true, flip = 1) { const b = birds[i]; b.visible = true; const pk = peck ? Math.max(0, Math.sin(t * 9 + i * 2)) : 0; b.position.copy(p).add(V(0, 0.08 - pk * 0.02, 0)); b.lookAt(camera.position.x, b.position.y, camera.position.z); b.scale.x = flip; b.rotateZ(-pk * 0.35); }
function hold(obj, side = 1, pos = [0, 0, 0], rot = [0, 0, 0]) { you.userData.hold(obj, side); obj.position.set(...pos); obj.rotation.set(...rot); obj.visible = true; }
const HELD = [oilCan, rag.parent, wrench, hammer, mug, carryFeeder];
// world state per cut: which fixes exist
function world(n, t, beat) {
  setLight(beat >= 5 ? "golden" : beat >= 4 ? "late" : beat >= 2 ? "afternoon" : "morning");
  grease.visible = n >= 5; drips.forEach((d) => (d.visible = n >= 5)); dome.visible = n >= 13; ladder.visible = n === 13; feeder.visible = n < 17; moto.visible = n >= 17; sqFeeder.visible = sign.visible = n >= 26;
  ring.rotation.y = 0; ring.rotation.z = 0; ledM.color.set(0x55ff77); ledM.emissive.set(0x33ff66); ledM.emissiveIntensity = n >= 19 ? 1.4 : 0.2; ledGlow.material.opacity = 0; motoSeeds(0.8);
  dash.visible = false; stars.forEach((s) => (s.visible = false)); puff.visible = false; hull.visible = false; birds.forEach((b) => (b.visible = false)); glints.forEach((g) => (g.visible = false)); streaks.forEach((s) => (s.visible = false)); bokehs.forEach((b) => (b.visible = false)); beams.forEach((b) => (b.visible = false)); glare.visible = false; dust.visible = false;
  HELD.forEach((o) => { o.visible = false; scene.attach ? scene.add(o) : 0; }); you.visible = false; sq.visible = false;
  // living world: leaves and their shadows sway, flowers nod, grass waves, clouds drift
  for (const c of leafClusters) { c.g.rotation.z = Math.sin(t * 1.3 + c.ph) * c.amp; c.g.rotation.x = Math.cos(t * 1.1 + c.ph) * c.amp * 0.7; }
  flowerGroups.forEach((g, i) => (g.rotation.z = Math.sin(t * 1.6 + i) * 0.004)); gobos.forEach((g, i) => { g.position.x = 2.6 + Math.sin(t * 0.9 + i) * 0.05; g.rotation.z = Math.sin(t * 0.7) * 0.02; });
  grassU.uT.value = t; clouds.forEach((c) => (c.position.x = c.userData.x + t * 0.15));
}

// ---------------- the 30 cuts (blueprint section 6) ----------------
// v4: shots come from build.py (window.TIMING.shots = [case, start, end, world id, beat]); each case is written for 2 s,
// so local time is scaled to 2 s whatever the shot length (short shots play their action faster)
const SHOTS = window.TIMING.shots, NOORBIT = new Set([10, 15, 20, 22, 26, 28, 32]); let HIT = null;
const hit = (at, amp, flash = 0) => { HIT = { at, amp, flash }; };
const flashEl = document.getElementById("flash");
function draw(t) {
  let si = SHOTS.findIndex((x) => t < x[2]); if (si < 0) si = SHOTS.length - 1; const [n, a0, b0, wn, beat] = SHOTS[si], D = b0 - a0;
  const lt = clamp((t - a0) / D) * 2, k = clamp(lt / 2), kio = ease.inOut(k), ke = ease.out(k);
  G.t = t; G.lt = lt; G.k = k; HIT = null; world(wn, t, beat); aperture = 0.0009; let fs = [0, 1, 0], fr = 3;
  seeds(wn < 3 ? 1 : wn < 5 ? 0.3 : 0.75, wn === 4 ? 0 : wn < 3 ? 60 : 30);
  switch (n) {
    case 1: { // hero hangs the feeder on the shepherd's hook, proud; low-angle medium-wide tracking left to right
      const lift = ease.out(clamp(lt / 0.9)); feeder.position.copy(HOOK).add(V(0, -0.12 * (1 - lift), 0.04 * (1 - lift))); feeder.rotation.z = Math.sin(lt * 5) * 0.06 * (1 - clamp((lt - 0.9) / 1.0));
      youAt(0.72, 0.28, "hang", lt < 1.0 ? "focus" : "proud", t, { over: { r: [lerp(0.2, -0.05, clamp((lt - 1.1) / 0.5)), lerp(0.36, -0.4, ease.inOut(clamp((lt - 1.1) / 0.5)))] } });
      const [p, g] = move(V(-0.5, 0.5, 3.5), V(0.75, 0.5, 3.4), V(0.35, 1.05, 0.1), V(0.6, 1.0, 0.1), k); look(p, g, 46, HOOK); fs = [0.3, 0.8, 0]; fr = 2.2; break; }
    case 2: { // squirrel climbs the pole and eats from the red tray, deadpan into the lens; close-up drifting up
      const up = ease.inOut(clamp(lt / 0.9)), on = lt > 0.95; seeds(1, 60 - 20 * clamp((lt - 1) / 1));
      if (!on) sqAt(V(0, 0.25 + up * 0.95, 0.06), "cling", "deadpan", t, { squash: 1 + 0.14 * Math.sin(lt * 22) }); else sqAt(TRAY.clone().add(V(0.0, 0.0, 0.1)), "sit", "chew", t, { seed: true });
      const sp = sq.position.clone().add(V(0.04, 0.14, 0)); look(sp.clone().add(V(lerp(0.3, 0.2, kio), lerp(-0.12, 0.05, kio), 1.05)), sp, 42, sq.position); aperture = 0.0014; fs = [0.2, 0.9, 0]; fr = 1.6; break; }
    case 3: { // hero presses his hands to the kitchen window, squinting deadpan frown; push-in; glare drifts on the glass
      youAt(WIN.x, HZ - 0.5, "window", "frown", t, { y: 0.05 }); const h = you.position.clone().add(V(0, 1.4, 0));
      glare.visible = true; glare.position.set(WIN.x - 0.5 + k * 0.9, (WIN.y0 + WIN.y1) / 2, HZ + 0.09);
      const [p, g] = move(V(WIN.x + 0.35, 1.45, HZ + 2.6), V(WIN.x + 0.15, 1.42, HZ + 1.6), h, h, k); look(p, g, 40, h); fs = [WIN.x, 1, HZ]; fr = 2; break; }
    case 4: { // squirrel sits in the empty tray, wipes its mouth with its paws, deadpan; high-angle close-up tilting down; hulls drift
      const wipe = Math.floor(lt * 3) % 2 === 0; sqAt(TRAY.clone().add(V(0, 0, 0.1)), "sit", "deadpan", t, { paws: wipe && lt < 1.5 ? "mouth" : "sit" }); hulls(t, TRAY.clone().add(V(0, 0.1, 0.1)), 0.8);
      const [p, g] = move(V(0.62, 1.34, 0.95), V(0.58, 1.27, 0.82), TRAY.clone().add(V(0, 0.24, 0.1)), TRAY.clone().add(V(0, 0.14, 0.1)), k); look(p, g, 42, sq.position); aperture = 0.0016; fs = [0.4, 1, 0]; fr = 1.2; break; }
    case 5: { // hero kneels and rubs oil on the pole with a rag, smug smirk; medium-close panning right; grass sways
      const rub = Math.sin(lt * 9); youAt(0.3, 0.32, "kneel", "smirk", t, { over: { r: [0.28, -0.12 + rub * 0.08] } }); hold(rag.parent, 1, [0, -0.02, 0.02]); rag.parent.add(rag);
      oilCan.visible = true; scene.add(oilCan); oilCan.position.set(0.55, 0, 0.45); oilCan.rotation.set(0, -0.4, 0);
      grease.visible = true; greaseM.opacity = 0.1 + 0.2 * k; drips.forEach((d) => (d.visible = false));
      const [p, g] = move(V(-0.45, 1.0, 2.9), V(0.55, 1.0, 2.8), V(0.1, 0.82, 0.1), V(0.4, 0.82, 0.2), k); look(p, g, 42, you.position.clone().add(V(0, 0.8, 0))); fs = [0.3, 0.5, 0.2]; fr = 1.6; break; }
    case 6: { // squirrel slides down the oiled pole, shocked, paws slipping; ground-level low angle tilting down; drops glint
      greaseM.opacity = 0.3; const y = lerp(1.15, 0.12, ease.in(clamp(lt / 1.7))); sqAt(V(0, y, 0.06), lt > 1.7 ? "sit" : "cling", "shock", t, { roll: lt > 1.7 ? 0 : Math.sin(lt * 20) * 0.08, squash: lt > 1.7 ? 1 - 0.3 * Math.max(0, Math.sin(clamp((lt - 1.7) / 0.25) * Math.PI)) : 1 + 0.25 * ease.in(clamp(lt / 1.7)) }); hit(1.7, 0.035, 0.45);
      glints.forEach((s, i) => { s.visible = true; const d = drips[i]; s.position.copy(d.position).add(V(0, 0, 0.02)); const tw = Math.max(0, Math.sin(t * 6 + i * 1.7)); s.scale.setScalar(0.03 + tw * 0.05); s.material.opacity = 0.3 + tw * 0.7; });
      if (lt > 1.7) puffAt(V(0, 0.02, 0.06), lt - 1.7, 0.25);
      look(V(0.24, lerp(0.35, 0.15, kio), 0.56), V(0, y + 0.14, 0.04), 52, sq.position); aperture = 0.0014; fs = [0, 0.6, 0]; fr = 1.4; break; }
    case 7: { // hero on the patio, hands on hips, laughing; push-in; leaf shadows sway on the stones
      youAt(2.2, -1.95, "hips", "laugh", t, { noBlink: true }); you.userData.chest.position.y += Math.abs(Math.sin(lt * 9)) * 0.015; const h = you.position.clone().add(V(0, 1.05, 0));
      const [p, g] = move(V(2.0, 0.95, 1.2), V(2.1, 1.05, 0.3), h, h.clone().add(V(0, 0.15, 0)), k); look(p, g, 40, h); fs = [2.2, 0, -1.9]; fr = 2.6; break; }
    case 8: { // squirrel on the grass at the pole's base, gazing up at the oak branch; low-angle close-up drifting up; leaves rustle
      sqAt(V(0.12, 0, 0.28), "sit", "up", t, { look: -0.6 }); const [p, g] = move(V(0.42, 0.1, 1.0), V(0.4, 0.26, 0.95), V(0.1, 0.24, 0.26), V(-0.08, 0.5, 0.15), k); look(p, g, 50, sq.position); aperture = 0.0014; fs = [0, 0, 0.2]; fr = 1.5; break; }
    case 9: { // squirrel coiled on the branch, eyes locked on the feeder; high-angle medium drifting back to reveal the gap; sunbeams
      sqAt(BR1.clone().add(V(-0.05, 0.035, 0)), "coil", "plot", t, { look: 0.6 }); sq.userData.rig.scale.y = 0.55 * (1 - 0.04 * Math.sin(lt * 8));
      beams.forEach((b, i) => { b.visible = true; b.position.set(-1.2 + i * 0.45, 2.2, -0.6 + i * 0.15); b.rotation.set(0, 0.3, -0.35); b.material.opacity = 0.18 + 0.08 * Math.sin(t * 1.5 + i); });
      const [p, g] = move(BR1.clone().add(V(0.4, 0.35, 0.7)), BR1.clone().add(V(0.7, 0.55, 1.45)), BR1.clone().add(V(0.02, 0.1, 0)), lerpV(BR1, HOOK, 0.35).add(V(0, 0.05, 0)), k); look(p, g, 46, sq.position); fs = [-0.4, 1.8, 0]; fr = 2; break; }
    case 10: { // the 10X leap along a dotted arc; side-profile whip-pan tracking the jump; dust motes
      const fly = clamp((lt - 0.3) / 1.3), P0 = BR1.clone().add(V(-0.05, 0.035, 0)); const p0 = fly <= 0 ? P0 : arc(P0, LEAP_TO, 0.35, ease.inOut(fly));
      const sqz = fly <= 0 ? 1 - 0.3 * ease.out(clamp(lt / 0.3)) : fly < 1 ? 1 + 0.3 * Math.sin(fly * Math.PI) : 1 - 0.25 * Math.max(0, Math.sin(clamp((fly - 1) * 8) * Math.PI));
      sqAt(p0, fly > 0 && fly < 1 ? "leap" : fly >= 1 ? "sit" : "coil", "deadpan", t, { roll: fly > 0 && fly < 1 ? 0.25 - fly * 0.5 : 0, squash: sqz }); if (fly > 0) hit(0.3, 0.02);
      dash.visible = true; dash.count = Math.max(2, Math.round(dashN * clamp(fly * 1.1)));
      motes(t, V(-0.1, 1.9, 0.2), 2.0); const side = V(p0.x - 0.15, p0.y + 0.05, 1.7);
      look(side, p0.clone().add(V(0.12, 0, 0)), 40, sq.position); fs = [-0.1, 1.8, 0]; fr = 1.6; break; }
    case 11: { // squirrel lands on the red roof, grabs seeds, smug; rapid push-in; backlit leaves
      const land = clamp(lt / 0.25); sqAt(LEAP_TO.clone().add(V(0, 0.01, 0)), "sit", lt < 0.7 ? "deadpan" : "smug", t, { squash: 1 - 0.32 * Math.sin(land * Math.PI), seed: lt > 0.7 }); hit(0.02, 0.04, 0.5); feeder.rotation.z = Math.sin(lt * 14) * 0.08 * Math.exp(-lt * 2.5);
      if (lt < 0.8) puffAt(LEAP_TO.clone().add(V(0, 0.02, 0)), lt, 0.25, 0xf0d9a0);
      const [p, g] = move(V(0.75, 1.75, 1.6), V(0.58, 1.68, 0.85), LEAP_TO.clone().add(V(0, 0.2, 0)), LEAP_TO.clone().add(V(0, 0.18, 0)), k, ease.out); look(p, g, 40, sq.position); aperture = 0.0014; fs = [0.4, 1.4, 0]; fr = 1.3; break; }
    case 12: { // hero behind the patio-door glass, jaw dropped, hands on cheeks; tight push-in; reflections shift
      youAt(DOOR.x - 0.3, HZ - 0.45, "cheeks", "disbelief", t, { noBlink: true }); const h = you.position.clone().add(V(0, 1.32, 0));
      glare.visible = true; glare.position.set(DOOR.x + 0.4 - k * 0.8, 1.3, HZ + 0.09);
      const [p, g] = move(V(DOOR.x - 0.2, 1.35, HZ + 2.0), V(DOOR.x - 0.25, 1.33, HZ + 1.15), h, h, k); look(p, g, 40, h); fs = [DOOR.x, 1, HZ]; fr = 2; break; }
    case 13: { // hero on a stepladder tightens the baffle dome with a wrench; low-angle crane rising; glints
      ladder.position.set(0.42, 0, 0.42); ladder.rotation.y = -0.4; youAt(0.42, 0.42, "wrench", "focus", t, { y: 0.48, over: { r: [0.16 + Math.sin(lt * 7) * 0.05, 0.3] } }); hold(wrench, 1, [0, 0.02, 0.02], [0, 0, 0.6 + Math.sin(lt * 7) * 0.4]);
      dome.rotation.y = lt * 0.6; glints.forEach((s, i) => { s.visible = i < 2; s.position.set(-0.25 + i * 0.4, DOME_Y - 0.06, 0.32); const tw = Math.max(0, Math.sin(t * 4 + i * 2)); s.scale.setScalar(0.04 + tw * 0.08); });
      const [p, g] = move(V(-1.2, 0.3, 2.7), V(-1.0, 1.2, 2.6), V(0.2, 0.9, 0.15), V(0.3, 1.35, 0.25), k); look(p, g, 46, dome.position); fs = [0.2, 1, 0.2]; fr = 1.8; break; }
    case 14: { // squirrel climbs from below and bonks into the dome's underside, baffled and annoyed; low angle looking up, tracking left
      const climb = clamp(lt / 0.6), bonk = lt > 0.6, top = DOME_Y - 0.48; const y = bonk ? top - Math.sin(clamp((lt - 0.6) / 0.25) * Math.PI) * 0.04 : lerp(0.1, top, ease.in(climb));
      sqAt(V(0, y, 0.06), "cling", bonk ? (lt > 0.95 ? "annoyed" : "shock") : "deadpan", t, { squash: bonk ? 1 - 0.3 * Math.max(0, Math.sin(clamp((lt - 0.6) / 0.2) * Math.PI)) : 1 + 0.12 * Math.sin(lt * 22) }); hit(0.6, 0.045, 0.5);
      if (bonk) stars.forEach((s, i) => { s.visible = true; const a = t * 5 + i * 2.1; s.position.set(Math.cos(a) * 0.11, top + 0.26 + Math.sin(a * 2) * 0.02, 0.1 + Math.sin(a) * 0.11); });
      const [p, g] = move(V(0.5, 0.12, 0.95), V(0.2, 0.15, 1.0), V(0.05, 0.6, 0), V(0, 0.62, 0), k); look(p, g, 50, sq.position); aperture = 0.0012; fs = [0, 0.5, 0]; fr = 1.4; break; }
    case 15: { // hero on the lawn, arms crossed, eyes closed, nodding smugly; orbit; flowers sway
      youAt(1.5, 1.1, "cross", "smugshut", t, { noBlink: true }); you.userData.headCard.position.y = 0.25 + Math.sin(lt * 6) * 0.02; you.userData.headCard.rotation.x = -0.08 + Math.sin(lt * 6) * 0.06;
      const h = you.position.clone().add(V(0, 1.1, 0)), an = -0.55 + 0.9 * kio; look(h.clone().add(V(Math.sin(an) * 2.3, 0.05, Math.cos(an) * 2.3)), h, 40, h); fs = [1.5, 0, 1.1]; fr = 2.2; break; }
    case 16: { // squirrel drops from the branch onto the dome and chews seeds there, staring; tilt down; dappled shadows on the metal
      const drop = clamp(lt / 0.55), topP = V(0.02, DOME_Y + 0.07, 0.04), from = BR1.clone().add(V(0.25, 0.05, 0.1)); const p0 = drop < 1 ? arc(from, topP, 0.12, ease.in(drop)) : topP;
      sqAt(p0, drop < 1 ? "leap" : "sit", drop < 1 ? "deadpan" : "chew", t, { seed: drop >= 1, roll: drop < 1 ? -0.5 : 0, squash: drop >= 1 ? 1 - 0.32 * Math.max(0, Math.sin(clamp((lt - 0.55) / 0.2) * Math.PI)) : 1.25 }); hit(0.55, 0.035, 0.35);
      const [p, g] = move(V(0.45, 1.75, 1.35), V(0.42, 1.3, 1.25), V(0.05, 1.5, 0), V(0.03, DOME_Y + 0.18, 0.04), k, ease.out); look(p, g, 42, topP); aperture = 0.0012; fs = [0, 1, 0]; fr = 1.6; break; }
    case 17: { // two sparrows on the black ring perch of the new motorized feeder; close-up push-in; sunbeams
      bird(0, RING.clone().add(V(0.12, 0.0, 0.25)), t); bird(1, RING.clone().add(V(-0.11, 0.0, 0.25)), t + 0.4, true, -1);
      beams.forEach((b, i) => { b.visible = i < 3; b.position.set(-0.4 + i * 0.4, 1.9, -0.5); b.rotation.set(0, 0, -0.4); b.material.opacity = 0.16 + 0.06 * Math.sin(t * 1.5 + i); });
      const [p, g] = move(V(0.5, 1.15, 1.25), V(0.46, 1.08, 0.85), RING.clone().add(V(0, 0.12, 0)), RING.clone().add(V(0, 0.08, 0.05)), k); look(p, g, 40, RING); aperture = 0.0014; fs = [0.4, 1, 0]; fr = 1.2; break; }
    case 18: { // hero taps the ring with a plotting grin; push-in; garden foliage shifts
      youAt(0.95, 0.55, "tap", "plot", t, { over: { r: [0.36, lerp(0.02, -0.06, Math.max(0, Math.sin(lt * 8)))] } }); ring.rotation.y = Math.sin(lt * 8) * 0.03;
      const [p, g] = move(V(1.7, 1.1, 3.0), V(1.4, 1.15, 2.4), V(0.62, 1.0, 0.3), V(0.62, 1.02, 0.3), k); look(p, g, 44, V(0.8, 1.1, 0.4)); fs = [0.7, 1, 0.3]; fr = 1.8; break; }
    case 19: { // squirrel steps onto the ring, it tilts, a tiny green LED flickers on; tight close-up tracking up
      const step = clamp(lt / 0.7); ring.rotation.z = -0.12 * ease.out(clamp((lt - 0.6) / 0.4)); const P = RING.clone().add(V(0.0, 0.01, 0.27));
      sqAt(lerpV(P.clone().add(V(0.25, -0.12, 0.05)), P, ease.inOut(step)), step < 1 ? "leap" : "cling", "deadpan", t, { look: -0.5 });
      const on = lt > 0.9 && (Math.floor(lt * 10) % 3 !== 0 || lt > 1.4); ledM.emissiveIntensity = on ? 2.4 : 0.15; ledGlow.material.color.set(0x44ff66); ledGlow.material.opacity = on ? 0.9 : 0;
      const [p, g] = move(P.clone().add(V(0.25, 0.0, 0.72)), P.clone().add(V(0.22, 0.12, 0.62)), P.clone().add(V(0, 0.1, 0)), P.clone().add(V(0, 0.16, 0)), k); look(p, g, 42, P); aperture = 0.0016; fs = [0.4, 1, 0]; fr = 1.1; break; }
    case 20: { // the feeder spins, whirling the squirrel, spinning eyes, tail streaming; circular track around the pole; motion streaks
      ring.rotation.y = lt * 14; const a = ring.rotation.y; ledM.emissiveIntensity = 2.4; sqAt(RING.clone().add(V(Math.sin(a) * 0.29, 0.0, Math.cos(a) * 0.29)), "cling", "dizzy", t, { roll: Math.PI / 2.4, sway: 0.6, squash: 0.82 }); hit(0.08, 0.03);
      streaks.forEach((s, i) => { s.visible = true; const an = a - 0.4 - i * 0.12; s.position.copy(RING).add(V(Math.sin(an) * 0.3, 0.05 + (i % 3) * 0.06, Math.cos(an) * 0.3)); s.lookAt(camera.position); s.material.opacity = 0.5 - i * 0.07; });
      const an = 0.3 + 1.6 * k; look(RING.clone().add(V(Math.sin(an) * 1.6, 0.45, Math.cos(an) * 1.6)), RING.clone().add(V(0, 0.02, 0)), 44, RING); fs = [0.4, 1, 0]; fr = 1.4; break; }
    case 21: { // inside, the hero pumps his fist, laughing; push toward the window; afternoon light on the sill
      const pump = Math.abs(Math.sin(lt * 7)); youAt(WIN.x, HZ - 0.55, "fist", "laugh", t, { noBlink: true, over: { r: [0.1, 0.24 + pump * 0.16] } }); const h = you.position.clone().add(V(0, 1.3, 0));
      glare.visible = true; glare.position.set(WIN.x + 0.3 - k * 0.5, 1.55, HZ + 0.09);
      const [p, g] = move(V(WIN.x - 0.4, 1.35, HZ + 2.7), V(WIN.x - 0.15, 1.38, HZ + 1.55), h, h, k); look(p, g, 40, h); fs = [WIN.x, 1, HZ]; fr = 2; break; }
    case 22: { // squirrel clings lazily to the spinning ring, now bored; close-up circling with the perch; background whips past
      ring.rotation.y = 2 + lt * 12; const a = ring.rotation.y; ledM.emissiveIntensity = 2.4; const P = RING.clone().add(V(Math.sin(a) * 0.29, 0.0, Math.cos(a) * 0.29)); sqAt(P, "cling", "bored", t, { roll: 0.25 });
      const out = V(Math.sin(a), 0, Math.cos(a)); look(P.clone().add(out.clone().multiplyScalar(0.75)).add(V(0, 0.12, 0)), P.clone().add(V(0, 0.15, 0)), 42, P); aperture = 0.0018; fs = [0.4, 1, 0]; fr = 1.3; break; }
    case 23: { // extreme close-up on the battery box: red LED blinks, motor grinds to a halt, a puff of dust; push in
      const slow = 12 * (1 - ease.out(clamp(lt / 1.6))); ring.rotation.y = 3 + slow * lt * 0.5; const on = Math.floor(lt * 3) % 2 === 0; ledM.color.set(0xff2a2a); ledM.emissive.set(on ? 0xff2020 : 0x300606); ledM.emissiveIntensity = 2.4; ledGlow.material.color.set(0xff3030); ledGlow.material.opacity = on ? 0.9 : 0;
      if (lt > 1.5) puffAt(MOTO_LED.clone().add(V(-0.03, -0.03, 0.02)), lt - 1.5, 0.12, 0xd8d0c0); hit(1.5, 0.015);
      const [p, g] = move(MOTO_LED.clone().add(V(0.12, -0.03, 0.36)), MOTO_LED.clone().add(V(0.05, -0.01, 0.18)), MOTO_LED.clone().add(V(-0.02, 0, 0)), MOTO_LED.clone().add(V(-0.02, 0, 0)), k); look(p, g, 38, MOTO_LED); aperture = 0.003; fs = [0.4, 1, 0]; fr = 1; break; }
    case 24: { // the perch sits still; squirrel sits up, takes a sunflower seed, munches, deadpan; MCU drifting in
      ledM.color.set(0x551111); ledM.emissive.set(0x200404); ledM.emissiveIntensity = 0.5; const a = 0.5; ring.rotation.y = a; const P = RING.clone().add(V(Math.sin(a) * 0.22, 0.012, Math.cos(a) * 0.22));
      sqAt(P, "sit", lt < 0.5 ? "deadpan" : "chew", t, { seed: lt > 0.5 });
      const [p, g] = move(P.clone().add(V(0.35, 0.22, 0.85)), P.clone().add(V(0.25, 0.2, 0.62)), P.clone().add(V(0, 0.2, 0)), P.clone().add(V(0, 0.2, 0)), k); look(p, g, 40, P); aperture = 0.0016; fs = [0.4, 1, 0]; fr = 1.3; break; }
    case 25: { // golden hour: the hero trudges across the lawn with slumped shoulders, carrying the rustic tray feeder; tracking pan left
      const x = lerp(2.0, 0.9, k), step = lt * 7; youAt(x, 1.3, "carry", "weary", t, { over: { lf: [-0.03 + Math.sin(step) * 0.08, -0.62 + Math.max(0, Math.cos(step)) * 0.05], rf: [0.03 - Math.sin(step) * 0.08, -0.62 + Math.max(0, -Math.cos(step)) * 0.05] } });
      you.userData.chest.position.y -= 0.02 + Math.abs(Math.sin(step)) * 0.012; you.add(carryFeeder); carryFeeder.visible = true; carryFeeder.position.set(0, 0.62 + Math.abs(Math.sin(step)) * 0.01, 0.26); carryFeeder.rotation.set(0, 0, 0);
      const h = you.position.clone().add(V(0, 0.95, 0)); look(h.clone().add(V(-0.4, 0.05, 2.6)), h, 42, h); fs = [x, 0, 1.3]; fr = 3.5; break; }
    case 26: { // hero hammers the post in beside the SQUIRREL sign, then wipes his forehead; low angle pushing up; golden flare
      const hit = lt < 1.35; const kk = Math.max(0, Math.sin(lt * 9)); youAt(SQF.x - 0.55, SQF.z + 0.05, hit ? "hammer" : "wipe", hit ? "focus" : "tired", t, { blend: hit ? ["hammer", "hammerDn", kk] : undefined });
      if (hit) hold(hammer, 1, [0, 0, 0.02], [0, 0, -0.3 - kk * 1.0]); if (hit && kk > 0.95) puffAt(SQF.clone().add(V(0, 0.02, 0)), 0.1, 0.18, 0xc8b090); if (lt > 0.17 && lt < 0.85) HIT = { at: 0.17, amp: 0.03 }; else if (lt >= 0.87 && lt < 1.35) HIT = { at: 0.87, amp: 0.03 };
      sqFeeder.position.y = hit ? -0.08 * (1 - lt / 1.35) : 0;
      const [p, g] = move(V(SQF.x - 0.05, 0.35, SQF.z + 3.9), V(SQF.x, 0.7, SQF.z + 3.5), V(SQF.x, 0.75, SQF.z), V(SQF.x, 0.9, SQF.z), k); look(p, g, 48, you.position.clone().add(V(0, 1, 0))); fs = [SQF.x, 0, SQF.z]; fr = 2.4; break; }
    case 27: { // hero on the porch with a coffee mug, weary hopeful eyes; push-in; golden dust motes
      youAt(3.65, HZ + 1.05, "mug", "hopeful", t, { look: -0.3 }); hold(mug, 1, [0, 0.03, 0.03]); const h = you.position.clone().add(V(0, 1.3, 0));
      motes(t, h.clone().add(V(0.2, -0.2, 0.6)), 1.8, 0.9); const [p, g] = move(h.clone().add(V(-0.4, 0.3, 2.4)), h.clone().add(V(-0.25, 0.38, 1.45)), h, h, k); look(p, g, 40, h); fs = [3.65, 0, HZ + 1.05]; fr = 2.4; break; }
    case 28: { // squirrel sprints past the SQUIRREL feeder and leaps back up onto the tall feeder; hero drops his face into his hands; tracking right to left
      youAt(3.65, HZ + 1.05, lt > 0.42 ? "facepalm" : "mug", lt > 0.42 ? "dread" : "hopeful", t); if (lt <= 0.42) hold(mug, 1, [0, 0.03, 0.03]);
      const run = clamp(lt / 1.2), jump = clamp((lt - 1.2) / 0.55), A0 = V(4.6, 0, 1.2), A1 = V(0.6, 0, 0.5); let p0, pose = "leap";
      if (jump <= 0) { p0 = lerpV(A0, A1, run); p0.y = Math.abs(Math.sin(run * Math.PI * 7)) * 0.08; }
      const sqR = jump <= 0 ? 1 + 0.22 * Math.cos(run * Math.PI * 14) : jump < 1 ? 1.25 : 1 - 0.28 * Math.max(0, Math.sin(clamp((lt - 1.75) / 0.2) * Math.PI)); if (jump >= 1) hit(1.75, 0.03, 0.3); else { p0 = arc(A1, RING.clone().add(V(0.05, 0.01, 0.27)), 0.5, ease.inOut(jump)); if (jump >= 1) pose = "cling"; }
      sqAt(p0, pose, "deadpan", t, { facing: -1, roll: jump > 0 && jump < 1 ? -0.4 : 0, squash: sqR });
      const cx = Math.max(1.1, Math.min(4.4, p0.x + 0.45)); look(V(cx, 0.85, 3.7), V(cx - 0.35, 0.55, -0.4), 46, p0); fs = [cx, 0, 0]; fr = 4.2; break; }
    case 29: { // four sparrows and a blue jay peck at peanuts and corn on the SQUIRREL tray; low angle tracking along the tray; golden grass
      [V(-0.2, 0, 0.08), V(-0.05, 0, -0.06), V(0.1, 0, 0.1), V(0.22, 0, -0.04), V(0.02, 0, 0.12)].forEach((o, i) => bird(i, TRAY2.clone().add(o), t + i * 0.37, true, i % 2 ? -1 : 1));
      const [p, g] = move(TRAY2.clone().add(V(-0.45, 0.24, 0.95)), TRAY2.clone().add(V(0.25, 0.26, 0.92)), TRAY2.clone().add(V(-0.18, 0.06, 0)), TRAY2.clone().add(V(0.15, 0.06, 0)), k); look(p, g, 42, TRAY2); aperture = 0.0018; fs = SQF.toArray(); fr = 1.4; break; }
    case 32: { // on top of the dome like a balcony, the squirrel leans over the rim into the feeder and stuffs his cheeks; close orbit
      const topP = V(0.02, DOME_Y + 0.07, 0.04), lean = 0.5 + 0.5 * Math.sin(lt * 5); sqAt(topP.clone().add(V(0.04 * lean, 0, 0.06 * lean)), "sit", "chew", t, { seed: true, roll: -0.18 * lean, paws: "hold", squash: 1 - 0.06 * lean });
      const an = 0.9 - 0.7 * kio, c = topP.clone().add(V(0, 0.2, 0)); look(c.clone().add(V(Math.sin(an) * 0.75, 0.12, Math.cos(an) * 0.75)), c, 42, topP); aperture = 0.0014; fs = [0, 1, 0]; fr = 1.4; break; }
    case 31: { // the hero slumps, arms dropping, jaw hanging: the dome failed; low angle pushing in with a slight drop
      const sl = ease.out(clamp(lt / 0.5)); youAt(1.5, 1.1, "giveup", "disbelief", t, { noBlink: true }); you.userData.chest.position.y -= 0.03 * sl; you.userData.headCard.position.y = 0.25 - 0.03 * sl; const h = you.position.clone().add(V(0, 1.05, 0));
      const [p, g] = move(h.clone().add(V(0.5, -0.45, 2.3)), h.clone().add(V(0.3, -0.35, 1.5)), h.clone().add(V(0, 0.1, 0)), h.clone().add(V(0, 0.05, 0)), k); look(p, g, 42, h); fs = [1.5, 0, 1.1]; fr = 2.2; break; }
    default: { // 30: high on the tall feeder the squirrel stops chewing and narrows its eyes into an offended glare; ECU slow push-in; golden bokeh
      ledM.color.set(0x551111); ledM.emissive.set(0x200404); ring.rotation.y = 0.5; const P = RING.clone().add(V(Math.sin(0.5) * 0.22, 0.012, Math.cos(0.5) * 0.22));
      sqAt(P, "sit", lt < 0.6 ? "chew" : "glare", t, { seed: lt < 0.6 }); bokehs.forEach((b, i) => { b.visible = true; const r = rng(200 + i); b.position.set(P.x - 1.6 + r() * 3.2, P.y - 0.6 + r() * 1.6, P.z - 2.5 - r() * 2); b.scale.setScalar(0.25 + r() * 0.35); b.material.opacity = 0.25 + 0.2 * Math.sin(t * 2 + i); });
      const [p, g] = move(P.clone().add(V(0.08, 0.26, 0.6)), P.clone().add(V(0.04, 0.27, 0.42)), P.clone().add(V(0, 0.28, 0)), P.clone().add(V(0, 0.28, 0)), k, ease.linear); look(p, g, 40, P); aperture = 0.0022; fs = [0.4, 1, 0]; fr = 1.2; }
  }
  if (G.tgt && !NOORBIT.has(n)) { const sg = si % 2 ? 1 : -1, off = camera.position.clone().sub(G.tgt); off.applyAxisAngle(V(0, 1, 0), sg * 0.22 * (kio - 0.5)); off.multiplyScalar(1 - 0.1 * kio); camera.position.copy(G.tgt).add(off); camera.lookAt(G.tgt);
    if (st.dof) st.dof.uniforms.focus.value = camera.position.distanceTo(G.focus); }
  camera.rotateZ((si % 2 ? 1 : -1) * 0.035 * (kio - 0.5)); let fl = 0;
  if (HIT && lt >= HIT.at) { const dr = (lt - HIT.at) * D / 2, d = camera.position.distanceTo(G.tgt || camera.position), e = HIT.amp * d * Math.exp(-dr * 9) * Math.sin(dr * 55); camera.translateY(e); camera.translateX(e * 0.6); camera.rotateZ(e * 0.8); fl = (HIT.flash || 0) * Math.max(0, 1 - dr / 0.09); }
  if (flashEl) flashEl.style.opacity = fl.toFixed(3);
  fitShadow(st, fs, fr); if (you.visible) you.userData.faceCam(camera); if (sq.visible) sq.userData.faceCam(camera);
  return null;
}
boot(st, (t) => { you.userData.headCard.position.y = 0.25; you.userData.headCard.rotation.x = -0.08; you.userData.chest.position.y = 0.5; sq.userData.rig.scale.setScalar(0.55); feeder.position.copy(HOOK); feeder.rotation.set(0, 0, 0); greaseM.opacity = 0.3; dome.rotation.set(0, 0, 0); sqFeeder.position.copy(SQF); return draw(t); });
ready();
