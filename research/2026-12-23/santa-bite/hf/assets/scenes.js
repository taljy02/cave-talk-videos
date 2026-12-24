// "Why You Can't Out-Smart a Mosquito": the owner's breakdown (../../breakdown_owner.md) as 25 fast shots (../../package.md v2), 45 s, 9:16.
// One minimalist bedroom: wooden bed with a crumpled white duvet against the left wall, nightstand with lamp and phone on its right,
// tall oscillating pedestal fan in the corner, window with thin curtains behind the bed (back wall), wall switch by the door (right wall).
// Lighting arc: moonlight blue > moonlight + hallway rim > harsh ceiling white > warm amber lamp and candle > dark room, blue phone glow.
// Characters: the hero (stick.js: 2D body, 3D head, bedhead tuft; navy tee + gray shorts, then red pajamas) and the mosquito (mosquito.js).
import * as THREE from "three";
import { stage, fitShadow, rng, boot, ease, toScreen, blob } from "./stone-kit.js?v=11";
import { post } from "./look.js?v=11";
import { puppet, setPuppet, drawHead } from "./stick.js?v=11";
import { mosquito, setMosquito } from "./mosquito.js?v=11";
import { HERO } from "./moves.js?v=11";
import { head3d, inked } from "./head3d.js?v=11";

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
const ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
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

// ---------------- Christmas dressing (2026-12-23 "The mosquito that fired Rudolph") ----------------
fan.visible = false;
const tree = new THREE.Group(); tree.position.set(-0.02, 0, -1.8); tree.scale.setScalar(0.8); scene.add(tree);
{ const trunk = inked(new THREE.CylinderGeometry(0.06, 0.07, 0.25, 12), 0x6b4226, 0.08); trunk.position.y = 0.125; tree.add(trunk);
  const pot = inked(new THREE.CylinderGeometry(0.16, 0.13, 0.2, 18), 0xc0392b, 0.06); pot.position.y = 0.1; tree.add(pot);
  [[0.55, 0.6, 0.45], [0.45, 0.55, 0.85], [0.33, 0.5, 1.2], [0.2, 0.42, 1.5]].forEach(([r, h, y]) => { const c = inked(new THREE.ConeGeometry(r, h, 20), 0x2e7d43, 0.05); c.position.y = y; tree.add(c); }); }
