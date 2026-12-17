// "The Backyard Bird Feeder Escalation" (owner's script, 2026-12-17): one bright yard, You vs. the deadpan Squirrel.
// Escalation ladder: 7 turns + a punchline, four ~2 s shots per turn (owner's PDF shot list), camera always moving, hard cuts between shots.
// Yard layout (metres): feeder pole at the origin; tree + branch to the left (-x); house with window and patio behind-right; squirrel feeder 3 m right.
import * as THREE from "three";
import { stage, fitShadow, rng, blob, boot, ease, toScreen } from "./stone-kit.js";
import { post } from "./look.js";
import { puppet, setPuppet } from "./stick.js";
import { squirrel, setSquirrel } from "./squirrel.js";
import { head3d, inked } from "./head3d.js";

const T = window.TIMING, END = T.end, TURNS = T.turns;
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; let ready; window.__hf.buildReady.sets = new Promise((r) => (ready = r));
const cv = document.getElementById("gl"); const HALF = cv.width < 1000;
const st = stage(cv, { width: cv.width, height: cv.height, sunDir: [0.45, 0.85, 0.55], warmth: 0.15, fog: 0.004, ssaa: +(new URLSearchParams(location.search).get("ssaa") || (HALF ? 1 : 2)) });
const { scene, camera, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z); const R = rng(17);
renderer.shadowMap.type = THREE.PCFSoftShadowMap; st.key.shadow.mapSize.set(2048, 2048); st.key.shadow.radius = 3;
{ const hemi = scene.children.find((o) => o.isHemisphereLight); st.setSun([0.45, 0.85, 0.55], { color: 0xffe9c4, intensity: 2.9 }); hemi.color.set(0xbfe2ff); hemi.groundColor.set(0x8fb84a); hemi.intensity = 1.3;
  st.sky.material.uniforms.top.value.set(0x1f7cff); st.sky.material.uniforms.bot.value.set(0xa9ddff); scene.fog.color.set(0xc8e7ff); renderer.toneMappingExposure = 1.1; }

// ---------------- helpers ----------------
const cvTex = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const box = (w, h, d, m, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
const softDot = cvTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const clamp = (x) => Math.min(1, Math.max(0, x)); const lerp = (a, b, k) => a + (b - a) * k; const lerpV = (a, b, k) => a.clone().lerp(b, k);
const backOut = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
const arc = (a, b, h, k) => lerpV(a, b, k).add(V(0, Math.sin(k * Math.PI) * h, 0));

// ---------------- the yard ----------------
const lawnT = cvTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#5cb83c" : "#4ea935"; g.fillRect(0, i * 32, w, 32); } const r = rng(3); for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(30,110,30,0.25)" : "rgba(235,255,140,0.3)"; g.fillRect(r() * w, r() * w, 2, 5); } }, [10, 10]);
mesh(new THREE.PlaneGeometry(60, 60), std(0xffffff, { map: lawnT, roughness: 1 })).rotation.x = -Math.PI / 2;
// picket fence along the back + hedges and flowers in front of it
const white = std(0xf6f3ea, { roughness: 0.6 });
for (let x = -9; x <= 9; x += 0.32) { const p = box(0.12, 1.1, 0.04, white, x, 0.55, -6); const tip = mesh(new THREE.ConeGeometry(0.085, 0.14, 4), white, x, 1.17, -6); tip.rotation.y = Math.PI / 4; }
box(18.5, 0.08, 0.05, white, 0, 0.35, -5.97); box(18.5, 0.08, 0.05, white, 0, 0.85, -5.97);
const leafM = [0x35a945, 0x6fd043, 0x2a9447].map((c) => std(c, { roughness: 0.9, flatShading: true }));
const bush = (x, z, s, i) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); for (let k = 0; k < 4; k++) mesh(new THREE.IcosahedronGeometry(s * (0.55 + R() * 0.3), 1), leafM[(i + k) % 3], (R() - 0.5) * s, s * 0.45 + R() * s * 0.2, (R() - 0.5) * s * 0.6, g); return g; };
for (let i = 0; i < 9; i++) bush(-8 + i * 1.9 + R() * 0.5, -5.3, 0.7 + R() * 0.3, i);
const flowerM = [0xff5c8a, 0xffd23f, 0xff8a3d, 0xb388ff].map((c) => std(c, { roughness: 0.6, emissive: c, emissiveIntensity: 0.1 }));
for (let i = 0; i < 70; i++) mesh(new THREE.SphereGeometry(0.07, 8, 6), flowerM[i % 4], -8 + R() * 16, 0.35 + R() * 0.5, -4.6 - R() * 0.5);
// distant trees over the fence
for (let i = 0; i < 7; i++) { const x = -12 + i * 4 + R() * 2; mesh(new THREE.CylinderGeometry(0.2, 0.28, 3, 8), std(0x8a6a4a), x, 1.5, -10 - R() * 3); bush(x, -10.5, 2.2 + R(), i).position.y = 2.2; }
// clouds
const cloudT = cvTex(256, 128, (g) => { g.fillStyle = "#fff"; [[70, 80, 46], [125, 60, 58], [185, 82, 44], [128, 92, 50]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); });
const clouds = [[-14, 13, -40, 14], [8, 17, -45, 18], [24, 11, -38, 12], [-30, 18, -50, 16]].map(([x, y, z, s]) => { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false })); c.position.set(x, y, z); c.scale.set(s, s / 2, 1); scene.add(c); c.userData.x = x; return c; });

