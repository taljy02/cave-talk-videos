// "Why You Can't Out-Smart a Mosquito": the owner's breakdown (../../breakdown_owner.md) as 25 fast shots (../../package.md v2), 45 s, 9:16.
// One minimalist bedroom: wooden bed with a crumpled white duvet against the left wall, nightstand with lamp and phone on its right,
// tall oscillating pedestal fan in the corner, window with thin curtains behind the bed (back wall), wall switch by the door (right wall).
// Lighting arc: moonlight blue > moonlight + hallway rim > harsh ceiling white > warm amber lamp and candle > dark room, blue phone glow.
// Characters: the hero (stick.js: 2D body, 3D head, bedhead tuft; navy tee + gray shorts, then red pajamas) and the mosquito (mosquito.js).
import * as THREE from "three";
import { stage, fitShadow, rng, boot, ease, toScreen, blob } from "./stone-kit.js?v=7";
import { post } from "./look.js?v=7";
import { puppet, setPuppet, drawHead } from "./stick.js?v=7";
import { mosquito, setMosquito } from "./mosquito.js?v=7";
import { HERO } from "./moves.js?v=7";
import { head3d, inked } from "./head3d.js?v=7";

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
function bugAt(m, pos, expr, t, o = {}) { m.visible = true; const j = o.still ? 0 : o.flap === "slow" ? 0.2 : o.flap === "fold" ? 0.3 : 1; m.position.copy(pos).add(V((Math.sin(t * 13.1) * 0.012 + Math.sin(t * 29.7) * 0.006) * j, (Math.sin(t * 17.3) * 0.01 + Math.sin(t * 41.1) * 0.004) * j, Math.sin(t * 11.2) * 0.008 * j)); m.scale.setScalar((o.s || 1) * 2.3); m.scale.x *= o.sx || 1; m.scale.y *= o.sy || 1; setMosquito(m, { expr, t, flap: o.flap || "blur", facing: o.facing ?? 1, legs: o.legs || 0, roll: o.roll || 0, blink: o.blink ? blinkAt(t, 3) : 0, glow: o.glow || 0 }); return m; }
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
const ORDER = [1, 2, 3, 4, 5, 6, 71, 72, 81, 82, 83, 9, 10, 111, 112, 12, 13, 14, 15, 161, 162, 17, 18, 19, 20];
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

// world state per shot: which things exist, which light, where the lamp, duvet and outfit are
function world(idx, t) {
  [heroA, heroB, bedHead, bug, ...swarm, bedArm, bump, candle, heroShadow, ...FX_ALL].forEach((o) => (o.visible = false)); ALL_FX.forEach((o) => (o.visible = false));
  HELD.forEach((o) => { o.visible = false; scene.add(o); });
  setLight(idx <= 4 ? "BLUE" : idx <= 10 ? "RIM" : idx <= 14 ? "WHITE" : idx <= 21 ? "AMBER" : idx <= 23 ? "NIGHT" : "PHONE", t);
  const fanOn = idx >= 5 && idx <= 14; fan.userData.on = fanOn; blades.rotation.z = fanOn ? -t * 40 : 0.3; blurDisc.material.opacity = fanOn ? 0.35 : 0; fanHead.rotation.y = fanOn ? Math.sin(t * 0.8) * 0.35 : 0;
  lamp.rotation.set(0, 0, idx >= 14 ? 0.9 : 0); lamp.position.set(NS.x - 0.08 - (idx >= 14 ? 0.05 : 0), 0.55 + (idx >= 14 ? 0.03 : 0), NS.z - 0.02);
  phone.position.set(NS.x + 0.12, 0.56, NS.z + 0.08); phone.rotation.set(0, 0.3, 0); phone.visible = idx < 22; phoneLight.intensity = 0;
  candle.position.set(NS.x + 0.13, 0.55, NS.z - 0.02); candle.visible = idx >= 18 && idx <= 21; candleLight.intensity = 1.3 + Math.sin(t * 23) * 0.25 + Math.sin(t * 9.7) * 0.2; flame.scale.set(1, 2.2 + Math.sin(t * 19) * 0.3, 1); flameGlow.material.opacity = 0.35 + 0.08 * Math.sin(t * 17);
  pjFold.visible = idx < 15; swToggle.position.y = SW.y + (idx >= 11 ? 0.012 : -0.012); sash.position.y = WY - WH / 4 + (idx >= 23 ? WH / 2 - 0.06 : 0);
  // duvet: covers the chest (1-2), pulled over the head (3-5), thrown back once he is up (6+), legs again when he sits up (25)
  if (idx <= 1) setDuvet({ top: BED.z0 + 0.62, body: 1, t }); else if (idx <= 4) setDuvet({ top: BED.z0 + 0.1, body: 1, head: 1, t }); else if (idx === 24) setDuvet({ top: BED.z0 + 0.75, body: 1, sit: 1, t });
  else setDuvet({ top: BED.z0 + 0.95, body: 0, ripple: fanOn ? 1 : 0.1, t });
  setCurtains(t, fanOn ? 1.5 : 0.35, 0);
}

// ---------------- karate cold open (cases 101-105): room lights on, fan off, bed made, lamp upright ----------------
function openerWorld(t) { setLight("WHITE", t); blades.rotation.z = 0.3; blurDisc.material.opacity = 0; fanHead.rotation.y = 0; swToggle.position.y = SW.y + 0.012; setDuvet({ top: BED.z0 + 0.95, body: 0, ripple: 0.05, t }); setCurtains(t, 0.35, 0); }
const KH = V(0.05, 0, -0.35), KM = V(-0.42, 1.38, -0.5);
const horse = { lf: [-0.22, -0.52], rf: [0.22, -0.52], hipY: -0.12, l: [0.2, -0.02], r: [-0.12, 0.1], front: 0.2 };

