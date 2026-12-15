// "My Bed on Monday Morning": a living bed that won't let you go. Two sets: A the bedroom (origin, night-blue dawn), B the office (+20 x, daylight).
// Puppets from puppet.js; the bed is built here (frame, blanket, a pillow with a drawn face, four little legs, a blanket arm). Driven by window.TIMING (build.py).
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
const hemi = scene.children.find((o) => o.isHemisphereLight);
const A = V(0, 0, 0), B = V(20, 0, 0);
const LOOKS = { bed: { sun: [0.5, 0.7, 0.6], key: 0xffd0a8, keyI: 2.0, hs: 0x9a9ae0, hg: 0x4a3428, hi: 1.15, exp: 1.05 }, office: { sun: [-0.4, 0.8, 0.6], key: 0xfff4e4, keyI: 2.6, hs: 0xc8d8f0, hg: 0x5a5048, hi: 1.25, exp: 1.08 } };
let lookNow = null; function setLook(n) { if (lookNow === n) return; lookNow = n; const L = LOOKS[n]; st.setSun(L.sun, { color: L.key, intensity: L.keyI }); hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi; renderer.toneMappingExposure = L.exp; }

// ---------------- helpers ----------------
const cvTex = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const box = (w, h, d, m, x, y, z, parent = scene) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
const put = async (n, p, s = 1, r = 0) => { const m = await loadModel(`./assets/m/${n}.gltf`); m.position.copy(p); m.scale.setScalar(s); m.rotation.y = r; scene.add(m); return m; };
function room(at, wallFn, floorColor, floorRep) {
  const wallM = new THREE.MeshStandardMaterial({ map: cvTex(256, 256, wallFn, [8, 3]), roughness: 0.95 });
  const ft = tex2.planks().clone(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(...floorRep); ft.needsUpdate = true;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), new THREE.MeshStandardMaterial({ map: ft, color: floorColor, roughness: 0.85 })); f.rotation.x = -Math.PI / 2; f.position.set(at.x, 0, 2); f.receiveShadow = true; scene.add(f);
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.4), wallM); bw.position.set(at.x, 2.2, -3); bw.receiveShadow = true; scene.add(bw);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.4), wallM); w.rotation.y = -s * Math.PI / 2; w.position.set(at.x + s * 4.6, 2.2, 3); w.receiveShadow = true; scene.add(w); }
  const c = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), new THREE.MeshStandardMaterial({ color: 0xe8e2ea, roughness: 1 })); c.rotation.x = Math.PI / 2; c.position.set(at.x, 4.4, 3); scene.add(c);
  box(10, 0.16, 0.04, new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.7 }), at.x, 0.08, -2.97);
}
const frameM = new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.6 });
function windowOn(at, x, y, sky, blinds) {
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.6), new THREE.MeshBasicMaterial({ map: sky })); w.position.set(at.x + x, y, -2.98); scene.add(w);
  [[0, 0.84, 1.66, 0.1], [0, -0.84, 1.66, 0.12], [-0.78, 0, 0.1, 1.7], [0.78, 0, 0.1, 1.7]].forEach(([dx, dy, ww, hh]) => box(ww, hh, 0.08, blinds ? new THREE.MeshStandardMaterial({ color: 0xf0f0f0 }) : frameM, at.x + x + dx, y + dy, -2.94));
  if (blinds) for (let i = 0; i < 9; i++) box(1.5, 0.05, 0.02, new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.6 }), at.x + x, y + 0.7 - i * 0.12, -2.9).rotation.x = 0.5;
}