const bulbCols = [0xff4040, 0xffd23f, 0x40a0ff, 0x60ff80, 0xff80d0]; const bulbs = [];
for (let i = 0; i < 26; i++) { const r = rng(500 + i), y = 0.4 + r() * 1.25, rad = 0.52 * (1 - (y - 0.3) / 1.55) + 0.02, a = r() * Math.PI * 2; const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: bulbCols[i % 5] })); m.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); tree.add(m); bulbs.push(m); }
const treeStar = new THREE.Sprite(new THREE.SpriteMaterial({ map: starT, transparent: true, depthWrite: false })); treeStar.scale.set(0.24, 0.24, 1); treeStar.position.y = 1.78; tree.add(treeStar);
const treeLight = new THREE.PointLight(0xffb060, 0.9, 3.5, 1.5); treeLight.position.set(0, 1.0, 0.4); tree.add(treeLight);
// stocking on the footboard, paper chain over the window
const stocking = new THREE.Group(); stocking.position.set(BX + 0.25, 0.55, BED.z1 + 0.07); scene.add(stocking);
{ const leg = inked(new THREE.BoxGeometry(0.12, 0.26, 0.04), 0xc0392b, 0.06); leg.position.y = -0.13; stocking.add(leg); const foot = inked(new THREE.BoxGeometry(0.18, 0.09, 0.04), 0xc0392b, 0.06); foot.position.set(0.04, -0.25, 0); stocking.add(foot); const cuff = inked(new THREE.BoxGeometry(0.15, 0.06, 0.05), 0xffffff, 0.06); cuff.position.y = 0.0; stocking.add(cuff); }
for (let i = 0; i < 14; i++) { const u = i / 13, x = lerp(WIN.x0 - 0.2, WIN.x1 + 0.2, u), y = WIN.y1 + 0.28 - 0.18 * Math.sin(Math.PI * u); const m = mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: bulbCols[i % 5] }), x, y, RZ0 + 0.06); m.castShadow = false; bulbs.push(m); }
// Santa hat for the hero in bed
const santaHat = (parent, y = 0.24, s = 1) => { const g = new THREE.Group(); g.position.y = y; g.scale.setScalar(s); parent.add(g); const c = inked(new THREE.ConeGeometry(0.2, 0.38, 24), 0xc8202a, 0.06); c.position.set(0.03, 0.17, 0); c.rotation.z = -0.35; g.add(c);
  const brim = inked(new THREE.TorusGeometry(0.19, 0.045, 10, 28), 0xffffff, 0.05); brim.rotation.x = Math.PI / 2; g.add(brim); const pom = inked(new THREE.SphereGeometry(0.06, 14, 10), 0xffffff, 0.08); pom.position.set(0.16, 0.33, 0); g.add(pom); return g; };
{ const h = santaHat(bh, 0.22, 1), q = 1.0; h.children[0].position.set(0.03, 0.17 * Math.cos(q), 0.17 * Math.sin(q)); h.children[0].rotation.set(q, 0, -0.35); h.children[2].position.set(0.15, 0.33 * Math.cos(q) + 0.02, 0.33 * Math.sin(q)); } // flops up, clear of the headboard
// Santa: the same puppet style, red suit, beard, hat, and a nose that can swell and glow
const santa = puppet({ shirt: "#c8202a", pants: "#c8202a", hat: "none", buttons: true, long: true, scale: 1.12 }); scene.add(santa);
santaHat(santa.userData.headCard, 0.22, 1.05);
{ const hc = santa.userData.headCard; const beard = inked(new THREE.SphereGeometry(0.2, 24, 16), 0xffffff, 0.06); beard.scale.set(1.15, 0.85, 0.55); beard.position.set(0, -0.2, 0.16); hc.add(beard);
  const stache = inked(new THREE.SphereGeometry(0.08, 16, 10), 0xffffff, 0.08); stache.scale.set(1.6, 0.55, 0.6); stache.position.set(0, -0.07, 0.25); hc.add(stache); hc.userData.stache = stache;
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.06, 0.02), new THREE.MeshStandardMaterial({ color: 0x1b1f26 })); belt.position.set(0, 0.2, 0.03); santa.userData.hips.add(belt); const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.025), new THREE.MeshStandardMaterial({ color: 0xffd23f, metalness: 0.6, roughness: 0.3 })); buckle.position.set(0, 0.2, 0.04); santa.userData.hips.add(buckle); }
const noseM = new THREE.MeshStandardMaterial({ color: 0xf0a090, emissive: 0xff2010, emissiveIntensity: 0, roughness: 0.5 });
const nose = inked(new THREE.SphereGeometry(0.045, 16, 12), 0xf0a090, 0.1, noseM); nose.position.set(0, -0.0, 0.27); santa.userData.headCard.add(nose);
const noseGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: 0xff2a1a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); noseGlow.scale.set(0.6, 0.6, 1); nose.add(noseGlow);
const noseLight = new THREE.PointLight(0xff2a1a, 0, 4, 1.4); nose.add(noseLight); noseLight.position.z = 0.1;
function setNose(k, t) { nose.scale.setScalar(1 + 1.35 * k); noseM.color.set(k > 0.05 ? 0xff3020 : 0xf0a090); noseM.emissiveIntensity = 0.85 * k; noseGlow.material.opacity = 0.4 * k * (0.85 + 0.15 * Math.sin(t * 6)); noseGlow.scale.setScalar(0.2 + 0.25 * k); noseLight.intensity = 0.5 * k; }
const sack = new THREE.Group(); { const b = inked(new THREE.SphereGeometry(0.28, 20, 14), 0xc08a4a, 0.05); b.scale.set(1, 1.15, 0.9); b.position.y = 0.05; sack.add(b); const tie = inked(new THREE.CylinderGeometry(0.06, 0.09, 0.12, 12), 0x6b4226, 0.08); tie.position.y = 0.36; sack.add(tie); }
// the present: a box with a ribbon and a tag
const gift = new THREE.Group(); scene.add(gift);
{ const bx = inked(new THREE.BoxGeometry(0.34, 0.24, 0.3), 0x2e9e5b, 0.04); bx.position.y = 0.12; gift.add(bx);
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.245, 0.305), std(0xffd23f)); r1.position.y = 0.12; gift.add(r1); const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.345, 0.245, 0.06), std(0xffd23f)); r2.position.y = 0.12; gift.add(r2);
  for (const s of [-1, 1]) { const bw = inked(new THREE.TorusGeometry(0.05, 0.018, 8, 16), 0xffd23f, 0.08); bw.position.set(s * 0.05, 0.27, 0); bw.rotation.y = Math.PI / 2; gift.add(bw); } }
