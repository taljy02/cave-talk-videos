// Ghost Army style frames (production standard: research/reference/production-standard.md). ?f=cast|1|2|3|4|5
import * as THREE from "three";
import { stage, fitShadow, rng, blob } from "/kit/stone-kit.js";
import { post, tex2, loadModel, lantern, beam } from "/kit/look.js";
import { puppet, setPuppet, PUPPET_GLOW } from "/kit/puppet.js";
PUPPET_GLOW.v = { "2": 0.3, "4": 0.34 }[new URLSearchParams(location.search).get("f")] ?? 0.24;
const f = new URLSearchParams(location.search).get("f") || "1";
const st = stage(document.getElementById("gl"), { width: 1080, height: 1920, sunDir: [-0.6, 0.55, 0.5], warmth: 0.5, fog: 0.01, ssaa: 2 });
const { scene, camera, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z); const R = rng(17);
renderer.shadowMap.type = THREE.PCFSoftShadowMap; st.key.shadow.mapSize.set(4096, 4096); st.key.shadow.radius = 4;
const hemi = scene.children.find((o) => o.isHemisphereLight); const sky = st.sky.material.uniforms;
function look(L) { st.setSun(L.sun, { color: L.key, intensity: L.keyI }); hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
  sky.top.value.set(L.top); sky.bot.value.set(L.bot); sky.warm.value = L.warm ?? 0.4; scene.fog.color.set(L.fog); scene.fog.density = L.fd; renderer.toneMappingExposure = L.exp ?? 1.05; }
// ---- cast (our own designs) ----
const CAST = {
  artie: { skin: "#f4dcc2", freckles: true, pencil: true },
  sarge: { skin: "#e8c4a0", mustache: true, hair: "#5a3a22", stripes: true, strap: true },
  major: { skin: "#f0d6bc", hat: "cap", uniform: "#7a6a4a", trousers: "#6a5c40", tie: true, glasses: true, pouches: false },
  sparks: { skin: "#c98f62", hat: "none", hair: "#2a1a10", headphones: true, uniform: "#5e6a4a" },
  gi: { skin: "#ecd0b4" },
};
const people = [];
function person(who, opts, x, z) { const p = puppet({ ...CAST[who], ...opts }); p.position.set(x, opts.y || 0, z); scene.add(p); people.push(p); const b = blob(0.9, 0.55); b.position.set(x, (opts.y || 0) + 0.03, z); scene.add(b); return p; }
// ---- ground ----
function ground(color = 0xffffff, rep = 120) { const gt = tex2.grass().clone(); gt.repeat.set(rep, rep); gt.needsUpdate = true;
  const g = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: gt, color, roughness: 1 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g); return g; }
const put = async (n, x, z, s = 1, r = 0, y = 0, dir = "m") => { const m = await loadModel(`./${dir}/${n}.gltf`); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = r; scene.add(m); return m; };
const grassTufts = (n, cx, cz, rx, rz, s = 1, keep = null) => Promise.all(Array.from({ length: n }, () => { const x = cx + (R() - 0.5) * rx, z = cz + (R() - 0.5) * rz; if (keep && Math.hypot(x - keep[0], z - keep[1]) < keep[2]) return null; return put("Grass_Common_Tall", x, z, s * (0.5 + R() * 0.5), R() * 6); }));
const trees = (n, x0, x1, z0, z1, s = 1.4) => Promise.all(Array.from({ length: n }, (_, i) => put(["CommonTree_1", "CommonTree_3", "Pine_2"][i % 3], x0 + R() * (x1 - x0), z0 + R() * (z1 - z0), s * (0.8 + R() * 0.5), R() * 6)));