// ---------------- A: the bedroom at dawn ----------------
room(A, (g, w, h) => { g.fillStyle = "#9fb4d8"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.12)"; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, h); g.fillStyle = "rgba(255,240,180,0.35)"; for (let y = 20; y < h; y += 64) for (let x = 20; x < w; x += 64) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }, 0xc89a6a, [5, 5]);
const dawnT = cvTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5a6ab8"); gr.addColorStop(0.6, "#f2a27a"); gr.addColorStop(1, "#ffd28a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff2b0"; g.beginPath(); g.arc(300, 430, 60, 0, 7); g.fill(); const R = rng(4); g.fillStyle = "#3a3060"; for (let i = 0; i < 9; i++) { const bw = 40 + R() * 40, bh = 60 + R() * 110; g.fillRect(i * 58 - 10, h - bh, bw, bh); } });
windowOn(A, 1.9, 2.2, dawnT, false);
const winLight = new THREE.PointLight(0xffb880, 7, 6, 1.6); winLight.position.set(1.9, 2.2, -2.3); scene.add(winLight);
const nightM = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.7 }); box(0.55, 0.55, 0.5, nightM, -2.3, 0.275, -2.3);
const clock = new THREE.Group(); clock.position.set(-2.3, 0.55, -2.15); scene.add(clock);
{ const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 28), new THREE.MeshStandardMaterial({ color: 0xd8443a, roughness: 0.4, metalness: 0.3 })); body.rotation.x = Math.PI / 2; body.position.y = 0.2; clock.add(body);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.13, 28), new THREE.MeshBasicMaterial({ map: cvTex(128, 128, (g) => { g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(64, 64, 64, 0, 7); g.fill(); g.strokeStyle = "#1d140e"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 18); g.moveTo(64, 64); g.lineTo(64, 104); g.stroke(); g.fillStyle = "#1d140e"; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; g.fillRect(64 + Math.cos(a) * 52 - 3, 64 + Math.sin(a) * 52 - 3, 6, 6); } }) }));
  face.position.set(0, 0.2, 0.051); clock.add(face);
  for (const s of [-1, 1]) { const bell = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 8, 0, 6.28, 0, 1.6), new THREE.MeshStandardMaterial({ color: 0xe8c040, metalness: 0.7, roughness: 0.3 })); bell.position.set(s * 0.1, 0.36, 0); bell.rotation.z = -s * 0.5; clock.add(bell);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6), new THREE.MeshStandardMaterial({ color: 0x2a2a2a })); leg.position.set(s * 0.1, 0.05, 0); leg.rotation.z = s * 0.4; clock.add(leg); }
  clock.traverse((o) => (o.castShadow = true)); }
const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.26, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffc870, emissiveIntensity: 1, side: THREE.DoubleSide })); lampShade.position.set(-2.45, 0.95, -2.45); scene.add(lampShade);
box(0.03, 0.4, 0.03, frameM, -2.45, 0.75, -2.45);
const rugA = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ roughness: 1, map: cvTex(256, 256, (g, w) => { ["#5a6aa8", "#f2d28a", "#5a6aa8", "#e0805a"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - i * 26, 0, 7); g.fill(); }); }) }));
rugA.rotation.x = -Math.PI / 2; rugA.scale.set(2.2, 1.3, 1); rugA.position.set(0.3, 0.012, 0.2); rugA.receiveShadow = true; scene.add(rugA);
// a door on the right wall (Tok runs out through it)
box(0.06, 2.2, 1.0, new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.6 }), 4.56, 1.1, 0.6); box(0.06, 0.08, 0.08, new THREE.MeshStandardMaterial({ color: 0xe8c040, metalness: 0.8 }), 4.5, 1.05, 0.25);
[[-2.9, 2.6, 0.6, 0.45, "#e0805a"], [-1.6, 2.5, 0.5, 0.6, "#5a9ad8"]].forEach(([x, y, w, h, c]) => { box(w + 0.08, h + 0.08, 0.04, frameM, x, y, -2.97); const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.9, map: cvTex(128, 128, (g, s) => { g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, s, s); g.fillStyle = c; g.beginPath(); g.arc(s * 0.45, s * 0.55, s * 0.3, 0, 7); g.fill(); }) })); art.position.set(x, y, -2.94); scene.add(art); });

