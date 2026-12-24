// "Why You Can't Out-Smart a Mosquito": the owner's breakdown (../../breakdown_owner.md) as 25 fast shots (../../package.md v2), 45 s, 9:16.
// One minimalist bedroom: wooden bed with a crumpled white duvet against the left wall, nightstand with lamp and phone on its right,
// tall oscillating pedestal fan in the corner, window with thin curtains behind the bed (back wall), wall switch by the door (right wall).
// Lighting arc: moonlight blue > moonlight + hallway rim > harsh ceiling white > warm amber lamp and candle > dark room, blue phone glow.
// Characters: the hero (stick.js: 2D body, 3D head, bedhead tuft; navy tee + gray shorts, then red pajamas) and the mosquito (mosquito.js).
import * as THREE from "three";
import { stage, fitShadow, rng, boot, ease, toScreen, blob } from "./stone-kit.js?v=20";
import { post } from "./look.js?v=20";
import { puppet, setPuppet, drawHead } from "./stick.js?v=20";
import { mosquito, setMosquito } from "./mosquito.js?v=20";
import { HERO } from "./moves.js?v=20";
import { head3d, inked } from "./head3d.js?v=20";

const T = window.TIMING, END = T.end;
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {}; let ready; window.__hf.buildReady.sets = new Promise((r) => (ready = r));
const cv = document.getElementById("gl"); const HALF = cv.width < 1000;
const st = stage(cv, { width: cv.width, height: cv.height, sunDir: [0.8, 0.55, -0.55], warmth: 0, fog: 0.0, ssaa: +(new URLSearchParams(location.search).get("ssaa") || (HALF ? 1 : 2)) });
const { scene, camera, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z); const R = rng(19);
renderer.shadowMap.type = THREE.PCFSoftShadowMap; st.key.shadow.mapSize.set(2048, 2048); st.key.shadow.radius = 3; st.key.shadow.bias = -0.0004; st.sky.visible = false; scene.fog = null;
const hemi = scene.children.find((o) => o.isHemisphereLight);

// ---------------- helpers ----------------
const cvTex = (w, h, fn, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
const box = (w, h, d, m, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, parent);
const softDot = cvTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const clamp = (x) => Math.min(1, Math.max(0, x)); const lerp = (a, b, k) => a + (b - a) * k; const lerpV = (a, b, k) => a.clone().lerp(b, k);
const backOut = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
const seg = (lt, a, b) => clamp((lt - a) / (b - a));

// ---------------- the room ----------------
const RX0 = -2.2, RX1 = 2.2, RZ0 = -2.2, RZ1 = 2.6, RH = 2.6;
const WIN = { x0: -0.15, x1: 0.95, y0: 0.95, y1: 2.05 };
const floorT = cvTex(256, 256, (g, w) => { const r = rng(4); for (let i = 0; i < 8; i++) { g.fillStyle = ["#9a6b43", "#a5754b", "#8f6240", "#a87a50"][i % 4]; g.fillRect(i * 32, 0, 32, w); }
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "60,35,15" : "200,150,100"},0.25)`; g.lineWidth = 1; g.beginPath(); const x = r() * w; g.moveTo(x, r() * w); g.lineTo(x + (r() - 0.5) * 3, r() * w); g.stroke(); }
  g.fillStyle = "rgba(0,0,0,0.4)"; for (let i = 0; i <= 8; i++) g.fillRect(i * 32, 0, 2, w); }, [3, 3]);
const floor = mesh(new THREE.PlaneGeometry(RX1 - RX0, RZ1 - RZ0), std(0xffffff, { map: floorT, roughness: 0.7 }), 0, 0, (RZ0 + RZ1) / 2); floor.rotation.x = -Math.PI / 2;
const wallT = cvTex(64, 64, (g, w) => { g.fillStyle = "#c9d6e6"; g.fillRect(0, 0, w, w); const r = rng(8); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "120,130,150"},0.05)`; g.fillRect(r() * w, r() * w, 2, 2); } }, [6, 4]);
const wallM = std(0xffffff, { map: wallT, roughness: 0.95 }), trimM = std(0xf4f1ea, { roughness: 0.5 });
// back wall with the window hole
box(WIN.x0 - RX0, RH, 0.12, wallM, (RX0 + WIN.x0) / 2, RH / 2, RZ0 - 0.06); box(RX1 - WIN.x1, RH, 0.12, wallM, (WIN.x1 + RX1) / 2, RH / 2, RZ0 - 0.06);
box(WIN.x1 - WIN.x0, WIN.y0, 0.12, wallM, (WIN.x0 + WIN.x1) / 2, WIN.y0 / 2, RZ0 - 0.06); box(WIN.x1 - WIN.x0, RH - WIN.y1, 0.12, wallM, (WIN.x0 + WIN.x1) / 2, (WIN.y1 + RH) / 2, RZ0 - 0.06);
// window frame, cross bars and the lower sash that slides up (shot 18)
const WX = (WIN.x0 + WIN.x1) / 2, WY = (WIN.y0 + WIN.y1) / 2, WW = WIN.x1 - WIN.x0, WH = WIN.y1 - WIN.y0;
for (const [w, h, x, y] of [[WW + 0.14, 0.07, WX, WIN.y0], [WW + 0.14, 0.07, WX, WIN.y1], [0.07, WH, WIN.x0, WY], [0.07, WH, WIN.x1, WY]]) box(w, h, 0.18, trimM, x, y, RZ0 - 0.04);
box(WW + 0.24, 0.05, 0.22, trimM, WX, WIN.y0 - 0.04, RZ0 + 0.05);
const upperSash = new THREE.Group(); upperSash.position.set(WX, WY + WH / 4, RZ0 - 0.07); scene.add(upperSash);
box(WW, 0.04, 0.04, trimM, 0, -WH / 4 + 0.02, 0, upperSash); box(0.035, WH / 2, 0.04, trimM, 0, 0, 0, upperSash);
const sash = new THREE.Group(); sash.position.set(WX, WY - WH / 4, RZ0 - 0.02); scene.add(sash);
for (const [w, h, x, y] of [[WW, 0.05, 0, WH / 4 - 0.02], [WW, 0.05, 0, -WH / 4 + 0.03], [0.035, WH / 2, 0, 0]]) box(w, h, 0.045, trimM, x, y, 0, sash);
const glassM = new THREE.MeshStandardMaterial({ color: 0xbfd4ff, transparent: true, opacity: 0.08, roughness: 0.05, depthWrite: false });
const pane = mesh(new THREE.PlaneGeometry(WW, WH / 2), glassM, 0, 0, 0, sash); pane.castShadow = false;
// night outside: sky, moon, stars, a tree and the house across the street
const nightT = cvTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a1230"); gr.addColorStop(1, "#24376a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(12);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; g.fillRect(r() * w, r() * h * 0.7, 2, 2); }
  g.fillStyle = "#f4f0d8"; g.beginPath(); g.arc(w * 0.72, h * 0.22, 34, 0, 7); g.fill(); g.fillStyle = "rgba(244,240,216,0.15)"; g.beginPath(); g.arc(w * 0.72, h * 0.22, 70, 0, 7); g.fill();
  g.fillStyle = "#0b1226"; g.fillRect(0, h * 0.78, w, h); g.fillRect(w * 0.05, h * 0.62, w * 0.35, h * 0.2); g.beginPath(); g.moveTo(w * 0.03, h * 0.63); g.lineTo(w * 0.22, h * 0.5); g.lineTo(w * 0.42, h * 0.63); g.fill();
  g.fillStyle = "#ffcf7a"; g.fillRect(w * 0.15, h * 0.68, 30, 26); g.fillStyle = "#0b1226"; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(w * 0.85 + (r() - 0.5) * 140, h * 0.55 + (r() - 0.5) * 160, 24 + r() * 26, 0, 7); g.fill(); } g.fillRect(w * 0.84, h * 0.6, 14, h * 0.3); });
const night = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.5), new THREE.MeshBasicMaterial({ map: nightT })); night.position.set(WX, WY + 0.3, RZ0 - 2.2); scene.add(night);
// left wall, right wall with the door ajar (hallway light), ceiling
box(0.12, RH, RZ1 - RZ0, wallM, RX0 - 0.06, RH / 2, (RZ0 + RZ1) / 2);
const DOOR = { z0: 0.95, z1: 1.8, h: 2.1 };
box(0.12, RH, DOOR.z0 - RZ0, wallM, RX1 + 0.06, RH / 2, (RZ0 + DOOR.z0) / 2); box(0.12, RH, RZ1 - DOOR.z1, wallM, RX1 + 0.06, RH / 2, (DOOR.z1 + RZ1) / 2); box(0.12, RH - DOOR.h, DOOR.z1 - DOOR.z0, wallM, RX1 + 0.06, (DOOR.h + RH) / 2, (DOOR.z0 + DOOR.z1) / 2);
const door = new THREE.Group(); door.position.set(RX1 - 0.02, 0, DOOR.z1); door.rotation.y = -0.22; scene.add(door); box(0.05, DOOR.h - 0.02, DOOR.z1 - DOOR.z0 - 0.02, std(0xf2efe8, { roughness: 0.6 }), 0, DOOR.h / 2, -(DOOR.z1 - DOOR.z0) / 2, door);
const hall = mesh(new THREE.PlaneGeometry(2, 2.4), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), RX1 + 0.9, 1.2, (DOOR.z0 + DOOR.z1) / 2); hall.rotation.y = -Math.PI / 2;
const ceil = mesh(new THREE.PlaneGeometry(RX1 - RX0, RZ1 - RZ0), std(0xe9eef5), 0, RH, (RZ0 + RZ1) / 2); ceil.rotation.x = Math.PI / 2;
box(RX1 - RX0, 0.1, 0.03, trimM, 0, 0.05, RZ0 + 0.01); box(0.03, 0.1, RZ1 - RZ0, trimM, RX0 + 0.01, 0.05, (RZ0 + RZ1) / 2);
// ceiling light and the wall switch
const ceilLamp = inked(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0xffffff, 0.04, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.05 })); ceilLamp.rotation.x = Math.PI; ceilLamp.position.set(0, RH, -0.2); scene.add(ceilLamp);
const SW = V(RX1 - 0.01, 1.25, 0.55); const swPlate = box(0.02, 0.16, 0.1, trimM, SW.x, SW.y, SW.z); const swToggle = box(0.04, 0.05, 0.025, std(0xfafafa), SW.x - 0.02, SW.y, SW.z);
// rug
const rugT = cvTex(128, 128, (g, w) => { g.fillStyle = "#6f7c8f"; g.fillRect(0, 0, w, w); g.strokeStyle = "#e3d9c4"; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, w - 20); g.strokeStyle = "rgba(255,255,255,0.15)"; for (let i = 0; i < w; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.stroke(); } });
const rug = mesh(new THREE.PlaneGeometry(1.8, 1.3), std(0xffffff, { map: rugT, roughness: 1 }), 0.4, 0.006, 0.3); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;