// ---- inflatable Sherman: rounded hull, bulging tracks, rubber sheen + seams ----
const rbt = tex2.rubber().clone(); rbt.repeat.set(3, 3); rbt.needsUpdate = true;
const RUB = new THREE.MeshPhysicalMaterial({ color: 0x5f6838, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.5, bumpMap: rbt, bumpScale: 1.6 });
const RUBD = new THREE.MeshPhysicalMaterial({ color: 0x3f4626, roughness: 0.5, clearcoat: 0.2, bumpMap: rbt, bumpScale: 1.6 });
function sherman({ inflate = 1, sag = 0 } = {}) {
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
  gun.rotation.z = -sag;
  // white star on the turret side
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.18 : 0.42, a = Math.PI / 2 + (i * Math.PI) / 5; star[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  const sm = new THREE.Mesh(new THREE.ShapeGeometry(star), new THREE.MeshStandardMaterial({ color: 0xece6d2, roughness: 0.7 })); sm.position.set(-0.2, 2.45, 1.11); b.add(sm);
  const ci = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.52, 32), sm.material); ci.position.copy(sm.position); b.add(ci);
  b.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  b.scale.set(1 + (1 - inflate) * 0.15, 0.35 + 0.65 * inflate, 1 + (1 - inflate) * 0.12); tur.rotation.z = (1 - inflate) * 0.3;
  g.userData = { body: b }; return g;
}
// ---- camouflage net (alpha mesh with knots, draped) ----
function camoNet(w = 9, d = 7, h = 3.2) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  x.strokeStyle = "#3b4524"; x.lineWidth = 5; for (let i = -256; i < 512; i += 22) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.stroke(); x.beginPath(); x.moveTo(i, 256); x.lineTo(i + 256, 0); x.stroke(); }
  const RR = rng(4); for (let k = 0; k < 160; k++) { x.fillStyle = ["#556032", "#6b6a3a", "#3e4a26", "#7a6e45"][k % 4]; x.beginPath(); x.ellipse(RR() * 256, RR() * 256, 6 + RR() * 10, 4 + RR() * 7, RR() * 3, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.6, d / 1.6); t.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(w, d, 24, 20); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2), v = p.getY(i) / (d / 2); p.setZ(i, h - Math.pow(Math.max(Math.abs(u), Math.abs(v)), 2.5) * h * 0.85 - Math.sin(u * 5) * Math.cos(v * 4) * 0.12); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.35, transparent: false, side: THREE.DoubleSide, roughness: 1 }));
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.35 });
  m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = true; return m;
}
// ---- Normandy house from modular village pieces ----
async function house(x, z, ry, { w = 3, d = 4, brick = false, floors = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const P = (n, px, py, pz, r) => loadModel(`./vm/${n}.gltf`).then((m) => { m.position.set(px, py, pz); m.rotation.y = r; g.add(m); });
  const W = brick ? "Wall_UnevenBrick_" : "Wall_Plaster_"; const jobs = [];
  for (let fl = 0; fl < floors; fl++) { const y = fl * 3.12;
    for (let i = 0; i < w; i++) { const px = -w + 1 + i * 2;
      jobs.push(P(fl === 0 && i === Math.floor(w / 2) && !brick ? "Wall_Plaster_Door_Round" : W + (i % 2 ? (brick ? "Window_Wide_Flat" : "Window_Wide_Round") : "Straight"), px, y, d, 0));
      jobs.push(P(W + "Straight", px, y, -d, Math.PI)); }
    for (let i = 0; i < d; i++) { const pz = -d + 1 + i * 2; jobs.push(P(W + (i % 2 ? (brick ? "Window_Wide_Flat" : "Window_Wide_Round") : "Straight"), w, y, pz, Math.PI / 2)); jobs.push(P(W + "Straight", -w, y, pz, -Math.PI / 2)); } }
  const top = floors * 3.12; jobs.push(P("Roof_RoundTiles_6x8", 0, top, 0, 0)); jobs.push(P("Roof_Front_Brick6", 0, top, d, 0)); jobs.push(P("Roof_Front_Brick6", 0, top, -d, Math.PI));
  jobs.push(P("Prop_Chimney", w - 1.2, top + 1.2, -1, 0));
  await Promise.all(jobs); return g;
}
// ---- half-track sound truck with loudspeakers ----
function soundTruck() {
  const g = new THREE.Group(); const O = new THREE.MeshStandardMaterial({ color: 0x5b6236, roughness: 0.6, metalness: 0.2 }), D = new THREE.MeshStandardMaterial({ color: 0x2b2b26, roughness: 0.7 });
  const box = (w, h, d, x, y, z, m = O) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  box(2.0, 1.0, 1.9, 1.7, 1.15, 0); box(1.3, 0.7, 1.6, 3.2, 1.0, 0); box(3.4, 0.9, 2.1, -1.0, 1.15, 0); box(0.15, 0.4, 2.0, 3.9, 0.7, 0, D);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.35, 20), D); w.rotation.x = Math.PI / 2; w.position.set(2.9, 0.48, s * 0.95); g.add(w);
    const tr = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 2.4, 6, 14), D); tr.rotation.z = Math.PI / 2; tr.position.set(-1.0, 0.45, s * 0.9); g.add(tr); }
  const wind = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.55), new THREE.MeshStandardMaterial({ color: 0x9fc4d8, roughness: 0.1, metalness: 0.6 })); wind.position.set(2.72, 1.8, 0); wind.rotation.y = Math.PI / 2; wind.rotation.x = -0.2; g.add(wind);
  const horns = [];
  for (const [y, z, r] of [[2.7, -0.55, 0.75], [2.7, 0.55, 0.75], [3.6, 0, 0.6]]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(r, 0.18, 1.3, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a8f6a, roughness: 0.45, metalness: 0.5, side: THREE.DoubleSide })); h.rotation.z = Math.PI / 2; h.position.set(-0.3, y, z); g.add(h); horns.push(h); }
  box(0.5, 1.3, 1.6, -1.2, 2.3, 0, D);
  const amp = box(1.0, 0.7, 0.8, -2.0, 1.95, -0.4, new THREE.MeshStandardMaterial({ color: 0x3a3a30, roughness: 0.6 }));
  for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), new THREE.MeshStandardMaterial({ color: 0xffb040, emissive: 0xffa030, emissiveIntensity: 4 })); l.position.set(-2.0 - 0.3 + k * 0.3, 2.0, 0.01); l.rotation.y = 0; amp.add(l); l.position.set(-0.3 + k * 0.3, 0.05, 0.41); }
  for (const s of [-1, 1]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffe6a8, emissiveIntensity: 6 })); hl.position.set(3.86, 1.1, s * 0.6); g.add(hl); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.userData.horns = horns; return g;
}
// ---- map on the war-room table ----
function mapTex() { const c = document.createElement("canvas"); c.width = 1024; c.height = 720; const x = c.getContext("2d");
  x.fillStyle = "#cdbb8e"; x.fillRect(0, 0, 1024, 720); x.fillStyle = "#b9d2d6"; x.beginPath(); x.moveTo(0, 0); x.lineTo(1024, 0); x.lineTo(1024, 170); x.bezierCurveTo(800, 230, 640, 150, 520, 240); x.bezierCurveTo(420, 320, 300, 200, 180, 260); x.lineTo(0, 300); x.closePath(); x.fill();
  x.strokeStyle = "#6a5a3a"; x.lineWidth = 3; x.stroke(); x.strokeStyle = "rgba(90,70,40,0.25)"; x.lineWidth = 1; for (let i = 0; i < 1024; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 720); x.stroke(); } for (let j = 0; j < 720; j += 64) { x.beginPath(); x.moveTo(0, j); x.lineTo(1024, j); x.stroke(); }
  x.fillStyle = "#3a2e1c"; x.font = "bold 40px Georgia"; x.fillText("NORMANDIE", 380, 420); x.font = "italic 26px Georgia"; x.fillText("La Manche", 560, 90);
  const arrow = (x0, y0, x1, y1, col) => { x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 12; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2, y0 - 120, x1, y1); x.stroke(); const a = Math.atan2(y1 - (y0 - 120), x1 - (x0 + x1) / 2); x.beginPath(); x.moveTo(x1 + Math.cos(a) * 30, y1 + Math.sin(a) * 30); x.lineTo(x1 + Math.cos(a + 2.4) * 34, y1 + Math.sin(a + 2.4) * 34); x.lineTo(x1 + Math.cos(a - 2.4) * 34, y1 + Math.sin(a - 2.4) * 34); x.fill(); };
  arrow(250, 600, 520, 470, "#b8322a"); arrow(780, 620, 600, 480, "#2a5aa8"); x.strokeStyle = "#b8322a"; x.lineWidth = 6; x.setLineDash([18, 12]); x.strokeRect(640, 300, 240, 160); x.setLineDash([]); x.fillStyle = "#b8322a"; x.font = "bold 30px Georgia"; x.fillText("FAKE?", 690, 395);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// ---- overlay (captions/cards in the house style) ----