// ---------------- B: the office ----------------
room(B, (g, w, h) => { g.fillStyle = "#d6dde6"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(90,110,140,0.10)"; g.fillRect(0, h * 0.62, w, 6); }, 0x8a96a8, [8, 8]);
const dayT = cvTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5aa0e8"); gr.addColorStop(1, "#cfe6ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); const R = rng(6); g.fillStyle = "#8aa0b8"; for (let i = 0; i < 8; i++) { const bw = 50 + R() * 40, bh = 120 + R() * 200; g.fillRect(i * 66 - 10, h - bh, bw, bh); g.fillStyle = "#cfe0f0"; for (let k = 0; k < 10; k++) g.fillRect(i * 66 + (k % 2) * 20, h - bh + 14 + Math.floor(k / 2) * 30, 10, 14); g.fillStyle = "#8aa0b8"; } });
windowOn(B, -2.2, 2.2, dayT, true); windowOn(B, 2.4, 2.2, dayT, true);
const deskM = new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.6 });
const DESK = V(B.x + 0.6, 0, -0.4);
box(1.8, 0.06, 0.8, deskM, DESK.x, 0.76, DESK.z); box(1.76, 0.7, 0.04, deskM, DESK.x, 0.4, DESK.z + 0.38); for (const s of [-1, 1]) box(0.04, 0.74, 0.76, deskM, DESK.x + s * 0.86, 0.37, DESK.z);
const screenT = cvTex(256, 160, (g, w, h) => { g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a6ad0"; g.fillRect(0, 0, w, 18); g.strokeStyle = "#c8d4e8"; g.lineWidth = 2; for (let y = 30; y < h; y += 16) { g.beginPath(); g.moveTo(8, y); g.lineTo(w - 8, y); g.stroke(); } for (let x = 60; x < w; x += 60) { g.beginPath(); g.moveTo(x, 22); g.lineTo(x, h - 4); g.stroke(); } });
const mon = new THREE.Group(); mon.position.set(DESK.x - 0.5, 0.79, DESK.z - 0.1); mon.rotation.y = 0.5; scene.add(mon);
box(0.62, 0.4, 0.04, new THREE.MeshStandardMaterial({ color: 0x2a2e36, roughness: 0.4 }), 0, 0.36, 0, mon); box(0.05, 0.16, 0.05, new THREE.MeshStandardMaterial({ color: 0x2a2e36 }), 0, 0.08, 0, mon);
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshBasicMaterial({ map: screenT })); s.position.set(0, 0.36, 0.022); mon.add(s); }
box(0.44, 0.02, 0.14, new THREE.MeshStandardMaterial({ color: 0x3a3e46 }), DESK.x + 0.05, 0.8, DESK.z + 0.18);
const cooler = new THREE.Group(); cooler.position.set(B.x + 3.4, 0, -2.3); scene.add(cooler);
box(0.4, 0.95, 0.4, new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.5 }), 0, 0.475, 0, cooler);
{ const j = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 20), new THREE.MeshStandardMaterial({ color: 0x8ac8f0, transparent: true, opacity: 0.7, roughness: 0.1 })); j.position.y = 1.16; cooler.add(j); }
const loads = [put("Bookcase_2", V(B.x - 3.7, 0, -2.6), 1.2), put("Flower_3_Group", V(B.x + 2.6, 0, -2.5), 1.4), put("Mug", V(DESK.x + 0.55, 0.79, DESK.z - 0.05), 1.3),
  put("Bookcase_2", V(-3.7, 0, -2.6), 1.2), put("Flower_3_Group", V(3.2, 0, -2.5), 1.3)];

