// "Never Try to Outsmart a Genie, Pt. 2": one apartment living room at night, puppets (puppet.js), driven by window.TIMING (build.py).
// Beats: rub the lamp -> genie -> "a million dollars" -> money rains -> the taxman takes it -> "$1" -> "eat anything, never get fat" -> goat -> "I don't speak goat".
import * as THREE from "three";
import { stage, fitShadow, rng, blob, boot, ease, toScreen } from "./stone-kit.js";
import { post, tex2, loadModel } from "./look.js";
import { puppet, setPuppet } from "./puppet.js";

const T = window.TIMING, K = T.k, END = T.end;
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; let ready; window.__hf.buildReady.sets = new Promise((r) => (ready = r));
const cv = document.getElementById("gl"); const HALF = cv.width < 1000;
const st = stage(cv, { width: cv.width, height: cv.height, sunDir: [0.45, 0.75, 0.6], warmth: 0.6, fog: 0.002, ssaa: HALF ? 1 : 2 });
const { scene, camera, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z);
renderer.shadowMap.type = THREE.PCFSoftShadowMap; st.key.shadow.mapSize.set(HALF ? 1024 : 2048, HALF ? 1024 : 2048); st.key.shadow.radius = 4;
st.setSun([0.45, 0.75, 0.6], { color: 0xffd2a0, intensity: 2.2 });
const hemi = scene.children.find((o) => o.isHemisphereLight); hemi.color.set(0x9a8ad8); hemi.groundColor.set(0x4a3428); hemi.intensity = 1.15;
renderer.toneMappingExposure = 1.08;

// ---------------- the room ----------------
const cvTex = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const wallT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#b9a6d6"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.10)"; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, h); g.fillStyle = "rgba(120,90,170,0.12)";
  for (let y = 16; y < h; y += 64) for (let x = 22; x < w; x += 64) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }, [8, 3]);
const wallM = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.95 });
const floorT = tex2.planks().clone(); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(5, 5); floorT.needsUpdate = true;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), new THREE.MeshStandardMaterial({ map: floorT, color: 0xc89a6a, roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.position.z = 2; floor.receiveShadow = true; scene.add(floor);
const back = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.4), wallM); back.position.set(0, 2.2, -3); back.receiveShadow = true; scene.add(back);
for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.4), wallM); w.rotation.y = -s * Math.PI / 2; w.position.set(s * 4.6, 2.2, 3); w.receiveShadow = true; scene.add(w); }
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), new THREE.MeshStandardMaterial({ color: 0xd8cce8, roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.4, 3); scene.add(ceil);
const baseM = new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.7 });
{ const b = new THREE.Mesh(new THREE.BoxGeometry(10, 0.16, 0.04), baseM); b.position.set(0, 0.08, -2.97); scene.add(b); }
// window: night sky with a big moon and stars, a warm frame, curtains
const skyT = cvTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#141c46"); gr.addColorStop(1, "#3a3f86"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const R = rng(3); g.fillStyle = "#fff"; for (let i = 0; i < 70; i++) { g.globalAlpha = 0.4 + R() * 0.6; g.beginPath(); g.arc(R() * w, R() * h * 0.8, 1 + R() * 2, 0, 7); g.fill(); } g.globalAlpha = 1;
  const mg = g.createRadialGradient(330, 150, 40, 330, 150, 140); mg.addColorStop(0, "rgba(255,246,200,0.5)"); mg.addColorStop(1, "rgba(255,246,200,0)"); g.fillStyle = mg; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff4c8"; g.beginPath(); g.arc(330, 150, 52, 0, 7); g.fill(); g.fillStyle = "rgba(200,190,150,0.6)"; [[312, 140, 9], [345, 168, 7], [338, 128, 5]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.fillStyle = "#1a1a30"; for (let i = 0; i < 9; i++) { const bw = 40 + R() * 40, bh = 60 + R() * 120, bx = i * 58 - 10; g.fillRect(bx, h - bh, bw, bh); g.fillStyle = "#ffd76a"; for (let k = 0; k < 6; k++) if (R() > 0.5) g.fillRect(bx + 6 + (k % 2) * 16, h - bh + 12 + Math.floor(k / 2) * 22, 8, 10); g.fillStyle = "#1a1a30"; } });