const SANTA_AT = V(0.42, 0, -1.45), SANTA_BED = V(-0.36, 0, -1.02); chair.visible = false;
// v2 (owner's production notes, 2026-12-23): fists on the blanket, sleepy Zs, a warm key light so faces read, the whole window slides open
const FISTS = [-1, 1].map(() => { const h = inked(new THREE.SphereGeometry(0.042, 14, 10), 0xffffff, 0.14); scene.add(h); return h; });
function fists(z, y, spread = 0.2, wob = 0) { FISTS.forEach((h, i) => { h.visible = true; h.position.set(BX + (i ? spread : -spread), y + wob * (i ? 1 : -1), z); }); }
const zT = cvTex(128, 128, (g) => { g.font = "900 110px 'Inter Display', Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 18; g.lineJoin = "round"; g.strokeStyle = "#14181f"; g.strokeText("z", 64, 58); g.fillStyle = "#ffffff"; g.fillText("z", 64, 58); });
const ZED = SPR(zT, 6);
function zzz(set, o, age, size = 0.13) { if (age < 0) return; for (let i = 0; i < 3; i++) { const z = ZED[set * 3 + i], u = (age * 0.55 + i / 3) % 1; if (age * 0.55 + i / 3 < 0.33 * (i + 1) && age < 0.3) continue; z.visible = true; z.position.copy(o).add(V(0.05 + 0.16 * u + 0.02 * Math.sin(u * 9), 0.36 * u, 0)); z.scale.setScalar(size * (0.45 + 0.75 * u)); z.material.opacity = Math.sin(Math.PI * Math.min(1, u * 1.02)); } }
const keyWarm = new THREE.PointLight(0xffd2a0, 0, 5, 1.2); scene.add(keyWarm);
Object.assign(L.NIGHT, { hs: 0x3c4c80, hg: 0x141620, hi: 0.6, mf: 1.0, exp: 1.12, fill: [0xb4c2ff, 0.85] }); Object.assign(L.BLUE, { exp: 1.12, fill: [0xb8c6ff, 0.85] });
function openWindow(k) { sash.position.y = WY - WH / 4 + k * (WH + 0.1); upperSash.position.y = WY + WH / 4 + k * (WH + 0.1); } // both panes slide up inside the wall
// one flight path for the mosquito, shared by neighbouring shots so she never jumps
const E0 = HEAD_PILLOW.clone(), GUY_NOSE = E0.clone().add(V(0, 0.185, 0.2)), LAND = V(0, 0.086, 0);
const orbit8 = (lt) => { const a = 0.5 + lt * 3.3; return E0.clone().add(V(0.3 + Math.sin(a) * 0.4, 0.3 + Math.sin(a * 2) * 0.11, 0.42 + Math.cos(a) * 0.1)); };
const P2 = orbit8(2), P3 = PLUME_PATH.getPoint(0.34), P4 = V(BX + 0.2, BED.top + 0.36, BED.z0 + 0.72);
const face1 = (dx) => (dx > 0 ? 1 : -1);

function world(idx, t) {
  [heroA, heroB, bedHead, bug, ...swarm, bedArm, bump, candle, heroShadow, santa, gift, ...FISTS, ...ZED, ...FX_ALL].forEach((o) => (o.visible = false)); ALL_FX.forEach((o) => (o.visible = false));
  HELD.forEach((o) => { o.visible = false; scene.add(o); }); scene.add(sack); sack.visible = false;
  setLight(idx <= 4 ? "BLUE" : "NIGHT", t); treeLight.intensity = 0.9 + 0.1 * Math.sin(t * 3);
  bulbs.forEach((b, i) => { const on = Math.sin(t * 2.4 + i * 1.3) > -0.3; b.material.color.set(on ? bulbCols[i % 5] : 0x2a2a2a); });
  lamp.rotation.set(0, 0, 0); phone.position.set(NS.x + 0.12, 0.56, NS.z + 0.08); phone.rotation.set(0, 0.3, 0); phone.visible = true; phoneLight.intensity = 0; pjFold.visible = true; swToggle.position.y = SW.y - 0.012;
  openWindow(idx >= 5 && idx <= 8 ? 1 : 0); setNose(0, t); keyWarm.intensity = idx >= 4 && idx <= 8 ? 1.5 : 0.5; keyWarm.position.set(idx >= 5 ? 0.35 : -0.9, 1.75, idx >= 5 ? 0.35 : 0.1);
  if (idx <= 1 || idx === 9) setDuvet({ top: BED.z0 + 0.62, body: 1, t }); else if (idx <= 3) setDuvet({ top: BED.z0 + 0.1, body: 1, head: 1, t }); else setDuvet({ top: BED.z0 + 0.5, body: 1, t });
  setCurtains(t, idx >= 5 && idx <= 8 ? 1.0 : 0.3, idx >= 5 && idx <= 8 ? 0.6 : 0);
}
function santaAt(pos, pose, expr, t, o = {}) { const s = santa; s.visible = true; s.position.copy(pos); setPuppet(s, { pose, expr, blink: o.noBlink ? 0 : blinkAt(t, 4), breathe: t, over: o.over }); s.userData.head.rotation.z += Math.sin(t * 1.7) * 0.04; s.userData.headCard.rotation.y = o.turn || 0; return s; }
function sackAt(x, z, k = 1) { sack.visible = true; sack.position.set(x, 0.3, z); sack.rotation.set(0, 0, 0); sack.scale.setScalar(k); }

const SHOTS = T.shots, NOORBIT = new Set([1, 5, 6, 7, 8, 11]);
function draw(t) {
  let si = SHOTS.findIndex((x) => t < x[2]); if (si < 0) si = SHOTS.length - 1; const [n, a0, b0] = SHOTS[si], D = b0 - a0, idx = ORDER.indexOf(n);
  const lt = clamp((t - a0) / D) * 2, k = clamp(lt / 2), kio = ease.inOut(k), LT = lt;
  HIT = null; world(idx, t); aperture = 0.001; let fs = [-0.6, 0.6, -1.0], fr = 3.2, pov = 0, ret = null, rfl = 0; const A = (x) => (lt - x) * D / 2;
  switch (n) {
    case 1: { // HOOK, cinematic close-up: she hovers huge in the foreground, he lies dead still behind her, the tree twinkles out of focus
      lying("smugshut", t, { noBlink: true }); const p = lerpV(V(-1.98, 1.3, 0.5), V(-1.9, 1.24, 0.28), kio), g = V(-0.88, 0.9, -1.7); look(p, g, 58, E0);
      camera.updateMatrixWorld(); const cd = g.clone().sub(p).normalize(), rt = new THREE.Vector3().crossVectors(cd, V(0, 1, 0)).normalize();
      const near = p.clone().add(cd.clone().multiplyScalar(lerp(0.62, 0.88, kio))).add(rt.clone().multiplyScalar(0.07 + 0.05 * Math.sin(t * 2.1))).add(V(0, 0.07 + 0.03 * Math.sin(t * 3.3), 0));
      const go = ease.in(seg(lt, 1.55, 2)); bugAt(bug, lerpV(near, orbit8(0), go), lt < 1.2 ? "smug" : "manic", t, { facing: -1, s: lerp(1.35, 1.2, go), roll: 0.1 * Math.sin(t * 2.6) - 0.35 * go }); look(p, g, 58, lerpV(bug.position, E0, 0.35)); aperture = 0.0007; fs = [-0.9, 0.7, -1.5]; fr = 2.2; break; }
    case 2: { // she loops past his ear; his eyes snap open and track her; the head recoils into the pillow
      const pos = orbit8(lt), ahead = orbit8(lt + 0.05), dx = ahead.x - pos.x, sp = spring((lt - 0.6) * D / 2); lying(lt < 0.6 ? "smugshut" : "dread", t, { noBlink: true, turn: lt > 0.6 ? clamp((pos.x - E0.x) * 0.8 + 0.5) * 0.7 - 0.35 : 0 });
      bedHead.scale.set(1 + 0.1 * sp, 1 - 0.1 * sp, 1); bugAt(bug, pos, "manic", t, { facing: face1(dx), roll: clamp(Math.abs(dx) * 14) * 0.25 * -face1(dx), s: 1.2, sx: 1 + clamp(Math.abs(dx) * 16) * 0.18 });
      if (lt > 0.6) hit(0.6, 0.012); painAt(0, E0.clone().add(V(0.36, 0.34, 0.1)), A(0.6), 1, 0.6); look(E0.clone().add(V(lerp(1.0, 0.85, k), 0.7, lerp(1.15, 0.95, k))), E0.clone().add(V(0.1, 0.16, 0)), 50, E0); fs = [E0.x, 0.8, E0.z]; fr = 1.4; break; }
    case 3: { // blanket whip: he grabs, yanks it over his head, it balloons like a parachute and slaps down; she is blown back; the lump trembles
      const grab = ease.out(seg(lt, 0, 0.3)), pull = backOut(seg(lt, 0.4, 0.95)), billow = Math.sin(Math.PI * seg(lt, 0.4, 1.25)), top = lerp(BED.z0 + 0.62 + 0.16 * grab, BED.z0 + 0.06, pull), shut = seg(lt, 0.85, 1.05), shake = lt > 1.15 ? Math.sin(t * 46) * 0.012 : 0;
      setDuvet({ top, body: 1 + 0.25 * billow, head: shut * (1.05 + shake * 6) + 0.35 * spring((lt - 1.05) * D / 2), lift: billow * 1.7, ripple: billow, t }); if (lt < 0.95) lying("dread", t, { noBlink: true });
      fists(top + 0.02, BED.top + 0.12, 0.2, shake);
      const u = ease.out(seg(lt, 0.55, 1.5)), pos = lerpV(lerpV(P2, P2.clone().add(V(0.05, 0.08, 0)), seg(lt, 0, 0.55)), P3, u).add(V(0, 0.1 * Math.sin(Math.PI * u), 0)); bugAt(bug, pos, lt > 0.55 && lt < 1.3 ? "wow" : "smug", t, { facing: -1, s: 1.2, roll: -0.7 * Math.sin(Math.PI * u) });
      if (lt > 0.5 && lt < 1.4) windFx(t, E0.clone().add(V(0.25, 0.2, 0.2)), V(0.8, 0.35, 0.5), 8, 0.9, [0.35, 0.3], 0.8 * Math.sin(Math.PI * seg(lt, 0.5, 1.4)), 2.2);
      const c = V(BX + 0.2, BED.top + 0.34, BED.z0 + 0.7); look(V(lerp(0.35, 0.15, k), lerp(1.55, 1.35, k), lerp(0.75, 0.45, k)), c, 52, c); fs = [BX, 0.6, -1.3]; fr = 1.8; if (lt > 1.0) hit(1.0, 0.016); break; }
    case 4: { // tension: she rides his breath down the trail, slower and slower, until she is nose to nose with the lump; the camera travels with her
      const br = 0.5 + 0.5 * Math.sin(t * 6.5); setDuvet({ top: BED.z0 + 0.06, body: 1, head: 1.0 + 0.12 * br, t }); fists(BED.z0 + 0.12, BED.top + 0.1, 0.25, Math.sin(t * 46) * 0.006); plumeFx(t, 0.36, 0.75);
      const u = ease.inOut(seg(lt, 0, 1.75)), along = PLUME_PATH.getPoint(lerp(0.34, 0.0, u)), pos = lerpV(along, P4, ease.in(u)).add(V(0, 0.05 * Math.sin(u * 13) * (1 - u), 0.05 * Math.cos(u * 11) * (1 - u))); if (lt < 0.1) pos.lerp(P3, 1 - lt * 10);
      bugAt(bug, pos, "manic", t, { facing: -1, roll: 0.16 * Math.sin(lt * 6) * (1 - u) + 0.12 * u, s: 1.2 }); bug.userData.head.rotation.z = Math.sin(lt * 14) * 0.15;
      const c = lerpV(P3, P4, u).add(V(-0.08, -0.02, 0)); look(c.clone().add(V(lerp(0.95, 0.62, kio), lerp(0.42, 0.24, kio), lerp(1.35, 0.95, kio))), c, 50, pos); fs = [BX, 0.8, -1.3]; fr = 1.6; break; }
    case 5: { // he peeks out, she is on his nose... then the camera whips to the window: it flies open, Santa pops up grinning and hops in
      const peek = ease.out(seg(lt, 0.05, 0.3)), top = lerp(BED.z0 + 0.06, BED.z0 + 0.58, peek); setDuvet({ top, body: 1, head: 1 - peek, t }); fists(top + 0.02, BED.top + lerp(0.1, 0.15, peek), 0.2); lying("dread", t, { noBlink: true });
      landOn(bug, GUY_NOSE, P4, lt, 0.15, 0.5, t, "manic", { landed: "smug", facing: -1 });
      const op = backOut(seg(lt, 0.95, 1.12)); openWindow(clamp(op)); setCurtains(t, 0.4 + 2 * seg(lt, 0.95, 1.1), 1.1 * seg(lt, 0.95, 1.2));
      const rise = backOut(seg(lt, 1.12, 1.35)), hop = ease.inOut(seg(lt, 1.58, 1.86)), landed = lt > 1.86, ls = spring((lt - 1.86) * D / 2);
      if (lt > 1.1) { const S = santaAt(V(0.42, lerp(-1.25, 0, rise) + 0.5 * Math.sin(Math.PI * hop), lerp(RZ0 - 0.4, SANTA_AT.z, hop)), hop > 0 && hop < 1 ? "carry" : "window", landed ? "proud" : "grin", t, { noBlink: true, over: hop > 0 && hop < 1 ? { l: [-0.3, 0.1], r: [0.3, 0.1], lf: [-0.16, -0.38], rf: [0.16, -0.38] } : undefined }); S.userData.rig.scale.set(1.12 * (1 + 0.16 * ls), 1.12 * (1 - 0.18 * ls), 1.12); }
      if (landed) puffFx(V(0.42, 0.08, SANTA_AT.z + 0.15), A(1.86));
      const wp = ease.inOut(seg(lt, 0.8, 1.0)), g = lerpV(E0.clone().add(V(0.06, 0.16, 0)), V(0.4, 1.3, RZ0), wp), p = lerpV(E0.clone().add(V(0.55, 0.62, 1.15)), V(0.15, 1.5, lerp(0.85, 0.6, seg(lt, 1, 2))), wp); look(p, g, lerp(46, 56, wp), wp > 0.5 ? V(0.4, 1.4, RZ0 + 0.3) : E0);
      if (lt > 1.86) hit(1.86, 0.014); else if (lt > 1.0) hit(1.0, 0.016); fs = [lerp(E0.x, 0.4, wp), 1.0, -1.7]; fr = 1.7; break; }
    case 6: { // he stares, eyes huge; Santa slowly turns his head toward the bed; SNAP, eyes squeezed shut, fake snoring, with her still on his nose
      const turn = lerp(0.75, -0.95, ease.inOut(seg(lt, 0.45, 1.15))), shut = lt > 1.02, sq = spring((lt - 1.02) * D / 2), pull = ease.out(seg(lt, 1.02, 1.15)), top = BED.z0 + lerp(0.62, 0.5, pull);
      setDuvet({ top, body: 1, t }); fists(top + 0.02, BED.top + 0.15 + 0.02 * pull, 0.2, shut ? 0 : Math.sin(t * 40) * 0.006); lying(shut ? (lt < 1.5 ? "squeeze" : "smugshut") : "disbelief", t, { noBlink: true, turn: shut ? 0 : 0.35 }); bedHead.scale.set(1 + 0.16 * sq, 1 - 0.16 * sq, 1);
      bugAt(bug, GUY_NOSE.clone().add(LAND), shut ? "smug" : "manic", t * 2.5, { still: true, flap: "fold", facing: shut ? -1 : 1 }); if (shut) zzz(0, E0.clone().add(V(0.12, 0.3, 0.12)), A(1.45), 0.17);
      santaAt(SANTA_BED, "hips", lt < 1.2 ? "neutral" : "sly", t, { turn }); sackAt(0.1, -0.85); if (shut) hit(1.02, 0.012);
      const c = V(-0.86, 1.12, -1.35); look(V(lerp(-0.72, -0.78, k), lerp(1.42, 1.38, k), lerp(1.7, 1.42, kio)), c, 54, V(-0.9, 1.1, -1.4)); fs = [-0.8, 0.9, -1.3]; fr = 1.9; break; }
    case 7: { // POV: from his nose she looks at him, whips round to Santa, the reticle locks, then a dive-zoom straight at the nose
      santaAt(SANTA_BED, "hips", "smile", t, { noBlink: true }); sackAt(0.1, -0.85); lying("smugshut", t, { noBlink: true }); fists(BED.z0 + 0.52, BED.top + 0.17, 0.2);
      const eye0 = E0.clone().add(V(0.12, 0.5, 0.95)); santa.userData.faceCam({ position: eye0 }); santa.updateMatrixWorld(true); const nz = nose.getWorldPosition(V(0, 0, 0)), turn = ease.inOut(seg(lt, 0.35, 0.7)), dive = ease.in(seg(lt, 1.25, 2)), aim = lerpV(E0.clone().add(V(0, 0.05, 0)), nz, turn);
      const back = nz.clone().sub(eye0).normalize(), end = nz.clone().sub(back.clone().multiplyScalar(0.42)), wob = (1 - dive) * 0.012; look(lerpV(eye0, end, dive).add(V(Math.sin(t * 9) * wob, Math.sin(t * 11.3) * wob, 0)), aim, lerp(54, 40, dive), aim);
      pov = 1; ret = { p: nz.clone(), s: lt < 0.7 ? 0.001 : lerp(2.6, 0.95, backOut(seg(lt, 0.75, 1.05))) * (1 + 0.6 * dive) * (1 + 0.05 * Math.sin(t * 20)) }; fs = [-0.6, 1.1, -1.1]; fr = 1.8; if (lt > 1.05) hit(1.05, 0.008); break; }
    case 8: { // THE BITE: lands on the tip, rears back, everything goes quiet, JAB (freeze, red flash); Santa's eyes cross down at it; then the nose swells and blazes
      const J = 0.72, lt = hstop(LT, J, 5, D), rear = ease.out(seg(lt, 0.42, 0.62)), jab = ease.in(seg(lt, 0.64, J)), ra = (LT - J) * D / 2, sp = LT > J + 0.12 ? spring((LT - J - 0.12) * D / 2) : 0;
      const cross = LT > J + 0.16, gl = seg(LT, 1.28, 1.55), swell = gl > 0 ? backOut(gl) : 0, wow = LT > 1.5;
      const S = santaAt(SANTA_BED, "stand", LT < J ? "smile" : wow ? "wow" : cross ? "crossed" : "disbelief", t, { noBlink: true, over: { lean: 0.1 * sp, l: [-0.03 - 0.2 * swell, -0.41 + 0.35 * swell], r: [0.03 + 0.2 * swell, -0.41 + 0.35 * swell] } }); S.userData.headCard.position.y = 0.25 + 0.04 * Math.max(0, sp); if (cross && !gl) S.userData.head.rotation.z += 0.03 * Math.sin(t * 30);
      setNose(swell * (1 + 0.08 * Math.sin(t * 14) * gl), t); sackAt(0.1, -0.85); S.userData.faceCam({ position: SANTA_BED.clone().add(V(0.12, 1.1, 1.5)) }); S.updateMatrixWorld(true);
      const nz = nose.getWorldPosition(V(0, 0, 0)), nr = 0.045 * 1.12 * nose.scale.x, spot = nz.clone().add(V(-0.02 + 0.035 * -rear * (1 - jab), nr * 0.92, 0.03));
      landOn(bug, spot, spot.clone().add(V(-0.75, 0.32, 0.35)), lt, 0, 0.36, t, "manic", { landed: jab >= 1 ? "happy" : "manic", facing: 1, roll: 0.35 * rear - 0.85 * jab + 0.5 * seg(LT, J + 0.2, 1.1) }); bug.scale.multiplyScalar(0.95);
      ringAt(0, nz, A(J), 0.55, 0xff3a2e, 0.4); sparksAt(nz, A(J), 0.28, 0xffb0a0); starAt(0, nz.clone().add(V(0.21, 0.13, 0.02)), A(J), 0.26); ringAt(1, nz, A(1.32), 0.95, 0xff5a3a, 0.5); ringAt(2, nz, A(1.45), 0.7, 0xffc07a, 0.5); if (gl > 0) sparksAt(nz, A(1.34), 0.5, 0xffd060);
      rfl = LT > J ? Math.max(0, 1 - ra / 0.4) * 0.75 : 0; rfl = Math.max(rfl, 0.28 * swell); keyWarm.intensity = 1.5 - 0.9 * gl;
      const c = nz.clone().add(V(0, lerp(-0.12, -0.05, seg(LT, J, 0.9)), 0)), dist = LT < J ? lerp(1.55, 1.2, ease.inOut(seg(LT, 0, J))) : gl > 0 ? lerp(0.98, 1.45, ease.out(gl)) : lerp(1.08, 0.98, seg(LT, J, 1.28)); look(c.clone().add(V(0.12, 0.05, dist)), c, 46, c); if (LT > 1.3) HIT = { at: 1.3, amp: 0.02, flash: 0 }; else if (LT > J) hit(J, 0.03, 0.25); fs = [SANTA_BED.x, 1, SANTA_BED.z]; fr = 1.3; break; }
    case 9: { // proud: he points at the blazing nose, chest out; she drifts off, full; then he struts to the window with the nose lighting the way
      const go = ease.inOut(seg(lt, 1.05, 2)), walk = lt > 1.05, pop = backOut(seg(lt, 0.1, 0.4)), base = HERO["walk"](t).over;
      const S = santaAt(lerpV(SANTA_BED, V(0.42, 0, -1.72), go).add(V(0, walk ? 0.03 * Math.abs(Math.sin(t * 2 * Math.PI)) : 0, 0)), "hips", walk ? "proud" : "grin", t, { noBlink: true, turn: walk ? 0.55 * seg(lt, 1.05, 1.25) : 0, over: walk ? { ...base, r: [0.0, 0.3], front: 0.56 } : { r: [lerp(0.1, 0.0, pop), lerp(-0.3, 0.3 + 0.02 * Math.sin(t * 16), pop)], front: 0.56, lean: 0.05 * pop } });
      S.userData.rig.scale.set(1.12 * (1 + 0.05 * spring((lt - 0.4) * D / 2)), 1.12 * (1 + 0.05 * Math.sin(t * 5)), 1.12); setNose(1, t); S.updateMatrixWorld(true); const nz = nose.getWorldPosition(V(0, 0, 0)); lying("smugshut", t, { noBlink: true }); if (walk) sackAt(lerp(0.1, 0.72, go), lerp(-0.85, -1.6, go), 0.9); else sackAt(0.1, -0.85);
      const fu = ease.inOut(seg(lt, 0.35, 1.5)), n0 = V(SANTA_BED.x, 1.72, SANTA_BED.z + 0.36), pos = lerpV(n0, V(BX + 0.2, 1.05, -0.8), fu).add(V(0, 0.1 * Math.sin(Math.PI * fu) + 0.03 * Math.sin(t * 5), 0)); bugAt(bug, pos, "happy", t, { facing: -1, s: 0.98, roll: 0.15 * Math.sin(t * 4) });
      ringAt(0, nz, ((lt * 0.7) % 0.9), 0.5, 0xff4a3a, 0.9); const c = lerpV(V(-0.36, 1.3, -1.1), V(0.27, 1.25, -1.6), go); look(c.clone().add(V(lerp(0.25, 0.1, k), lerp(0.02, 0.2, k), lerp(2.0, 2.35, kio))), c, 52, S.position.clone().add(V(0, 1.4, 0))); fs = [-0.2, 1, -1.3]; fr = 1.9; break; }
    case 10: { // payoff, held: he sleeps for real now, smiling; the present sits on the duvet; she drops onto the bow, folds up and falls asleep on it
      lying("smugshut", t, { noBlink: true }); gift.visible = true; gift.position.set(BX + 0.36, BED.top + 0.1, -0.92); gift.rotation.y = 0.4; const bow = gift.position.clone().add(V(0, 0.32, 0.02));
      const down = landOn(bug, bow, V(BX + 0.62, 1.3, -0.7), lt, 0, 0.42, t, "happy", { landed: "happy", facing: -1 }); bug.scale.multiplyScalar(1.15); if (down) { bug.position.y -= 0.03 * seg(lt, 0.6, 0.9); bug.scale.y *= 1 + 0.05 * Math.sin(t * 3); zzz(1, bow.clone().add(V(0.02, 0.14, 0)), A(0.75), 0.11); }
      const sq = spring((lt - 0.42) * D / 2); gift.scale.set(1 + 0.08 * sq, 1 - 0.1 * sq, 1 + 0.08 * sq); zzz(0, E0.clone().add(V(0.1, 0.32, 0.1)), t, 0.14);
      const c = V(BX + 0.2, BED.top + 0.3, -1.3); look(V(lerp(-1.0, -1.08, kio), lerp(1.62, 1.55, kio), lerp(0.62, 0.36, kio)), c, 50, gift.position); fs = [BX, 0.7, -1.0]; fr = 1.6; break; }
    case 11: { // the thumbnail still (thumb.py), never in the video: dark room, the nose is the lamp, she is drinking from it
      setLight("NIGHT", t); openWindow(1); hemi.color.set(0x2a3f9a); hemi.intensity = 0.3; camFill.color.set(0xffffff); camFill.intensity = 0.85; moonFill.intensity = 0.9; treeLight.intensity = 1.5; keyWarm.color.set(0xfff0dc); keyWarm.intensity = 1.3; keyWarm.position.set(-0.6, 1.95, 0.3); if (st.bloom) st.bloom.strength = 0.12;
      const S = santaAt(SANTA_BED, "stand", "shock", t, { noBlink: true, over: { l: [-0.03, -0.41], r: [0.03, -0.41] } }); S.userData.head.rotation.z = 0.1; setNose(0.6, 0.26); noseM.color.set(0xff1408); noseM.emissive.set(0xff0800); noseM.emissiveIntensity = 0.55; nose.scale.setScalar(2.55); nose.position.set(-0.02, -0.115, 0.27); noseLight.intensity = 0.2; noseGlow.material.opacity = 0; santa.userData.headCard.userData.stache.position.set(0, -0.25, 0.27); tree.position.set(0.34, 0.18, -1.75);
      S.userData.faceCam({ position: SANTA_BED.clone().add(V(0.1, 1.1, 1.5)) }); S.updateMatrixWorld(true); const nz = nose.getWorldPosition(V(0, 0, 0)); bugAt(bug, nz.clone().add(V(0.235, -0.015, 0.14)), "happy", 0.3, { still: true, flap: "fold", facing: -1, s: 1.75, roll: 0.12 });
      window.__nose = [nz.x, nz.y, nz.z]; const c = nz.clone().add(V(0.07, 0.2, 0)); look(c.clone().add(V(0.1, -0.12, 1.5)), c, 50, nz); aperture = 0.0022; look(c.clone().add(V(0.1, -0.12, 1.5)), c, 50, nz); { camera.updateMatrixWorld(); window.__noseScreen = toScreen(st, window.__nose, 1080, 1920); } fs = [SANTA_BED.x, 1, SANTA_BED.z]; fr = 1.3; break; }
  }
  if (G.tgt && !NOORBIT.has(n)) { const sg = si % 2 ? 1 : -1, off = camera.position.clone().sub(G.tgt); off.applyAxisAngle(V(0, 1, 0), sg * 0.22 * (kio - 0.5)); off.multiplyScalar(1 - 0.1 * kio); camera.position.copy(G.tgt).add(off); camera.lookAt(G.tgt);
    if (st.dof) st.dof.uniforms.focus.value = camera.position.distanceTo(G.focus); }
  camera.rotateZ((si % 2 ? 1 : -1) * 0.035 * (kio - 0.5)); let fl = 0;
  if (HIT && lt >= HIT.at) { const dr = (lt - HIT.at) * D / 2, d = camera.position.distanceTo(G.tgt || camera.position), e = HIT.amp * d * Math.exp(-dr * 9) * Math.sin(dr * 55); camera.translateY(e); camera.translateX(e * 0.6); camera.rotateZ(e * 0.8); fl = (HIT.flash || 0) * Math.max(0, 1 - dr / 0.12); }
  if (flashEl) flashEl.style.opacity = fl.toFixed(3); if (rflashEl) rflashEl.style.opacity = rfl.toFixed(3);
  if (povEl) { povEl.style.opacity = pov.toFixed(3); if (pov && ret) { camera.updateMatrixWorld(); const s = toScreen(st, ret.p.toArray(), 1080, 1920); retEl.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) scale(${ret.s.toFixed(3)})`; } }
  [heroA, heroB, santa].forEach((h) => { if (h.visible) h.userData.faceCam(camera); }); [bug, ...swarm].forEach((m) => { if (m.visible) m.userData.faceCam(camera); });
  camFill.position.copy(camera.position).add(V(0, 0.3, 0)); fitShadow(st, fs, fr); return null;
}
boot(st, (t) => {
  for (const h of [heroA, heroB, santa]) { h.userData.headCard.position.y = 0.25; h.userData.chest.position.y = 0.5; h.userData.rig.scale.setScalar(h === santa ? 1.12 : 1); h.traverse((o) => { if (o.material && o.material.emissiveMap && o.material !== h.userData.headCard?.userData?.face?.material) o.material.emissiveIntensity = 0.28; }); }
  for (const h of [heroA, heroB, santa]) h.userData.headCard.userData.face.material.emissiveIntensity = 0.12;
  bedHead.scale.set(1, 1, 1); gift.scale.set(1, 1, 1); bug.scale.setScalar(1); bug.userData.head.rotation.set(0, 0, 0); lampBtn.position.y = 0.035;
  return draw(t); });
ready();