// ---------------- the bed (a character) ----------------
const bed = new THREE.Group(); scene.add(bed);
const blanketM = new THREE.MeshStandardMaterial({ roughness: 0.95, map: cvTex(256, 256, (g, w) => { g.fillStyle = "#e86a5a"; g.fillRect(0, 0, w, w); g.fillStyle = "#f6c56a"; for (let y = 0; y < w; y += 64) for (let x = 0; x < w; x += 64) { g.beginPath(); g.arc(x + 32, y + 32, 12, 0, 7); g.fill(); } }, [2, 1]) });
const woodM = new THREE.MeshStandardMaterial({ color: 0x9a6a42, roughness: 0.6 });
box(2.1, 0.22, 1.3, woodM, 0, 0.3, 0, bed); box(0.12, 1.0, 1.4, woodM, -1.07, 0.6, 0, bed); box(0.1, 0.6, 1.4, woodM, 1.06, 0.4, 0, bed);
box(2.0, 0.2, 1.24, new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.9 }), 0, 0.5, 0, bed);
const blanket = box(1.55, 0.14, 1.32, blanketM, 0.24, 0.62, 0.0, bed);
const pillow = new THREE.Group(); pillow.position.set(-0.72, 0.7, 0); bed.add(pillow);
{ const p = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 12), new THREE.MeshStandardMaterial({ color: 0xfafaf4, roughness: 0.9 })); p.scale.set(0.75, 0.45, 1.6); p.castShadow = true; pillow.add(p); }
const faceC = document.createElement("canvas"); faceC.width = 256; faceC.height = 160; const faceT = new THREE.CanvasTexture(faceC); faceT.colorSpace = THREE.SRGBColorSpace;
const pFace = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.29), new THREE.MeshBasicMaterial({ map: faceT, transparent: true })); pillow.add(pFace);
let faceNow = ""; function pillowFace(kind) { if (kind === faceNow) return; faceNow = kind; const g = faceC.getContext("2d"), INK = "#1d140e"; g.clearRect(0, 0, 256, 160); g.lineCap = g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 7;
  g.fillStyle = "rgba(240,140,140,0.5)"; for (const x of [58, 198]) { g.beginPath(); g.ellipse(x, 102, 20, 11, 0, 0, 7); g.fill(); }
  for (const s of [-1, 1]) { const x = 128 + s * 50, y = 70;
    if (kind === "plead") { g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, 22, 26, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 7, y - 9, 8, 0, 7); g.fill(); g.beginPath(); g.arc(x + 7, y + 8, 4, 0, 7); g.fill();
      g.beginPath(); g.moveTo(x - s * 26, y - 44); g.lineTo(x + s * 8, y - 32); g.stroke(); }
    else if (kind === "smug") { g.beginPath(); g.moveTo(x - 20, y); g.quadraticCurveTo(x, y - 12, x + 20, y); g.stroke(); g.beginPath(); g.moveTo(x - 22, y - 26); g.lineTo(x + 20, y - 18 - s * 6); g.stroke(); }
    else if (kind === "sleep") { g.beginPath(); g.arc(x, y - 6, 16, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
    else { g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, 12, 16, 0, 0, 7); g.fill(); } }
  g.beginPath(); if (kind === "plead") { g.arc(128, 118, 12, Math.PI * 1.1, Math.PI * 1.9); } else if (kind === "smug") { g.moveTo(100, 112); g.quadraticCurveTo(140, 132, 162, 104); } else if (kind === "sleep") { g.ellipse(128, 116, 10, 8, 0, 0, 7); } else { g.arc(128, 104, 18, 0.15 * Math.PI, 0.85 * Math.PI); } g.stroke(); faceT.needsUpdate = true; }
pillowFace("sleep");
const legs = [[-0.95, -0.55], [-0.95, 0.55], [0.95, -0.55], [0.95, 0.55]].map(([x, z], i) => { const l = new THREE.Group(); l.position.set(x, 0.2, z); bed.add(l);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.2, 10), woodM); m.position.y = -0.1; m.castShadow = true; l.add(m);
  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6), new THREE.MeshStandardMaterial({ color: 0xf4f0e8 })); foot.position.y = -0.2; l.add(foot); return l; });
const bedBlob = blob(2.6, 1.7); scene.add(bedBlob);
// the blanket arm: a soft tube from the bed edge to Tok's ankle, with a little blanket hand
const armM = blanketM; let arm = null; const armHand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), armM); armHand.scale.set(1.3, 0.8, 1.1); armHand.castShadow = true; scene.add(armHand);
function setArm(from, to, k) { if (arm) { scene.remove(arm); arm.geometry.dispose(); arm = null; } armHand.visible = k > 0.01; if (k <= 0.01) return;
  const end = from.clone().lerp(to, k), mid = from.clone().lerp(end, 0.5).add(V(0, 0.35 * k, 0.2)); const curve = new THREE.CatmullRomCurve3([from, mid, end]);
  arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.07, 10, false), armM); arm.castShadow = true; scene.add(arm); armHand.position.copy(end); }