// ---------------- the 25 shots ----------------
// window.TIMING.shots = [case, start, end, line]; local time lt runs 0..2 over each shot whatever its length (short shots play faster)
const SHOTS = T.shots, NOORBIT = new Set([2, 5, 9, 72, 83, 111, 13, 162, 20, 103]);
function draw(t) {
  let si = SHOTS.findIndex((x) => t < x[2]); if (si < 0) si = SHOTS.length - 1; const [n, a0, b0] = SHOTS[si], D = b0 - a0, idx = ORDER.indexOf(n);
  const lt = clamp((t - a0) / D) * 2, k = clamp(lt / 2), kio = ease.inOut(k), ke = ease.out(k), LT = lt;
  HIT = null; world(idx, t); if (n > 100) openerWorld(t); aperture = 0.001; let fs = [-0.6, 0.6, -1.0], fr = 3.2, pov = 0, ret = null, rfl = 0; const A = (x) => (lt - x) * D / 2;
  switch (n) {
    case 101: { // karate stance: exaggerated horse stance, bouncing; she hovers smug in front. Low push-in
      const b = Math.abs(Math.sin(t * 8)), snap = backOut(seg(lt, 1.2, 1.5)); const H = heroAt(heroA, KH.x, KH.z, "stand", lt < 1.2 ? "focus" : "shout", t, { noBlink: true, over: { ...horse, l: [0.2 + 0.05 * snap, -0.02 + 0.1 * snap], r: [-0.12, 0.1 + 0.05 * Math.sin(t * 8)] } });
      H.position.y = 0.03 * b; H.userData.rig.scale.set(1 + 0.04 * b + 0.05 * Math.sin(Math.PI * seg(lt, 1.2, 1.5)), 1 - 0.04 * b, 1);
      bugAt(bug, KM.clone().add(V(0.03 * Math.sin(t * 2), 0.02 * Math.sin(t * 3), 0)), "smug", t, { facing: 1, blink: true }); windFx(t, V(0.6, 1.2, -0.3), V(-1, 0, 0.1), 5, 1.5, [0.8, 0.4], 0.35, 0.8);
      const [p, g] = move(V(0.9, 0.55, 2.5), V(0.7, 0.75, 1.95), V(-0.1, 1.0, -0.4), V(-0.15, 1.05, -0.4), k); look(p, g, 46, V(-0.15, 1.1, -0.4)); fs = [0, 0.8, -0.4]; fr = 1.6; break; }
    case 102: { // chop: big overhead wind-up, smeared chop, 2-frame hit-stop on the whiff, shockwave; she pops aside
      const lt = hstop(LT, 0.95, 2, D), up = ease.out(seg(lt, 0, 0.7)), ch = ease.in(seg(lt, 0.7, 0.95)), ra = (LT - 0.95) * D / 2, sp = spring(ra);
      const H = heroAt(heroA, KH.x, KH.z, "stand", lt < 0.7 ? "focus" : "shout", t, { noBlink: true, over: { ...horse, r: [lerp(lerp(-0.12, 0.12, up), 0.42, ch), lerp(lerp(0.1, 0.42, up), -0.2, ch) + 0.06 * sp], lean: 0.06 * up - 0.12 * ch + 0.08 * sp } });
      H.userData.rig.scale.set(1 - 0.05 * up + 0.08 * Math.sin(Math.PI * ch), 1 + 0.07 * up - 0.08 * Math.sin(Math.PI * ch), 1);
      const cp = V(KH.x - 0.42, 1.05, KH.z + 0.2), pop = backOut(seg(lt, 0.85, 1.1)); bugAt(bug, KM.clone().add(V(-0.22 * pop, 0.18 * pop, 0)), lt < 0.85 ? "smug" : "happy", t, { facing: 1, sx: 1 + 0.4 * Math.sin(Math.PI * seg(lt, 0.85, 1.05)), sy: 1 - 0.3 * Math.sin(Math.PI * seg(lt, 0.85, 1.05)) });
      if (lt > 0.68 && lt < 1.2) windFx(t, H.position.clone().add(V(-0.2, 1.75, 0.2)), V(-0.4, -1, 0.1), 7, 0.9, [0.2, 0.15], Math.sin(Math.PI * seg(lt, 0.68, 1.2)), 2.8);
      ringAt(0, cp, A(0.95), 0.7); ringAt(1, cp, A(1.02), 0.45, 0xfff3c0); starAt(0, cp, A(0.95), 0.32); sparksAt(cp, A(0.95), 0.28); if (LT > 0.95) hit(0.95, 0.018, 0.3);
      look(V(1.35, 1.2, 1.25), V(-0.15, 1.15, -0.4), 46, V(-0.15, 1.15, -0.4)); fs = [0, 0.8, -0.4]; fr = 1.6; break; }
    case 103: { // chop flurry: alternating smeared chops, wind ribbons, she zigzags through them; quick orbit
      const ph2 = lt * 2, i = Math.floor(ph2), f = ph2 - i, side = i % 2, c = ease.in(clamp(f / 0.45)), rec = clamp((f - 0.45) / 0.55);
      const hand = (s) => (s === side ? [lerp(0.1, 0.4, c) - 0.25 * rec, lerp(0.38, -0.18, c) + 0.4 * rec] : [-0.1, 0.05]);
      const H = heroAt(heroA, KH.x, KH.z, "stand", "shout", t, { noBlink: true, over: { ...horse, r: hand(0), l: hand(1).map((v, j) => (j ? v : -v)), lean: (side ? 0.06 : -0.06) * c } });
      const xs = [-0.42, -0.2, -0.5, -0.25, -0.45], ys = [1.38, 1.55, 1.25, 1.5, 1.32], j = Math.min(3, i); const bp = V(lerp(xs[j], xs[j + 1], ease.inOut(clamp(f * 1.6))), lerp(ys[j], ys[j + 1], ease.inOut(clamp(f * 1.6))), -0.5);
      bugAt(bug, bp, "smug", t, { facing: side ? 1 : -1, sx: 1 + 0.3 * Math.sin(Math.PI * clamp(f * 1.6)), sy: 1 - 0.2 * Math.sin(Math.PI * clamp(f * 1.6)) });
      windFx(t, H.position.clone().add(V(side ? 0.3 : -0.3, 1.6, 0.2)), V(side ? -0.5 : 0.5, -1, 0.1), 6, 0.8, [0.2, 0.15], Math.sin(Math.PI * clamp(f / 0.6)), 3); sparksAt(bp, f * D / 2 - 0.05, 0.16); ringAt(0, bp, f * D / 2 - 0.05, 0.3, 0xdff2ff, 0.25);
      const an = lerp(-0.7, 0.7, kio), cc = V(-0.15, 1.15, -0.4); look(cc.clone().add(V(Math.sin(an) * 1.9, 0.05, Math.cos(an) * 1.9)), cc, 46, cc); fs = [0, 0.8, -0.4]; fr = 1.6; break; }
    case 104: { // spinning kick: crouch wind-up, smeared spin, hit-stop at full extension, huge shockwave; she is blasted off frame inside swirl ribbons
      const lt = hstop(LT, 0.95, 2, D), cr = ease.out(seg(lt, 0, 0.5)), spin = ease.inOut(seg(lt, 0.5, 0.95)), kick = lt >= 0.95, ra = (LT - 0.95) * D / 2, sp = spring(ra), ext = kick ? 1 - 0.4 * seg(lt, 1.5, 2) : 0;
      const ov = kick ? { rf: [0.05, -0.62], lf: [lerp(-0.6, -0.3, 1 - ext), lerp(-0.02, -0.4, 1 - ext)], hipY: -0.02, r: [0.36, 0.06], l: [-0.3, 0.12], lean: 0.25 * ext - 0.08 * sp } : { ...horse, hipY: -0.12 - 0.08 * cr, l: [0.05, -0.1 - 0.1 * cr], r: [-0.05, -0.1 - 0.1 * cr], lean: 0.1 * cr };
      const H = heroAt(heroA, KH.x, KH.z, "stand", lt < 0.5 ? "focus" : "shout", t, { noBlink: true, over: ov }); H.userData.rig.scale.set((kick ? 1 : Math.cos(spin * Math.PI * 2)) * (1 + 0.06 * cr), 1 - 0.1 * cr + 0.08 * Math.sin(Math.PI * spin), 1);
      if (lt > 0.45 && lt < 1.1) { swirlFx(t, H.position.clone().add(V(0, 1.0, 0.05)), 0.55, Math.sin(Math.PI * seg(lt, 0.45, 1.1)), 12, 12); }
      const kp = V(KH.x - 0.55, 0.95, KH.z + 0.15); ringAt(0, kp, A(0.95), 1.3); ringAt(1, kp, A(1.03), 0.85, 0xfff3c0); starAt(0, kp, A(0.95), 0.6); sparksAt(kp, A(0.95), 0.5); if (LT > 0.95) hit(0.95, 0.03, 0.45);
      const u = ease.out(seg(lt, 0.96, 2)), bl = lt >= 0.96, b0 = V(-0.62, 1.15, -0.4), bp = bl ? b0.clone().add(V(-2.2 * u, 0.6 * u - 0.2 * u * u, 0.2 * u)) : b0.clone().add(V(0.02 * Math.sin(t * 3), 0, 0)), sm = bl ? Math.max(0, 1 - u * 1.5) : 0;
      bugAt(bug, bp, bl ? "dizzy" : lt > 0.6 ? "wow" : "smug", t, { facing: 1, roll: bl ? -(lt - 0.96) * 11 : 0, sx: 1 + 0.8 * sm, sy: 1 - 0.4 * sm }); if (bl && u < 0.97) { swirlFx(t * 1.3, bp, 0.22, 0.9 * (1 - u * 0.5), 8); windFx(t, kp, V(-1, 0.3, 0.15), 14, 2.0, [0.35, 0.3], 0.95 * (1 - u * 0.6), 2.6); }
      look(V(lerp(1.0, 0.85, k), 0.6, 2.0), V(-0.3, 1.0, -0.4), 50, V(-0.3, 1.0, -0.4)); fs = [0, 0.8, -0.4]; fr = 1.8; break; }
    case 105: { // he wobbles, flops backward onto the bed (feather burst), and she drifts back in smug - then the story starts
      const wob = seg(lt, 0, 0.55), fall = ease.in(seg(lt, 0.55, 1.0)), land = lt >= 1.0, ra = (lt - 1.0) * D / 2, sp = spring(ra);
      const H = heroAt(heroA, lerp(KH.x, -0.35, fall), lerp(KH.z, -0.75, fall), "stand", land ? "disbelief" : lt < 0.55 ? "worried" : "surprise", t, { noBlink: true, over: { l: [-0.3, 0.1 + 0.1 * Math.sin(t * 12)], r: [0.3, 0.1 + 0.1 * Math.cos(t * 12)], lf: [-0.06, -0.62], rf: [0.1 + 0.15 * fall, -0.62 + 0.25 * fall] } });
      H.rotation.z = 0.2 * Math.sin(wob * Math.PI * 3) * (1 - fall) + 1.3 * fall + (land ? 0.08 * sp : 0); H.position.y = 0.5 * fall + (land ? 0.04 * Math.abs(sp) : 0); H.userData.rig.scale.set(1 + (land ? 0.1 * sp : 0), 1 - (land ? 0.12 * sp : 0), 1); heroShadow.visible = false;
      const hp = V(-1.25, BED.top + 0.25, -0.85); featherBurst(hp, A(1.0), 0.8); puffFx(hp, A(1.0)); ringAt(0, hp, A(1.0), 0.6);
      if (lt > 1.15) bugAt(bug, lerpV(V(0.4, 1.7, -0.2), V(-0.85, 1.25, -0.7), ease.out(seg(lt, 1.15, 1.9))), "smug", t, { facing: -1, blink: true }); if (lt > 1.0) hit(1.0, 0.018, 0.2);
      look(V(lerp(0.65, 0.5, k), 1.75, 1.85), V(-1.25, 0.8, -0.8), 56, V(-1.25, 0.8, -0.8)); fs = [-0.5, 0.6, -0.6]; fr = 2.0; break; }
    case 1: { // lamp switch slammed down: lamp light to moonlight; relieved smile, eyes shut. Low-angle push-in from the foot of the bed toward the nightstand
      const press = seg(lt, 0.3, 0.6), off = lt > 0.6; if (!off) setLight("LAMP", t); lampBtn.position.y = 0.035 - 0.008 * press;
      lying(off ? "smugshut" : "smile", t, { noBlink: true }); bedArm.visible = true; bedArm.position.set(BED.x1 - 0.05, BED.top + 0.08, NS.z + 0.15); bedArm.rotation.set(0.15, 0, -1.25 - 0.1 * press - 0.05 * (1 - seg(lt, 0, 0.3)));
      motesFx(t); setCurtains(t, 0.5); const [p, g] = move(V(0.35, 1.3, 1.3), V(0.15, 1.2, 0.85), V(-1.0, 0.7, -1.6), V(-1.0, 0.72, -1.65), k); look(p, g, 50, lamp.position); fs = [-1, 0.6, -1.6]; fr = 1.6;
      if (lt > 0.6) hit(0.6, 0.01); break; }
    case 2: { // the mosquito rockets past his ear in a figure-eight; eyes snap open in dread. Whip-pan right into an extreme close-up of the ear and face
      lying(lt < 0.9 ? "smugshut" : "dread", t, { noBlink: true }); const e = HEAD_PILLOW.clone(); const cp = e.clone().add(V(0.95, 0.55, 0.85)).sub(V(0.1 * k, 0.05 * k, 0.1 * k)); const cd = cp.clone().sub(e).normalize(), rt = new THREE.Vector3().crossVectors(V(0, 1, 0), cd).normalize();
      const a = lt * 3.6; bugAt(bug, e.clone().add(cd.clone().multiplyScalar(0.42)).add(rt.clone().multiplyScalar(Math.sin(a) * 0.38)).add(V(0, 0.16 + Math.sin(a * 2) * 0.1, 0)), lt < 0.9 ? "smug" : "manic", t, { facing: Math.cos(a) > 0 ? 1 : -1, roll: Math.cos(a) * 0.3 });
      motesFx(t, e, 0.9); const wp = 1 - ease.out(clamp(lt / 0.3)); look(cp, e.clone().add(V(0, 0.12, 0)).add(rt.clone().multiplyScalar(-0.5 * wp)), 46, e); aperture = 0.0012; fs = [HEAD_PILLOW.x, 0.8, HEAD_PILLOW.z]; fr = 1.2; break; }
    case 3: { // he coils and whips the duvet over himself like a parachute, smug grin just before it closes. Fast upward tilt
      const pull = ease.inOut(seg(lt, 0.15, 1.1)), billow = Math.sin(Math.PI * seg(lt, 0.15, 1.5));
      setDuvet({ top: lerp(BED.z0 + 0.62, BED.z0 + 0.1, pull), body: 1, head: seg(lt, 0.9, 1.3), lift: billow * 0.9, t }); if (lt < 1.0) lying("grin", t, { noBlink: true });
      const c = V(BX, BED.top + 0.2, BED.z0 + 0.7); look(V(lerp(0.45, 0.35, k), 1.15, lerp(0.15, -0.05, k)), c, 50, c); fs = [BX, 0.6, -1.3]; fr = 1.6; hit(1.1, 0.008); break; }
    case 4: { // she drifts down from the ceiling; breath wisps curl from under the sheet; antennae twitch like radar. Tight side-tracking shot. Badge CO2 TRACKER
      const sk = V(BX + 0.2, BED.top + 0.25, BED.z0 + 0.65); plumeFx(t, 0.25, 0.7); const p = lerpV(sk.clone().add(V(0.5, 1.0, 0.3)), sk.clone().add(V(0.32, 0.32, 0.12)), ease.out(k));
      bugAt(bug, p, "manic", t, { facing: -1, roll: 0.2 * Math.sin(lt * 5) }); bug.userData.head.rotation.z = Math.sin(lt * 14) * 0.15;
      const c4 = V(BX + 0.25, 0.85, -1.4); look(c4.clone().add(V(lerp(1.15, 1.0, k), 0.35, lerp(1.0, 0.85, k))), c4, 48, p); fs = [BX, 0.8, -1.3]; fr = 1.4; break; }
    case 5: { // fast pull-out shows the whole room and the plume snaking to the window, then snaps back as she zips down it to the sheet gap
      plumeFx(t, 1, 0.6); const u = ease.inOut(seg(lt, 0.2, 1.8)); const p = PLUME_PATH.getPoint(1 - u * 0.97); bugAt(bug, p, "manic", t, { facing: -1, flap: u > 0.9 ? "fold" : "blur", s: 1.8 });
      const out = Math.sin(Math.PI * clamp(lt / 1.7)), c = lerpV(V(0.2, 1.2, -0.6), V(BX + 0.2, BED.top + 0.3, BED.z0 + 0.7), ease.in(seg(lt, 1.0, 2)));
      look(lerpV(V(-0.2, 1.1, 0.1), V(1.9, 2.1, 2.4), out), c, lerp(42, 60, out), p); fs = [0, 0.8, -0.6]; fr = 3.0; if (lt > 1.85) hit(1.85, 0.006); break; }
    case 6: { // he slaps the fan dial straight to HIGH, brows furrowed; blades roar up; curtains whip sideways. Low-angle tracking pan across the floor to the fan. Badge 10 MPH WIND
      const slap = seg(lt, 0.5, 0.8), spin = ease.in(seg(lt, 0.8, 2)); blades.rotation.z = -spin * spin * 30; blurDisc.material.opacity = 0.35 * spin; knob.rotation.z = slap * 2.2;
      { const wk = lt < 0.45, g = HERO["walk"](t).over, wx = lerp(-0.45, 0, ease.out(clamp(lt / 0.45)));
        const H6 = heroAt(heroA, FAN.x - 0.55 + wx, FAN.z + 0.5 + wx * 0.4, wk ? "stand" : "tap", lt < 0.8 ? "focus" : "shout", t, { over: wk ? g : { r: [lerp(0.2, 0.36, slap), lerp(0.25, -0.1, slap)] } }); if (wk) H6.position.y = 0.02 * Math.abs(Math.sin(t * 2 * Math.PI)); } setCurtains(t, 0.4 + 2.5 * spin, 0);
      if (lt > 0.9) windFx(t, V(FAN.x - 0.2, 1.1, FAN.z + 0.2), V(-1, 0, 0.45), Math.round(6 + 12 * spin), 2.2, [0.5, 0.5], 0.8 * spin); if (lt > 0.8) hit(0.8, 0.012); const [p, g] = move(V(0.6, 0.4, 1.8), V(0.8, 0.42, 1.1), V(0.4, 0.7, -0.8), V(FAN.x - 0.35, 0.95, FAN.z + 0.3), k); look(p, g, 46, V(FAN.x - 0.3, 0.9, FAN.z + 0.3)); fs = [1.0, 0.6, -1.0]; fr = 1.8; break; }
    case 71: { // the gust hits her: she braces (squash), 2-frame hit-stop, then tumbles away smeared inside swirling wind ribbons and is blasted off frame
      const lt = hstop(LT, 0.45, 2, D); const c = V(0.45, 1.05, -0.9), brace = seg(lt, 0.1, 0.45), u = ease.out(seg(lt, 0.45, 1.9)), fly = lt >= 0.45;
      const p = fly ? c.clone().add(V(-2.5 * u, 0.18 * Math.sin(Math.PI * u) + 0.04 * Math.sin(lt * 9), 0.2 * u)) : c.clone().add(V(0.03 * brace, -0.01 * brace, 0));
      const smear = fly ? Math.max(0, 1 - u * 1.6) : 0; bugAt(bug, p, fly ? "dizzy" : "wow", t, { roll: fly ? -(lt - 0.45) * 9 : 0.15 * brace, facing: 1, sx: fly ? 1 + 0.7 * smear : 1 + 0.12 * brace, sy: fly ? 1 - 0.35 * smear : 1 - 0.16 * brace, still: !fly });
      windFx(t, V(1.2, 1.05, -1.05), V(-1, 0.04, 0.2), 18, 2.8, [0.45, 0.4], fly ? 0.95 : 0.5, fly ? 2.2 : 1.2); if (fly) { swirlFx(t, p, 0.2, 0.85 * (1 - u * 0.5)); windFx(t, p.clone().add(V(0.15, 0, 0)), V(1, -0.1, -0.1), 6, 0.45, [0.1, 0.05], 0.9 * smear, 3); }
      ringAt(0, c, A(0.45), 0.55, 0xdff2ff); ringAt(1, c, A(0.52), 0.35, 0xffffff); sparksAt(c, A(0.45), 0.25, 0xdff2ff); if (LT > 0.45) hit(0.45, 0.02, 0.25);
      look(V(lerp(0.7, 0.6, k), 1.3, 0.8), V(0.0, 1.0, -0.95), 50, c); fs = [0, 1, -0.9]; fr = 1.4; break; }
    case 72: { // he stands in the gale, tuft blown back, arms crossed, smug. Fast orbit around him
      const H = heroAt(heroA, -0.35, -0.3, "cross", "smugshut", t, { noBlink: true }); H.userData.headCard.rotation.z = 0; streakFx(t, V(1.4, 1.2, -1.0), V(-1, 0, 0.3), 10, 3.0, 0.4); windFx(t, V(1.0, 1.25, -0.8), V(-1, 0, 0.35), 14, 2.6, [0.9, 0.7], 0.75);
      for (const c of H.userData.headCard.children) if (c.isGroup && c.children[0]?.geometry?.type === "ConeGeometry") c.rotation.x = -0.9 + Math.sin(t * 20) * 0.1;
      const an = lerp(-0.9, 0.9, kio), c = V(-0.35, 1.25, -0.3); look(c.clone().add(V(Math.sin(an) * 1.6, -0.1, Math.cos(an) * 1.6)), c, 44, c); fs = [-0.4, 0.8, -0.4]; fr = 1.6; break; }
    case 81: { // she tucks her wings and dives under the wind current, then brakes into a hover. Smooth crane down past the mattress edge
      const d = ease.in(seg(lt, 0, 1.3)), brake = backOut(seg(lt, 1.3, 1.9)); const x = BED.x1 + 0.22; const p = V(x, lerp(1.0, 0.32, d) + 0.04 * (1 - brake) * (lt > 1.3), -0.9);
      bugAt(bug, p, lt < 1.3 ? "manic" : "smug", t, { flap: lt < 1.3 ? "fold" : "blur", roll: lt < 1.3 ? -1.2 : 0, facing: 1 }); bug.scale.set(1, lt < 1.3 ? 1.25 : 1 - 0.15 * (1 - brake), 1);
      streakFx(t, V(1.0, 0.85, -1.1), V(-1, 0, 0.2), 8, 2.4, 0.45); const c = V(x - 0.1, lerp(0.85, 0.5, ease.inOut(k)), -0.9); look(c.clone().add(V(1.05, 0.25, 0.9)), c, 48, p); fs = [-0.6, 0.5, -0.9]; fr = 1.4; break; }
    case 82: { // she hovers calmly in the still air beside the bed frame and smirks; wind streaks rush harmlessly above. Low slow dolly along the frame. Badge DEAD AIR
      const p = V(BED.x1 + 0.2, 0.33 + Math.sin(t * 2) * 0.01, -0.9); bugAt(bug, p, "smug", t, { facing: 1, blink: true }); motesFx(t * 0.3, p, 0.5); motes.material.size = 0.008;
      streakFx(t, V(1.0, 0.85, -1.1), V(-1, 0, 0.15), 10, 2.6, 0.5); const c = p.clone().add(V(-0.1, 0.12, 0)); look(c.clone().add(V(lerp(1.0, 0.85, k), 0.15, lerp(0.85, 0.65, k))), c, 48, p); fs = [-0.6, 0.4, -0.9]; fr = 1.0; break; }
    case 83: { // cross-section: the wind splits around the bed and leaves a still bubble beside the mattress where she lounges. Lateral dolly
      const p = V(BED.x1 + 0.2, 0.32, -0.9); bugAt(bug, p, "happy", t, { facing: 1, s: 1.5 });
      setPts(airDots, (s, i) => { const u = (s[0] + t * 0.6) % 1, lane = Math.floor(s[1] * 5); const y0 = 0.62 + lane * 0.1; const x = lerp(1.2, -2.0, u); let y = y0;
        if (x < BED.x1 + 0.4) y = y0 + Math.max(0, Math.min(1, (BED.x1 + 0.4 - x) / 0.4)) * 0.1; return V(x, y + Math.sin(t * 3 + s[2] * 9) * 0.01, -0.9 + (s[3] - 0.5) * 0.6); });
      pocket.visible = true; pocket.position.copy(p).add(V(0, 0.02, 0.05)); pocket.lookAt(camera.position); pocket.scale.setScalar(1 + 0.04 * Math.sin(t * 4));
      const c = V(BED.x1 + 0.15, 0.6, -0.9); look(c.clone().add(V(lerp(0.35, 0.65, kio), 0.18, 1.5)), c, 46, p); fs = [-0.6, 0.5, -0.9]; fr = 1.6; break; }
    case 9: { // he palms the wall switch up; harsh white floods in; he squints. Whip-tilt from the switch to his face
      const on = lt > 0.5; if (!on) setLight("RIM", t); swToggle.position.y = SW.y + (on ? 0.012 : -0.012); const H = heroAt(heroA, SW.x - 0.45, SW.z + 0.15, "tap", on ? "frown" : "focus", t, { over: { r: [0.38, 0.12] }, noBlink: true });
      bugAt(bug, V(SW.x - 0.25, 1.75, SW.z - 0.45), "smug", t, { facing: -1 }); const c = V(SW.x - 0.3, 1.25, SW.z + 0.0); look(V(SW.x - lerp(1.75, 1.6, k), 1.3, SW.z + 1.0), c, 48, c); fs = [1.6, 1, 0.6]; fr = 1.4; if (on) hit(0.5, 0.01, 0.7); break; }
    case 10: { // full pull-back wind-up (pillow stretching backward), smeared swing, near-miss shockwave as she pops aside, springy follow-through
      const lt = LT, wind = ease.out(seg(lt, 0, 0.55)), pull = seg(lt, 0.55, 0.68), sw = ease.in(seg(lt, 0.68, 0.88)), fol = seg(lt, 0.88, 1.15), ra = (lt - 0.88) * D / 2;
      const back = wind + 0.15 * pull, hx = (b, w) => lerp(-0.03, b, back) - w * sw - 0.15 * fol, sp = 0.14 * spring(ra);
      const H = heroAt(heroA, 0.1, -0.5, "stand", lt < 0.68 ? "focus" : "shout", t, { noBlink: true, over: { l: [hx(0.2, 0.45), lerp(-0.41, 0.32, back) - 0.55 * sw - 0.1 * fol], r: [hx(0.27, 0.65), lerp(-0.41, 0.37, back) - 0.55 * sw - 0.1 * fol], lean: 0.1 * back - 0.2 * sw + sp } });
      hold(H, pillowProp, 1, [0, 0.05, 0.2], [0, 0, 0]); const st = Math.sin(Math.PI * sw); pillowProp.scale.set(lt < 0.68 ? 0.85 - 0.1 * pull : 1 + 0.8 * st, lt < 0.68 ? 1.15 + 0.25 * pull : 1 - 0.35 * st, 1);
      const pop = backOut(seg(lt, 0.8, 0.95)); bugAt(bug, V(-0.55 + 0.08 * Math.sin(lt * 2) - 0.12 * pop, 1.3 + 0.16 * pop, -0.75), lt < 0.8 ? "smug" : "happy", t, { facing: 1, sx: 1 + 0.4 * Math.sin(Math.PI * seg(lt, 0.8, 0.95)), sy: 1 - 0.25 * Math.sin(Math.PI * seg(lt, 0.8, 0.95)) });
      if (lt > 0.66 && lt < 1.3) windFx(t, H.position.clone().add(V(0.4, 1.35, 0.25)), V(-1, -0.3, 0.1), 9, 1.1, [0.35, 0.2], Math.sin(Math.PI * seg(lt, 0.66, 1.3)), 2.6);
      const bp = bug.position.clone(); ringAt(0, bp, A(0.84), 0.6); ringAt(1, bp, A(0.9), 0.4, 0xdff2ff); sparksAt(bp, A(0.84), 0.25); featherBurst(H.position.clone().add(V(-0.35, 1.2, 0.15)), A(0.88), 0.5);
      if (lt > 0.88) hit(0.88, 0.012); const c = V(-0.1, 1.15, -0.5); look(c.clone().add(V(lerp(1.0, 0.65, k), -0.6, 2.4)), c, 48, c); fs = [0, 0.8, -0.5]; fr = 1.6; break; }
    case 111: { // slow motion: her wings blur into halos as she floats an inch above the rushing pillow. Extreme close-up push-in. Badge 600 HZ WINGS
      const p = V(-0.4, 1.1 + 0.02 * ease.out(k), -0.9); bugAt(bug, p, "smug", t * 0.35, { flap: "slow", facing: 1 }); pillowProp.visible = true; pillowProp.position.copy(p).add(V(lerp(0.5, -0.5, k), -0.34, -0.05)); pillowProp.rotation.set(0, 0, 1.4); pillowProp.scale.set(0.9, 0.6, 0.8);
      featherFx(t, p.clone().add(V(0.1, -0.1, 0.05)), 0.3 + k * 0.2); ringAt(0, p.clone().add(V(0, -0.05, 0)), ((lt * 0.6) % 0.8), 0.45, 0xdff2ff, 0.8); windFx(t * 0.35, pillowProp.position.clone().add(V(0.3, 0.05, 0.05)), V(1, 0, 0), 6, 0.6, [0.15, 0.1], 0.7, 1); const c = p.clone().add(V(-0.02, -0.03, 0)); look(c.clone().add(V(0.08, 0.06, lerp(0.75, 0.6, k))), c, 42, p); aperture = 0.0014; fs = [-0.4, 1, -0.9]; fr = 0.8; break; }
    case 112: { // payoff: the pillow slams the nightstand. 2-frame hit-stop, shockwave, pillow squashes flat, feathers and dust burst, lamp knocked; the air blast tumbles her off frame; he recoils and springs back
      const lt = hstop(LT, 0.28, 2, D), sw = ease.in(seg(lt, 0, 0.28)), hitd = lt >= 0.28, ra = (LT - 0.28) * D / 2, sp = spring(ra);
      const tip = backOut(seg(lt, 0.3, 0.75)); lamp.rotation.z = 0.9 * tip; lamp.position.x = NS.x - 0.08 - 0.05 * tip;
      const H = heroAt(heroA, -0.15, -0.75, "stand", lt < 0.28 ? "shout" : "disbelief", t, { noBlink: true, over: { r: [lerp(0.3, -0.5, sw), lerp(0.3, -0.05, sw) + 0.12 * sp], l: [lerp(0.1, -0.35, sw), lerp(0.25, 0.0, sw) + 0.1 * sp], lean: lerp(0.06, -0.14, sw) + 0.12 * sp } });
      H.userData.rig.scale.set(1 + 0.06 * sp, 1 - 0.06 * sp, 1); hold(H, pillowProp, 1, [0, 0.05, 0.2]); const sq = hitd ? Math.max(0, 1 - ra * 4) : 0; pillowProp.scale.set(1 + 0.7 * sq + 0.5 * Math.sin(Math.PI * sw) * (1 - sq), 1 - 0.6 * sq, 1 + 0.3 * sq);
      const ip = V(NS.x + 0.12, 0.72, NS.z + 0.25); starAt(0, ip, A(0.28), 0.6); ringAt(0, ip, A(0.28), 1.1); ringAt(1, ip, A(0.36), 0.7, 0xfff3c0); sparksAt(ip, A(0.28), 0.45); featherBurst(ip, A(0.28), 1.1); puffFx(V(NS.x, 0.6, NS.z + 0.2), A(0.3));
      const b0 = V(-0.85, 1.35, -0.95), u = ease.out(seg(lt, 0.3, 1.5)), bl = lt >= 0.3, bpos = bl ? b0.clone().add(V(-1.6 * u, 0.55 * u - 0.25 * u * u + 0.05 * Math.sin(lt * 10), 0.35 * u)) : b0.clone().add(V(0, 0.01 * Math.sin(t * 2), 0)), sm = bl ? Math.max(0, 1 - u * 1.5) : 0;
      bugAt(bug, bpos, bl ? "dizzy" : "smug", t, { facing: 1, roll: bl ? (lt - 0.3) * 10 : 0, sx: 1 + 0.7 * sm, sy: 1 - 0.35 * sm }); if (bl && u < 0.98) { swirlFx(t, bpos, 0.22, 0.9 * (1 - u * 0.6)); windFx(t, ip.clone().add(V(0.05, 0.25, 0)), V(-0.7, 0.55, 0.3), 12, 1.6, [0.3, 0.3], 0.9 * (1 - u * 0.7), 2.4); }
      if (LT > 0.28) hit(0.28, 0.022, 0.35); const [p, g] = move(V(0.75, 1.2, 0.55), V(1.05, 1.4, 1.35), V(-0.5, 0.95, -1.15), V(-0.6, 1.05, -1.05), k); look(p, g, 48, V(-0.4, 0.9, -1.1)); fs = [-0.4, 0.8, -1.2]; fr = 1.6; break; }
    case 12: { // he whips on the red pajamas, pops the collar, thumbs up. Snappy tilt from feet to face, crash-zoom on the chest
      const sw = lt < 0.35; const H = heroAt(sw ? heroA : heroB, 0.3, 0.2, sw ? "stand" : "point", lt < 1.2 ? "proud" : "grin", t, { over: sw ? undefined : { r: [0.18, 0.12], l: [-0.1, 0.32] } });
      H.userData.rig.scale.set(1 - 0.12 * Math.sin(Math.PI * seg(lt, 0.25, 0.55)), 1 + 0.12 * Math.sin(Math.PI * seg(lt, 0.25, 0.55)), 1);
      const c = V(0.3, lerp(0.75, 0.95, kio), 0.2); look(V(lerp(0.65, 0.4, kio), 1.0, lerp(2.4, 2.0, kio)), c, 48, c); fs = [0.3, 0.8, 0.2]; fr = 1.6; break; }
    case 13: { // POV: in the darkened room only his red pajamas glow like a beacon; her eyes light up like bullseyes. Push-in, reticle locks. Badge RED TARGET
      setLight("PHONE", t); hemi.intensity = 0.06; const H = heroAt(heroB, 0.3, 0.2, "stand", "proud", t); H.traverse((o) => { if (o.material && o.material.emissiveMap) o.material.emissiveIntensity = 0.9; });
      const p = V(0.3, 1.25, 1.4).add(V(-0.12, 0.05, 0)); bugAt(bug, p, "target", t, { facing: 1, glow: 1.2 });
      const c = V(0.3, 1.05, 0.2); look(lerpV(V(0.22, 1.3, 2.05), V(0.25, 1.2, 1.65), ease.out(k)), c, 42, c); aperture = 0.0012; pov = 1; ret = { p: V(0.3, 0.95, 0.2), s: lerp(1.6, 0.8, ease.out(seg(lt, 0.2, 1.2))) }; break; }
    case 14: { // she lands on the cuff; he pulls his hand back (anticipation), she pops off, SLAP: 2-frame hit-stop, starburst, shockwave, he winces with a springy recoil
      const lt = hstop(LT, 0.86, 2, D), pull = ease.out(seg(lt, 0.5, 0.74)), slap = ease.in(seg(lt, 0.74, 0.86)), ra = (LT - 0.86) * D / 2, sp = spring(ra);
      const H = heroAt(heroB, 0.4, 0.0, "stand", lt < 0.5 ? "worried" : lt < 0.86 ? "frown" : "shout", t, { noBlink: true, over: { r: [0.3, -0.15 + 0.05 * sp], l: [lerp(lerp(-0.1, -0.28, pull), 0.42, slap), lerp(lerp(-0.2, 0.12, pull), -0.12, slap)], lean: -0.05 * pull + 0.1 * sp } });
      H.userData.rig.scale.set(1 + 0.05 * sp, 1 - 0.05 * sp, 1); const cuff = H.userData.arms[1].hand.getWorldPosition(V(0, 0, 0)).add(V(0, 0.05, 0.04));
      if (lt < 0.76) landOn(bug, cuff, cuff.clone().add(V(0.35, 0.3, 0.2)), lt, 0, 0.45, t, "manic", { landed: lt > 0.6 ? "wow" : "smug" });
      else { const u = ease.out(seg(lt, 0.76, 1.4)), sm = Math.max(0, 1 - u * 1.5); bugAt(bug, cuff.clone().add(V(0.3 * u, 0.086 + 0.35 * u, 0.12 * u)), "happy", t, { facing: 1, roll: 0.4 * (1 - u), sx: 1 + 0.5 * sm, sy: 1 - 0.3 * sm }); windFx(t, bug.position.clone().add(V(-0.06, -0.06, 0)), V(-1, -1, -0.3), 5, 0.4, [0.08, 0.05], 0.9 * sm, 3); }
      puffFx(cuff, A(0.86)); starAt(0, cuff, A(0.86), 0.6); ringAt(0, cuff, A(0.86), 0.7); sparksAt(cuff, A(0.86), 0.35); painAt(0, H.position.clone().add(V(0.42, 1.62, 0.1)), A(0.9), 1, 0.8); if (LT > 0.86) hit(0.86, 0.022, 0.3);
      const c = V(0.5, 1.1, 0.0); look(c.clone().add(V(lerp(0.5, 0.35, k), 0.1, 1.75)), c, 46, c); fs = [0.4, 1, 0]; fr = 1.0; break; }
    case 15: { // he strikes a match and lights the chunky citronella candle; thick smoke curls up like a shield. Low-angle push-in to the nightstand
      const lit = lt > 0.9; candleLight.intensity *= lit ? 1 : 0; flame.visible = lit; flameGlow.visible = lit; const H = heroAt(heroB, NS.x + 0.42, NS.z + 0.4, "tap", "tired", t, { over: { r: [lerp(0.25, 0.4, seg(lt, 0, 0.5)), lerp(-0.05, -0.2, seg(lt, 0.5, 0.9))] } });
      hold(H, match, 1, [0, 0, 0.02], [0, 0, -0.4]); match.userData.f.visible = lt > 0.35; if (lit) smokeFx(t, candle.position.clone().add(V(0, 0.2, 0)), ease.out(seg(lt, 0.9, 2)) * 0.8);
      const c = V(NS.x + 0.25, 0.9, NS.z + 0.15); const [p, g] = move(c.clone().add(V(-0.9, -0.25, 2.0)), c.clone().add(V(-0.7, -0.15, 1.5)), c, c, k); look(p, g, 46, candle.position); fs = [NS.x, 0.8, NS.z]; fr = 1.2; break; }
    case 161: { // she lands on his neck, rears back (anticipation), JAB: 2-frame hit-stop, red pulse, he jolts and springs back with his eyes bulging
      const lt = hstop(LT, 0.72, 2, D), rear = ease.out(seg(lt, 0.48, 0.64)), jabIn = ease.in(seg(lt, 0.64, 0.72)), ra = (LT - 0.72) * D / 2, sp = spring(ra);
      const H = heroAt(heroB, NS.x + 0.55, NS.z + 0.6, "stand", lt < 0.72 ? "tired" : "disbelief", t, { noBlink: true, over: { lean: 0.12 * sp, l: [-0.03 - 0.12 * Math.max(0, sp), -0.41 + 0.2 * Math.max(0, sp)], r: [0.03 + 0.12 * Math.max(0, sp), -0.41 + 0.2 * Math.max(0, sp)] } });
      H.userData.headCard.position.y = 0.25 + 0.05 * Math.max(0, sp); H.userData.rig.scale.set(1 - 0.05 * sp, 1 + 0.07 * sp, 1); smokeFx(t, candle.position.clone().add(V(0, 0.2, 0)), 1, 1.2);
      const nk = H.position.clone().add(V(0.2, 1.26, 0.06)); const off = V(0.03 * rear - 0.05 * jabIn, 0.02 * rear - 0.03 * jabIn, 0);
      landOn(bug, nk.clone().add(off), nk.clone().add(V(0.35, 0.3, 0.2)), lt, 0, 0.45, t, "manic", { landed: "manic", roll: 0.25 * rear - 0.5 * jabIn });
      if (lt > 0.48) { bug.scale.x *= 1 + 0.2 * rear - 0.1 * jabIn + 0.25 * jabIn; bug.scale.y *= 1 - 0.1 * rear; }
      const bp = nk.clone().add(V(0.12, -0.08, 0.05)); ringAt(0, bp, A(0.72), 0.4, 0xff3a2e, 0.45); ringAt(1, bp, A(0.8), 0.26, 0xff6a5e, 0.4); sparksAt(bp, A(0.72), 0.2, 0xffb0a0); starAt(0, bp, A(0.72), 0.2);
      painAt(0, H.position.clone().add(V(-0.38, 1.66, 0.1)), A(0.78), -1, 1.0); painAt(1, H.position.clone().add(V(0.4, 1.7, 0.1)), A(0.8), 1, 1.0); rfl = LT > 0.72 ? Math.max(0, 1 - A(0.72) / 0.35) * 0.55 : 0; if (LT > 0.72) hit(0.72, 0.024, 0.2);
      const c = nk.clone().add(V(-0.15, -0.15, 0)); look(c.clone().add(V(0.45, 0.3, lerp(1.6, 1.4, k))), c, 46, c); fs = [NS.x, 0.8, NS.z]; fr = 1.2; break; }
    case 162: { // macro spiral up from the flame into the shimmering heat; she dives happily through the smoke toward the warmth. Badge HEAT TRAP
      const f = candle.position.clone().add(V(0, 0.18, 0)); smokeFx(t, f, 1, 1.4); shimmer.visible = true; shimmer.position.copy(f).add(V(0, 0.38, 0)); shimmer.lookAt(camera.position.x, shimmer.position.y, camera.position.z);
      { const p2 = shimmer.geometry.attributes.position, b = shimmer.userData.base; for (let i = 0; i < p2.count; i++) p2.setX(i, b[i * 3] + Math.sin(b[i * 3 + 1] * 18 - t * 9) * 0.02); p2.needsUpdate = true; }
      setPts(heat, (s) => { const u = (s[0] + t * 0.7) % 1; return f.clone().add(V((s[1] - 0.5) * 0.08 + Math.sin(t * 5 + s[2] * 9) * 0.02 * u, u * 0.6, (s[3] - 0.5) * 0.08)); });
      const an = lt * 2.2, rad = lerp(0.35, 0.12, ease.out(k)); bugAt(bug, f.clone().add(V(Math.cos(an) * rad, lerp(0.55, 0.12, ease.inOut(k)), Math.sin(an) * rad)), "happy", t, { facing: Math.sin(an) > 0 ? 1 : -1 });
      const ca = 0.25 + kio * 0.85; const c = f.clone().add(V(0, lerp(0.0, 0.4, kio), 0)); look(c.clone().add(V(Math.sin(ca) * 0.9, 0.12, Math.cos(ca) * 0.9)), c, 44, bug.position); aperture = 0.0012; fs = [NS.x, 0.8, NS.z]; fr = 1.0; break; }
    case 17: { // a red bump swells on his wrist; his eyes drift down to it, shoulders slump in total defeat. Whip-pan onto the wrist, tilt up to the face
      const H = heroAt(heroB, NS.x + 0.6, NS.z + 0.65, "stand", lt < 0.8 ? "neutral" : "weary", t, { noBlink: true, over: { r: [0.12, -0.25], l: [-0.03, -0.41] } }); smokeFx(t, candle.position.clone().add(V(0, 0.2, 0)), 0.9, 1.3);
      H.userData.chest.position.y -= 0.04 * ease.out(seg(lt, 0.8, 1.4)); const w = H.userData.arms[1].hand.getWorldPosition(V(0, 0, 0)); bump.visible = true; bump.position.copy(w).add(V(0.0, 0.04, 0.04)); bump.scale.setScalar((0.4 + 1.6 * backOut(seg(lt, 0.15, 0.6))) * (1 + 0.12 * Math.max(0, Math.sin(t * 9)))); ringAt(0, bump.position, (A(0.2) % 0.5), 0.18, 0xff5a4e, 0.5); painAt(0, bump.position.clone().add(V(0.08, 0.08, 0.02)), A(0.3), 1, 2.0); painAt(1, H.position.clone().add(V(-0.36, 1.64, 0.1)), A(0.9), -1, 2.0);
      const c = H.position.clone().add(V(0.08, 1.05, 0)); look(c.clone().add(V(lerp(0.45, 0.3, k), 0.15, lerp(1.6, 1.45, k))), c, 46, c); fs = [NS.x, 0.8, NS.z]; fr = 1.2; break; }
    case 18: { // he trudges to the window, shoves the sash up and waves her out like a tired waiter. Wide tracking from behind
      const walk = ease.inOut(seg(lt, 0, 0.8)), up = ease.out(seg(lt, 0.8, 1.15)); sash.position.y = WY - WH / 4 + up * (WH / 2 - 0.06); setCurtains(t, 0.6, up);
      const H = heroAt(heroB, lerp(WX + 0.2, WX + 0.05, walk), lerp(-0.3, RZ0 + 0.5, walk), "stand", "tired", t, { over: lt < 0.8 ? HERO["trudge"](t).over : lt < 1.2 ? { l: [-0.1, 0.38], r: [0.1, 0.38] } : { r: [0.3, 0.1 + 0.08 * Math.sin(lt * 9)], l: [-0.03, -0.41] } });
      H.position.y = lt < 0.8 ? 0.012 * Math.abs(Math.sin(t * 0.6 * 2 * Math.PI)) : 0; if (lt < 0.8) H.userData.chest.position.y -= 0.04; if (lt > 1.2) bugAt(bug, V(WX + 0.1, 1.5, lerp(RZ0 + 0.3, RZ0 - 1.0, seg(lt, 1.2, 2))), "happy", t, { facing: 1 });
      if (lt > 1.15 && lt < 1.3) hit(1.15, 0.008); const c = V(WX + 0.05, 1.25, RZ0 + 0.3); look(V(lerp(1.0, 0.7, k), 1.55, lerp(1.6, 1.1, k)), c, 46, H.position); fs = [WX, 1, -1.5]; fr = 1.6; break; }
    case 19: { // three mosquitoes fly in formation through the open window like fighter jets, over his unaware head toward the bed. Pull-back rack-focus
      setCurtains(t, 1.0, 1); const H = heroAt(heroB, WX + 0.05, RZ0 + 0.85, "stand", "tired", t, { over: { l: [-0.03, -0.41], r: [0.03, -0.41] } });
      const u = ease.inOut(k); swarm.forEach((m, i) => bugAt(m, V(WX - 0.1 + (i - 1) * 0.2, 1.75 + (i === 1 ? 0.08 : 0) - u * 0.1, lerp(RZ0 - 0.6, RZ0 + 1.2, u) - (i === 1 ? 0.1 : 0)), "manic", t + i, { facing: -1, roll: -0.15, s: 1.5 }));
      const c = V(WX, 1.6, RZ0 + 0.3); const [p, g] = move(V(WX + 1.2, 1.45, RZ0 + 2.0), V(WX + 1.4, 1.4, RZ0 + 2.4), c.clone().add(V(0, -0.25, 0)), c.clone().add(V(0, -0.3, 0.3)), k); look(p, g, 50, swarm[1].position); aperture = 0.0018; fs = [WX, 1.2, -1.5]; fr = 1.6; break; }
    case 20: { // in the pitch-black room he scrolls in bed, face lit blue; all three descend in front of the screen; he freezes and stares into the lens. Slow deadpan push-in
      const H = heroAt(heroB, BX + 0.05, BED.z0 + 0.5, "mug", lt < 1.0 ? "tired" : "disbelief", t, { noBlink: lt > 1.0, over: { r: [-0.08, 0.02], l: [0.1, 0.02], front: 0.3 } }); H.position.y = -0.05;
      const hp = H.userData.arms[1].hand; hold(H, phoneProp, 1, [0.05, 0, 0.1], [0.2, 0, 0]); phoneGlowLight.intensity = 0.9 + 0.08 * Math.sin(t * 3);
      const face = H.position.clone().add(V(0, 1.3, 0)); const sc = face.clone().add(V(0.0, -0.25, 0.35)); swarm.forEach((m, i) => bugAt(m, sc.clone().add(V((i - 1) * 0.12, lerp(0.5, 0.06, ease.out(seg(lt, 0.3 + i * 0.15, 1.3 + i * 0.1))) + (i === 1 ? 0.05 : 0), 0.05)), "smug", t + i, { facing: i === 0 ? 1 : -1 }));
      look(lerpV(face.clone().add(V(0.1, 0.0, 1.8)), face.clone().add(V(0.05, -0.02, 1.35)), ease.linear(k)), face.clone().add(V(0, -0.15, 0)), 44, face); fs = [BX, 0.9, -1.5]; fr = 1.4; break; }
  }
  // motion: a slow orbit and roll on every shot without its own big move, an impact shake on hits
  if (G.tgt && !NOORBIT.has(n)) { const sg = si % 2 ? 1 : -1, off = camera.position.clone().sub(G.tgt); off.applyAxisAngle(V(0, 1, 0), sg * 0.3 * (kio - 0.5)); off.multiplyScalar(1 - 0.14 * kio); camera.position.copy(G.tgt).add(off); camera.lookAt(G.tgt);
    if (st.dof) st.dof.uniforms.focus.value = camera.position.distanceTo(G.focus); }
  camera.rotateZ((si % 2 ? 1 : -1) * 0.045 * (kio - 0.5)); { const dd = camera.position.distanceTo(G.tgt || camera.position) * 0.004; camera.translateX(Math.sin(t * 1.7) * dd + Math.sin(t * 4.3) * dd * 0.3); camera.translateY(Math.sin(t * 2.3) * dd * 0.8); } let fl = 0;
  if (HIT && lt >= HIT.at) { const dr = (lt - HIT.at) * D / 2, d = camera.position.distanceTo(G.tgt || camera.position), e = HIT.amp * d * Math.exp(-dr * 9) * Math.sin(dr * 55); camera.translateY(e); camera.translateX(e * 0.6); camera.rotateZ(e * 0.8); fl = (HIT.flash || 0) * Math.max(0, 1 - dr / 0.12); }
  if (flashEl) flashEl.style.opacity = fl.toFixed(3); if (rflashEl) rflashEl.style.opacity = rfl.toFixed(3);
  if (povEl) { povEl.style.opacity = pov ? "1" : "0"; if (pov && ret) { camera.updateMatrixWorld(); const s = toScreen(st, ret.p.toArray(), 1080, 1920); retEl.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) scale(${ret.s.toFixed(3)})`; } }
  [heroA, heroB].forEach((h) => { if (h.visible) h.userData.faceCam(camera); }); [bug, ...swarm].forEach((m) => { if (m.visible) m.userData.faceCam(camera); });
  camFill.position.copy(camera.position).add(V(0, 0.3, 0)); fitShadow(st, fs, fr); return null;
}
boot(st, (t) => {
  for (const h of [heroA, heroB]) { h.userData.headCard.position.y = 0.25; h.userData.chest.position.y = 0.5; h.userData.rig.scale.set(1, 1, 1); h.traverse((o) => { if (o.material && o.material.emissiveMap && o.material !== h.userData.headCard?.userData?.face?.material) o.material.emissiveIntensity = 0.28; }); }
  for (const h of [heroA, heroB]) h.userData.headCard.userData.face.material.emissiveIntensity = 0.12;
  bug.scale.setScalar(1); bug.userData.head.rotation.set(0, 0, 0); pillowProp.scale.set(1, 1, 1); flame.visible = true; flameGlow.visible = true; lampBtn.position.y = 0.035; knob.rotation.z = 0; motes.material.size = 0.01;
  return draw(t); });
ready();