// ---------------- the bed ----------------
const BED = { x0: -2.15, x1: -0.78, z0: -2.12, z1: 0.0, top: 0.55 }, BX = (BED.x0 + BED.x1) / 2;
const woodM = std(0x8a5a36, { roughness: 0.7 });
box(BED.x1 - BED.x0 + 0.06, 0.25, BED.z1 - BED.z0 + 0.04, woodM, BX, 0.27, (BED.z0 + BED.z1) / 2);
for (const [x, z] of [[BED.x0, BED.z1], [BED.x1, BED.z1]]) box(0.07, 0.3, 0.07, woodM, x, 0.15, z);
box(BED.x1 - BED.x0 + 0.1, 1.05, 0.07, woodM, BX, 0.52, BED.z0 - 0.02); box(BED.x1 - BED.x0 + 0.1, 0.06, 0.12, woodM, BX, 1.06, BED.z0 - 0.02);
box(BED.x1 - BED.x0 + 0.1, 0.5, 0.06, woodM, BX, 0.4, BED.z1 + 0.02);
box(BED.x1 - BED.x0 - 0.02, 0.15, BED.z1 - BED.z0 - 0.04, std(0xf4f4f0), BX, BED.top - 0.075, (BED.z0 + BED.z1) / 2);
const pillowM = std(0xfbfbf8, { roughness: 0.95 });
const pillows = [-0.32, 0.32].map((dx) => { const p = mesh(new THREE.SphereGeometry(0.3, 20, 12), pillowM, BX + dx, BED.top + 0.07, BED.z0 + 0.3); p.scale.set(1, 0.3, 0.6); return p; });
// the duvet: a crumpled sheet redrawn each frame (top edge, lumps for the body/head, billow, wind ripple), with a drape over the room side
const dvT = cvTex(256, 256, (g, w) => { g.fillStyle = "#fbfbfa"; g.fillRect(0, 0, w, w); const r = rng(6); for (let i = 0; i < 50; i++) { g.strokeStyle = `rgba(150,165,190,${0.12 + r() * 0.15})`; g.lineWidth = 2 + r() * 5; g.beginPath(); const x = r() * w, y = r() * w; g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 80, y + (r() - 0.5) * 80, x + (r() - 0.5) * 120, y + (r() - 0.5) * 120); g.stroke(); } });
const DV_N = 26, dvGeo = new THREE.PlaneGeometry(1, 1, DV_N, DV_N); const duvet = mesh(dvGeo, std(0xffffff, { map: dvT, roughness: 0.95, side: THREE.DoubleSide }));
const dvSeed = Array.from({ length: (DV_N + 1) ** 2 }, () => R());
function setDuvet({ top = -1.5, body = 1, head = 0, lift = 0, ripple = 0, t = 0, sit = 0 } = {}) {
  const p = dvGeo.attributes.position; const x0 = BED.x0 + 0.02, x1 = BED.x1 + 0.22, z1 = BED.z1 + 0.12;
  for (let j = 0; j <= DV_N; j++) for (let i = 0; i <= DV_N; i++) { const u = i / DV_N, v = j / DV_N, idx = j * (DV_N + 1) + i;
    let x = lerp(x0, x1, u), z = lerp(top, z1, v), y = BED.top + 0.03;
    if (x > BED.x1) { const o = x - BED.x1; x = BED.x1 + o * 0.25; y -= o * 1.6; }                      // drape down the room side
    if (z > BED.z1) { const o = z - BED.z1; z = BED.z1 + o * 0.2; y -= o * 1.6; }
    const n = dvSeed[idx]; y += 0.025 * Math.sin(u * 17 + n) * Math.cos(v * 11 + n * 2) + 0.012 * n;      // crumples
    const bx = (x - (BX - 0.05)) / 0.26; if (body) { const bz = z; if (bz > top - 0.05 && bz < -0.25) y += body * 0.13 * Math.exp(-bx * bx) * (sit ? 1.3 : 1); }
    if (head) { const hz = (z - (BED.z0 + 0.42)) / 0.22; y += head * 0.24 * Math.exp(-bx * bx * 1.2 - hz * hz); }
    y += lift * Math.sin(Math.PI * v) * 0.35 * Math.exp(-bx * bx * 0.3);
    y += ripple * 0.04 * Math.sin(t * 14 + u * 9 + v * 4) * (0.4 + v);
    p.setXYZ(idx, x, y, z); }
  p.needsUpdate = true; dvGeo.computeVertexNormals(); }
duvet.position.set(0, 0, 0);

// ---------------- nightstand, lamp, phone, candle ----------------
const NS = V(-0.52, 0, -1.85);
box(0.44, 0.52, 0.4, woodM, NS.x, 0.26, NS.z); box(0.46, 0.03, 0.42, std(0x7a4c2c), NS.x, 0.535, NS.z); box(0.36, 0.14, 0.02, std(0x7a4c2c), NS.x, 0.36, NS.z + 0.205);
const lamp = new THREE.Group(); lamp.position.set(NS.x - 0.08, 0.55, NS.z - 0.02); scene.add(lamp);
mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 20), std(0x2b2f36, { roughness: 0.4 }), 0, 0.015, 0, lamp); mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), std(0x2b2f36), 0, 0.17, 0, lamp);
const lampBtn = mesh(new THREE.BoxGeometry(0.03, 0.015, 0.03), std(0xd9d9d9), 0.0, 0.035, 0.06, lamp);
const shadeM = std(0xf28a2e, { side: THREE.DoubleSide, emissive: 0xff8a30, emissiveIntensity: 0, roughness: 0.9 });
const shade = mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.18, 24, 1, true), shadeM, 0, 0.36, 0, lamp);
const lampLight = new THREE.PointLight(0xffa04a, 0, 5, 1.4); lampLight.position.set(0, 0.34, 0); lamp.add(lampLight);
const phone = new THREE.Group(); scene.add(phone); { const b = box(0.075, 0.008, 0.15, std(0x15171c, { roughness: 0.35 }), 0, 0, 0, phone); }
const screenM = new THREE.MeshBasicMaterial({ color: 0x0a0d12 }); const screen = mesh(new THREE.PlaneGeometry(0.066, 0.138), screenM, 0, 0.0045, 0, phone); screen.rotation.x = -Math.PI / 2; screen.castShadow = false;
const phoneLight = new THREE.PointLight(0x8fc0ff, 0, 1.6, 1.6); phone.add(phoneLight); phoneLight.position.set(0, 0.08, 0);
const candle = new THREE.Group(); scene.add(candle);
{ const tin = inked(new THREE.CylinderGeometry(0.1, 0.09, 0.13, 24), 0xb8bcc2, 0.04, std(0xb8bcc2, { metalness: 0.7, roughness: 0.35 })); tin.position.y = 0.065; candle.add(tin);
  const wax = mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.01, 24), std(0xe8d65a), 0, 0.125, 0, candle); const lab = mesh(new THREE.CylinderGeometry(0.101, 0.101, 0.05, 24, 1, true), std(0x3f8a3a), 0, 0.06, 0, candle); lab.castShadow = false;
  mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.025, 5), std(0x222222), 0, 0.14, 0, candle); }
const flameM = new THREE.MeshBasicMaterial({ color: 0xffc35a, transparent: true, opacity: 0.95 }); const flame = mesh(new THREE.SphereGeometry(0.02, 12, 8), flameM, 0, 0.17, 0, candle); flame.scale.set(1, 2.2, 1); flame.castShadow = false;
const flameGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xff9a3a, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); flameGlow.scale.set(0.14, 0.14, 1); flameGlow.position.y = 0.18; candle.add(flameGlow);
const candleLight = new THREE.PointLight(0xff8a2a, 0, 4, 1.6); candleLight.position.y = 0.25; candle.add(candleLight);

// ---------------- pedestal fan ----------------
const FAN = V(1.55, 0, -1.6); const fan = new THREE.Group(); fan.position.copy(FAN); scene.add(fan);
const fanM = std(0xf0f2f5, { roughness: 0.4 }), fanDark = std(0x2b2f36, { roughness: 0.4 });
mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.05, 28), fanM, 0, 0.025, 0, fan); mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.05, 10), fanM, 0, 0.55, 0, fan);
const dial = new THREE.Group(); dial.position.set(0, 0.9, 0.035); fan.add(dial); mesh(new THREE.BoxGeometry(0.09, 0.14, 0.05), fanM, 0, 0, -0.01, dial);
const knob = inked(new THREE.CylinderGeometry(0.025, 0.025, 0.025, 14), 0xd9413a, 0.08); knob.rotation.x = Math.PI / 2; knob.position.set(0, 0.02, 0.02); dial.add(knob);
const fanHead = new THREE.Group(); fanHead.position.set(0, 1.12, 0); fan.add(fanHead); mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 16), fanDark, 0, 0, -0.08, fanHead).rotation.x = Math.PI / 2;
const cageM = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, roughness: 0.3, metalness: 0.6 });
for (const zz of [0.0, 0.1]) mesh(new THREE.TorusGeometry(0.26, 0.006, 6, 40), cageM, 0, 0, zz, fanHead).castShadow = false;
for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const s = mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.26, 4), cageM, Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.1, fanHead); s.rotation.z = a + Math.PI / 2; s.castShadow = false; }
const blades = new THREE.Group(); blades.position.z = 0.05; fanHead.add(blades); for (let k = 0; k < 3; k++) { const b = mesh(new THREE.SphereGeometry(0.11, 12, 6), std(0x8fc4e8, { transparent: true, opacity: 0.9 }), 0, 0.12, 0, new THREE.Group()); b.scale.set(0.55, 1, 0.08); b.parent.rotation.z = (k / 3) * Math.PI * 2; blades.add(b.parent); }
mesh(new THREE.SphereGeometry(0.035, 12, 8), fanDark, 0, 0, 0.07, fanHead);
const blurDisc = new THREE.Mesh(new THREE.CircleGeometry(0.24, 32), new THREE.MeshBasicMaterial({ color: 0xbfe0f5, transparent: true, opacity: 0, depthWrite: false })); blurDisc.position.z = 0.055; fanHead.add(blurDisc);
fan.rotation.y = -0.95; // aims across the bed