const WX = 1.7, WY = 2.2;
const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.6), new THREE.MeshBasicMaterial({ map: skyT })); win.position.set(WX, WY, -2.98); scene.add(win);
const frameM = new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.6 });
[[0, 0.84, 1.66, 0.1], [0, -0.84, 1.66, 0.12], [-0.78, 0, 0.1, 1.7], [0.78, 0, 0.1, 1.7], [0, 0, 0.06, 1.6], [0, 0, 1.5, 0.06]].forEach(([x, y, w, h]) => { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), frameM); f.position.set(WX + x, WY + y, -2.94); f.castShadow = true; scene.add(f); });
const curtM = new THREE.MeshStandardMaterial({ color: 0x8a3a5a, roughness: 0.9, side: THREE.DoubleSide });
for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 2.3, 8, 1), curtM); const p = c.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 18) * 0.04); c.geometry.computeVertexNormals(); c.position.set(WX + s * 1.0, WY - 0.1, -2.88); c.castShadow = true; scene.add(c); }
const moonLight = new THREE.PointLight(0x8aa0ff, 6, 6, 1.6); moonLight.position.set(WX, WY, -2.3); scene.add(moonLight);
// sofa (behind the action), rug, floor lamp, framed pictures, bookcase + plant (models)
const sofaM = new THREE.MeshStandardMaterial({ color: 0x5a4a8a, roughness: 0.85 });
const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
box(2.6, 0.45, 0.95, sofaM, -0.6, 0.32, -2.35); box(2.6, 0.75, 0.25, sofaM, -0.6, 0.85, -2.75); box(0.25, 0.65, 0.95, sofaM, -1.95, 0.55, -2.35); box(0.25, 0.65, 0.95, sofaM, 0.75, 0.55, -2.35);
const cushM = new THREE.MeshStandardMaterial({ color: 0xe8b84a, roughness: 0.9 }); box(0.5, 0.42, 0.16, cushM, -1.5, 0.78, -2.5).rotation.z = 0.2; box(0.46, 0.4, 0.16, new THREE.MeshStandardMaterial({ color: 0xd8645a, roughness: 0.9 }), 0.3, 0.76, -2.5).rotation.z = -0.15;
const rug = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ roughness: 1, map: cvTex(256, 256, (g, w) => { const c = ["#c85a4a", "#f2d28a", "#c85a4a", "#5a6aa8", "#f2d28a"]; for (let i = 0; i < 5; i++) { g.fillStyle = c[i]; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - i * 22, 0, 7); g.fill(); } }) }));
rug.rotation.x = -Math.PI / 2; rug.scale.set(2.3, 1.4, 1); rug.position.set(0.1, 0.012, 0.3); rug.receiveShadow = true; scene.add(rug);
const lampM = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.4, metalness: 0.5 });
box(0.04, 1.7, 0.04, lampM, 3.3, 0.85, -2.2); box(0.4, 0.04, 0.4, lampM, 3.3, 0.02, -2.2);
const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.38, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffc870, emissiveIntensity: 1.2, side: THREE.DoubleSide })); shade.position.set(3.3, 1.8, -2.2); scene.add(shade);
const lampLight = new THREE.PointLight(0xffb060, 14, 7, 1.5); lampLight.position.set(3.3, 1.65, -2.0); scene.add(lampLight);
[[-2.6, 2.4, 0.7, 0.55, "#e0805a"], [-1.6, 2.6, 0.5, 0.7, "#5a9ad8"], [-0.6, 2.35, 0.6, 0.45, "#7ac07a"]].forEach(([x, y, w, h, c]) => {
  box(w + 0.08, h + 0.08, 0.04, frameM, x, y, -2.97); const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.9, map: cvTex(128, 128, (g, s) => { g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, s, s); g.fillStyle = c; g.beginPath(); g.arc(s * 0.4, s * 0.6, s * 0.28, 0, 7); g.fill(); g.fillStyle = "#2a2a3a"; g.fillRect(s * 0.55, s * 0.2, s * 0.2, s * 0.5); }) }));
  art.position.set(x, y, -2.94); scene.add(art); });