// house: wall with a window and a back door, patio slabs
const HX = 0.9, HZ = -3.2; const siding = cvTex(128, 128, (g, w) => { g.fillStyle = "#ffe08a"; g.fillRect(0, 0, w, w); g.fillStyle = "rgba(170,115,40,0.3)"; for (let y = 0; y < w; y += 16) g.fillRect(0, y + 13, w, 3); }, [4, 6]);
const wallM = std(0xffffff, { map: siding, roughness: 0.85 }); const WIN = { x: 2.6, y0: 1.0, y1: 2.05, w: 1.1 };
box(WIN.x - WIN.w / 2 - HX, 3.2, 0.2, wallM, (HX + WIN.x - WIN.w / 2) / 2, 1.6, HZ); box(8 - (WIN.x + WIN.w / 2), 3.2, 0.2, wallM, (WIN.x + WIN.w / 2 + 8) / 2, 1.6, HZ);
box(WIN.w, WIN.y0, 0.2, wallM, WIN.x, WIN.y0 / 2, HZ); box(WIN.w, 3.2 - WIN.y1, 0.2, wallM, WIN.x, (WIN.y1 + 3.2) / 2, HZ);
for (const [w, h, x, y] of [[WIN.w + 0.16, 0.08, WIN.x, WIN.y0], [WIN.w + 0.16, 0.08, WIN.x, WIN.y1], [0.08, WIN.y1 - WIN.y0, WIN.x - WIN.w / 2, (WIN.y0 + WIN.y1) / 2], [0.08, WIN.y1 - WIN.y0, WIN.x + WIN.w / 2, (WIN.y0 + WIN.y1) / 2], [0.05, WIN.y1 - WIN.y0, WIN.x, (WIN.y0 + WIN.y1) / 2]]) box(w, h, 0.26, white, x, y, HZ);
box(WIN.w + 0.3, 0.07, 0.34, white, WIN.x, WIN.y0 - 0.05, HZ + 0.08);
box(8, 3.2, 0.1, std(0xf2e6d0), 4.5, 1.6, HZ - 2.2); box(0.1, 3.2, 2.2, std(0xf2e6d0), HX, 1.6, HZ - 1.1); box(8, 0.1, 2.3, std(0xd8c8b0), 4.5, 0.0, HZ - 1.1); // the room behind the window
const roomLamp = new THREE.PointLight(0xfff0d8, 2.2, 4, 1.4); roomLamp.position.set(WIN.x, 2.4, HZ - 0.9); scene.add(roomLamp);
const glass = mesh(new THREE.PlaneGeometry(WIN.w, WIN.y1 - WIN.y0), new THREE.MeshStandardMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.3, depthWrite: false }), WIN.x, (WIN.y0 + WIN.y1) / 2, HZ + 0.06); glass.castShadow = false;
box(0.95, 2.1, 0.08, std(0x22a39a, { roughness: 0.5 }), 1.55, 1.05, HZ + 0.12); mesh(new THREE.SphereGeometry(0.04, 10, 8), std(0xffd23f, { metalness: 0.8, roughness: 0.3 }), 1.9, 1.05, HZ + 0.18);
box(8, 0.06, 0.15, white, 4.5, 3.2, HZ + 0.1);
for (let i = 0; i < 12; i++) box(0.9, 0.04, 0.9, std(i % 2 ? 0xd9d2c4 : 0xcfc6b6, { roughness: 0.9 }), 1.6 + (i % 4) * 0.95, 0.02, HZ + 0.65 + Math.floor(i / 4) * 0.95);
// tree with the branch that reaches toward the feeder
const TREE = V(-2.3, 0, -0.7), BR0 = V(-2.15, 2.2, -0.62), BR1 = V(-0.75, 2.05, -0.25);
const bark = std(0x8d6a4c, { roughness: 1 });
mesh(new THREE.CylinderGeometry(0.2, 0.3, 4.2, 12), bark, TREE.x, 2.1, TREE.z);
{ const b = mesh(new THREE.CylinderGeometry(0.035, 0.08, BR0.distanceTo(BR1), 8), bark); b.position.copy(BR0).lerp(BR1, 0.5); b.quaternion.setFromUnitVectors(V(0, 1, 0), BR1.clone().sub(BR0).normalize());
  for (let k = 0; k < 3; k++) mesh(new THREE.IcosahedronGeometry(0.16, 0), leafM[k], BR1.x - 0.25 + k * 0.12, BR1.y + 0.12, BR1.z - 0.1 + k * 0.08); }
const crown = bush(TREE.x, TREE.z, 2.4, 1); crown.position.y = 3.6;