// ---------------- chair with the red pajamas, curtains ----------------
const chair = new THREE.Group(); chair.position.set(-0.35, 0, 0.75); chair.rotation.y = -0.5; scene.add(chair);
box(0.44, 0.04, 0.42, woodM, 0, 0.45, 0, chair); for (const [x, z] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) box(0.035, 0.45, 0.035, woodM, x, 0.225, z, chair); box(0.44, 0.45, 0.035, woodM, 0, 0.7, -0.19, chair);
const pjFold = box(0.32, 0.07, 0.26, std(0xd8322c, { roughness: 0.9 }), 0, 0.5, 0.02, chair);
const curtainT = cvTex(64, 128, (g, w, h) => { g.fillStyle = "rgba(250,250,255,0.92)"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { g.fillStyle = "rgba(160,175,200,0.25)"; g.fillRect(x, 0, 3, h); } });
const curtains = [-1, 1].map((sx) => { const geo = new THREE.PlaneGeometry(0.5, 1.45, 10, 18); const m = mesh(geo, new THREE.MeshStandardMaterial({ map: curtainT, transparent: true, side: THREE.DoubleSide, roughness: 1, alphaTest: 0.05 }), WX + sx * (WW / 2 + 0.05), WY - 0.08, RZ0 + 0.09);
  m.userData.base = geo.attributes.position.array.slice(); m.userData.sx = sx; return m; });
box(WW + 1.2, 0.03, 0.03, std(0x2b2f36), WX, WY + 0.68, RZ0 + 0.09);
function setCurtains(t, wind = 0.15, inward = 0) { curtains.forEach((c) => { const p = c.geometry.attributes.position, b = c.userData.base;
  for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], hang = (0.725 - y) / 1.45; const w = Math.sin(t * 2.3 + y * 3 + c.userData.sx) * 0.05 * wind + Math.sin(x * 30 + t) * 0.015;
    p.setXYZ(i, x + Math.sin(t * 1.7 + y * 2) * 0.04 * wind * hang - c.userData.sx * 0.08 * inward * hang, y + 0.03 * inward * hang * hang, Math.sin(x * 26) * 0.035 + (w + inward * 0.45) * hang); }
  p.needsUpdate = true; c.geometry.computeVertexNormals(); }); }

// ---------------- one ink style for the room: outlines on furniture and props, soft contact shadows ----------------
const inkBack = new THREE.MeshBasicMaterial({ color: 0x1b1f26, side: THREE.BackSide });
const SKIP = new Set([wallM, floor.material, ceil.material, rug.material, night.material, hall.material, glassM, duvet.material]);
function inkOutline(root, w = 0.01) { const list = []; root.traverse((o) => { if (!o.isMesh || SKIP.has(o.material) || o.material.transparent || o.material.isMeshBasicMaterial || o.material.side === THREE.BackSide) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, sz = b.getSize(new THREE.Vector3());
  if (Math.min(sz.x, sz.y, sz.z) < 0.004) return; list.push([o, sz]); }); for (const [o, sz] of list) { const h = new THREE.Mesh(o.geometry, inkBack); h.scale.set(1 + 2 * w / sz.x, 1 + 2 * w / sz.y, 1 + 2 * w / sz.z); h.castShadow = false; h.receiveShadow = false; o.add(h); } }
inkOutline(scene, 0.008);
for (const [w, d, x, z] of [[1.7, 2.4, BX, (BED.z0 + BED.z1) / 2], [0.7, 0.6, NS.x, NS.z], [0.7, 0.7, -0.35, 0.75], [0.6, 0.6, FAN.x, FAN.z]]) { const b = blob(w, d); b.position.set(x, 0.004, z); scene.add(b); }
// crown moulding so the walls read finished
for (const [w, d, x, z] of [[RX1 - RX0, 0.06, 0, RZ0 + 0.03], [0.06, RZ1 - RZ0, RX0 + 0.03, (RZ0 + RZ1) / 2], [0.06, RZ1 - RZ0, RX1 - 0.03, (RZ0 + RZ1) / 2]]) box(w, 0.07, d, trimM, x, RH - 0.035, z);

// ---------------- cast ----------------
const heroShadow = blob(0.55, 0.4); scene.add(heroShadow);
const heroA = puppet({ shirt: "#24365e", pants: "#8b919b", hat: "tuft", shorts: true, pj: true }); scene.add(heroA);
const heroB = puppet({ shirt: "#d8322c", pants: "#d8322c", hat: "tuft", pj: true, buttons: true, long: true }); scene.add(heroB);
// the hero's head on the pillow (lying shots): same face and tuft, ears so the buzz has somewhere to go
const bedHead = new THREE.Group(); scene.add(bedHead); const bh = head3d({ r: 0.27 }); bedHead.add(bh);
for (const sx of [-1, 1]) { const ear = inked(new THREE.SphereGeometry(0.045, 14, 10), 0xffffff, 0.12); ear.scale.set(0.5, 1, 0.8); ear.position.set(sx * 0.27, 0, 0); bh.add(ear); }
for (const [x, z, rz, h] of [[-0.05, 0.02, 0.5, 0.11], [0.0, 0.0, -0.1, 0.14], [0.06, 0.02, -0.6, 0.1]]) { const c = inked(new THREE.ConeGeometry(0.035, h, 8), 0x3b2a1e, 0.12); c.position.set(x, 0.29, z); c.rotation.z = rz; bh.add(c); }
let bhFace = ""; function bedFace(expr, blink = 0) { const k = expr + blink; if (k !== bhFace) { bhFace = k; bh.userData.redraw(drawHead(expr, 0, blink)); } }
const bug = mosquito({ scale: 1 }); scene.add(bug); const swarm = [0, 1, 2].map(() => { const m = mosquito({ scale: 1 }); scene.add(m); return m; });

// ---------------- props in hands ----------------
const pillowProp = new THREE.Group(); { const p = mesh(new THREE.SphereGeometry(0.28, 24, 14), pillowM, 0, 0.2, 0, pillowProp); p.scale.set(0.6, 1, 0.3); const h = new THREE.Mesh(p.geometry, inkBack); h.scale.setScalar(1.05); p.add(h); }
const match = new THREE.Group(); { mesh(new THREE.BoxGeometry(0.006, 0.07, 0.006), std(0xe8c890), 0, 0.03, 0, match); mesh(new THREE.SphereGeometry(0.008, 8, 6), std(0xb03028), 0, 0.068, 0, match); const f = mesh(new THREE.SphereGeometry(0.012, 8, 6), flameM, 0, 0.085, 0, match); f.scale.set(1, 1.8, 1); f.castShadow = false; match.userData.f = f; }
const phoneProp = new THREE.Group(); { box(0.075, 0.15, 0.01, std(0x15171c, { roughness: 0.35 }), 0, 0.07, 0, phoneProp); const s = mesh(new THREE.PlaneGeometry(0.066, 0.135), new THREE.MeshBasicMaterial({ color: 0x9fd0ff }), 0, 0.07, 0.006, phoneProp); s.castShadow = false;
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0x7fb4ff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); gl.scale.set(0.3, 0.3, 1); gl.position.set(0, 0.07, 0.03); gl.material.opacity = 0.3; phoneProp.add(gl); }
const phoneGlowLight = new THREE.PointLight(0x8fc0ff, 0, 2.2, 1.5); phoneProp.add(phoneGlowLight); phoneGlowLight.position.set(0, 0.07, 0.25);
// the arm that reaches out of bed to switch the lamp off (shot 1)
const bedArm = new THREE.Group(); scene.add(bedArm); { const a = inked(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), 0x1b1f26, 0.05); a.position.y = 0.25; bedArm.add(a); const sl = inked(new THREE.CylinderGeometry(0.035, 0.03, 0.16, 10), 0x24365e, 0.06); sl.position.y = 0.06; bedArm.add(sl);
  const h = mesh(new THREE.SphereGeometry(0.03, 10, 8), std(0x1b1f26), 0, 0.5, 0, bedArm); }
const bump = mesh(new THREE.SphereGeometry(0.025, 12, 8), std(0xe0504a, { roughness: 0.5 })); bump.castShadow = false;

// ---------------- effects ----------------
const SP = (n, col, size, add = true) => { const pts = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)), new THREE.PointsMaterial({ map: softDot, color: col, size, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); pts.frustumCulled = false; scene.add(pts); pts.userData.s = Array.from({ length: n }, () => [R(), R(), R(), R()]); return pts; };
const motes = SP(90, 0xcfe0ff, 0.01); motes.material.opacity = 0.55;           // dust in the moonbeam
const plume = SP(90, 0x7ff0ff, 0.035);             // the breath plume she tracks
const smoke = SP(80, 0x9a948c, 0.22, false);      // citronella smoke
const heat = SP(40, 0xff9a40, 0.03);              // heat shimmer sparks over the flame
const airDots = SP(160, 0xffffff, 0.06);         // wind streamlines in the cross-section
const feathers = Array.from({ length: 22 }, () => { const f = mesh(new THREE.PlaneGeometry(0.05, 0.02), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide }), 0, 0, 0); f.castShadow = false; f.visible = false; return f; });
const streaks = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.008), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const shimmer = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.7, 6, 20), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); shimmer.userData.base = shimmer.geometry.attributes.position.array.slice(); scene.add(shimmer);
const pocket = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.215, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })); scene.add(pocket);
const puff = SP(20, 0xd8c8c0, 0.05, false);
const ALL_FX = [motes, plume, smoke, heat, airDots, shimmer, pocket, puff, ...feathers, ...streaks];