const put = async (n, p, s = 1, r = 0) => { const m = await loadModel(`./assets/m/${n}.gltf`); m.position.copy(p); m.scale.setScalar(s); m.rotation.y = r; scene.add(m); return m; };
const loads = [put("Bookcase_2", V(-3.6, 0, -2.6), 1.2), put("Flower_3_Group", V(2.4, 0, -2.5), 1.4), put("Book_Stack_1", V(-3.1, 0, -1.6), 1.3, 0.6), put("Mug", V(0.95, 0.55, -2.3), 1.3)];

// ---------------- the cast ----------------
const people = [];
function cast(spec, p) { const q = puppet({ hat: "none", tunic: true, pouches: false, ...spec }); q.position.copy(p); scene.add(q); people.push(q);
  const b = blob(0.9, 0.6); b.position.set(p.x, 0.02, p.z); scene.add(b); q.userData.blob = b; return q; }
const GUY = V(-0.7, 0, 0.3), GEN = V(0.8, 0.32, 0.0);
const guy = cast({ skin: "#f2d0b0", hair: "#6a3a1a", uniform: "#5a8ad0", sash: "#3a5a8a", trousers: "#2f4466" }, GUY);
const genie = cast({ skin: "#58a8ea", hair: "#1c1c34", uniform: "#7b4bb0", sash: "#e8b730", trousers: "#58a8ea", mustache: true, scale: 1.22 }, GEN);
const taxman = cast({ skin: "#e8c8a8", hair: "#7a7a7a", uniform: "#4a505c", sash: "#2a2e36", trousers: "#3a3e48", tie: true, glasses: true, tunic: false, mustache: true }, V(4.2, 0, 0.6));
// the genie floats on a wisp of blue smoke instead of legs
genie.userData.legs.forEach((l) => (l.visible = false)); genie.userData.blob.scale.set(0.6, 0.6, 0.6);
{ const c = document.createElement("canvas"); c.width = 256; c.height = 420; const g = c.getContext("2d");
  g.beginPath(); g.moveTo(40, 10); g.bezierCurveTo(30, 160, 210, 190, 150, 300); g.bezierCurveTo(110, 370, 60, 360, 90, 410); g.bezierCurveTo(150, 360, 250, 300, 210, 190); g.bezierCurveTo(190, 110, 220, 50, 216, 10); g.closePath();
  g.fillStyle = "#58a8ea"; g.fill(); g.lineWidth = 9; g.strokeStyle = "#1b140f"; g.stroke(); g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.ellipse(80, 90, 18, 60, -0.2, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const tail = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.69), new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.8 }));
  tail.position.set(0, -0.3, -0.01); genie.userData.hips.add(tail); genie.userData.tail = tail; }