// the bird feeder on its pole: tube of seed, tray, roof
const POLE_H = 1.45, TRAY_Y = POLE_H + 0.02;
const poleM = std(0x2e7d5b, { roughness: 0.45, metalness: 0.5 }); const pole = mesh(new THREE.CylinderGeometry(0.028, 0.028, POLE_H, 12), poleM, 0, POLE_H / 2, 0);
mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 16), poleM, 0, 0.025, 0);
const feeder = new THREE.Group(); feeder.position.set(0, TRAY_Y, 0); scene.add(feeder);
const trayM = std(0xe5484d, { roughness: 0.5 }); mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.05, 28), trayM, 0, 0, 0, feeder); mesh(new THREE.TorusGeometry(0.255, 0.018, 8, 32), trayM, 0, 0.03, 0, feeder).rotation.x = Math.PI / 2;
mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.3, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }), 0, 0.32, 0, feeder).castShadow = false;
const fill = mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 20), std(0xd9b46a, { roughness: 1, map: cvTex(64, 64, (g) => { g.fillStyle = "#d9b46a"; g.fillRect(0, 0, 64, 64); const r = rng(5); for (let i = 0; i < 300; i++) { g.fillStyle = ["#3a2a1a", "#f3e2b8", "#a8823c"][i % 3]; g.fillRect(r() * 64, r() * 64, 3, 2); } }, [3, 2]) }), 0, 0.3, 0, feeder);
const roofM = std(0xe5484d, { roughness: 0.5 }); mesh(new THREE.ConeGeometry(0.2, 0.16, 24), roofM, 0, 0.68, 0, feeder); mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16), std(0x888888, { metalness: 0.8 }), 0, 0.8, 0, feeder);
const seedGeo = new THREE.SphereGeometry(0.018, 6, 4).scale(1, 0.55, 1.6), seedM = std(0x3a2a1a, { roughness: 0.6 });
const traySeeds = new THREE.InstancedMesh(seedGeo, seedM, 60); feeder.add(traySeeds); { const m4 = new THREE.Matrix4(), r = rng(8); for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = 0.13 + r() * 0.1; m4.makeRotationY(r() * 6); m4.setPosition(Math.cos(a) * d, 0.035, Math.sin(a) * d); traySeeds.setMatrixAt(i, m4); } }
// fixes that arrive turn by turn: grease, the baffle dome, the spinning weight perch, the cheap squirrel feeder
const oil = new THREE.Group(); oil.position.set(0.28, 0, 0.25); scene.add(oil); mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.24, 14), std(0xffd23f, { roughness: 0.25, transparent: true, opacity: 0.85 }), 0, 0.12, 0, oil); mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.06, 10), std(0x2e7d5b), 0, 0.27, 0, oil);
const greaseM = new THREE.MeshStandardMaterial({ color: 0xf3d36b, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.55 }); const grease = mesh(new THREE.CylinderGeometry(0.034, 0.034, 1.0, 12), greaseM, 0, 0.75, 0); grease.castShadow = false;
const drips = [0, 1, 2, 3].map((i) => { const d = mesh(new THREE.SphereGeometry(0.014, 8, 6).scale(1, 1.6, 1), greaseM, Math.cos(i * 1.7) * 0.034, 0.5 + i * 0.22, Math.sin(i * 1.7) * 0.034); d.castShadow = false; return d; });
const DOME_Y = 1.0; const domeM = std(0xc5cdd6, { roughness: 0.45, metalness: 0.25 });
const dome = new THREE.Group(); dome.position.set(0, DOME_Y, 0); scene.add(dome); mesh(new THREE.SphereGeometry(0.46, 40, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), new THREE.MeshStandardMaterial({ color: 0xc5cdd6, roughness: 0.45, metalness: 0.25, side: THREE.DoubleSide }), 0, -0.3, 0, dome);
mesh(new THREE.TorusGeometry(0.42, 0.012, 6, 48), domeM, 0, -0.06, 0, dome).rotation.x = Math.PI / 2;
const perch = new THREE.Group(); perch.position.set(0, TRAY_Y - 0.04, 0); scene.add(perch);
mesh(new THREE.TorusGeometry(0.33, 0.012, 8, 48), std(0x3a3f47, { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, perch).rotation.x = Math.PI / 2;
for (let k = 0; k < 4; k++) { const s = mesh(new THREE.BoxGeometry(0.33, 0.01, 0.01), std(0x3a3f47, { metalness: 0.7 }), 0, 0, 0, perch); s.rotation.y = k * Math.PI / 2; s.position.set(Math.cos(k * Math.PI / 2) * 0.165, 0, -Math.sin(k * Math.PI / 2) * 0.165); }
const motor = new THREE.Group(); motor.position.set(0, TRAY_Y - 0.12, 0); scene.add(motor); mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.12, 20), std(0x5a6472, { roughness: 0.45, metalness: 0.3 }), 0, 0, 0, motor);
const ledM = new THREE.MeshStandardMaterial({ color: 0x55ff77, emissive: 0x33ff66, emissiveIntensity: 1.2 }); const led = mesh(new THREE.SphereGeometry(0.018, 12, 8), ledM, 0, 0.01, 0.085, motor);
const ledGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xff3030, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); ledGlow.scale.set(0.12, 0.12, 1); motor.add(ledGlow); ledGlow.position.copy(led.position);
const SQF = V(2.9, 0, 0.7); const sqFeeder = new THREE.Group(); sqFeeder.position.copy(SQF); scene.add(sqFeeder);
const wood = std(0xc08a55, { roughness: 0.85 }); box(0.09, 0.9, 0.09, wood, 0, 0.45, 0, sqFeeder); box(0.5, 0.04, 0.4, wood, 0, 0.92, 0, sqFeeder); for (const [w, d, x, z] of [[0.5, 0.02, 0, 0.19], [0.5, 0.02, 0, -0.19], [0.02, 0.4, 0.24, 0], [0.02, 0.4, -0.24, 0]]) box(w, 0.06, d, wood, x, 0.96, z, sqFeeder);
const nutGeo = new THREE.SphereGeometry(0.03, 7, 5).scale(1.4, 0.8, 1), nutM = std(0xd9a65e, { roughness: 0.7 });
const pile = new THREE.InstancedMesh(nutGeo, nutM, 40); sqFeeder.add(pile); { const m4 = new THREE.Matrix4(), r = rng(12); for (let i = 0; i < 40; i++) { m4.makeRotationY(r() * 6); m4.setPosition((r() - 0.5) * 0.36, 0.96 + r() * 0.05, (r() - 0.5) * 0.28); pile.setMatrixAt(i, m4); } }
const TRAY2 = SQF.clone().add(V(0, 0.98, 0));

// cast: You (owner's stick style: white round head, bucket hat, light-blue tee) and the Squirrel; three sparrows
const you = puppet({ shirt: "#8cc8ee", pants: "#3b5b8c", hat: "bucket" }); scene.add(you); const youBlob = blob(0.8, 0.5); scene.add(youBlob);
const sq = squirrel({ scale: 0.72 }); scene.add(sq); const sqBlob = blob(0.35, 0.25); scene.add(sqBlob);
const sparrowT = cvTex(200, 160, (g) => { g.lineJoin = g.lineCap = "round"; const I = "#1b140f"; g.strokeStyle = I; g.lineWidth = 6;
  g.beginPath(); g.moveTo(88, 150); g.lineTo(90, 128); g.moveTo(108, 150); g.lineTo(106, 128); g.strokeStyle = "#d9884a"; g.stroke(); g.strokeStyle = I;
  g.beginPath(); g.moveTo(40, 92); g.lineTo(6, 70); g.lineTo(14, 104); g.closePath(); g.fillStyle = "#7a5638"; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(98, 96, 60, 40, -0.1, 0, 7); g.fillStyle = "#b98a5c"; g.fill(); g.stroke(); g.beginPath(); g.ellipse(108, 110, 40, 22, -0.1, 0, 7); g.fillStyle = "#f3e7d3"; g.fill();
  g.beginPath(); g.moveTo(54, 84); g.quadraticCurveTo(96, 62, 128, 92); g.quadraticCurveTo(90, 104, 54, 84); g.fillStyle = "#7a5638"; g.fill(); g.stroke();
});
const mkBird = () => { const b = new THREE.Group(); const body = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.16), new THREE.MeshStandardMaterial({ map: sparrowT, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: sparrowT, emissiveIntensity: 0.25 })); body.castShadow = true; b.add(body);
  const h = head3d({ r: 0.034, color: 0xb98a5c, outline: 0.09, px: 256 }); h.position.set(0.05, 0.02, 0.01); b.add(h);
  h.userData.redraw((g, W) => { g.fillStyle = "#8a5f3c"; g.beginPath(); g.ellipse(W / 2, 20, 120, 90, 0, 0, 7); g.fill(); g.fillStyle = "#f3e7d3"; g.beginPath(); g.ellipse(W / 2, 200, 110, 60, 0, 0, 7); g.fill();
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(W / 2 + sx * 52, 118, 24, 28, 0, 0, 7); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#1b1f26"; g.stroke(); g.beginPath(); g.arc(W / 2 + sx * 52, 122, 13, 0, 7); g.fillStyle = "#1b1f26"; g.fill(); } });
  const beak = inked(new THREE.ConeGeometry(0.012, 0.03, 10), 0xf2b03a, 0.15); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.008, 0.035); h.add(beak);
  b.visible = false; scene.add(b); return b; };