// ---------------- comic effects (owner 2026-12-19: "the effects don't show"): wind swooshes, impact stars, shockwave rings, sparks, pain lines ----------------
const starT = cvTex(256, 256, (g, w) => { g.lineJoin = "round"; g.beginPath(); for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, r = k % 2 ? 58 : 118 - (k % 4) * 6; g.lineTo(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); } g.closePath();
  g.fillStyle = "#ffd23f"; g.fill(); g.lineWidth = 10; g.strokeStyle = "#1b1f26"; g.stroke(); g.beginPath(); for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2 + 0.2, r = k % 2 ? 30 : 62; g.lineTo(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); } g.closePath(); g.fillStyle = "#fff8d8"; g.fill(); });
const ringT = cvTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, w * 0.3, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.75, "rgba(255,255,255,0.9)"); gr.addColorStop(0.85, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
const swooshT = cvTex(512, 128, (g, w, h) => { g.lineCap = "round"; for (let k = 0; k < 3; k++) { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.6, `rgba(255,255,255,${0.75 - k * 0.2})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.strokeStyle = gr; g.lineWidth = 14 - k * 4;
  g.beginPath(); g.moveTo(10, h * 0.5 + k * 14); g.bezierCurveTo(w * 0.35, h * 0.1 + k * 10, w * 0.65, h * 0.9 - k * 8, w - 10, h * 0.45 + k * 6); g.stroke(); } });
const painT = cvTex(128, 128, (g) => { g.strokeStyle = "#1b1f26"; g.lineCap = "round"; g.lineWidth = 9; for (const [x0, y0, x1, y1] of [[20, 70, 54, 56], [34, 34, 62, 44], [70, 18, 74, 46]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } });
const sparkT = cvTex(64, 64, (g) => { g.fillStyle = "#fff3a0"; g.beginPath(); g.moveTo(32, 2); g.quadraticCurveTo(36, 28, 62, 32); g.quadraticCurveTo(36, 36, 32, 62); g.quadraticCurveTo(28, 36, 2, 32); g.quadraticCurveTo(28, 28, 32, 2); g.fill(); g.strokeStyle = "#e08a1e"; g.lineWidth = 3; g.stroke(); });
const SPR = (map, n, add = false) => Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); s.renderOrder = 10; s.visible = false; scene.add(s); return s; });
const fxStar = SPR(starT, 2), fxRing = SPR(ringT, 3), fxSwoosh = SPR(swooshT, 18), fxPain = SPR(painT, 2), fxSpark = SPR(sparkT, 14), fxSwirl = SPR(swooshT, 12);
const FX_ALL = [...fxStar, ...fxRing, ...fxSwoosh, ...fxPain, ...fxSpark, ...fxSwirl];
const easeO = (x) => 1 - (1 - x) ** 3;
function starAt(i, p, age, size = 0.35) { const s = fxStar[i]; if (age < 0 || age > 0.32) return; s.visible = true; s.position.copy(p); const k = age / 0.32; s.scale.setScalar(size * (0.35 + 0.9 * easeO(Math.min(1, age / 0.08))) * (1 - 0.3 * k)); s.material.opacity = 1 - k * k; s.material.rotation = age * 3; }
function ringAt(i, p, age, size = 0.6, col = 0xffffff, life = 0.4) { const s = fxRing[i]; if (age < 0 || age > life) return; s.visible = true; s.position.copy(p); const k = age / life; s.scale.setScalar(size * (0.15 + easeO(k))); s.material.color.set(col); s.material.opacity = 0.85 * (1 - k); }
function sparksAt(p, age, r = 0.3, col = 0xffffff) { if (age < 0 || age > 0.45) return; const k = age / 0.45; fxSpark.forEach((s, i) => { const a = (i / fxSpark.length) * Math.PI * 2 + i * 0.37, rr = r * easeO(k) * (0.6 + 0.4 * ((i * 7) % 5) / 5);
  s.visible = true; s.position.copy(p).add(V(Math.cos(a) * rr, Math.sin(a) * rr * 0.9, 0.02)); s.scale.setScalar(0.05 * (1 - k) + 0.02); s.material.color.set(col); s.material.opacity = 1 - k; s.material.rotation = a; }); }
function painAt(i, p, age, flip = 1, life = 1.0) { const s = fxPain[i]; if (age < 0 || age > life) return; s.visible = true; s.position.copy(p); s.scale.set(0.2 * flip * (1 + 0.15 * Math.sin(age * 28)), 0.2 * (1 + 0.15 * Math.sin(age * 28)), 1); s.material.opacity = Math.min(1, (life - age) * 5); }
// wind: curved swooshes streaming along dir from origin, rotated to their direction on screen
function windFx(t, from, dir, n = 18, len = 2.4, spread = [0.5, 0.8], op = 0.85, speed = 1.3) { camera.updateMatrixWorld(); const d = dir.clone().normalize(), a0 = from.clone().project(camera), a1 = from.clone().add(d).project(camera), ang = Math.atan2((a1.y - a0.y) * 1920, (a1.x - a0.x) * 1080);
  fxSwoosh.forEach((s, i) => { if (i >= n) return; const r = rng(300 + i), u = (r() + t * speed * (0.8 + r() * 0.4)) % 1; s.visible = true;
    s.position.copy(from).add(d.clone().multiplyScalar(u * len)).add(V(0, (r() - 0.5) * spread[0], (r() - 0.5) * spread[1])); s.scale.set(0.55 + r() * 0.4, 0.14, 1); s.material.rotation = ang; s.material.opacity = op * Math.sin(u * Math.PI); }); }
const rflashEl = document.getElementById("rflash");
// swirling wind ribbons around a point (in the camera's plane), for knockbacks
function swirlFx(t, c, rad = 0.25, op = 0.9, n = 12, spin = 7) { camera.updateMatrixWorld(); const rt = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  fxSwirl.forEach((s, i) => { if (i >= n) return; const a = (i / n) * Math.PI * 2 + t * spin, rr = rad * (0.75 + 0.35 * ((i * 5) % 3) / 2); s.visible = true; s.position.copy(c).add(rt.clone().multiplyScalar(Math.cos(a) * rr)).add(up.clone().multiplyScalar(Math.sin(a) * rr * 0.75));
    s.scale.set(rr * 1.3, rr * 0.3, 1); s.material.rotation = a + Math.PI / 2; s.material.opacity = op * (0.55 + 0.45 * Math.sin(a * 2 + i)); }); }
// feather and debris burst: radial spray, drag, slow fall, tumbling
function featherBurst(o, age, power = 1) { if (age < 0) return; feathers.forEach((f, i) => { const r = rng(80 + i), th = r() * Math.PI * 2, ph = r() * 1.2 + 0.2, sp = (0.5 + r() * 0.6) * power, d = sp * (1 - Math.exp(-age * 7)) / 1.0;
  f.visible = age < 2.2; f.position.set(o.x + Math.cos(th) * Math.cos(ph) * d + Math.sin(age * 3 + i) * 0.03 * age, o.y + Math.sin(ph) * d * 0.8 - 0.1 * age * age, o.z + Math.sin(th) * Math.cos(ph) * d * 0.7); f.rotation.set(age * (4 + i % 5), age * 3 + i, Math.sin(age * 6 + i) * 1.2); }); }
// hit-stop: freeze the action for a few frames at an impact (lt units); spring: damped wobble for recoils and settles
const hstop = (L, at, frames, D) => { const h = frames / 30 / (D / 2); return L < at ? L : L < at + h ? at : L - h; };
const spring = (a) => (a < 0 ? 0 : Math.exp(-5 * a) * Math.sin(16 * a));

post(st, { bloom: 0.45, bloomThreshold: 0.93, dof: { focus: 2, aperture: 0.001, maxblur: 0.009 }, ao: false });

// ---------------- lighting states ----------------
const ceilLight = new THREE.PointLight(0xffffff, 0, 9, 1.0); ceilLight.position.set(0, RH - 0.25, -0.2); scene.add(ceilLight);
const hallSpot = new THREE.SpotLight(0xffe2b0, 0, 7, 0.45, 0.6, 1.2); hallSpot.position.set(RX1 - 0.1, 1.9, (DOOR.z0 + DOOR.z1) / 2 - 0.1); hallSpot.target.position.set(0.2, 0.8, -1.0); scene.add(hallSpot, hallSpot.target);
const camFill = new THREE.PointLight(0xffffff, 0, 0, 0); scene.add(camFill);
const moonFill = new THREE.PointLight(0x7a9cff, 0, 4, 1.5); moonFill.position.set(WX, 1.6, RZ0 + 0.6); scene.add(moonFill);
const L = {
  LAMP:  { moon: 0.9, hs: 0x2a3a66, hg: 0x0e1018, hi: 0.35, lamp: 2.4, exp: 1.0, fill: [0xffc08a, 0.55] },
  BLUE:  { moon: 2.2, hs: 0x3a4f8c, hg: 0x0c1020, hi: 0.55, mf: 1.2, exp: 1.05, fill: [0x9fb4ff, 0.75] },
  RIM:   { moon: 1.5, hs: 0x34487e, hg: 0x0c1020, hi: 0.5, mf: 0.9, hall: 11, exp: 1.05, fill: [0xa8bcff, 0.7] },
  WHITE: { moon: 0.2, hs: 0xffffff, hg: 0xcfd3da, hi: 0.95, ceil: 3.2, exp: 0.98, fill: [0xffffff, 0.35] },
  AMBER: { moon: 0.3, hs: 0x5a3418, hg: 0x1a0c06, hi: 0.45, lamp: 1.3, exp: 1.02, fill: [0xffb878, 0.7] },
  NIGHT: { moon: 1.4, hs: 0x24345e, hg: 0x080a12, hi: 0.35, mf: 0.6, exp: 1.0, fill: [0x8fa8ff, 0.65] },
  PHONE: { moon: 0.35, hs: 0x101830, hg: 0x05060a, hi: 0.12, phone: 0.9, exp: 1.0, fill: [0x7fa8ff, 0.3] },
};
function setLight(name, t) { const s = L[name]; st.setSun([0.8, 0.55, -0.55], { color: 0x8fa8ff, intensity: s.moon }); camFill.color.set(s.fill[0]); camFill.intensity = s.fill[1]; hemi.color.set(s.hs); hemi.groundColor.set(s.hg); hemi.intensity = s.hi;
  lampLight.intensity = s.lamp || 0; shadeM.emissiveIntensity = s.lamp ? 0.9 : 0; ceilLight.intensity = s.ceil || 0; ceilLamp.children[0].material.emissiveIntensity = s.ceil ? 1.6 : 0.05;
  hallSpot.intensity = s.hall || 0; hall.material.color.set(s.hall ? 0xffd9a0 : 0x3a3020); moonFill.intensity = s.mf || 0; phoneGlowLight.intensity = s.phone || 0; renderer.toneMappingExposure = s.exp; if (st.bloom) st.bloom.strength = name === "AMBER" ? 0.25 : name === "WHITE" ? 0.3 : 0.45; }

// ---------------- camera + acting helpers ----------------
let aperture = 0.001; const G = { tgt: null, focus: null };
function look(pos, tgt, fov, focusAt) { G.tgt = tgt.clone(); G.focus = (focusAt || tgt).clone(); camera.position.copy(pos); camera.lookAt(tgt); camera.fov = fov; camera.near = Math.max(0.01, Math.min(0.15, pos.distanceTo(tgt) * 0.05)); camera.updateProjectionMatrix();
  if (st.dof) { st.dof.uniforms.focus.value = camera.position.distanceTo(focusAt || tgt); st.dof.uniforms.aperture.value = aperture; } }
const move = (p0, p1, t0, t1, k, e = ease.inOut) => [lerpV(p0, p1, e(k)), lerpV(t0, t1, e(k))];
const blinkAt = (t, seed) => ((t + seed * 1.37) % 3.1 < 0.12 ? 1 : 0);
function heroAt(h, x, z, pose, expr, t, o = {}) { h.visible = true; h.position.set(x, o.y || 0, z); h.rotation.set(0, 0, 0); setPuppet(h, { pose, expr, blink: o.noBlink ? 0 : blinkAt(t, 1), breathe: t, look: o.look ?? 0, blend: o.blend, over: o.over });
  const d = h.userData, m = o.still ? 0.3 : 1; d.head.rotation.z += Math.sin(t * 1.9) * 0.05 * m; d.headCard.position.y = 0.25 + Math.abs(Math.sin(t * 3.1)) * 0.008 * m; d.hips.rotation.z += Math.sin(t * 1.3) * 0.02 * m;
  d.arms.forEach((a, i) => { a.sh.rotation.z += Math.sin(t * 2.2 + i * 1.7) * 0.05 * m; a.el.rotation.z += Math.sin(t * 2.6 + i) * 0.04 * m; });
  if (!o.y) { heroShadow.visible = true; heroShadow.position.set(x, 0.005, z); } return h; }
function bugAt(m, pos, expr, t, o = {}) { m.visible = true; const j = o.still ? 0 : o.flap === "slow" ? 0.2 : o.flap === "fold" ? 0.3 : 1; m.position.copy(pos).add(V((Math.sin(t * 7.1) * 0.01 + Math.sin(t * 15.7) * 0.003) * j, (Math.sin(t * 9.3) * 0.009 + Math.sin(t * 19.1) * 0.003) * j, Math.sin(t * 6.2) * 0.006 * j)); m.scale.setScalar((o.s || 1) * 2.3); m.scale.x *= o.sx || 1; m.scale.y *= o.sy || 1; setMosquito(m, { expr, t, flap: o.flap || "blur", facing: o.facing ?? 1, legs: o.legs || 0, roll: o.roll || 0, blink: o.blink ? blinkAt(t, 3) : 0, glow: o.glow || 0 }); return m; }
// landOn: the library landing on any spot. spot = where her feet touch; a0..a1 = approach (lt); returns true once she has touched down
function landOn(m, spot, from, lt, a0, a1, t, expr, o = {}) { const a = clamp((lt - a0) / (a1 - a0)), touched = lt >= a1, FOOT = 0.086;
  const sq = Math.sin(Math.PI * clamp((lt - a1) / 0.2)), bounce = 0.012 * Math.sin(Math.PI * clamp((lt - a1 - 0.15) / 0.25));
  const pos = touched ? spot.clone().add(V(0, FOOT + bounce, 0)) : lerpV(from, spot.clone().add(V(0, FOOT, 0)), ease.out(a)).add(V(0, 0.06 * Math.sin(Math.PI * a), 0));
  bugAt(m, pos, touched ? (o.landed || expr) : expr, touched ? t * 2.5 : t, { facing: o.facing ?? -1, still: touched, flap: !touched ? "blur" : lt < a1 + 0.3 ? "slow" : "fold", roll: touched ? (o.roll || 0) : -0.25 * (1 - a), sy: 1 - 0.16 * sq, sx: 1 + 0.08 * sq });
  return touched; }
function hold(h, obj, side, pos = [0, 0, 0], rot = [0, 0, 0]) { h.userData.hold(obj, side); obj.position.set(...pos); obj.rotation.set(...rot); obj.visible = true; }
const HEAD_PILLOW = V(BX + 0.02, BED.top + 0.24, BED.z0 + 0.42);
function lying(expr, t, o = {}) { bedHead.visible = true; bedHead.position.copy(HEAD_PILLOW); bedHead.rotation.set(-Math.PI / 2 + 0.55, o.turn || 0, 0); bedFace(expr, o.noBlink ? 0 : blinkAt(t, 2)); }
const HELD = [pillowProp, match, phoneProp];
const ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9];
// particles
function setPts(pts, fn) { const a = pts.geometry.attributes.position; pts.userData.s.forEach((s, i) => { const v = fn(s, i); a.setXYZ(i, v.x, v.y, v.z); }); a.needsUpdate = true; pts.visible = true; }
const PLUME_PATH = new THREE.CatmullRomCurve3([V(BX + 0.25, BED.top + 0.25, BED.z0 + 0.65), V(BX + 0.7, 1.1, -1.2), V(0.2, 1.5, -0.6), V(1.2, 1.7, 0.4), V(2.0, 1.9, 1.3)]);
function plumeFx(t, upto = 1, op = 0.55) { setPts(plume, (s, i) => { const u = ((s[0] + t * 0.08) % 1) * upto; const p = PLUME_PATH.getPoint(u); return p.add(V((s[1] - 0.5) * 0.12 * (1 + u * 3), (s[2] - 0.5) * 0.1 * (1 + u * 3) + Math.sin(t * 2 + s[3] * 9) * 0.02, (s[3] - 0.5) * 0.12 * (1 + u * 3))); }); plume.material.opacity = op; }
function motesFx(t, c = V(-0.8, 1.0, -1.3), size = 1.6) { setPts(motes, (s) => V(c.x + (s[0] - 0.5) * size + Math.sin(t * 0.4 + s[3] * 6) * 0.05, c.y + (s[1] - 0.5) * size + Math.sin(t * 0.3 + s[2] * 6) * 0.04, c.z + (s[2] - 0.5) * size)); }
function smokeFx(t, base, amount = 1, spread = 1) { setPts(smoke, (s) => { const u = (s[0] + t * 0.18) % 1; return V(base.x + (s[1] - 0.5) * 0.15 * (1 + u * 6) * spread + Math.sin(t + s[3] * 8) * 0.06 * u, base.y + u * 1.6 * amount, base.z + (s[2] - 0.5) * 0.15 * (1 + u * 6) * spread); }); smoke.material.opacity = 0.35 * amount; smoke.material.size = 0.18 + 0.1 * amount; }
function streakFx(t, from, dir, n = 10, len = 2.2, op = 0.5) { const q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), dir.clone().normalize()); streaks.forEach((s, i) => { if (i >= n) return; s.visible = true; const r = rng(40 + i), u = (r() + t * 1.6) % 1;
  s.position.copy(from).add(dir.clone().normalize().multiplyScalar(u * len)).add(V((r() - 0.5) * 0.3, (r() - 0.5) * 0.7, (r() - 0.5) * 0.9)); s.quaternion.copy(q); s.material.opacity = op * Math.sin(u * Math.PI); }); }
function featherFx(t, o, age) { feathers.forEach((f, i) => { const r = rng(60 + i); f.visible = age > 0; const a = Math.max(0, age); f.position.set(o.x + (r() - 0.5) * 0.5 * Math.min(1, a * 3), o.y + 0.15 * Math.min(1, a * 4) - a * 0.18 + Math.sin(a * 4 + i) * 0.03, o.z + (r() - 0.5) * 0.4 * Math.min(1, a * 3)); f.rotation.set(a * 3 + i, a * 2, Math.sin(a * 5 + i)); }); }
function puffFx(o, age) { if (age < 0 || age > 0.6) return; setPts(puff, (s) => V(o.x + (s[0] - 0.5) * 0.2 * age * 3, o.y + (s[1] - 0.3) * 0.12 * age * 3, o.z + (s[2] - 0.5) * 0.2 * age * 3)); puff.material.opacity = 0.8 * (1 - age / 0.6); }
let HIT = null; const hit = (at, amp, flash = 0) => { HIT = { at, amp, flash }; };
const flashEl = document.getElementById("flash"), povEl = document.getElementById("pov"), retEl = document.getElementById("ret");

// ---------------- "She's on your slipper" (2026-12-24): slipper, lump, slipper print ----------------
fan.visible = false; chair.visible = false; candle.visible = false;
const keyWarm = new THREE.PointLight(0xffd2a0, 0, 5, 1.2); scene.add(keyWarm);
Object.assign(L.BLUE, { hs: 0x44589a, hi: 0.7, exp: 1.18, fill: [0xb8c6ff, 0.95] }); Object.assign(L.WHITE, { hs: 0xfff4e4, hi: 0.8, ceil: 2.6, exp: 1.0, fill: [0xfff2e0, 0.45] });
const slipper = new THREE.Group(); scene.add(slipper); { const sole = inked(new THREE.CapsuleGeometry(0.085, 0.2, 8, 24), 0x2f7fe0, 0.07); sole.scale.set(1, 1, 0.24); slipper.add(sole);
  const pad = new THREE.Mesh(new THREE.CapsuleGeometry(0.066, 0.19, 8, 24), std(0x9cc8ff)); pad.scale.set(1, 1, 0.24); pad.position.z = 0.0065; slipper.add(pad);
  const strap = inked(new THREE.TorusGeometry(0.082, 0.026, 10, 24, Math.PI), 0xffc928, 0.12); strap.rotation.x = Math.PI / 2; strap.position.set(0, 0.075, 0.0); strap.scale.set(1, 0.8, 1.7); slipper.add(strap); slipper.scale.setScalar(1.35); }
const hc = heroA.userData.headCard; const lump = inked(new THREE.SphereGeometry(0.042, 18, 12), 0xff6a5e, 0.12); lump.position.set(-0.115, 0.165, 0.185); hc.add(lump);
const printT = cvTex(128, 256, (g, w, h) => { g.fillStyle = "rgba(235,60,50,0.6)"; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.44, h * 0.48, 0, 0, 7); g.fill(); g.globalCompositeOperation = "destination-out"; g.strokeStyle = "rgba(0,0,0,0.75)"; g.lineWidth = 9; for (let y = 10; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w / 2, y + 12); g.lineTo(w, y); g.stroke(); } });
const print = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.37), new THREE.MeshBasicMaterial({ map: printT, transparent: true, depthWrite: false })); print.position.set(0.05, -0.01, 0.285); print.rotation.z = -0.35; hc.add(print);
const RT = () => new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), FW = () => new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 2);
// face the camera now (positions below depend on it), then read points on the hero
function settle(h) { camera.updateMatrixWorld(); h.userData.faceCam(camera); h.updateMatrixWorld(true); return h; }
const facePt = (h, x = 0, y = 0) => h.userData.headCard.localToWorld(V(x, y, Math.sqrt(Math.max(0.01, 0.0745 - x * x - y * y))));
// the slipper sits in a hand but keeps its own angle: ang = tilt on screen, flip = 0 strap side to us, PI = the side he can't see
function slipIn(h, side, ang = 0, flip = 0, sq = 0) { const p = h.userData.arms[side].hand.getWorldPosition(V(0, 0, 0)); slipper.visible = true; const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), h.rotation.y).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), ang)); const up = V(0, 1, 0).applyQuaternion(q), out = V(0, 0, 1).applyQuaternion(q);
  slipper.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), flip)); slipper.position.copy(p).add(up.clone().multiplyScalar(0.15)).add(out.clone().multiplyScalar(0.07)); slipper.scale.set(1.35 * (1 + 0.35 * sq), 1.35 * (1 - 0.2 * sq), 1.35); return { p: slipper.position.clone(), up, out, rt: V(1, 0, 0).applyQuaternion(q) }; }
const shake = (t, a, f = 40) => a * Math.sin(t * f);
const LAND = V(0, 0.086, 0), BEDX = BX + 0.05, BEDZ = BED.z0 + 0.52;
function sit(pose, expr, t, over, o = {}) { setDuvet({ top: BED.z0 + 0.8, body: 1, sit: 1, t }); const h = heroAt(heroA, BEDX, BEDZ, pose, expr, t, { noBlink: true, still: true, over, y: -0.05 }); h.userData.head.rotation.z += o.tilt || 0; return h; }
const BEDCAM = (k) => [V(-1.2, 1.5, lerp(0.42, 0.22, k)), V(-1.37, 1.36, BEDZ)];
function world(idx, t) {
  [heroA, heroB, bedHead, bug, ...swarm, bedArm, bump, candle, heroShadow, slipper, ...FX_ALL].forEach((o) => (o.visible = false)); ALL_FX.forEach((o) => (o.visible = false)); HELD.forEach((o) => { o.visible = false; scene.add(o); });
  setLight(idx === 0 ? "BLUE" : "WHITE", t); swToggle.position.y = SW.y + 0.012; keyWarm.intensity = idx === 0 ? 0.9 : 0; keyWarm.position.set(-0.6, 1.7, 0.1); print.visible = idx >= 7; lump.scale.setScalar(1); hc.rotation.y = 0;
  lamp.rotation.set(0, 0, 0); phone.position.set(NS.x + 0.12, 0.56, NS.z + 0.08); phone.rotation.set(0, 0.3, 0); phone.visible = true; phoneLight.intensity = 0; pjFold.visible = false; setDuvet({ top: BED.z0 + 0.95, body: 0, t }); setCurtains(t, 0.35, 0);
}
const SHOTS = T.shots;
function draw(t) {
  let si = SHOTS.findIndex((x) => t < x[2]); if (si < 0) si = SHOTS.length - 1; const [n, a0, b0] = SHOTS[si], D = b0 - a0, idx = ORDER.indexOf(n);
  const lt = clamp((t - a0) / D) * 2, k = clamp(lt / 2), kio = ease.inOut(k), S = lt * D / 2; // S = seconds into the shot: actions below run on real seconds
  HIT = null; world(idx, t); aperture = 0.0008; let fs = [-0.6, 0.9, -1.0], fr = 2.0, pov = 0, ret = null, rfl = 0, flash = 0; const age = (s) => S - s, sg = (a, b) => seg(S, a, b), bang = (s, amp, fl = 0) => { if (S >= s) HIT = { s, amp, fl }; };
  switch (n) {
    case 1: { // FRAME 0 IS THE SLAP: his own hand flattens his cheek, stars; she slips out, circles, and he slaps the other cheek too
      const S2 = 1.42, a1 = spring(age(-0.04)), rel = ease.inOut(sg(0.45, 0.8)), w2 = ease.out(sg(1.1, 1.32)), h2 = ease.in(sg(1.32, S2)), a2 = spring(age(S2)), slap2 = S >= S2;
      const over = { front: 0.56, r: [lerp(-0.02, 0.05, rel), lerp(0.24, -0.3, rel)], l: [lerp(lerp(-0.05, -0.42, w2), 0.02, h2), lerp(lerp(-0.35, 0.22, w2), 0.24, h2)] };
      const [p, g] = BEDCAM(k); look(p, g, 46, V(BEDX, 1.4, BEDZ + 0.2)); const h = settle(sit("stand", S < 0.5 ? "squeeze" : S < 1.1 ? "frown" : S < S2 ? "focus" : S < S2 + 0.35 ? "squeeze" : "weary", t, over, { tilt: 0.16 * (1 - sg(0.1, 0.6)) - 0.2 * (slap2 ? 1 - 0.6 * sg(S2 + 0.1, S2 + 0.6) : 0) }));
      const sq = S < S2 ? Math.max(0, 1 - S * 4) : Math.max(0, 1 - age(S2) * 4); h.userData.head.scale.set(1 - 0.2 * sq + 0.08 * (S < S2 ? a1 : a2), 1 + 0.14 * sq, 1);
      const c1 = facePt(h, 0.17, -0.06), c2 = facePt(h, -0.17, -0.06); starAt(0, c1.clone().add(V(0.14, 0.12, 0.1)), S + 0.07, 0.4); ringAt(0, c1, S + 0.06, 0.6); sparksAt(c1, S + 0.05, 0.4, 0xfff0b0); painAt(0, c1.clone().add(V(0.2, 0.3, 0)), S + 0.02, 1, 0.8);
      starAt(1, c2.clone().add(V(-0.12, 0.12, 0.1)), age(S2), 0.4); ringAt(1, c2, age(S2), 0.6); painAt(1, c2.clone().add(V(-0.2, 0.3, 0)), age(S2 + 0.02), -1, 0.8);
      const u = ease.inOut(sg(0, 1.38)), th = lerp(0.25, Math.PI * 1.08, u), ctr = facePt(h, 0, 0.02), esc = ease.out(sg(S2 - 0.06, S2 + 0.5)); const pos = ctr.clone().add(V(Math.cos(th) * (0.3 - 0.1 * Math.sin(Math.min(Math.PI, th))) * (th > 1.6 ? 0.72 : 1), Math.sin(th) * 0.17 + 0.03, 0.3 + 0.1 * Math.sin(th))).add(V(0.16 * esc, 0.34 * esc, 0.1 * esc)); bugAt(bug, pos, S < 0.4 ? "wow" : "smug", t, { facing: S < S2 ? -1 : 1, s: 1.15, roll: 0.25 * Math.cos(th) });
      if (S >= S2) bang(S2, 0.02, 0.15); else bang(-0.03, 0.022, 0); fs = [BX, 1, -1.4]; fr = 1.5; break; }
    case 2: { // he smacks the switch: white light, she bolts down past his slipper hand, he whips up the slipper... nothing
      const on = S > 0.38, tap = ease.in(sg(0.15, 0.36)), up = backOut(sg(0.75, 1.0)), scan = Math.sin(Math.max(0, S - 0.95) * 6); if (!on) { setLight("BLUE", t); swToggle.position.y = SW.y - 0.012; }
      const c = V(SW.x - 0.74, 1.26, SW.z - 0.05); look(c.clone().add(V(lerp(-0.75, -0.62, kio), 0.12, lerp(2.15, 1.95, kio))), c, 50, c); const h = settle(heroAt(heroA, SW.x - 0.62, SW.z - 0.1, "stand", !on ? "frown" : S < 0.8 ? "focus" : "disbelief", t, { noBlink: true, look: on ? 0.8 * scan : 0, over: { front: 0.4, r: [lerp(0.2, 0.4, tap), lerp(-0.1, 0.08, tap)], l: [lerp(-0.08, -0.24, up), lerp(-0.4, 0.16, up)] } })); hc.rotation.y = on ? 0.45 * scan * sg(0.95, 1.2) : 0; const sl = slipIn(h, 0, lerp(2.6, 0.15, up) + 0.1 * scan);
      const f = facePt(h, 0.02, 0.0), bolt = ease.in(sg(0.38, 0.62)); if (bolt < 1) bugAt(bug, lerpV(f.clone().add(V(-0.12 + 0.05 * Math.sin(t * 5), 0.06, 0.32)), sl.p.clone().add(V(0, 0.02, -0.05)), bolt), on ? "wow" : "smug", t, { facing: -1, s: lerp(1.15, 0.5, bolt), sx: 1 + 0.8 * Math.sin(Math.PI * bolt), sy: 1 - 0.3 * Math.sin(Math.PI * bolt) });
      if (on && S < 0.7) windFx(t, f.clone().add(V(-0.05, 0.05, 0.25)), sl.p.clone().sub(f), 6, 0.5, [0.1, 0.1], 0.8, 2.5); if (on) flash = Math.max(0, 1 - age(0.38) / 0.18) * 0.75; bang(0.38, 0.012); fs = [1.5, 1, 0.4]; fr = 1.4; break; }
    case 3: { // frantic search in three smash cuts. Look closely: her legs peek over the slipper every time
      const part = S < D * 0.3 ? 0 : S < D * 0.62 ? 1 : 2, st0 = [0, D * 0.3, D * 0.62][part], s = S - st0, zoom = ease.out(clamp(s / 0.9)); let h, sl;
      if (part === 0) { const w = ease.out(clamp(s / 0.28)), hit1 = ease.in(clamp((s - 0.28) / 0.1)); look(V(0.95, 1.4, lerp(0.75, 0.55, zoom)), V(1.36, 1.3, -1.8), 50, V(1.3, 1.3, -1.7)); h = settle(heroAt(heroA, 1.05, -1.62, "stand", "shout", t, { noBlink: true, over: { front: 0.3, r: [lerp(lerp(0.1, 0.12, w), 0.4, hit1), lerp(lerp(-0.2, 0.42, w), 0.14, hit1)], l: [-0.12, -0.3], lean: 0.08 * w - 0.16 * hit1 } })); sl = slipIn(h, 1, lerp(0.35, -0.85, hit1), 0, Math.max(0, 1 - Math.max(0, s - 0.38) * 6) * hit1); const w0 = sl.p.clone().add(sl.up.clone().multiplyScalar(0.12)); ringAt(0, w0, s - 0.38, 0.7); starAt(0, w0.clone().add(V(0.1, 0.12, 0.05)), s - 0.38, 0.34); if (s > 0.38) HIT = { s: st0 + 0.38, amp: 0.016, fl: 0 }; }
      if (part === 1) { const y = backOut(clamp((s - 0.12) / 0.2)); look(V(lerp(0.95, 0.85, zoom), 1.45, lerp(0.45, 0.25, zoom)), V(WX + 0.08, 1.35, RZ0), 50, V(WX, 1.4, RZ0 + 0.4)); setCurtains(t + 3 * y, 0.6 + 3 * y, 1.5 * y); h = settle(heroAt(heroA, WX - 0.02, RZ0 + 0.52, "stand", "disbelief", t, { noBlink: true, look: Math.sin(s * 16), over: { front: 0.3, l: [lerp(-0.1, -0.44, y), lerp(0.1, 0.16, y)], r: [0.24, 0.28 + 0.02 * Math.sin(t * 20)] } })); hc.rotation.y = 0.5 * Math.sin(s * 9); sl = slipIn(h, 1, -0.2 + 0.1 * Math.sin(t * 9)); if (s > 0.15) HIT = { s: st0 + 0.15, amp: 0.01, fl: 0 }; }
      if (part === 2) { const d = backOut(clamp(s / 0.3)); look(V(lerp(0.55, 0.42, zoom), 1.0, lerp(1.95, 1.7, zoom)), V(-0.5, 0.62, -0.5), 50, V(-0.45, 0.6, -0.35)); setDuvet({ top: BED.z0 + 0.95, body: 0, lift: 0.5 * d, ripple: 1, t }); h = settle(heroAt(heroA, -0.3, -0.35, "kneel", "dread", t, { noBlink: true, look: -0.9 + 0.5 * Math.sin(s * 10), over: { lean: lerp(0.06, -0.75, d), r: [0.3, 0.12], l: [-0.22, -0.28], hipY: -0.3 } })); h.position.y = -0.08 * d; h.updateMatrixWorld(true); sl = slipIn(h, 1, -0.35 + 0.12 * Math.sin(t * 14)); if (s > 0.2) HIT = { s: st0 + 0.2, amp: 0.01, fl: 0 }; }
      bugAt(bug, sl.p.clone().add(sl.up.clone().multiplyScalar(0.13)).add(sl.out.clone().multiplyScalar(-0.05)), "smug", t, { still: true, flap: "fold", facing: part === 1 ? 1 : -1, s: 0.8, roll: 0.1 }); fs = part === 0 ? [1.1, 1, -1.5] : part === 1 ? [WX, 1.2, -1.7] : [-0.4, 0.5, -0.5]; fr = 1.6; break; }
    case 4: { // RELOOP: he stands puzzled, scratching his head with the slipper; the camera drifts past his face to it, and it starts to turn
      const scr = Math.sin(t * 15) * (1 - sg(0.9, 1.2)), turn = ease.inOut(sg(D - 0.5, D)); const pz = V(0.15, 0, -0.35); const face = V(0.15, 1.45, -0.35), kk = ease.inOut(sg(0.45, D)), cam4 = (sp) => look(lerpV(face.clone().add(V(0.12, 0.08, 2.0)), sp.clone().add(V(-0.05, 0.02, 0.95)), kk), lerpV(face.clone().add(V(0.14, 0.06, 0)), sp.clone().add(V(-0.05, 0, 0)), kk), 46, lerpV(face, sp, kk)); cam4(V(0.55, 1.62, -0.05));
      let h = settle(heroAt(heroA, pz.x, pz.z, "stand", "worried", t, { noBlink: true, look: Math.sin(S * 3), over: { front: 0.45, r: [0.17 + 0.02 * scr, 0.33], l: [0.0, -0.2], head: 0.08 } })); let sl = slipIn(h, 1, -0.12 + 0.1 * scr, Math.PI * turn); cam4(sl.p); settle(h); sl = slipIn(h, 1, -0.12 + 0.1 * scr, Math.PI * turn); bugAt(bug, sl.p.clone().add(sl.up.clone().multiplyScalar(lerp(0.13, 0.0, turn))).add(sl.out.clone().multiplyScalar(lerp(-0.06, 0.1, turn))), "smug", t, { still: true, flap: "fold", facing: -1, s: 0.9 }); fs = [0.3, 1.2, -0.3]; fr = 1.4; break; }
    case 5: { // REVEAL: she is surfing on the slipper while he swings it around looking for her
      const a = S * 2 * Math.PI * 0.8, sx = Math.sin(a), H5 = V(0.15 + 0.06 * sx, 0, -0.35); const cam5 = (sp) => { const c = lerpV(V(0.15, 1.5, -0.2), V(sp.x, lerp(1.62, sp.y, 0.5), -0.1), 0.66); look(c.clone().add(V(-0.02, 0.04, lerp(1.85, 1.7, kio))), c, 48, sp); }; cam5(V(0.5, 1.62, 0));
      const h = settle(heroAt(heroA, H5.x, H5.z, "stand", "shout", t, { noBlink: true, look: sx, over: { front: 0.56, r: [0.22 + 0.06 * sx, 0.2 + 0.06 * Math.cos(a)], l: [-0.3, 0.0 - 0.1 * sx], lean: 0.08 * sx } })); hc.rotation.y = -0.5 * sx; const ang = -0.1 - 0.55 * Math.cos(a), sl0 = slipIn(h, 1, ang, Math.PI); cam5(sl0.p); settle(h); const sl = slipIn(h, 1, ang, Math.PI);
      const pop = backOut(sg(0, 0.25)); bugAt(bug, sl.p.clone().add(sl.out.clone().multiplyScalar(0.09)).add(sl.up.clone().multiplyScalar(0.05)).add(V(0, 0.05, 0)), "happy", t, { still: true, flap: "slow", facing: Math.cos(a) > 0 ? 1 : -1, s: 1.25 * pop, roll: -0.35 * Math.cos(a) }); windFx(t, sl.p.clone().add(V(-0.3 * Math.sign(Math.cos(a)), 0.02, 0.05)), V(-Math.sign(Math.cos(a)), 0.1, 0), 8, 0.7, [0.35, 0.1], 0.65 * Math.abs(Math.cos(a)), 2.2);
      ringAt(0, sl.p.clone().add(sl.out.clone().multiplyScalar(0.08)), S, 0.7, 0xffe14a, 0.45); sparksAt(sl.p.clone().add(sl.out.clone().multiplyScalar(0.12)), S, 0.35, 0xffe14a); fs = [0.3, 1.3, -0.3]; fr = 1.4; bang(0.02, 0.008); break; }
    case 6: { // RELOOP: she hops off the slipper and lands right on his nose; he freezes, eyes cross, sweat
      const L6 = 1.15, landed = S > L6, H6 = V(0.15, 0, -0.35); const c = V(0.2, 1.46, -0.1), z = ease.inOut(sg(L6 - 0.1, D)); look(c.clone().add(V(0.05, 0.05, lerp(1.95, 1.2, z))), c.clone().add(V(lerp(0.13, -0.03, z), 0, 0)), 46, c);
      const h = settle(heroAt(heroA, H6.x, H6.z, "stand", !landed ? "worried" : S < L6 + 0.2 ? "disbelief" : "crossed", t, { noBlink: true, still: landed, over: { front: 0.5, r: [lerp(0.24, 0.3, z), lerp(0.24, 0.12, z)], l: [-0.1, -0.35] } })); if (landed) h.position.x += shake(t, 0.004, 60); h.updateMatrixWorld(true); const sl = slipIn(h, 1, -0.15, Math.PI); const from = sl.p.clone().add(sl.out.clone().multiplyScalar(0.09)).add(sl.up.clone().multiplyScalar(0.05)).add(V(0, 0.05, 0)).sub(LAND), nose = facePt(h, 0, -0.045).add(FW().multiplyScalar(0.02));
      landOn(bug, nose, from.clone().add(LAND), S, 0.45, L6, t, "manic", { landed: "smug", facing: -1 }); if (S < 0.45) bugAt(bug, from.clone().add(LAND), "smug", t, { still: true, flap: "fold", facing: -1, s: 1.25 }); else bug.scale.multiplyScalar(lerp(1.25, 1.0, sg(0.45, L6))); ringAt(0, nose, age(L6), 0.4); if (landed) painAt(0, facePt(h, 0.16, 0.2).add(V(0.1, 0.12, 0.05)), age(L6 + 0.1), 1, 3); bang(L6, 0.008); fs = [0.2, 1.3, -0.3]; fr = 1.3; break; }
    case 7: { // standoff: the slipper rises beside his face, trembling; crosshair locks on his own nose
      const c = V(0.2, 1.47, -0.1); look(c.clone().add(V(0.04, 0.02, lerp(1.75, 1.5, ease.in(k)))), c.clone().add(V(0.12, 0.06, 0)), 46, c); const up = ease.inOut(sg(0.05, 0.6)), tr = shake(t, 0.008, 70) * up; const h = settle(heroAt(heroA, 0.15, -0.35, "stand", "crossed", t, { noBlink: true, still: true, over: { front: 0.56, r: [lerp(0.3, 0.22, up) + tr, lerp(0.12, 0.2, up)], l: [-0.1, -0.35], lean: -0.03 * up } })); slipIn(h, 1, lerp(-0.15, -0.4, up) + tr * 3, Math.PI * (1 - up));
      const nose = facePt(h, 0, -0.045).add(FW().multiplyScalar(0.02)); bugAt(bug, nose.clone().add(LAND), "smug", t * 2.5, { still: true, flap: "fold", facing: S < D * 0.55 ? -1 : 1, blink: false }); pov = 0.75 * sg(0.3, 0.5); ret = { p: nose.clone().add(V(0, 0.06, 0)), s: lerp(2.4, 0.85, backOut(sg(0.35, 0.7))) * (1 + 0.04 * Math.sin(t * 22)) }; if (S < 0.35) ret.s = 0.001; fs = [0.2, 1.3, -0.3]; fr = 1.3; break; }
    case 8: { // SMACK: slipper meets own face (freeze), she pops up untouched; he reels, X eyes, slipper print; then she comes down and bites the lump
      const M = 0.16, B = T.bite - a0, fz = 4 / 30, SS = S < M ? S : S < M + fz ? M : S - fz, sw = ease.in(clamp(SS / M)), after = Math.max(0, SS - M), off = ease.out(clamp((after - 0.18) / 0.35)), sp = spring(after), bs = spring(age(B)), wob = after > 0.2 && S < B ? 0.12 * Math.sin(after * 7) * Math.exp(-after * 0.6) : 0;
      const c = V(0.2, 1.47, -0.1); look(c.clone().add(V(0.03, 0.03, S < M + fz ? 1.4 : S < B - 0.3 ? lerp(1.4, 1.65, sg(M, 0.9)) : lerp(1.65, 1.3, ease.inOut(sg(B - 0.3, B + 0.1))))), c.clone().add(V(lerp(0.0, -0.06, sg(B - 0.3, B + 0.1)), 0.07, 0)), 46, c);
      const ex = S < M ? "crossed" : after < 0.16 ? "squeeze" : S < B ? "ko" : S < B + 0.8 ? "shout" : "weary"; const h = settle(heroAt(heroA, 0.15, -0.35, "stand", ex, t, { noBlink: true, still: true, over: { front: 0.6, r: [lerp(lerp(0.22, -0.12, sw), 0.14, off), lerp(lerp(0.2, 0.16, sw), -0.38, off)], l: [-0.08 - 0.25 * Math.max(0, bs), -0.38 + 0.4 * Math.max(0, bs)], lean: -0.1 * sp + wob } }));
      h.userData.head.rotation.z += wob * 1.4; h.userData.head.scale.set(1 + 0.22 * Math.max(0, 1 - after * 7) * (sw >= 1 ? 1 : 0) + 0.06 * sp, 1 - 0.18 * Math.max(0, 1 - after * 7) * (sw >= 1 ? 1 : 0), 1); print.visible = after > 0.05; h.updateMatrixWorld(true); slipIn(h, 1, lerp(lerp(-0.4, 0.3, sw), -2.7, off), 0, sw >= 1 ? Math.max(0, 1 - after * 6) : 0);
      const nose = facePt(h, 0, -0.045).add(FW().multiplyScalar(0.02)), top = nose.clone().add(LAND), lp = facePt(h, -0.115, 0.165), up = backOut(clamp((SS - 0.04) / 0.16)), hov = top.clone().add(V(0.02 * Math.sin(t * 3), 0.46 + 0.02 * Math.sin(t * 5), 0.03));
      if (S < B - 0.55) bugAt(bug, lerpV(top, hov, up), after > 0.3 ? "smug" : "wow", t, { facing: -1, s: 1.05, sx: 1 - 0.25 * Math.sin(Math.PI * clamp(up)), sy: 1 + 0.3 * Math.sin(Math.PI * clamp(up)) }); else { const j = ease.in(sg(B - 0.12, B)); landOn(bug, lp.clone().add(V(0.03, 0.035 * lump.scale.x, 0.02)), hov, S, B - 0.55, B - 0.2, t, "manic", { landed: S > B ? "happy" : "manic", facing: -1, roll: 0.3 * sg(B - 0.2, B - 0.12) - 0.8 * j + 0.5 * sg(B + 0.2, B + 0.5) }); }
      const big = backOut(sg(B + 0.05, B + 0.4)); lump.scale.setScalar(1 + 0.95 * big * (1 + 0.06 * Math.sin(t * 16)));
      const hp = nose.clone().add(V(0.05, 0, 0.1)); starAt(0, hp.clone().add(V(0.27, 0.24, 0)), S - M, 0.36); ringAt(0, hp, S - M, 1.0); sparksAt(S < 0.7 ? hp : lp, S < 0.7 ? S - M : age(B), 0.5, S < 0.7 ? 0xffffff : 0xffb0a0); ringAt(1, lp, age(B), 0.5, 0xff3a2e, 0.45); ringAt(2, lp, age(B + 0.12), 0.35, 0xff6a5e, 0.4); painAt(0, lp.clone().add(V(-0.16, 0.22, 0)), age(B + 0.05), -1, 1.0);
      if (after > 0.35 && S < B - 0.2) for (let i = 0; i < 3; i++) { const q = fxSpark[10 + i], an = t * 4.5 + i * 2.09; q.visible = true; q.position.copy(h.userData.headCard.getWorldPosition(V(0, 0, 0))).add(V(Math.cos(an) * 0.3, 0.34 + 0.04 * Math.sin(an * 2), Math.sin(an) * 0.2)); q.scale.setScalar(0.1); q.material.color.set(0xffe14a); q.material.opacity = 1; q.material.rotation = an; }
      rfl = S > B ? Math.max(0, 1 - age(B) / 0.4) * 0.65 : 0; if (S >= B) bang(B, 0.02, 0.15); else bang(M, 0.034, 0.45); fs = [0.2, 1.3, -0.3]; fr = 1.3; break; }
    case 9: { // back in bed, beaten; click, dark; one peaceful second... she drifts in beside his cheek, his eyes snap open, the hand comes up: cut to frame 0
      const OFF = 0.42, dark = S > OFF, IN = D - 1.25, snap = S > D - 0.42, hand = ease.in(sg(D - 0.2, D)); setLight(dark ? "BLUE" : "WHITE", t); keyWarm.intensity = dark ? 0.9 : 0; print.visible = false; const [p, g] = BEDCAM(1 - 0.999 * k); look(p, g, 46, V(BEDX, 1.4, BEDZ + 0.2));
      const h = settle(sit("stand", !dark ? "weary" : snap ? "dread" : "smugshut", t, { front: 0.56, r: [lerp(0.05, -0.02, hand), lerp(-0.3, 0.24, hand)], l: [-0.05, -0.35] }, { tilt: (dark && !snap ? 0.08 : 0) + 0.12 * hand })); lump.scale.setScalar(lerp(1.5, 1, sg(0, OFF)));
      if (S > IN) { const u = ease.inOut(sg(IN, D - 0.5)), ctr = facePt(h, 0, 0.02), end = ctr.clone().add(V(Math.cos(0.25) * 0.3, Math.sin(0.25) * 0.2 + 0.04, 0.3 + 0.12 * Math.sin(0.25))); bugAt(bug, lerpV(ctr.clone().add(V(0.75, 0.45, 0.5)), end, u).add(V(0, 0.05 * Math.sin(u * 9) * (1 - u), 0)), "manic", t, { facing: -1, s: 1.15, roll: -0.15 }); }
      if (S >= OFF) bang(OFF, 0.006); fs = [BX, 1, -1.4]; fr = 1.5; break; }
  }
  let fl = flash; if (HIT) { const dr = S - HIT.s, d = camera.position.distanceTo(G.tgt), e = HIT.amp * d * Math.exp(-dr * 9) * Math.sin(dr * 55); camera.translateY(e); camera.translateX(e * 0.6); camera.rotateZ(e * 0.8); fl = Math.max(fl, (HIT.fl || 0) * Math.max(0, 1 - dr / 0.12)); }
  if (flashEl) flashEl.style.opacity = fl.toFixed(3); if (rflashEl) rflashEl.style.opacity = rfl.toFixed(3);
  if (povEl) { povEl.style.opacity = pov.toFixed(3); if (pov && ret) { camera.updateMatrixWorld(); const s = toScreen(st, ret.p.toArray(), 1080, 1920); retEl.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) scale(${ret.s.toFixed(3)})`; } }
  if (bug.visible) bug.userData.faceCam(camera);
  camFill.position.copy(camera.position).add(V(0, 0.3, 0)); fitShadow(st, fs, fr); return null;
}
boot(st, (t) => {
  heroA.userData.headCard.position.y = 0.25; heroA.userData.chest.position.y = 0.5; heroA.userData.rig.scale.setScalar(1); heroA.userData.head.scale.set(1, 1, 1);
  heroA.traverse((o) => { if (o.material && o.material.emissiveMap) o.material.emissiveIntensity = 0.28; }); heroA.userData.headCard.userData.face.material.emissiveIntensity = 0.12;
  bug.scale.setScalar(1); bug.userData.head.rotation.set(0, 0, 0); lampBtn.position.y = 0.035;
  return draw(t); });
ready();