const genieGlow = new THREE.PointLight(0x6ab8ff, 0, 4, 1.8); scene.add(genieGlow);
// the goat (a drawn card that faces the camera): Tok's hair tuft and shirt scrap, chewing a tin can
function drawGoat(g, W, H, chew, blink) {
  const INK = "#1b140f", s = W / 400; g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = "round";
  const ink = (f, w = 9) => { if (f) { g.fillStyle = f; g.fill(); } g.strokeStyle = INK; g.lineWidth = w * s; g.stroke(); };
  for (const [x, d] of [[120, 0], [165, 6], [250, 0], [290, 6]]) { g.beginPath(); g.roundRect((x - 14) * s, 300 * s, 28 * s, 92 * s, 12 * s); ink("#e9e2d4"); g.beginPath(); g.roundRect((x - 16) * s, 378 * s, 32 * s, 20 * s, 6 * s); ink("#4a3a2a"); }
  g.beginPath(); g.ellipse(205 * s, 270 * s, 125 * s, 72 * s, 0, 0, 7); ink("#f2ece0"); g.beginPath(); g.ellipse(225 * s, 260 * s, 70 * s, 40 * s, 0.1, 0, 7); ink("#5a8ad0", 6); // shirt scrap
  g.beginPath(); g.moveTo(330 * s, 240 * s); g.quadraticCurveTo(372 * s, 226 * s, 362 * s, 262 * s); ink(null, 9);
  const hx = 118 * s, hy = 160 * s; // head
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(hx + sx * 22 * s, hy - 50 * s); g.quadraticCurveTo(hx + sx * 62 * s, hy - 120 * s, hx + sx * 30 * s, hy - 128 * s); g.quadraticCurveTo(hx + sx * 40 * s, hy - 90 * s, hx + sx * 6 * s, hy - 52 * s); ink("#c8b48a", 7); }
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(hx + sx * 70 * s, hy - 18 * s, 34 * s, 14 * s, sx * 0.4, 0, 7); ink("#e9e2d4", 7); }
  g.beginPath(); g.ellipse(hx, hy, 58 * s, 76 * s, 0, 0, 7); ink("#f2ece0");
  g.beginPath(); g.moveTo(hx - 30 * s, hy - 66 * s); g.lineTo(hx - 18 * s, hy - 98 * s); g.lineTo(hx - 4 * s, hy - 70 * s); g.lineTo(hx + 10 * s, hy - 104 * s); g.lineTo(hx + 20 * s, hy - 70 * s); g.lineTo(hx + 36 * s, hy - 92 * s); g.lineTo(hx + 38 * s, hy - 60 * s); ink("#6a3a1a", 7); // Tok's hair
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(hx + sx * 24 * s, hy - 16 * s, 16 * s, 20 * s * (1 - blink * 0.9), 0, 0, 7); ink("#fff", 6); if (blink < 0.5) { g.beginPath(); g.rect(hx + sx * 24 * s - 10 * s, hy - 20 * s, 20 * s, 7 * s); g.fillStyle = INK; g.fill(); } }
  g.beginPath(); g.ellipse(hx, hy + 42 * s, 34 * s, 26 * s, 0, 0, 7); ink("#f6d8c8", 7); [[-10], [10]].forEach(([x]) => { g.beginPath(); g.arc(hx + x * s, hy + 36 * s, 4 * s, 0, 7); g.fillStyle = INK; g.fill(); });
  const jy = hy + 64 * s + chew * 8 * s; g.beginPath(); g.ellipse(hx, jy, 22 * s, 8 * s + chew * 4 * s, 0, 0, 7); ink("#5a1c18", 6);
  g.save(); g.translate(hx + 30 * s, jy - 2 * s); g.rotate(-0.35 + chew * 0.15); g.beginPath(); g.roundRect(0, -16 * s, 64 * s, 32 * s, 6 * s); ink("#b8c0c8", 6); g.fillStyle = "#d8443a"; g.fillRect(14 * s, -12 * s, 34 * s, 24 * s); g.restore(); // tin can
  g.beginPath(); g.moveTo(hx - 14 * s, jy + 10 * s); g.quadraticCurveTo(hx, jy + 60 * s, hx + 12 * s, jy + 10 * s); ink("#e9e2d4", 6); // beard
}
const goatC = document.createElement("canvas"); goatC.width = 400; goatC.height = 400; const goatT = new THREE.CanvasTexture(goatC); goatT.colorSpace = THREE.SRGBColorSpace;
const goat = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), new THREE.MeshStandardMaterial({ map: goatT, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: goatT, emissiveIntensity: 0.32, roughness: 0.85 }));
goat.geometry.translate(0, 0.625, 0); goat.castShadow = true; goat.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: goatT, alphaTest: 0.5 });
goat.position.copy(GUY); scene.add(goat); let goatState = "";
function setGoat(chew, blink) { const k = `${chew > 0.5 ? 1 : 0}${blink > 0.5 ? 1 : 0}`; if (k === goatState) return; goatState = k; drawGoat(goatC.getContext("2d"), 400, 400, chew > 0.5 ? 1 : 0, blink > 0.5 ? 1 : 0); goatT.needsUpdate = true; }

// props: the lamp, a donut, money (one bill in Tok's hand, a rain of bills), the taxman's bag, smoke puffs
const goldM = new THREE.MeshStandardMaterial({ color: 0xe8b730, roughness: 0.3, metalness: 0.85, emissive: 0x3a2400 });
const lamp = new THREE.Group(); { const body = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 12), goldM); body.scale.set(1.5, 0.75, 1); lamp.add(body);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 12), goldM); sp.rotation.z = -1.25; sp.position.set(0.2, 0.04, 0); lamp.add(sp);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), goldM); lid.position.y = 0.08; lamp.add(lid);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 8, 20), goldM); h.position.set(-0.17, 0.02, 0); lamp.add(h); lamp.traverse((o) => (o.castShadow = true)); }
scene.add(lamp);
const donut = new THREE.Group(); { const d = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.035, 12, 24), new THREE.MeshStandardMaterial({ color: 0xc08a50, roughness: 0.7 })); donut.add(d);
  const icing = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.03, 10, 24, Math.PI * 2), new THREE.MeshStandardMaterial({ color: 0xf28ab8, roughness: 0.5 })); icing.position.z = 0.012; donut.add(icing); donut.castShadow = true; }