const birds = [0, 1, 2].map(mkBird), flyers = [0, 1, 2].map(mkBird);
// little extras: dizzy stars, a dust puff, the dashed leap arc for "10X LEAP"
const starT = cvTex(64, 64, (g) => { g.fillStyle = "#ffd23f"; g.strokeStyle = "#1b140f"; g.lineWidth = 4; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283 - Math.PI / 2, r = k % 2 ? 12 : 28; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); });
const stars = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starT, transparent: true, depthWrite: false })); s.scale.set(0.07, 0.07, 1); s.visible = false; scene.add(s); return s; });
const puffN = 24; const puff = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(puffN * 3), 3)), new THREE.PointsMaterial({ map: softDot, color: 0xe8e0c8, size: 0.09, transparent: true, depthWrite: false })); puff.frustumCulled = false; scene.add(puff); const puffSeed = Array.from({ length: puffN }, () => [R() - 0.5, R(), R() - 0.5]);
function puffAt(o, age, spread = 0.35) { if (age < 0 || age > 0.8) { puff.visible = false; return; } puff.visible = true; const a = puff.geometry.attributes.position, k = age / 0.8, e = 1 - (1 - k) ** 2; puffSeed.forEach(([x, y, z], i) => a.setXYZ(i, o.x + x * spread * e, o.y + y * 0.2 * e, o.z + z * spread * e)); a.needsUpdate = true; puff.material.opacity = 0.9 * (1 - k); }
const LEAP_TO = V(0.05, TRAY_Y + 0.05, 0.19), dashN = 22; const dash = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), dashN); scene.add(dash);
{ const m4 = new THREE.Matrix4(); for (let i = 0; i < dashN; i++) { m4.makeTranslation(...arc(BR1, LEAP_TO, 0.35, i / (dashN - 1)).toArray()); dash.setMatrixAt(i, m4); } }

// life in every shot: leaves drifting down, sparrows flying laps over the yard, seed husks spraying while the squirrel chews
const LN = 36, leafI = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.045), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.8 }), LN); leafI.frustumCulled = false; scene.add(leafI);
const leafS = Array.from({ length: LN }, (_, i) => { const r = rng(40 + i); leafI.setColorAt(i, new THREE.Color([0x6fd043, 0xffc53d, 0xff8a3d, 0x35a945][i % 4])); return [-3 + r() * 6.5, -1.8 + r() * 3.6, 5 + r() * 4, r() * 10, r() * 6.28]; });
function leaves(t) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); leafS.forEach(([x, z, P, ph, rot], i) => { const u = ((t + ph) % P) / P; e.set(t * 2 + rot, t * 1.3 + rot, Math.sin(t * 3 + rot) * 0.8); q.setFromEuler(e);
  m4.compose(V(x + Math.sin(t * 1.1 + rot) * 0.35, 3.4 - u * 3.4, z + Math.cos(t * 0.9 + rot) * 0.2), q, V(1, 1, 1)); leafI.setMatrixAt(i, m4); }); leafI.instanceMatrix.needsUpdate = true; }
function flyLaps(t) { flyers.forEach((b, i) => { const w = 0.45 + i * 0.12, a = t * w + i * 2.1, R0 = 3.2 + i * 0.9, p = V(0.6 + Math.cos(a) * R0, 2.3 + i * 0.45 + Math.sin(t * 2 + i) * 0.15, -1.6 + Math.sin(a) * R0 * 0.55);
  b.visible = true; b.position.copy(p); b.lookAt(camera.position.x, p.y, camera.position.z); const vel = V(-Math.sin(a), 0, Math.cos(a) * 0.55), right = V(1, 0, 0).applyQuaternion(camera.quaternion); b.scale.set(vel.dot(right) > 0 ? 1.4 : -1.4, 1.4 * (0.7 + 0.3 * Math.abs(Math.sin(t * 22 + i))), 1.4); }); }
const HN = 14, husk = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(HN * 3), 3)), new THREE.PointsMaterial({ color: 0x6b4423, size: 0.018, map: softDot, alphaTest: 0.35, transparent: true })); husk.frustumCulled = false; scene.add(husk);
let SNOUT = null; const huskS = Array.from({ length: HN }, (_, i) => { const r = rng(90 + i); return [(r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.6), 0.5 + r() * 0.8, -0.35 + r() * 0.3, r()]; });
function husks(t, on) { husk.visible = on && sq.visible; if (!husk.visible) return; if (!SNOUT) sq.traverse((o) => { if (o.userData.snout) SNOUT = o.userData.snout; }); const o = SNOUT.getWorldPosition(V(0, 0, 0)), a = husk.geometry.attributes.position;
  huskS.forEach(([vx, vy, vz, ph], i) => { const u = (t * 1.6 + ph) % 1, tt = u * 0.6; a.setXYZ(i, o.x + vx * tt, o.y + vy * tt - 4.9 * tt * tt, o.z + vz * tt); }); a.needsUpdate = true; }

post(st, { bloom: 0.35, bloomThreshold: 0.9, dof: { focus: 3, aperture: 0.001, maxblur: 0.008 }, ao: false });

// ---------------- state, camera, acting helpers ----------------
let aperture = 0.001; const G = { k: 0, lt: 9, hit: -9, orbit: 0.22 };
function look(pos, tgt, fov, focusAt) { const off = pos.clone().sub(tgt).applyAxisAngle(V(0, 1, 0), (G.k - 0.5) * G.orbit).multiplyScalar(1.05 - 0.1 * ease.inOut(G.k)); pos = tgt.clone().add(off);
  const u = G.t - G.hit; if (u > 0 && u < 0.45) { const a = off.length() * 0.035 * Math.exp(-u * 9); pos.add(V(Math.sin(u * 61) * a, Math.sin(u * 47 + 1) * a, 0)); }
  fov *= 1 + 0.09 * (1 - ease.out(clamp(G.lt / 0.35))); camera.position.copy(pos); camera.lookAt(tgt); camera.fov = fov; camera.near = Math.max(0.02, Math.min(0.2, pos.distanceTo(tgt) * 0.05)); camera.updateProjectionMatrix();
  if (st.dof) { st.dof.uniforms.focus.value = camera.position.distanceTo(focusAt || tgt); st.dof.uniforms.aperture.value = aperture; } }