function overlay({ card, sub, cap, key }) {
  const css = `.ov{position:absolute;left:0;right:0;text-align:center;font-family:"Inter Display","Inter",sans-serif;font-weight:900;pointer-events:none}
  .n{top:380px;font-size:150px;color:#ffd23f;-webkit-text-stroke:16px #120c08;paint-order:stroke fill;line-height:1}.n small{display:block;font-size:42px;color:#fff;-webkit-text-stroke:9px #120c08;letter-spacing:4px;margin-top:8px}
  .c{top:1040px;left:130px;right:230px;font-size:92px;color:#fff;-webkit-text-stroke:13px #120c08;paint-order:stroke fill;text-transform:lowercase}.c b{color:#ffd23f}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
  if (card) { const d = document.createElement("div"); d.className = "ov n"; d.innerHTML = `${card}<small>${sub || ""}</small>`; document.body.appendChild(d); }
  if (cap) { const d = document.createElement("div"); d.className = "ov c"; d.innerHTML = cap.replace(key, `<b>${key}</b>`); document.body.appendChild(d); }
}

let focus = 6, aperture = 0.0007, bloom = 0.3;
// ================= FRAME 1: dawn hook, the giant rubber tank =================
if (f === "1") {
  look({ sun: [0.55, 0.16, -0.7], key: 0xffb46b, keyI: 3.8, hs: 0x9db6e0, hg: 0x5a4a30, hi: 1.25, top: 0x6f93c8, bot: 0xffc48a, fog: 0xe8c9a6, fd: 0.009, exp: 1.1, warm: 1 });
  ground(0xe6f0c8); const t = sherman({ inflate: 0.78, sag: 0.45 }); t.scale.setScalar(1.35); t.position.set(1.2, 0, -2.4); t.rotation.y = -0.6; scene.add(t);
  const a = person("artie", { pose: "pump", expr: "grin" }, -0.7, 1.4);
  const pump = new THREE.Group(); const pm = new THREE.MeshStandardMaterial({ color: 0x8a3a2a, roughness: 0.4, metalness: 0.4 });
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 16), pm); cyl.position.y = 0.26; pump.add(cyl);
  const hdl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0x2a2a26 })); hdl.rotation.z = Math.PI / 2; hdl.position.y = 0.55; pump.add(hdl);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.25), hdl.material); pump.add(base); pump.position.set(-0.05, 0, 1.75); pump.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(pump);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.0, 0.12, 1.75), V(0.2, 0.05, 1.0), V(0.3, 0.08, -0.2), V(0.6, 0.5, -0.9)]), 40, 0.04, 8), new THREE.MeshStandardMaterial({ color: 0x1c1c1a, roughness: 0.5 })); hose.castShadow = true; scene.add(hose);
  await Promise.all([trees(14, -30, 30, -40, -18, 1.6), grassTufts(34, -0.3, 1.8, 9, 5, 0.32, [-1.6, 4.2, 1.6]), put("Rock_Medium_1", 2.6, 2.4, 0.6, 1)]);
  const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe0a0, fog: false })); sunGlow.position.set(40, 14, -60); scene.add(sunGlow);
  const fill = new THREE.DirectionalLight(0xffd9b0, 1.6); fill.position.set(-4, 3, 8); scene.add(fill);
  fitShadow(st, [0, 0, 0], 9);
  camera.position.set(-1.9, 0.45, 4.6); camera.lookAt(V(0.1, 2.5, -1.0)); camera.fov = 62; focus = camera.position.distanceTo(V(-0.7, 1.2, 1.4)); aperture = 0.0011; bloom = 0.45;
  overlay({ card: "1944", sub: "NORMANDY, FRANCE", cap: "this tank", key: "tank" });
}
// ================= FRAME 2: night war room, lamp + moonlight =================
if (f === "2") {
  look({ sun: [0.7, 0.5, -0.3], key: 0x8fb0f0, keyI: 1.2, hs: 0x7a90c8, hg: 0x5a4028, hi: 1.25, top: 0x0e1834, bot: 0x22365e, fog: 0x1a2236, fd: 0.02, exp: 1.12, warm: 0.1 });
  const floorT = tex2.planks().clone(); floorT.repeat.set(6, 6); floorT.needsUpdate = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wallM = new THREE.MeshStandardMaterial({ color: 0x8c8f7c, roughness: 0.95 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), wallM); back.position.set(0, 3, -3.2); back.receiveShadow = true; scene.add(back);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshStandardMaterial({ color: 0x9fc0ff, emissive: 0x6f9cff, emissiveIntensity: 1.4 })); win.position.set(2.4, 2.4, -3.18); scene.add(win);
  for (const [x, y, w, h] of [[2.4, 2.4, 0.08, 1.8], [2.4, 2.4, 1.4, 0.08]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), new THREE.MeshStandardMaterial({ color: 0x3a2a1a })); b.position.set(x, y, -3.15); scene.add(b); }
  const moon = new THREE.SpotLight(0x8fb4ff, 40, 14, 0.5, 0.6, 1.5); moon.position.set(2.4, 2.6, -3.0); moon.target.position.set(0.5, 0.9, 0.6); moon.castShadow = true; scene.add(moon, moon.target);
  const table = await put("Table_Large", 0, 0, 1.25, 0); const mapM = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.34), new THREE.MeshStandardMaterial({ map: mapTex(), roughness: 0.9 })); mapM.rotation.x = -Math.PI / 2; mapM.rotation.z = 0.08; mapM.position.set(0.1, 1.27, 0.05); mapM.receiveShadow = true; scene.add(mapM);
  const toy = sherman({}); toy.scale.setScalar(0.06); toy.position.set(0.45, 1.28, 0.05); toy.rotation.y = -0.6; scene.add(toy);
  const lamp = lantern(3, 5); lamp.position.set(-1.05, 1.26, 0.35); scene.add(lamp);
  // green banker's lamp hanging over the table: the warm key light of the room
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.32, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x2f5a3a, roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide })); shade.position.set(0.05, 2.75, -0.1); scene.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffe0a0, emissiveIntensity: 8 })); bulb.position.set(0.05, 2.62, -0.1); scene.add(bulb);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.5), new THREE.MeshStandardMaterial({ color: 0x111111 })); cord.position.set(0.05, 4.1, -0.1); scene.add(cord);
  const key = new THREE.SpotLight(0xffd29a, 13, 9, 0.95, 0.6, 1.4); key.position.set(0.05, 2.6, -0.1); key.target.position.set(0.05, 0, -0.1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key, key.target);
  await Promise.all([put("Bookcase_2", -2.6, -2.9, 1.2, 0), put("Shelf_Small_Bottles", 0.4, -3.0, 1.1, 0, 1.6), put("CandleStick_Triple", 0.9, 1.26, 1, 0), put("Barrel", 3.4, -2.4, 1), put("Crate_Wooden", -3.3, -1.4, 1, 0.4), put("Book_Stack_1", 0.75, 1.26, 1, 0.5), put("Mug", -0.25, 1.26, 1.2), put("Chair_1", 1.3, 1.0, 1.15, -2.4), put("Stool", -1.4, 0.9, 1.1)]);
  const maj = person("major", { pose: "think", expr: "worried" }, -0.62, -0.95);
  const sar = person("sarge", { pose: "point", expr: "sly", facing: -1 }, 0.66, -1.0);
  const bounce = new THREE.PointLight(0xffb070, 8, 6, 1.5); bounce.position.set(0, 1.0, 1.2); scene.add(bounce);
  fitShadow(st, [0, 0, 0], 5);
  camera.position.set(0.25, 1.62, 3.4); camera.lookAt(V(0.0, 1.38, -0.8)); camera.fov = 54; await Promise.all([put("Bottle_1", 0.55, 0.62, 1.1, 0, 1.26), put("Candle_1", -0.35, 0.68, 1.2, 0, 1.26), put("Mug", 0.15, 0.72, 1.2, 1, 1.26)]); focus = camera.position.distanceTo(V(0, 1.6, -0.95)); aperture = 0.0016; bloom = 0.35;
  overlay({ cap: "fool an army", key: "army" });
}
// ================= FRAME 3: sunrise village, the rubber army + 4 men carrying a tank =================
if (f === "3") {
  look({ sun: [-0.8, 0.26, 0.5], key: 0xffc890, keyI: 3.6, hs: 0x9db8e6, hg: 0x5a5030, hi: 1.2, top: 0x5f8fd0, bot: 0xf6d2a8, fog: 0xe0d6c4, fd: 0.008, exp: 1.08, warm: 0.8 });
  ground(0xe8f2c8);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(5, 160), new THREE.MeshStandardMaterial({ map: (() => { const t = tex2.dirt().clone(); t.repeat.set(2, 50); t.needsUpdate = true; return t; })(), roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.rotation.z = 0.25; road.position.set(-6, 0.04, -10); road.receiveShadow = true; scene.add(road);
  const hs = [house(-8, -18, 0.35, {}), house(-15, -24, 0.3, { brick: true }), house(-2, -27, 0.2, { floors: 2 })];
  const rows = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const t = sherman({}); t.position.set(4 + c * 7.5 + r * 2.5, 0, -10 - r * 9); t.rotation.y = -0.35; scene.add(t); rows.push(t); const n = camoNet(8.5, 6.5, 3.4); n.position.copy(t.position); n.rotation.z = -0.35; scene.add(n); }
  const carried = sherman({}); carried.scale.setScalar(0.66); carried.position.set(-1.15, 1.62, -1.3); carried.rotation.y = 0.35; scene.add(carried);
  [[-3.0, -0.2], [0.6, -0.4], [-2.6, -2.2], [0.9, -2.4]].forEach(([x, z], i) => person(i ? "gi" : "artie", { pose: "carry", expr: ["grin", "smile", "focus", "proud"][i], facing: i % 2 ? -1 : 1 }, x, z));
  const sar = person("sarge", { pose: "point", expr: "shout" }, 3.4, 1.6);
  await Promise.all([...hs, trees(16, -50, 40, -60, -35, 1.8), put("Prop_Wagon", -9, -7, 1, 1.2, 0, "vm"), ...[0, 1, 2, 3].map((i) => put("Prop_WoodenFence_Single", -8.5 + i * 2.05, -2.5 - i * 0.5, 1, 0.25, 0, "vm")), grassTufts(18, 0, 5, 14, 3, 0.35)]);
  fitShadow(st, [-3, 0, -8], 26);
  camera.position.set(6.0, 2.6, 9.0); camera.lookAt(V(-2.0, 2.4, -6)); camera.fov = 58; focus = camera.position.distanceTo(V(-1, 1.5, -1.2)); aperture = 0.0005; bloom = 0.3;
  overlay({ card: "1,100", sub: "ARTISTS & ACTORS", cap: "a whole army", key: "army" });
}
// ================= FRAME 4: night sound truck =================
if (f === "4") {
  look({ sun: [0.4, 0.62, 0.5], key: 0xa8c2fa, keyI: 2.8, hs: 0x5a78b8, hg: 0x22283a, hi: 1.4, top: 0x0e1a3e, bot: 0x34508a, fog: 0x24365c, fd: 0.012, exp: 1.75, warm: 0.1 });
  ground(0xa6b8a0);
  const tr = soundTruck(); tr.position.set(0.4, 0, -1.2); tr.rotation.y = 0.75; scene.add(tr);
  const wm = new THREE.MeshBasicMaterial({ color: 0xffd88a, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.75 + k * 0.32, 0.03, 6, 64), wm.clone()); r.material.opacity = 0.45 - k * 0.1; r.position.set(-1.25 - k * 0.55, 2.95, 0); r.rotation.y = Math.PI / 2; tr.add(r); }
  const hl = beam(18, 2.2, 0xfff0c8, 0.14); hl.position.set(3.5, 1.1, 0.8).applyEuler(new THREE.Euler(0, 0.55, 0)).add(V(0.4, 0, -1.2)); hl.rotation.set(0, 0.55, Math.PI / 2 + 0.08); scene.add(hl);
  const amp = new THREE.PointLight(0xffa040, 6, 4, 2); amp.position.set(-1.6, 2.2, 0.6); scene.add(amp);
  const sp = person("sparks", { pose: "hands", expr: "grin" }, -1.6, 1.6);
  const gi = person("gi", { pose: "shrug", expr: "surprise", facing: -1 }, 2.4, 2.4);
  const far = []; for (let i = 0; i < 4; i++) { const t = sherman({}); t.position.set(-14 + i * 8, 0, -16 - (i % 2) * 5); t.rotation.y = -0.4; scene.add(t); far.push(t); }
  await Promise.all([trees(14, -40, 30, -45, -26, 1.7), grassTufts(20, 0, 4, 9, 3, 0.32)]);
  fitShadow(st, [0, 0, 0], 10);
  camera.position.set(-3.2, 1.2, 8.4); camera.lookAt(V(-0.4, 2.0, -0.6)); camera.fov = 56; focus = camera.position.distanceTo(V(-1.6, 1.4, 1.6)); aperture = 0.0009; bloom = 0.75;
  overlay({ card: "15 MI", sub: "HOW FAR THE SOUND CARRIED", cap: "fake tank noise", key: "noise" });
}
// ================= FRAME 5: recon plane view, it all looks real =================
if (f === "5") {
  look({ sun: [-0.45, 0.72, 0.4], key: 0xfff0d8, keyI: 3.3, hs: 0xa8c4ee, hg: 0x5a5030, hi: 1.15, top: 0x5f8fd0, bot: 0xd8e6f2, fog: 0xc8d8e8, fd: 0.0016, exp: 1.05 });
  ground(0xe0ecc0, 200);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const t = sherman({}); t.position.set(-24 + c * 11 + (r % 2) * 4, 0, -20 + r * 12); t.rotation.y = -0.3 + R() * 0.1; scene.add(t); if ((r + c) % 2) { const n = camoNet(8.5, 6.5, 3.4); n.position.copy(t.position); n.rotation.z = t.rotation.y; scene.add(n); } }
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 200), new THREE.MeshStandardMaterial({ map: (() => { const t = tex2.dirt().clone(); t.repeat.set(2, 60); t.needsUpdate = true; return t; })(), roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.rotation.z = 1.2; road.position.set(0, 0.04, 30); scene.add(road);
  for (let i = 0; i < 8; i++) person("gi", { pose: i % 2 ? "walk1" : "walk2", expr: "smile" }, -18 + R() * 40, -10 + R() * 30);
  await Promise.all([trees(40, -70, 70, -70, -38, 2.0), trees(20, 40, 80, -30, 50, 2.0), house(-40, 30, 0.5, {}), house(-52, 18, 0.3, { brick: true })]);
  fitShadow(st, [0, 0, 0], 45);
  camera.position.set(14, 62, 58); camera.lookAt(V(-2, 0, -2)); camera.fov = 46; focus = 80; aperture = 0.0001; bloom = 0.2;
  const vf = document.createElement("div"); vf.style.cssText = "position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 40px rgba(10,10,8,0.85);";
  vf.innerHTML = `<div style="position:absolute;left:50%;top:50%;width:120px;height:120px;margin:-60px;border:4px solid rgba(255,255,255,0.8);border-radius:50%"></div><div style="position:absolute;left:70px;top:230px;font:700 34px 'Courier New',monospace;color:#fff;text-shadow:0 2px 4px #000">LUFTAUFKLÄRUNG · 1944</div><div style="position:absolute;left:70px;top:280px;font:700 28px 'Courier New',monospace;color:#ffd23f;text-shadow:0 2px 4px #000">● REC</div>`;
  document.body.appendChild(vf);
  overlay({ cap: "it looked real", key: "real" });
}
if (f === "cast") {
  look({ sun: [-0.5, 0.6, 0.6], key: 0xfff0d8, keyI: 3.0, hs: 0xa8c4ee, hg: 0x5a5030, hi: 1.1, top: 0x6a9ad8, bot: 0xe2ecf4, fog: 0xd8e4ee, fd: 0.01, exp: 1.05 });
  ground(); ["artie", "sarge", "major", "sparks"].forEach((n, i) => person(n, { pose: ["pump", "point", "think", "cheer"][i], expr: ["grin", "sly", "worried", "surprise"][i] }, -2.1 + i * 1.4, 0));
  fitShadow(st, [0, 0, 0], 8); camera.position.set(0, 1.0, 9.6); camera.lookAt(V(0, 1.1, 0)); camera.fov = 36; focus = 9.6;
}
people.forEach((p) => p.userData.faceCam(camera));
camera.updateProjectionMatrix(); st.sky.position.copy(camera.position);
post(st, { bloom, bloomThreshold: 0.92, dof: { focus, aperture, maxblur: 0.01 }, ao: false });
st.render(); window.READY = true;