scene.add(donut);
const billT = cvTex(160, 72, (g, w, h) => { g.fillStyle = "#8ec98a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2f6a34"; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = "#2f6a34"; g.beginPath(); g.ellipse(w / 2, h / 2, 18, 22, 0, 0, 7); g.fill(); g.font = "bold 26px sans-serif"; g.fillText("$", 14, 30); g.fillText("$", w - 30, h - 14); });
const billM = new THREE.MeshStandardMaterial({ map: billT, side: THREE.DoubleSide, roughness: 0.8 });
const N = 70, bills = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.1), billM, N); bills.castShadow = true; bills.frustumCulled = false; scene.add(bills);
const RB = rng(12), BILL = Array.from({ length: N }, () => ({ x: -1.8 + RB() * 2.4, z: -0.6 + RB() * 1.6, d: RB() * 1.4, sp: 0.8 + RB() * 0.6, r: RB() * 6, w: RB() * 6 }));
const oneBill = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.1), billM); scene.add(oneBill);
const bag = await loadModel("./assets/m/Bag.gltf"); bag.scale.setScalar(0.9); scene.add(bag);
const puffT = cvTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(235,225,255,0.95)"); gr.addColorStop(1, "rgba(235,225,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const puffs = Array.from({ length: 14 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); return s; });
function poof(t, t0, at, size = 1) { const RP = rng(5); puffs.forEach((p, i) => { const a = RP() * 6.28, r = RP(), d = (t - t0) / 0.9; p.visible = d > 0 && d < 1; if (!p.visible) return;
  const e = 1 - Math.pow(1 - d, 3); p.position.set(at.x + Math.cos(a) * r * 0.7 * e * size, at.y + 0.2 + RP() * 0.9 * size + e * 0.3, at.z + Math.sin(a) * r * 0.4 * e + 0.2); p.scale.setScalar((0.5 + e * 0.9) * size); p.material.opacity = 0.9 * (1 - d) * Math.min(1, d * 8); }); }