const blinkAt = (t, seed) => { const p = (t + seed * 1.37) % 3.3; return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0; };
function act(p, t, a, from, to, expr, seed = 0) { const x = clamp((t - a) / 0.5); const k = x < 0.2 ? -0.12 * Math.sin((x / 0.2) * Math.PI) : backOut((x - 0.2) / 0.8); setPuppet(p, { blend: [from, to, k], expr, blink: blinkAt(t, seed), breathe: t }); }
const chewAt = (t) => Math.floor(t * 7) % 2 === 0;
function sqSet(pos, pose, expr, t, o = {}) { sq.position.copy(pos); sq.rotation.set(0, 0, 0); sq.userData.rig.rotation.set(0, 0, o.roll || 0); setSquirrel(sq, { pose, expr, chew: expr === "chew" ? chewAt(t) : 0, blink: expr === "deadpan" || expr === "chew" ? blinkAt(t, 5) : 0, seed: !!o.seed, facing: o.facing ?? 1, look: o.look ?? 0, sway: Math.sin(t * 2.6) * 0.08 + (o.sway || 0) }); sq.visible = true; husks(t, expr === "chew"); }
function seeds(n) { traySeeds.count = Math.round(n); }
const youHead = () => you.position.clone().add(V(0, 1.45, 0));
// the world, turn by turn: which fixes exist yet
function world(ti) { grease.visible = ti >= 1; drips.forEach((d) => (d.visible = ti >= 1)); oil.visible = ti === 1; dome.visible = ti >= 3; perch.visible = motor.visible = ti >= 4; sqFeeder.visible = ti >= 6;
  poleM.color.set(ti >= 1 ? 0x4c8f5b : 0x2e7d5b); fill.scale.y = ti >= 4 ? 0.45 : 0.55; fill.position.y = fill.scale.y / 2 + 0.03; dash.visible = false; stars.forEach((s) => (s.visible = false)); puff.visible = false; husk.visible = false; birds.forEach((b) => (b.visible = false));
  ledM.color.set(0x55ff77); ledM.emissive.set(0x33ff66); ledGlow.material.opacity = 0; perch.rotation.y = 0; you.visible = true; youBlob.visible = true; sqBlob.visible = true; }
function bird(i, p, t, peck = true, flip = 1) { const b = birds[i]; b.visible = true; b.position.copy(p).add(V(0, 0.08 + (peck ? Math.max(0, Math.sin(t * 9 + i * 2)) * -0.02 : 0), 0)); b.lookAt(camera.position.x, b.position.y, camera.position.z); b.scale.x = flip; b.rotateZ(peck ? -Math.max(0, Math.sin(t * 9 + i * 2)) * 0.35 : 0); }
function placeYou(x, z, pose, expr, t, o = {}) { you.position.set(x, 0, z); setPuppet(you, { pose, expr, blink: blinkAt(t, 1), breathe: t, look: o.look ?? 0 }); }