// ---------------- the cast ----------------
const people = [];
function cast(spec, p) { const q = puppet({ hat: "none", tunic: true, pouches: false, ...spec }); q.position.copy(p); scene.add(q); people.push(q); const b = blob(0.9, 0.6); scene.add(b); q.userData.blob = b; return q; }
const tok = cast({ skin: "#f2d0b0", hair: "#6a3a1a", uniform: "#5a8ad0", sash: "#3a5a8a", trousers: "#2f4466" }, V(0, 0, 0));
const boss = cast({ skin: "#e8c8a8", hair: "#5a5a5a", uniform: "#3a3f4c", sash: "#2a2e36", trousers: "#2e323c", tie: true, glasses: true, tunic: false, mustache: true, scale: 1.08 }, V(B.x + 4, 0, 0.6));
const zz = Array.from({ length: 6 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cvTex(64, 64, (g) => { g.font = "bold 54px sans-serif"; g.fillStyle = "#fff"; g.strokeStyle = "#1d140e"; g.lineWidth = 6; g.strokeText("Z", 14, 52); g.fillText("Z", 14, 52); }), transparent: true, depthWrite: false })); scene.add(s); return s; });
await Promise.all(loads);
post(st, { bloom: 0.35, bloomThreshold: 0.88, dof: { focus: 4, aperture: 0.0012, maxblur: 0.008 }, ao: false });

// ---------------- camera ----------------
const clamp = (x) => Math.min(1, Math.max(0, x));
const prog = (t, a, b, e = ease.inOut) => e(clamp((t - a) / (b - a)));
const lerpV = (a, b, k) => a.clone().lerp(b, k);
let aperture = 0.0012, FX = { yaw: 0, blur: 0, z: 0 };
const SETCH = [K.office];
const PUNCH = [K.grab, K.plead, K.reveal, K.bossYell, K.move];
function camFx(t) { let yaw = 0, blur = 0, z = 0; const sm = (q) => q * q * (3 - 2 * q);
  SETCH.forEach((c, i) => { const d = t - c, sg = i % 2 ? 1 : -1; if (d >= -0.2 && d < 0) yaw = sg * 0.32 * sm((d + 0.2) / 0.2); else if (d >= 0 && d < 0.28) yaw = -sg * 0.32 * sm(1 - d / 0.28); if (d > -0.16 && d < 0.2) blur = Math.max(blur, 14 * sm(1 - Math.abs(d) / (d < 0 ? 0.16 : 0.2))); });
  PUNCH.forEach((p) => { const d = t - p; if (d >= 0 && d < 0.5) z = Math.max(z, d < 0.05 ? d / 0.05 : Math.pow(1 - (d - 0.05) / 0.45, 2)); });
  return { yaw, blur, z }; }
function look(pos, tgt, fov, focusAt, shake = 0, t = 0) {
  const s = shake ? V(Math.sin(t * 37) * shake, Math.sin(t * 41 + 1) * shake, 0) : V(0, 0, 0);
  camera.position.copy(pos).add(s); camera.lookAt(tgt); camera.rotateY(FX.yaw); camera.rotateZ(FX.yaw * 0.2); camera.fov = fov * (1 - 0.08 * FX.z); camera.near = 0.05; camera.updateProjectionMatrix();
  if (st.dof) { st.dof.uniforms.focus.value = camera.position.distanceTo(focusAt || tgt); st.dof.uniforms.aperture.value = aperture; } }
const blinkAt = (t, seed) => { const p = (t + seed * 1.37) % 3.1; return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0; };
function idle(p, t, i, pose, expr) { setPuppet(p, { pose, expr, blink: blinkAt(t, i), breathe: t + i }); }
function walkP(p, t, i, speed = 1, expr = "neutral") { const ph = Math.sin((t + i * 0.3) * 9 * speed); setPuppet(p, { blend: ["walk1", "walk2", (ph + 1) / 2], expr, blink: blinkAt(t, i) }); p.position.y = Math.abs(ph) * 0.05; }
const head = (p, up = 1.55) => p.position.clone().add(V(0, up * (p.userData.spec.scale || 1), 0));