const sparkle = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(40 * 3), 3)), new THREE.PointsMaterial({ map: puffT, color: 0xffe68a, size: 0.06, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
sparkle.frustumCulled = false; scene.add(sparkle);
await Promise.all(loads);
post(st, { bloom: 0.4, bloomThreshold: 0.85, dof: { focus: 4, aperture: 0.0012, maxblur: 0.008 }, ao: false });

// ---------------- camera ----------------
const clamp = (x) => Math.min(1, Math.max(0, x));
const prog = (t, a, b, e = ease.inOut) => e(clamp((t - a) / (b - a)));
const lerpV = (a, b, k) => a.clone().lerp(b, k);
let aperture = 0.0012, FX = { yaw: 0, blur: 0, z: 0 };
const SETCH = [K.tax, K.dont].map((x) => x);
const PUNCH = [K.poof, K.granted1, K.one, K.goat, K.baa].map((x) => x);
function camFx(t) { let yaw = 0, blur = 0, z = 0; const sm = (q) => q * q * (3 - 2 * q);
  SETCH.forEach((c, i) => { const d = t - c, sg = i % 2 ? 1 : -1; if (d >= -0.2 && d < 0) yaw = sg * 0.3 * sm((d + 0.2) / 0.2); else if (d >= 0 && d < 0.28) yaw = -sg * 0.3 * sm(1 - d / 0.28); if (d > -0.16 && d < 0.2) blur = Math.max(blur, 14 * sm(1 - Math.abs(d) / (d < 0 ? 0.16 : 0.2))); });
  PUNCH.forEach((p) => { const d = t - p; if (d >= 0 && d < 0.5) z = Math.max(z, d < 0.05 ? d / 0.05 : Math.pow(1 - (d - 0.05) / 0.45, 2)); });
  return { yaw, blur, z }; }
function look(pos, tgt, fov, focusAt, shake = 0, t = 0) {
  const s = shake ? V(Math.sin(t * 37) * shake, Math.sin(t * 41 + 1) * shake, 0) : V(0, 0, 0);
  camera.position.copy(pos).add(s); camera.lookAt(tgt); camera.rotateY(FX.yaw); camera.rotateZ(FX.yaw * 0.2); camera.fov = fov * (1 - 0.08 * FX.z); camera.near = 0.05; camera.updateProjectionMatrix();
  if (st.dof) { st.dof.uniforms.focus.value = camera.position.distanceTo(focusAt || tgt); st.dof.uniforms.aperture.value = aperture; }
}
const blinkAt = (t, seed) => { const p = (t + seed * 1.37) % 3.1; return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0; };
function idle(p, t, i, pose, expr) { setPuppet(p, { pose, expr, blink: blinkAt(t, i), breathe: t + i }); }
const head = (p, up = 1.55) => p.position.clone().add(V(0, up * (p.userData.spec.scale || 1), 0));

// ---------------- shots ----------------
const S = [
  { a: 0, b: K.poof, set: "rub" }, { a: K.poof, b: K.granted1, set: "two" }, { a: K.granted1, b: K.tax, set: "rain" }, { a: K.tax, b: K.one, set: "taxman" },
  { a: K.one, b: K.w2, set: "one" }, { a: K.w2, b: K.granted2, set: "two2" }, { a: K.granted2, b: K.goat, set: "snap" }, { a: K.goat, b: K.dont, set: "goat" },
  { a: K.dont, b: K.final, set: "smug" }, { a: K.final, b: END + 1, set: "final" },
];
function draw(t) {
  FX = camFx(t); const s = S.find((x) => t >= x.a && t < x.b) || S[S.length - 1]; const u = (a, b, e) => prog(t, a, b, e), ke = u(s.a, s.b, ease.out);
  const isGoat = t >= K.goat; guy.visible = !isGoat; goat.visible = isGoat; genie.visible = t >= K.poof; taxman.visible = t >= K.tax - 0.4 && t < K.one + 0.01;
  people.forEach((p) => (p.userData.blob.visible = p.visible));
  // genie floats and glows a little
  genie.position.set(GEN.x, GEN.y + Math.sin(t * 2.2) * 0.06, GEN.z); const gs = clamp((t - K.poof) / 0.35); genie.scale.setScalar(Math.max(0.01, ease.out(gs))); genieGlow.position.copy(genie.position).add(V(0, 1.2, 0.6)); genieGlow.intensity = genie.visible ? 3 : 0;
  genie.userData.tail.rotation.z = Math.sin(t * 3) * 0.12;
  // Tok
  const rubbing = t < K.poof;
  if (rubbing) { setPuppet(guy, { blend: ["hands", "pump", (Math.sin(t * 16) + 1) / 2], expr: "focus", blink: blinkAt(t, 1) }); }
  else if (t < K.w1) idle(guy, t, 1, "shrug", "surprise");
  else if (t < K.granted1) idle(guy, t, 1, "think", "sly");
  else if (t < K.tax) idle(guy, t, 1, "cheer", "grin");
  else if (t < K.one) idle(guy, t, 1, t < K.taxsay + 0.6 ? "cheer" : "shrug", t < K.taxsay + 0.2 ? "grin" : "surprise");
  else if (t < K.w2) idle(guy, t, 1, "hands", "worried");
  else idle(guy, t, 1, "point", "sly");
  // genie
  if (t < K.w1) idle(genie, t, 2, "hands", "proud");
  else if (t < K.granted1) idle(genie, t, 2, "think", "sly");
  else if (t < K.granted1 + 0.6) idle(genie, t, 2, "pointUp", "grin");
  else if (t < K.granted2) idle(genie, t, 2, "hands", t >= K.tax ? "sly" : "smile");
  else if (t < K.goat + 0.4) idle(genie, t, 2, "pointUp", "grin");
  else if (t < K.dont) idle(genie, t, 2, "think", "sly");
  else idle(genie, t, 2, "shrug", "sly");
  // lamp: in Tok's hands while rubbing, then on the floor by his feet
  if (rubbing) { guy.updateMatrixWorld(true); const a = guy.userData.arms[0].hand.getWorldPosition(V(0, 0, 0)), b = guy.userData.arms[1].hand.getWorldPosition(V(0, 0, 0)); lamp.position.copy(a.add(b).multiplyScalar(0.5)).add(V(0, -0.02, 0.06)); lamp.rotation.set(0, 0.3, Math.sin(t * 16) * 0.05); }
  else { lamp.position.set(GUY.x + 0.45, 0.06, GUY.z + 0.35); lamp.rotation.set(0, 0.6, 0); }
  // money: rains after the first "Granted", piles up, then flies into the taxman's bag
  const sweep = clamp((t - K.sweep) / 0.6); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), sc = V(1, 1, 1); let shown = 0;
  BILL.forEach((b, i) => { const tt = t - K.rain - b.d * 0.9; let p, rot;
    if (tt < 0 || t < K.rain) { m4.makeScale(0, 0, 0); bills.setMatrixAt(i, m4); return; }
    const fall = Math.min(1, tt / b.sp); const y = 3.4 - fall * (3.4 - 0.02 - (i % 5) * 0.004);
    p = V(b.x + Math.sin(tt * 3 + b.w) * 0.25 * (1 - fall), y, b.z); rot = fall < 1 ? [Math.sin(tt * 5 + b.r) * 1.2, tt * 2 + b.r, Math.cos(tt * 4 + b.w)] : [-Math.PI / 2, b.r, 0];
    if (sweep > 0) { const k = clamp(sweep * 1.4 - (i % 7) * 0.06); p.lerp(bag.position.clone().add(V(0, 0.25, 0)), ease.in(k)); if (k >= 1) { m4.makeScale(0, 0, 0); bills.setMatrixAt(i, m4); return; } }
    q.setFromEuler(e3.set(...rot)); m4.compose(p, q, sc); bills.setMatrixAt(i, m4); shown++; });
  bills.instanceMatrix.needsUpdate = true; bills.visible = t >= K.rain;
  // the taxman walks in from the right with his bag, then walks out
  const walkIn = clamp((t - (K.tax - 0.4)) / 0.9); const tx = 4.2 - 2.6 * ease.out(walkIn);
  taxman.position.set(tx, 0, 0.75); bag.position.set(tx + 0.4, 0, 0.95); bag.visible = taxman.visible;
  if (walkIn < 1) { const ph = Math.sin(t * 11); setPuppet(taxman, { blend: ["walk1", "walk2", (ph + 1) / 2], expr: "neutral", blink: blinkAt(t, 3) }); taxman.position.y = Math.abs(ph) * 0.04; }
  else idle(taxman, t, 3, t < K.sweep ? "point" : "hands", t < K.sweep ? "neutral" : "smile");
  // one bill left in Tok's hand; the donut for wish two
  guy.updateMatrixWorld(true); const rh = guy.userData.arms[1].hand.getWorldPosition(V(0, 0, 0));
  oneBill.visible = !isGoat && t >= K.sweep + 0.5 && t < K.w2 + 0.3; oneBill.position.copy(rh).add(V(0.02, 0.05, 0.05)); oneBill.rotation.set(0, 0, 0.3 + Math.sin(t * 3) * 0.1);
  donut.visible = !isGoat && t >= K.w2 - 0.1; donut.position.copy(rh).add(V(0, 0.08, 0.06)); donut.rotation.set(0.3, 0.2, 0);
  // goat
  goat.position.set(GUY.x, 0, GUY.z); setGoat(t >= K.baa && t < K.baa + 0.9 ? 1 : (Math.sin(t * 9) > 0 ? 1 : 0), blinkAt(t, 5) > 0.5 ? 1 : 0); goat.lookAt(camera.position.x, 0, camera.position.z);
  poof(t, K.poof - 0.1, GEN, 1.2); if (t >= K.goat - 0.15) poof(t, K.goat - 0.15, GUY, 1.0);
  // sparkle trail when the genie grants
  { const p = sparkle.geometry.attributes.position, gr = [K.granted1, K.granted2].find((x) => t >= x && t < x + 1.2); sparkle.visible = !!gr; if (gr) { const RS = rng(9), d = t - gr;
    for (let i = 0; i < 40; i++) { const a = RS() * 6.28, r = 0.2 + RS() * 0.8 * d; p.setXYZ(i, GEN.x + Math.cos(a) * r - 0.3, 1.6 + Math.sin(a) * r * 0.8, GEN.z + 0.3); } p.needsUpdate = true; } }
  fitShadow(st, [0, 0, 0], 4); aperture = 0.0012;
  switch (s.set) {
    case "rub": look(lerpV(V(-0.45, 1.3, 3.0), V(-0.55, 1.3, 2.65), ke), V(-0.85, 1.05, 0.3), 46, head(guy, 1.1)); break;
    case "two": case "two2": look(lerpV(V(0.05, 1.45, 5.6), V(0.05, 1.45, 5.2), ke), V(0.05, 1.35, 0.1), 50, V(0, 1.3, 0.2)); aperture = 0.0006; break;
    case "rain": look(lerpV(V(-0.45, 0.7, 2.8), V(-0.5, 0.75, 2.5), ke), head(guy, 1.3), 56, head(guy, 1.4)); break;
    case "taxman": look(lerpV(V(0.4, 1.5, 6.0), V(0.45, 1.45, 5.6), ke), V(0.4, 1.2, 0.4), 56, V(1.2, 1.2, 0.6)); aperture = 0.0005; break;
    case "one": look(lerpV(V(-0.6, 1.45, 2.6), V(-0.65, 1.45, 2.3), ke), head(guy, 1.2), 46, head(guy, 1.4)); aperture = 0.0018; break;
    case "snap": look(V(0.45, 1.85, 3.2), head(genie, 1.3), 44, head(genie, 1.5)); aperture = 0.0018; break;
    case "goat": look(lerpV(V(-0.55, 0.85, 2.3), V(-0.6, 0.85, 2.05), ke), V(-0.85, 0.75, 0.3), 46, V(-0.85, 0.75, 0.3), t >= K.baa && t < K.baa + 0.4 ? 0.02 : 0, t); aperture = 0.0018; break;
    case "smug": look(lerpV(V(0.55, 1.85, 3.1), V(0.6, 1.85, 2.8), ke), head(genie, 1.3), 44, head(genie, 1.5)); aperture = 0.0018; break;
    default: look(lerpV(V(-0.05, 1.45, 4.8), V(0.0, 1.5, 5.4), ke), V(-0.05, 1.2, 0.1), 50, V(0, 1.3, 0.2)); aperture = 0.0006;
  }
  return null;
}

// ---------------- per frame: puppets face camera, sway, react on punches; speech bubbles follow heads; whip blur ----------------
const BASEF = getComputedStyle(cv).filter;
const BUB = { guy: [() => head(guy, 2.05)], genie: [() => head(genie, 2.25)], tax: [() => head(taxman, 2.1)], goat: [() => V(GUY.x, 1.45, GUY.z)] };
st.after = [() => { for (const el of document.querySelectorAll(".bub")) { const fn = BUB[el.dataset.who][0]; const p = toScreen(st, fn().toArray(), 1080, 1920);
  el.style.left = Math.min(1040 - el.offsetWidth / 2, Math.max(40 + el.offsetWidth / 2, p.x)) + "px"; el.style.top = Math.max(440 + el.offsetHeight + 34, Math.min(1250, p.y)) + "px"; } }];
boot(st, (t) => { const r = draw(t);
  const hitD = PUNCH.reduce((m, x) => (t >= x && t - x < m ? t - x : m), 9), hit = hitD < 0.45 ? Math.sin((hitD / 0.45) * Math.PI) : 0;
  people.forEach((p, i) => { if (!p.visible) return; p.userData.faceCam(camera); p.userData.blob.position.set(p.position.x, 0.02, p.position.z);
    p.userData.rig.rotation.z = Math.sin(t * 1.6 + i * 1.1) * 0.03; p.userData.headCard.rotation.z = Math.sin(t * 2.4 + i * 0.7) * 0.05 + hit * 0.08 * (i % 2 ? 1 : -1); p.userData.headCard.position.y = hit * 0.06 + Math.abs(Math.sin(t * 3.1 + i)) * 0.012;
    setPuppet(p, { look: [0, 0.6, 0, -0.6][Math.floor(t / 1.3 + i * 0.7) % 4] }); });
  cv.style.filter = FX.blur > 0.5 ? `url(#whip) ${BASEF}` : BASEF; document.getElementById("wb")?.setAttribute("stdDeviation", `${FX.blur.toFixed(1)} 0`); return r; });
ready();