// ---------------- shots (owner's PDF, four per turn) ----------------
const Q = (ti, i) => { const tr = TURNS[ti], n = tr.id === "end" ? 2 : 4; if (tr.id === "end") { const cut = Math.min(tr.vo + 0.3, tr.b - 2.2); return i === 0 ? [tr.a, cut] : [cut, tr.b]; } const q = (tr.b - tr.a) / n; return [tr.a + i * q, tr.a + (i + 1) * q]; };
const SH = []; TURNS.forEach((tr, ti) => { const n = tr.id === "end" ? 2 : 4; for (let i = 0; i < n; i++) { const [a, b] = Q(ti, i); SH.push({ ti, i, a, b, name: `${tr.id}.${i + 1}` }); } }); SH[SH.length - 1].b = END + 1;
const PATIO = [2.15, -1.6];
function draw(t) {
  const s = SH.find((x) => t >= x.a && t < x.b) || SH[SH.length - 1]; const ti = s.ti, k = clamp((t - s.a) / (s.b - s.a)), kio = ease.inOut(k), ke = ease.out(k), lt = t - s.a, d = s.b - s.a;
  G.k = k; G.lt = lt; G.t = t; G.hit = -9; world(ti); sq.visible = true; aperture = 0.0008; leaves(t); let fs = [0, 1, 0], fr = 3;
  clouds.forEach((c) => (c.position.x = c.userData.x + t * 0.15));
  placeYou(PATIO[0], PATIO[1], "stand", "neutral", t);
  switch (s.name) {
    // TURN 1: You hang a bird feeder in your yard, so a squirrel immediately climbs the pole and eats all the seeds.
    case "t1.1": { seeds(60); sq.visible = false; bird(0, V(0.2, TRAY_Y, 0.1), t); bird(1, V(-0.18, TRAY_Y, 0.12), t + 0.4, true, -1);
      placeYou(1.1, 0.9, "point", "smile", t); look(lerpV(V(0.9, 1.5, 4.2), V(0.5, 1.65, 2.4), kio), V(0, 1.55, 0), 44, feeder.position); fs = [0, 1, 0]; break; }
    case "t1.2": { const up = ease.inOut(clamp(lt / (d * 0.45))); const onTray = lt > d * 0.45; seeds(60 - 30 * clamp((lt - d * 0.45) / (d * 0.55)));
      if (!onTray) sqSet(V(0, 0.15 + up * (TRAY_Y - 0.4), 0.07), "cling", "deadpan", t); else sqSet(V(0.06, TRAY_Y + 0.03, 0.2), "sit", "chew", t, { seed: true });
      look(lerpV(V(0.55, 1.2, 1.6), V(0.42, 1.55, 1.25), kio), V(0.02, lerp(0.9, 1.62, up), 0), 44, sq.position); fs = [0, 1.2, 0]; break; }
    case "t1.3": { placeYou(PATIO[0], PATIO[1], "stand", lt > 0.3 ? "focus" : "neutral", t, { look: -0.6 }); const h = youHead();
      look(lerpV(h.clone().add(V(-1.1, -0.15, 2.3)), h.clone().add(V(-0.85, -0.15, 1.85)), kio), h.clone().add(V(0, -0.2, 0)), 40, h); fs = [PATIO[0], 0, PATIO[1]]; break; }
    case "t1.4": { seeds(0); const away = ease.in(clamp((lt - 0.4) / 1.0)); sqSet(V(0.06 - away * 0.6, TRAY_Y + 0.03 + Math.sin(away * Math.PI) * 0.25, 0.1), "sit", "chew", t, { facing: -1 }); sq.visible = away < 0.9;
      look(lerpV(V(0.7, 2.15, 1.25), V(0.55, 2.05, 1.0), kio), V(-0.05, TRAY_Y, 0.05), 46, feeder.position); aperture = 0.0015; fs = [0, 1.5, 0]; fr = 1.5; break; }
    // TURN 2: So you grease the pole with cooking oil, which sends the squirrel sliding right back to the grass.
    case "t2.1": { seeds(40); const slide = ease.in(clamp(lt / (d * 0.95))); sqSet(V(0, TRAY_Y - 0.45 - slide * (TRAY_Y - 0.6), 0.07), "cling", "surprise", t);
      const y = lerp(1.35, 0.5, ease.inOut(clamp(lt / d))); look(V(0.25, y + 0.15, 1.45), V(0, y - 0.05, 0), 44, sq.position); fs = [0, 0.8, 0]; break; }
    case "t2.2": { placeYou(PATIO[0], PATIO[1], "stand", "proud", t, { look: -0.6 }); you.userData.headCard.position.y = 0.25 + Math.max(0, Math.sin(lt * 7)) * 0.03; you.userData.hold && oil.visible; const h = youHead();
      look(lerpV(h.clone().add(V(-0.8, -0.2, 1.8)), h.clone().add(V(-0.7, -0.15, 1.4)), kio), h.clone().add(V(0, -0.2, 0)), 42, h); fs = [PATIO[0], 0, PATIO[1]]; break; }
    case "t2.3": { G.hit = s.a + 0.35; const fall = clamp(lt / 0.35), land = V(0.12, 0, 0.35); sqSet(lerpV(V(0.05, 0.45, 0.1), land, ease.in(fall)), "sit", lt < 0.5 ? "surprise" : "deadpan", t); sq.userData.rig.scale.y = 0.72 * (1 - 0.18 * Math.max(0, Math.sin(clamp((lt - 0.35) / 0.3) * Math.PI))); puffAt(land, lt - 0.35);
      look(lerpV(V(0.65, 0.35, 1.35), V(0.5, 0.3, 1.1), kio), V(0.1, 0.25, 0.3), 42, land); aperture = 0.0015; fs = [0, 0, 0.3]; fr = 1.5; break; }
    case "t2.4": { sqSet(V(0.12, 0, 0.35), "sit", "up", t, { facing: -1 }); look(lerpV(V(0.42, 0.24, 1.0), V(0.38, 0.22, 0.88), kio), lerpV(V(0.0, 0.55, 0.05), V(-0.35, 1.2, -0.25), kio), 62, sq.position); fs = [0, 0, 0]; break; }
    // TURN 3: But the squirrel just jumps from a nearby tree branch, since squirrels can leap ten times their body length.
    case "t3.1": { seeds(40); const run = clamp(lt / (d * 0.35)), fly = clamp((lt - d * 0.35) / (d * 0.45)); let p, pose = "sit", ex = "deadpan", ro = 0;
      if (fly <= 0) { p = lerpV(BR0.clone().add(V(0.3, 0.05, 0)), BR1.clone().add(V(-0.05, 0.03, 0)), ease.inOut(run)); pose = "leap"; ro = 0; }
      else if (fly < 1) { p = arc(BR1, LEAP_TO, 0.35, fly); pose = "leap"; ro = -0.3 + fly * 0.6; } else { p = LEAP_TO.clone(); pose = "sit"; ex = "smug"; }
      sqSet(p, pose, ex, t, { roll: ro, facing: 1 }); look(lerpV(V(-0.75, 1.8, 2.3), V(-0.3, 1.8, 1.95), kio), V(-0.75, 1.85, -0.2).lerp(sq.position, 0.7), 50, sq.position); fs = [-1, 1.5, -0.3]; fr = 2.5; break; }
    case "t3.2": { placeYou(PATIO[0], PATIO[1], "stand", "wow", t, { look: -0.6 }); const h = youHead(); look(lerpV(h.clone().add(V(-0.8, -0.2, 1.7)), h.clone().add(V(-0.65, -0.2, 1.4)), kio), h.clone().add(V(0, -0.15, 0)), 42, h); fs = [PATIO[0], 0, PATIO[1]]; break; }
    case "t3.3": { seeds(40 - 25 * k); sqSet(V(0.06, TRAY_Y + 0.03, 0.2), "sit", lt < 0.5 ? "smug" : "chew", t, { seed: lt > 0.4 }); look(lerpV(V(0.75, 1.8, 0.85), V(0.62, 1.76, 0.72), kio), V(0.06, TRAY_Y + 0.2, 0.1), 46, sq.position); aperture = 0.0016; fs = [0, 1.5, 0]; fr = 1.5; break; }
    case "t3.4": { seeds(10); dash.visible = true; sqSet(V(0.06, TRAY_Y + 0.03, 0.2), "sit", "chew", t, { seed: true }); const m = lerpV(BR1, LEAP_TO, 0.5);
      look(lerpV(m.clone().add(V(-0.25, 0.25, 1.9)), m.clone().add(V(0.05, 0.2, 1.6)), kio), m.clone().add(V(0, 0.1, 0)), 48, m); fs = [-0.4, 1.8, -0.1]; fr = 1.8; break; }
    // TURN 4: To stop this, you slide a giant metal dome under the feeder so anything climbing up hits a wall.
    case "t4.1": { seeds(30); sq.visible = false; sqBlob.visible = false; const an = -0.9 + 1.2 * kio; look(V(Math.sin(an) * 1.3, 0.95, Math.cos(an) * 1.3), V(0, 1.0, 0), 44, dome.position); fs = [0, 1, 0]; break; }
    case "t4.2": { G.hit = s.a + 0.55; const climb = clamp(lt / 0.55), bonk = lt > 0.55; const y = bonk ? DOME_Y - 0.75 - Math.sin(clamp((lt - 0.55) / 0.25) * Math.PI) * -0.04 : lerp(0.2, DOME_Y - 0.75, ease.in(climb));
      sqSet(V(0, y, 0.07), "cling", bonk ? (lt > 0.9 ? "confused" : "surprise") : "deadpan", t);
      if (bonk) stars.forEach((s_, i) => { s_.visible = true; const a = t * 5 + i * 2.1; s_.position.set(Math.cos(a) * 0.14, DOME_Y - 0.48 + Math.sin(a * 2) * 0.02, 0.12 + Math.sin(a) * 0.14); });
      look(lerpV(V(0.4, 0.45, 1.25), V(0.3, 0.5, 1.0), kio), V(0, DOME_Y - 0.45, 0), 46, V(0, DOME_Y - 0.5, 0)); aperture = 0.0014; fs = [0, 0.5, 0]; fr = 1.5; break; }
    case "t4.3": { act(you, t, s.a, "stand", "cross", "grin", 1); const h = youHead(); look(lerpV(h.clone().add(V(-1.0, -0.35, 1.9)), h.clone().add(V(-0.8, -0.3, 1.55)), kio), h.clone().add(V(0, -0.35, 0)), 44, h); fs = [PATIO[0], 0, PATIO[1]]; break; }
    case "t4.4": { const fly = clamp((lt - 0.25) / (d * 0.5)), top = V(0.02, DOME_Y + 0.02, 0.05); let p = fly <= 0 ? BR1.clone().add(V(-0.05, 0.03, 0)) : arc(BR1, top, 0.3, fly);
      sqSet(p, fly > 0 && fly < 1 ? "leap" : "sit", fly >= 1 ? "smug" : "deadpan", t, { roll: fly > 0 && fly < 1 ? -0.3 + fly * 0.5 : 0 }); if (fly >= 1) puffAt(top, lt - 0.25 - d * 0.5, 0.25);
      look(lerpV(V(-0.2, 1.4, 2.9), V(-0.1, 1.45, 2.55), kio), V(-0.4, 1.4, -0.1), 48, sq.position); fs = [-0.4, 1.4, 0]; fr = 2.2; break; }
    // TURN 5: However, the dome turns out to be a great landing pad, so you buy a motorized perch that spins under heavy weight.
    case "t5.1": { seeds(30); sq.visible = false; sqBlob.visible = false; bird(0, V(0.31, TRAY_Y - 0.03, 0.08), t); bird(1, V(-0.3, TRAY_Y - 0.03, 0.1), t + 0.3, true, -1); look(lerpV(V(0.95, 1.6, 0.55), V(0.75, 1.58, 0.42), kio), V(0.31, TRAY_Y + 0.07, 0.08), 40, birds[0].position); aperture = 0.0016; fs = [0, 1.5, 0]; fr = 1.5; break; }
    case "t5.2": { sqSet(V(0.02, DOME_Y + 0.02, 0.05), "sit", "smug", t, { look: 0.6 }); look(lerpV(V(1.0, 1.3, 0.55), V(0.85, 1.28, 0.45), kio), V(0.0, 1.2, 0.05), 46, sq.position); aperture = 0.0014; fs = [0, 1.2, 0]; fr = 1.5; break; }
    case "t5.3": { const hop = clamp((lt - 0.3) / 0.45), P0 = V(0.02, DOME_Y + 0.02, 0.05), P1 = V(0.05, TRAY_Y - 0.03, 0.33); sqSet(hop <= 0 ? P0 : arc(P0, P1, 0.25, hop), hop > 0 && hop < 1 ? "leap" : "sit", "deadpan", t, { roll: hop > 0 && hop < 1 ? -0.4 : 0 });
      look(lerpV(V(0.75, 1.45, 1.6), V(0.6, 1.5, 1.35), kio), V(0.05, 1.35, 0.1), 46, sq.position); fs = [0, 1.3, 0]; fr = 1.6; break; }
    case "t5.4": { G.hit = s.a + 0.1; const sp = ease.in(clamp(lt / 0.5)) * 18; perch.rotation.y = sp * lt; const a = perch.rotation.y; sqSet(V(Math.sin(a) * 0.36, TRAY_Y - 0.03, Math.cos(a) * 0.36), "cling", "dizzy", t, { roll: Math.PI / 2 * clamp(lt / 0.5) });
      look(lerpV(V(0.2, 2.2, 1.2), V(0.15, 2.05, 1.0), kio), V(0, TRAY_Y, 0), 52, feeder.position); fs = [0, 1.5, 0]; fr = 1.5; break; }
    // TURN 6: It sends the squirrel flying at first, but he just grips tighter and waits until the motor battery dies.
    case "t6.1": { perch.rotation.y = t * 14; const a = perch.rotation.y; sqSet(V(Math.sin(a) * 0.36, TRAY_Y - 0.03, Math.cos(a) * 0.36), "cling", "deadpan", t, { roll: Math.PI / 2 });
      const an = 0.4 + 1.3 * kio; look(V(Math.sin(an) * 1.5, 1.9, Math.cos(an) * 1.5), V(0, TRAY_Y, 0), 48, feeder.position); fs = [0, 1.5, 0]; fr = 1.6; break; }
    case "t6.2": { placeYou(WIN.x - 0.1, HZ - 0.45, "stand", "worried", t, { look: -0.5 }); you.position.y = 0.3; youBlob.visible = false; const h = youHead(); look(lerpV(V(WIN.x - 0.45, 1.5, HZ + 1.9), V(WIN.x - 0.3, 1.5, HZ + 1.45), kio), h.clone().add(V(0, -0.1, 0)), 42, h); fs = [WIN.x, 0, HZ]; break; }
    case "t6.3": { const slow = 14 * (1 - ease.out(clamp(lt / d))); perch.rotation.y = 3 + slow * lt * 0.5; const blinkOn = Math.floor(lt * 3) % 2 === 0; ledM.color.set(0xff2a2a); ledM.emissive.set(blinkOn ? 0xff2020 : 0x400808); ledGlow.material.opacity = blinkOn ? 0.9 : 0;
      sq.visible = false; sqBlob.visible = false; const L = motor.position.clone().add(V(0, 0, 0.085)); look(lerpV(L.clone().add(V(0.12, -0.04, 0.42)), L.clone().add(V(0.06, -0.02, 0.3)), kio), L, 40, L); aperture = 0.003; fs = [0, 1.4, 0]; fr = 1; break; }
    case "t6.4": { seeds(30 - 20 * k); ledM.color.set(0x551111); ledM.emissive.set(0x200404); const a = 0.5; perch.rotation.y = a; sqSet(V(Math.sin(a) * 0.33, TRAY_Y - 0.03, Math.cos(a) * 0.33), "sit", "chew", t, { seed: true });
      const P = sq.position; look(lerpV(P.clone().add(V(0.45, 0.25, 0.95)), P.clone().add(V(0.35, 0.22, 0.75)), kio), P.clone().add(V(0, 0.2, 0)), 44, P); aperture = 0.0016; fs = [0, 1.5, 0]; fr = 1.5; break; }
    // TURN 7: So you give up, buy a second cheaper feeder, and put it ten feet away just for him.
    case "t7.1": { seeds(10); perch.rotation.y = 0.5; sqSet(V(Math.sin(0.5) * 0.33, TRAY_Y - 0.03, Math.cos(0.5) * 0.33), "sit", "deadpan", t); placeYou(1.7, -0.7, "giveup", "neutral", t);
      look(lerpV(V(4.2, 1.5, 3.6), V(5.0, 1.8, 4.6), kio), V(1.2, 1.05, 0.15), 50, SQF); fs = [1.4, 0, 0.6]; fr = 3.5; break; }
    case "t7.2": { placeYou(2.0, 1.6, "point", "smile", t, { look: 0.6 }); const h = youHead(); look(lerpV(h.clone().add(V(-1.5, -0.3, 1.9)), h.clone().add(V(-1.25, -0.25, 1.6)), kio), h.clone().add(V(0.2, -0.35, 0)), 44, h); fs = [2.0, 0, 1.6]; break; }
    case "t7.3": { sqSet(TRAY2.clone().add(V(-0.12, 0, 0.05)), "sit", "deadpan", t, { look: 0.7 }); look(lerpV(TRAY2.clone().add(V(-0.3, 0.3, 0.95)), TRAY2.clone().add(V(-0.2, 0.25, 0.75)), kio), TRAY2.clone().add(V(-0.05, 0.15, 0)), 44, sq.position); aperture = 0.0016; fs = SQF.toArray(); fr = 1.5; break; }
    case "t7.4": { G.hit = s.a + 0.35 + (s.b - s.a) * 0.55; const P0 = TRAY2.clone().add(V(-0.12, 0, 0.05)), P1 = V(0.06, TRAY_Y + 0.03, 0.2); const fly = clamp((lt - 0.35) / (d * 0.55));
      sqSet(fly <= 0 ? P0 : arc(P0, P1, 0.6, fly), fly > 0 && fly < 1 ? "leap" : "sit", fly >= 1 ? "chew" : "deadpan", t, { facing: -1, roll: fly > 0 && fly < 1 ? 0.3 - fly * 0.6 : 0, seed: fly >= 1 }); perch.rotation.y = 0.5;
      look(lerpV(V(4.9, 1.6, 4.4), V(4.5, 1.6, 4.0), kio), V(1.2, 1.25, 0.15), 50, sq.position); fs = [1.45, 0, 0.4]; fr = 2.6; break; }
    // PUNCHLINE: And now the birds eat his seeds instead.
    case "end.1": { sq.visible = false; sqBlob.visible = false; [V(-0.12, 0.98, 0.06), V(0.1, 0.98, -0.02), V(0.0, 0.98, 0.12)].forEach((p, i) => bird(i, SQF.clone().add(p), t + i * 0.37, true, i === 1 ? -1 : 1));
      look(lerpV(TRAY2.clone().add(V(0.1, 0.32, 0.95)), TRAY2.clone().add(V(0.05, 0.22, 0.6)), kio), TRAY2.clone().add(V(0, 0.08, 0)), 44, TRAY2); aperture = 0.0018; fs = SQF.toArray(); fr = 1.5; break; }
    default: { seeds(6); perch.rotation.y = 0.5; sqSet(V(0.06, TRAY_Y + 0.03, 0.2), "sit", "chew", t, { seed: true }); const P = sq.position; look(lerpV(P.clone().add(V(0.05, 0.28, 0.85)), P.clone().add(V(0.03, 0.27, 0.68)), ease.inOut(clamp(lt / 3))), P.clone().add(V(0, 0.27, 0)), 42, P); aperture = 0.0018; fs = [0, 1.5, 0]; fr = 1.5; }
  }
  flyLaps(t);
  fitShadow(st, fs, fr); you.userData.faceCam(camera); sq.userData.faceCam(camera); youBlob.position.set(you.position.x, 0.02, you.position.z); sqBlob.position.set(sq.position.x, 0.02, sq.position.z); sqBlob.visible = sqBlob.visible && sq.visible && sq.position.y < 0.1;
  return s;
}

// labels follow their object on screen (one per turn, see build.py LABEL_SHOT)
const ANCH = { t1: () => feeder.position.clone().add(V(0, 0.75, 0)), t2: () => V(0, 1.0, 0), t3: () => lerpV(BR1, LEAP_TO, 0.5).add(V(0, 0.3, 0)), t4: () => dome.position.clone().add(V(0, 0.1, 0)),
  t5: () => perch.position.clone().add(V(0.33, 0.05, 0)), t6: () => motor.position.clone().add(V(0, 0.06, 0.085)), t7: () => TRAY2.clone().add(V(0, 0.15, 0)) };
st.after = [() => { for (const el of document.querySelectorAll(".tag")) { const f = ANCH[el.dataset.anchor]; if (!f) continue; const p = toScreen(st, f().toArray(), 1080, 1920);
  const hw = el.querySelector("span").offsetWidth / 2 + 30; el.style.left = Math.min(1080 - hw, Math.max(hw, p.x)) + "px"; el.style.top = Math.min(780, Math.max(320, p.y)) + "px"; } }];
boot(st, (t) => { you.userData.headCard.position.y = 0.25; sq.userData.rig.scale.y = 0.72; draw(t); return null; });
ready();