// ---------------- shots ----------------
const BEDA = V(-0.5, 0, -1.7), BEDB = V(B.x - 0.9, 0, -1.55);   // the bed's spot at home and behind Tok's chair
const S = [
  { a: 0, b: K.up, set: "alarm" }, { a: K.up, b: K.grab, set: "stretch" }, { a: K.grab, b: K.plead, set: "grab" }, { a: K.plead, b: K.run, set: "plead" },
  { a: K.run, b: K.office, set: "run" }, { a: K.office, b: K.reveal, set: "desk" }, { a: K.reveal, b: K.boss, set: "reveal" }, { a: K.boss, b: K.move, set: "yell" },
  { a: K.move, b: K.sleep, set: "move" }, { a: K.sleep, b: END + 1, set: "sleep" },
];
const SIT = (x, z) => V(x, -0.12, z); // a puppet "sitting up in bed": standing behind the blanket, legs hidden
function draw(t) {
  people.forEach((p) => (p.userData.rig.rotation.z = 0));
  FX = camFx(t); const s = S.find((x) => t >= x.a && t < x.b) || S[S.length - 1]; const u = (a, b, e) => prog(t, a, b, e), ke = u(s.a, s.b, ease.out);
  const office = t >= K.office; setLook(office ? "office" : "bed");
  boss.visible = t >= K.boss - 0.6; tok.visible = true; bed.rotation.set(0, 0, 0); bed.position.copy(office ? BEDB : BEDA); legs.forEach((l) => (l.rotation.set(0, 0, 0), l.position.y = 0.2));
  pFace.position.set(0, 0.06, 0.48); pFace.rotation.set(0, 0, 0); clock.rotation.set(0, 0, 0); zz.forEach((z) => (z.visible = false)); setArm(null, null, 0);
  // the pillow's face
  pillowFace(t < K.up ? "sleep" : t < K.grab ? "neutral" : t < K.run ? "plead" : t < K.office ? "plead" : t < K.reveal ? "neutral" : t < K.sleep ? "smug" : "sleep");
  switch (s.set) {
    case "alarm": { // 7:00: the alarm clock rattles on the nightstand, Tok sits up in bed, wrecked
      tok.position.copy(SIT(-0.1, -1.7)); idle(tok, t, 1, "stand", t < 0.6 ? "focus" : "worried"); clock.rotation.z = Math.sin(t * 60) * 0.12; clock.position.y = 0.55 + Math.abs(Math.sin(t * 45)) * 0.02;
      look(lerpV(V(-2.05, 0.95, -0.75), V(-2.1, 0.92, -1.0), ke), V(-2.3, 0.78, -2.15), 46, V(-2.3, 0.75, -2.15)); aperture = 0.0022; break; }
    case "stretch": { // he gets up, proud of himself, stretches
      const k = u(s.a, s.a + 0.5, ease.out); tok.position.copy(lerpV(SIT(-0.1, -1.7), V(0.7, 0, -0.2), k)); idle(tok, t, 1, k < 1 ? "hands" : "cheer", "proud");
      look(lerpV(V(0.1, 1.4, 4.6), V(0.1, 1.4, 4.3), ke), V(0.05, 1.0, -0.8), 52, V(0.5, 1.2, -0.3)); aperture = 0.0006; break; }
    case "grab": { // a blanket arm shoots out, grabs his ankle, yanks him back (low angle)
      const shoot = u(s.a, s.a + 0.3, ease.out), yank = u(s.a + 0.45, s.b - 0.1, ease.in);
      const pos = lerpV(V(0.7, 0, -0.2), V(0.15, 0, -0.85), yank); tok.position.copy(pos); idle(tok, t, 1, yank > 0 ? "shrug" : "cheer", "surprise");
      tok.userData.rig.rotation.z = yank * 0.25; setArm(V(BEDA.x + 0.6, 0.6, BEDA.z + 0.62), V(pos.x - 0.08, 0.12, pos.z + 0.02), shoot);
      look(lerpV(V(0.9, 0.45, 2.4), V(0.85, 0.5, 2.2), ke), V(0.3, 0.8, -0.6), 58, V(0.5, 0.7, -0.4), yank > 0.1 && yank < 0.9 ? 0.015 : 0, t); aperture = 0.0012; break; }
    case "plead": { // close on the pillow's puppy eyes, Tok back in bed, the arm hugging him
      tok.position.copy(SIT(0.0, -1.65)); idle(tok, t, 1, "stand", "worried"); setArm(V(BEDA.x + 0.4, 0.66, BEDA.z + 0.5), V(-0.05, 0.75, -1.4), 1);
      look(lerpV(V(-0.95, 1.05, 0.2), V(-0.95, 1.05, -0.05), ke), V(-1.22, 0.78, -1.7), 44, V(-1.22, 0.78, -1.7)); aperture = 0.002; break; }
    case "run": { // he breaks free and runs for the door; the bed stands up on its little legs and waddles after him
      const k = u(s.a, s.b, ease.in); tok.position.set(0.2 + k * 4.0, 0, -0.6 + k * 1.2); walkP(tok, t, 1, 1.6, "strain");
      const bk = u(s.a + 0.6, s.b, ease.in); bed.position.set(BEDA.x + bk * 2.2, 0.12 * Math.min(1, bk * 5), BEDA.z + bk * 0.9); legs.forEach((l, i) => { const ph = Math.sin(t * 14 + i * Math.PI * (i % 3 ? 1 : 0)); l.position.y = 0.2 - 0.06 + Math.max(0, ph) * 0.08; l.rotation.z = ph * 0.3; });
      bed.rotation.z = Math.sin(t * 14) * 0.04;
      look(lerpV(V(0.2, 1.4, 4.8), V(0.8, 1.4, 4.6), k), V(0.9, 0.9, -0.4), 54, V(1.2, 1, 0)); aperture = 0.0006; break; }
    case "desk": { // office, 9:00: Tok typing, relieved (the bed is out of frame behind him)
      tok.position.set(DESK.x + 0.05, 0, DESK.z - 0.55); idle(tok, t, 1, "hands", "smile"); tok.userData.arms.forEach((a, i) => (a.el.rotation.z += Math.sin(t * 22 + i * 2) * 0.12));
      look(lerpV(V(DESK.x + 0.35, 1.45, DESK.z + 2.0), V(DESK.x + 0.3, 1.45, DESK.z + 1.75), ke), V(DESK.x + 0.1, 1.2, DESK.z - 0.5), 46, head(tok, 1.3)); aperture = 0.0018; break; }
    case "reveal": { // pull back: the bed is parked right behind his chair, pillow grinning
      tok.position.set(DESK.x + 0.05, 0, DESK.z - 0.55); idle(tok, t, 1, "hands", t > K.reveal + 0.8 ? "worried" : "smile");
      look(lerpV(V(DESK.x - 0.3, 1.5, DESK.z + 3.2), V(DESK.x - 0.5, 1.6, DESK.z + 4.2), ke), V(DESK.x - 0.7, 0.9, DESK.z - 0.8), 52, V(BEDB.x - 0.7, 0.8, BEDB.z)); aperture = 0.0008; break; }
    case "yell": { // the boss storms in
      tok.position.set(DESK.x + 0.05, 0, DESK.z - 0.55); idle(tok, t, 1, "shrug", "worried");
      const k = u(s.a - 0.6, s.a + 0.5, ease.out); boss.position.set(B.x + 4 - k * 2.6, 0, 0.5); if (k < 1) walkP(boss, t, 3, 1.2, "strain"); else idle(boss, t, 3, "point", "strain");
      look(lerpV(V(DESK.x, 1.55, DESK.z + 4.6), V(DESK.x + 0.1, 1.55, DESK.z + 4.3), ke), V(DESK.x + 0.2, 1.2, 0), 52, head(boss, 1.4)); aperture = 0.0006; break; }
    case "move": { // a long beat... a yawn... "Move over."
      tok.position.set(DESK.x + 0.05, 0, DESK.z - 0.55); idle(tok, t, 1, "shrug", "surprise"); boss.position.set(B.x + 1.4, 0, 0.5);
      idle(boss, t, 3, t < K.move + 0.7 ? "stand" : "think", t < K.move + 0.45 ? "neutral" : t < K.move + 1.1 ? "surprise" : "sly");
      look(lerpV(V(B.x + 1.25, 1.75, 2.6), V(B.x + 1.25, 1.75, 2.3), ke), head(boss, 1.35), 44, head(boss, 1.4)); aperture = 0.0018; break; }
    default: { // both asleep in the bed in the middle of the office, Zzz
      tok.position.copy(SIT(BEDB.x - 0.2, BEDB.z + 0.1)); boss.position.copy(SIT(BEDB.x + 0.4, BEDB.z)); idle(tok, t, 1, "stand", "sleep"); idle(boss, t, 3, "stand", "sleep");
      setPuppet(tok, { blink: 1 }); setPuppet(boss, { blink: 1 });
      zz.forEach((z, i) => { const ph = ((t - K.sleep) * 0.5 + i / 6) % 1; z.visible = true; const who = i % 2 ? boss : tok; z.position.copy(head(who, 1.75)).add(V(0.25 + ph * 0.5, ph * 0.9, 0.1)); z.scale.setScalar(0.12 + ph * 0.18); z.material.opacity = 1 - ph; });
      look(lerpV(V(BEDB.x + 0.3, 1.5, BEDB.z + 4.2), V(BEDB.x + 0.3, 1.6, BEDB.z + 4.8), ke), V(BEDB.x + 0.1, 0.9, BEDB.z), 50, V(BEDB.x, 0.9, BEDB.z)); aperture = 0.0008; }
  }
  fitShadow(st, office ? [B.x, 0, -0.6] : [0, 0, -0.8], 4);
  people.forEach((p) => { p.userData.blob.visible = p.visible && p.position.y < 0.2; p.userData.blob.position.set(p.position.x, 0.02, p.position.z); });
  bedBlob.position.set(bed.position.x, 0.02, bed.position.z);
  return null;
}

// ---------------- per frame ----------------
const BASEF = getComputedStyle(cv).filter;
const BUB = { tok: () => head(tok, 2.05), boss: () => head(boss, 2.1), pillow: () => bed.position.clone().add(V(-0.72, 1.05, 0)) };
st.after = [() => { for (const el of document.querySelectorAll(".bub")) { const p = toScreen(st, BUB[el.dataset.who]().toArray(), 1080, 1920);
  el.style.left = Math.min(1040 - el.offsetWidth / 2, Math.max(40 + el.offsetWidth / 2, p.x)) + "px"; el.style.top = Math.max(440 + el.offsetHeight + 34, Math.min(1250, p.y)) + "px"; } }];
boot(st, (t) => { const r = draw(t);
  const hitD = PUNCH.reduce((m, x) => (t >= x && t - x < m ? t - x : m), 9), hit = hitD < 0.45 ? Math.sin((hitD / 0.45) * Math.PI) : 0;
  people.forEach((p, i) => { if (!p.visible) return; p.userData.faceCam(camera);
    p.userData.rig.rotation.z += Math.sin(t * 1.6 + i * 1.1) * 0.03; p.userData.headCard.rotation.z = Math.sin(t * 2.4 + i * 0.7) * 0.05 + hit * 0.08 * (i % 2 ? 1 : -1); p.userData.headCard.position.y = hit * 0.06 + Math.abs(Math.sin(t * 3.1 + i)) * 0.012;
    if (p.userData.face.expr !== "sleep") setPuppet(p, { look: [0, 0.6, 0, -0.6][Math.floor(t / 1.3 + i * 0.7) % 4] }); });
  pFace.lookAt(camera.position); // the pillow always looks at us
  cv.style.filter = FX.blur > 0.5 ? `url(#whip) ${BASEF}` : BASEF; document.getElementById("wb")?.setAttribute("stdDeviation", `${FX.blur.toFixed(1)} 0`); return r; });
ready();
