// "The Obelisk They Never Moved": one quarry set at real scale (metres), driven by window.TIMING (build.py).
// Obelisk lies along +x (butt at x=0, tip at x=41.75), top face flush with the bedrock at y=0.5, bottom still joined to the floor.
import { THREE, stage, sandGround, palm, stone, ease, boot, fitShadow, mat, toScreen, rng, blob } from "./stone-kit.js";
import { post } from "./look.js";
import { puppet, setPuppet } from "./puppet.js";

const T = window.TIMING, K = T.k, END = T.end;
const SW = 1080, SH = 1920;
const cv = document.getElementById("gl"); const HALF = cv.width < 1000;
const st = stage(cv, { width: cv.width, height: cv.height, sunDir: [-0.7, 0.35, 0.6], warmth: 0.7, fog: 0.0015, ssaa: HALF ? 1 : 2 });
const { scene, camera } = st;
scene.add(sandGround(6000));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TOP = 0.5, FLOOR = -3.7, LEN = 41.75;
const hw = (x) => (x < 38 ? 2.1 - (0.75 * x) / 38 : 1.35 * (1 - (x - 38) / (LEN - 38))); // half-width seen from above

// ---------------- materials ----------------
function tiled(t, rep) { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rep, rep); c.anisotropy = 1; c.needsUpdate = true; return c; }
const graniteM = new THREE.MeshStandardMaterial({ map: tiled(mat.granite().map, 0.22), color: 0xffe2d6, roughness: 0.62 });
const bedM = new THREE.MeshStandardMaterial({ map: tiled(mat.casing().map, 0.12), color: 0xd6a088, roughness: 0.95 });
const floorM = new THREE.MeshStandardMaterial({ map: tiled(mat.casing().map, 0.3), color: 0xb98670, roughness: 1 });
const dioriteM = new THREE.MeshStandardMaterial({ color: 0x2c3230, roughness: 0.7 });
const crackM = new THREE.MeshBasicMaterial({ color: 0x2a1510 });

// ---------------- obelisk + trench (shapes built directly; no clipping) ----------------
const outline = (pad) => { const pts = []; for (let x = 0; x <= 38; x += 19) pts.push([x, -(hw(x) + pad)]); pts.push([LEN + pad * 1.4, 0]); for (let x = 38; x >= 0; x -= 19) pts.push([x, hw(x) + pad]); return pts.map(([x, z]) => [x + (x === 0 ? -pad : 0), z]); };
function extrudeXZ(shape, y0, y1, m) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false });
  g.rotateX(Math.PI / 2); g.translate(0, y1, 0); // shape (x, y) -> world (x, z); extrudes downward from y1 to y0
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; return mesh;
}
const shp = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach((p) => s.lineTo(...p)); s.closePath(); return s; };
const obelisk = extrudeXZ(shp(outline(0)), FLOOR - 0.6, TOP, graniteM); scene.add(obelisk);
const bedShape = shp([[-70, -70], [110, -70], [110, 70], [-70, 70]]);
bedShape.holes.push(new THREE.Path(outline(1.1).map(([x, z]) => new THREE.Vector2(x, z)).reverse()));
const bedrock = extrudeXZ(bedShape, FLOOR - 0.6, TOP, bedM); scene.add(bedrock);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 10), floorM); floor.rotation.x = -Math.PI / 2; floor.position.set(LEN / 2, FLOOR, 0); floor.receiveShadow = true; scene.add(floor);
// red progress lines painted on the trench wall (the quarry's real red marks, every ~75 cm of depth)
for (let x = 3; x < 36; x += 6) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.08), new THREE.MeshBasicMaterial({ color: 0xa8331f })); r.position.set(x, -1.2, hw(x) + 1.1 - 0.02); r.rotation.y = Math.PI; scene.add(r); }

// crack across the top, near the tip third: zigzag of thin dark slivers, revealed in order
const crack = new THREE.Group(); scene.add(crack);
{ let z = -hw(27) - 0.02, x = 27; const R = rng(9);
  while (z < hw(27)) { const nz = Math.min(hw(27) + 0.02, z + 0.35 + R() * 0.3), nx = 27 + (R() - 0.5) * 0.9, len = Math.hypot(nx - x, nz - z);
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.03, len), crackM); s.position.set((x + nx) / 2, TOP + 0.04, (z + nz) / 2); s.rotation.y = Math.atan2(nx - x, nz - z); crack.add(s); x = nx; z = nz; }
  const side = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.6, 0.03), crackM); side.position.set(x, TOP - 1.3, hw(27) + 0.04); crack.add(side); }

// ---------------- surroundings: boulders, far palms, a far ridge for depth ----------------
{ const R = rng(4);
  for (let i = 0; i < 26; i++) { const s = stone(1 + R() * 3, 1 + R() * 2.5, 0.8 + R() * 1.8, i + 2, 0.2); const a = R() * Math.PI * 2, r = 14 + R() * 40;
    s.position.set(20 + Math.cos(a) * r * 1.4, TOP, Math.sin(a) * r); if (Math.abs(s.position.z) < 7) s.position.z += 9 * Math.sign(s.position.z || 1); s.rotation.y = R() * 3; scene.add(s); }
  for (let i = 0; i < 24; i++) { const p = palm(8 + R() * 4, i + 5); p.position.set(-120 + i * 14 + R() * 6, 0, -150 - R() * 40); scene.add(p); }
  for (let i = 0; i < 9; i++) { const s = stone(40 + R() * 40, 20 + R() * 20, 14 + R() * 14, 40 + i, 0.25); s.position.set(-200 + i * 70, 0, 230 + R() * 60); scene.add(s); }
}

// ---------------- people: illustrated puppets in linen (puppet.js, tunic option) ----------------
const SKN = ["#c68a5a", "#a86d44", "#d49a6a", "#8a5a38", "#b97c50"];
const people = [];
function man(spec, p) { const q = puppet({ hat: "none", hair: "#1a120c", tunic: true, uniform: "#efe6d2", trousers: spec.skin, pouches: false, ...spec }); q.position.copy(p); scene.add(q); people.push(q);
  const b = blob(0.9, 0.6); b.position.set(p.x, p.y + 0.02, p.z); scene.add(b); q.userData.blob = b; return q; }
const rimZ = (x, side) => side * (hw(x) + 1.1 + 0.45);
const workers = [];
[[4, 1], [9, 1], [14, 1], [20, 1], [25, 1], [31, 1], [6, -1], [12, -1], [18, -1], [24, -1]].forEach(([x, side], i) => {
  const p = man({ skin: SKN[i % 5], pose: "stand", expr: "focus", sash: ["#b8432e", "#3a6aa0", "#c9a23a"][i % 3] }, V(x, TOP, rimZ(x, side)));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), dioriteM); ball.castShadow = true; scene.add(ball);
  const dust = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0 })); scene.add(dust);
  workers.push({ p, ball, dust, x, side, ph: (i * 0.37) % 1, home: p.position.clone(), lifted: false });
});
const hero = workers[3]; // x = 20, north rim: the close-up worker
const foreman = man({ skin: "#b07a4c", sash: "#d8b040", expr: "proud", pose: "point", mustache: true, hair: "#120c08" }, V(38.5, TOP, 0.5)); // our guide, on the obelisk near its tip
const spotter = man({ skin: SKN[4], expr: "neutral" }, V(28.4, TOP, -0.5));
const leftover = new THREE.Group(); scene.add(leftover);
{ const R = rng(21); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), dioriteM); const x = 3 + R() * 30, s = R() > 0.5 ? 1 : -1; b.position.set(x, FLOOR + 0.15, s * (hw(x) + 0.55)); b.castShadow = true; leftover.add(b); } }
function puffTex() {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(225,190,170,0.9)"); gr.addColorStop(1, "rgba(225,190,170,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------- depth: clouds in the sky, warm dust in the air ----------------
const cvTex = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const softDot = cvTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const cloudT = cvTex(512, 200, (x) => { const RR = rng(8); for (let i = 0; i < 26; i++) { const cx = 70 + RR() * 372, cy = 120 - RR() * 50 * Math.sin((cx / 512) * Math.PI), r = 30 + RR() * 45; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, "rgba(255,255,255,0.85)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } });
const cloudM = new THREE.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false, opacity: 0.8 });
{ const RC = rng(21); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + RC() * 0.3, r = 700 + RC() * 400, c = new THREE.Sprite(cloudM); c.position.set(20 + Math.cos(a) * r, 120 + RC() * 160, Math.sin(a) * r); const w = 380 + RC() * 300; c.scale.set(w, w * 0.39, 1); scene.add(c); } }
const motes = (() => { const n = 110, RM = rng(9), base = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) base[i] = RM();
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: softDot, color: 0xffe2b0, size: 0.035, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.frustumCulled = false; m.userData.base = base; scene.add(m); return m; })();
function moveMotes(t, box) { const p = motes.geometry.attributes.position, b = motes.userData.base, f = new THREE.Vector3(); camera.getWorldDirection(f); const c = camera.position.clone().addScaledVector(f, box * 0.55);
  for (let i = 0; i < p.count; i++) { const w = (v, d) => (((v + d) % 1) + 1) % 1 - 0.5; p.setXYZ(i, c.x + w(b[i * 3], t * 0.012) * box, c.y + w(b[i * 3 + 1], t * 0.02 + Math.sin(t * 0.7 + i) * 0.01) * box * 0.6, c.z + w(b[i * 3 + 2], t * 0.008) * box); } p.needsUpdate = true; }
post(st, { bloom: 0.3, bloomThreshold: 0.9, dof: { focus: 8, aperture: 0.0004, maxblur: 0.008 }, ao: false });

// ---------------- helpers ----------------
const fogAt = (d) => (scene.fog.density = d);
const clamp = (x) => Math.min(1, Math.max(0, x));
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const prog = (t, a, b, e = ease.inOut) => e(clamp((t - a) / (b - a)));
let aperture = 0.0004, FX = { yaw: 0, blur: 0, z: 0 };
// whip-pan on the big angle changes (blur on the canvas in boot), zoom punch on the key words
const SETCH = ["never", "carve", "balls", "size", "leave", "ask"].map((k) => K[k]);
const PUNCH = ["hook.thousand", "never.never", "balls.dropped", "size.42", "crack.cracked", "today.still", "ask.yes"].map((k) => K[k]);
function camFx(t) { let yaw = 0, blur = 0, z = 0; const sm = (q) => q * q * (3 - 2 * q);
  SETCH.forEach((c, i) => { const d = t - c, sg = i % 2 ? 1 : -1; if (d >= -0.2 && d < 0) yaw = sg * 0.32 * sm((d + 0.2) / 0.2); else if (d >= 0 && d < 0.28) yaw = -sg * 0.32 * sm(1 - d / 0.28); if (d > -0.16 && d < 0.2) blur = Math.max(blur, 14 * sm(1 - Math.abs(d) / (d < 0 ? 0.16 : 0.2))); });
  PUNCH.forEach((p) => { const d = t - p; if (d >= 0 && d < 0.5) z = Math.max(z, d < 0.05 ? d / 0.05 : Math.pow(1 - (d - 0.05) / 0.45, 2)); });
  return { yaw, blur, z }; }
function look(pos, tgt, fov, focusAt, shake = 0, t = 0, up = [0, 1, 0]) {
  const s = shake ? V(Math.sin(t * 37) * shake, Math.sin(t * 41 + 1) * shake, 0) : V(0, 0, 0);
  camera.up.set(...up); camera.position.copy(pos).add(s); camera.lookAt(tgt); camera.rotateY(FX.yaw); camera.rotateZ(FX.yaw * 0.2); camera.fov = fov * (1 - 0.07 * FX.z);
  camera.near = Math.min(2, Math.max(0.05, pos.distanceTo(tgt) * 0.02)); camera.updateProjectionMatrix();
  if (st.dof) { st.dof.uniforms.focus.value = camera.position.distanceTo(focusAt || tgt); st.dof.uniforms.aperture.value = aperture; }
}
function light(dir, color, intensity, fog) { st.setSun(dir, { color, intensity }); fogAt(fog); }
const blinkAt = (t, seed) => { const p = (t + seed * 1.37) % 3.1; return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0; };
function idle(p, t, i, pose, expr) { setPuppet(p, { pose, expr, blink: blinkAt(t, i), breathe: t + i }); }
function only(list) { people.forEach((p) => { p.visible = list.includes(p); p.userData.blob.visible = p.visible; }); }
function pounding(t, on) { // each worker lifts a pounder overhead (cheer), drops it into the trench, dust puffs
  workers.forEach((w, i) => {
    w.ball.visible = on; w.dust.visible = on; w.lifted = false; if (!on) return;
    w.p.position.copy(w.home);
    const c = (t * 0.62 + w.ph) % 1, hz = w.home.z - w.side * 0.35;
    if (c < 0.55) { w.lifted = true; setPuppet(w.p, { blend: ["stand", "cheer", Math.min(1, c / 0.12)], expr: "strain", blink: blinkAt(t, i) }); }
    else { const f = Math.min(1, (c - 0.55) / 0.15); const tz = w.side * (hw(w.x) + 0.55); w.f = f;
      w.ball.position.set(w.x, TOP + 2.05 - f * f * (TOP + 2.05 - FLOOR - 0.15), hz + (tz - hz) * f); idle(w.p, t, i, "stand", c < 0.75 ? "strain" : "neutral"); }
    const d = c > 0.7 ? (c - 0.7) / 0.3 : -1;
    w.dust.material.opacity = d >= 0 ? 0.75 * (1 - d) : 0; const sc = 0.5 + 1.6 * Math.max(0, d);
    w.dust.scale.set(sc, sc, 1); w.dust.position.set(w.x, FLOOR + 0.25 + 0.5 * Math.max(0, d), w.side * (hw(w.x) + 0.55));
  });
}

// ---------------- shot list (cut on the narrator's words) ----------------
const S = [
  { a: 0, b: K.never, set: "H1" }, { a: K.never, b: K.carve, set: "H2" }, { a: K.carve, b: K["carve.bedrock"], set: "W1" }, { a: K["carve.bedrock"], b: K.balls, set: "W2" },
  { a: K.balls, b: K["balls.dropped"], set: "B1" }, { a: K["balls.dropped"], b: K.size, set: "B2" }, { a: K.size, b: K["size.three"], set: "D1" }, { a: K["size.three"], b: K.crack, set: "D2" },
  { a: K.crack, b: K.leave, set: "C1" }, { a: K.leave, b: K.today, set: "L1" }, { a: K.today, b: K.ask, set: "Y1" }, { a: K.ask, b: END + 1, set: "A1" },
];
const HOOK = [V(45.2, 2.0, 4.2), V(44.3, 1.9, 3.7)], HOOK_T = V(38.0, 1.5, 0.3);
function draw(t) {
  FX = camFx(t); const s = S.find((x) => t >= x.a && t < x.b) || S[S.length - 1]; const u = (a, b, e) => prog(t, a, b, e), k = u(s.a, s.b, ease.linear), ke = u(s.a, s.b, ease.out);
  crack.children.forEach((c, i) => (c.visible = t > K["crack.cracked"] - 0.15 + i * 0.05));
  leftover.visible = s.set === "Y1"; foreman.position.set(38.5, TOP, 0.5); motes.visible = true; aperture = 0.0004;
  const crew = [...workers.map((w) => w.p), foreman, spotter];
  switch (s.set) {
    case "H1": { // low at the tip: the foreman shows off the giant stone, the crew pounds behind him
      light([-0.75, 0.3, 0.6], 0xffb46b, 3.6, 0.0015); fitShadow(st, [30, 0, 0], 24); only(crew); pounding(t, true);
      idle(foreman, t, 1, "point", "proud");
      look(lerpV(HOOK[0], HOOK[1], u(0, s.b, ease.out)), HOOK_T, 48, foreman.position.clone().add(V(0, 1.4, 0)));
      return null; }
    case "H2": { // "never moved": crane up and back, the whole obelisk still lying in its trench
      light([-0.75, 0.32, 0.6], 0xffb46b, 3.6, 0.0015); fitShadow(st, [20, 0, 0], 34); only(crew); pounding(t, true);
      idle(foreman, t, 1, "shrug", "sly"); aperture = 0.0002;
      look(lerpV(V(50, 4, 12), V(55, 15, 21), ke), V(20, -0.5, 0), 50, V(30, 0, 0));
      return null; }
    case "W1": { // wide 3/4 view of the whole trench, slow orbit
      light([-0.65, 0.4, 0.55], 0xffc17a, 3.4, 0.0015); fitShadow(st, [20, 0, 0], 34); only(workers.map((w) => w.p)); pounding(t, true); aperture = 0.0001;
      const an = (-62 + 14 * k) * Math.PI / 180; look(V(20 + Math.sin(an) * 34, 15 - 3 * k, Math.cos(an) * 34), V(20, -0.5, 0), 48);
      return null; }
    case "W2": { // down in the trench: pounders fall past the wall
      light([-0.65, 0.4, 0.55], 0xffc17a, 3.4, 0.0015); fitShadow(st, [14, 0, 3], 16); only(workers.map((w) => w.p)); pounding(t, true);
      const z = hw(4) + 0.55; look(V(1.2 + 1.4 * k, FLOOR + 1.3, z), V(24, FLOOR + 2.6, hw(24) + 0.55), 50, V(14, FLOOR + 1.5, z));
      return null; }
    case "B1": { // "No chisels": locked close-up on one worker lifting his pounder
      light([-0.65, 0.4, 0.55], 0xffc17a, 3.4, 0.0015); fitShadow(st, [20, 0, 3], 8); only(workers.map((w) => w.p)); pounding(t, true); aperture = 0.0012;
      look(V(17.6, 1.5, 7.4), V(20.1, 1.3, 2.8), 50, hero.p.position.clone().add(V(0, 1.4, 0)));
      return null; }
    case "B2": { // "dropped again and again": over the rim, straight down into the trench as the balls land
      light([-0.65, 0.4, 0.55], 0xffc17a, 3.4, 0.0015); fitShadow(st, [21, 0, 3], 10); only(workers.map((w) => w.p)); pounding(t, true); aperture = 0.0008;
      const z = hw(17) + 0.55; look(lerpV(V(16.4, FLOOR + 0.9, z), V(16.9, FLOOR + 0.95, z), ke), V(26, FLOOR + 2.4, hw(26) + 0.55), 54, V(20, FLOOR + 1, z));
      return null; }
    case "D1": { // drone straight down, obelisk running up the screen, 42 m bar
      light([-0.6, 0.5, 0.5], 0xffd39a, 3.4, 0.0008); fitShadow(st, [21, 0, 0], 34); only(crew); pounding(t, true); idle(foreman, t, 1, "cheer", "proud"); aperture = 0.0001;
      look(V(21, 46 + 8 * ke, 0.001), V(21, 0, 0), 55, null, 0, 0, [-1, 0, 0]);
      return null; }
    case "D2": { // "three sides almost free": low along the rim, the trench wrapping round
      light([-0.6, 0.45, 0.5], 0xffd39a, 3.4, 0.0012); fitShadow(st, [16, 0, 0], 30); only(crew); pounding(t, true); idle(foreman, t, 1, "point", "proud"); aperture = 0.0002;
      look(lerpV(V(-6, 2.6, 7.5), V(-4.6, 2.2, 6.6), ke), V(24, -1.2, 0), 46, V(10, 0, 0));
      return null; }
    case "C1": { // locked close-up: the crack runs past the spotter's feet, faces drop
      light([-0.7, 0.35, 0.55], 0xffb46b, 3.4, 0.0015); fitShadow(st, [27, 0, 0], 10); only([spotter, foreman]); pounding(t, false); aperture = 0.0012;
      const hit = K["crack.cracked"]; foreman.position.set(31.5, TOP, -0.8);
      idle(spotter, t, 2, t > hit + 0.1 ? "shrug" : "stand", t > hit + 0.1 ? "surprise" : "neutral"); idle(foreman, t, 1, t > hit + 0.25 ? "think" : "stand", t > hit + 0.25 ? "worried" : "proud");
      look(V(25.2, 1.75, 4.2), V(28.6, 1.1, -0.3), 50, spotter.position.clone().add(V(0, 1.4, 0)), t > hit && t < hit + 0.6 ? 0.04 * (1 - (t - hit) / 0.6) : 0, t);
      return null; }
    case "L1": { // sunset: the crew walks off along the rim, the foreman looks back last
      light([-0.92, 0.1, 0.38], 0xff7a3a, 3.8, 0.0022); fitShadow(st, [14, 0, 0], 40); only(crew); pounding(t, false); aperture = 0.0002;
      workers.forEach((w, i) => { const ph = Math.sin((t + i * 0.3) * 7); w.p.position.set(w.home.x - k * 9 - (i % 3) * 0.4, TOP + Math.abs(ph) * 0.05, w.home.z); setPuppet(w.p, { blend: ["walk1", "walk2", (ph + 1) / 2], expr: "neutral", blink: blinkAt(t, i) }); });
      foreman.position.set(36 - k * 3, TOP, 0.3); idle(foreman, t, 1, "stand", "worried"); spotter.position.set(26 - k * 6, TOP, -0.5); idle(spotter, t, 2, "walk1", "neutral");
      look(lerpV(V(58, 7, 26), V(60, 11, 31), k), V(14, 0, 0), 46, V(36, 0, 0));
      return null; }
    case "Y1": { // match cut to the opening angle, midday light, nobody left, pounders still in the trench
      light([-0.35, 0.8, 0.35], 0xfff0d8, 3.1, 0.0012); fitShadow(st, [24, 0, 0], 30); only([]); pounding(t, false);
      look(lerpV(HOOK[0], V(46.2, 2.5, 4.8), ke), HOOK_T, 48);
      return t > s.a + 0.35 ? "today" : null; }
    default: { // A1: back to the opening angle (loops to frame 1): the foreman asks you
      light([-0.75, 0.3, 0.6], 0xffb46b, 3.6, 0.0015); fitShadow(st, [30, 0, 0], 24); only(crew); pounding(t, true);
      idle(foreman, t, 1, t < K["ask.yes"] ? "shrug" : "hands", t < K["ask.yes"] ? "sly" : "smile");
      look(lerpV(HOOK[1], HOOK[0], u(s.a, END, ease.inOut)), lerpV(HOOK_T, V(38.0, 2.5, 0.3), u(s.a, s.a + 0.6, ease.inOut)), 48, foreman.position.clone().add(V(0, 1.4, 0)));
      return null; }
  }
}

// ---------------- per frame: draw, then puppets face camera, pounders follow the hands, sway + reactions, dust, whip blur ----------------
const BASEF = getComputedStyle(cv).filter;
boot(st, (t) => { const r = draw(t);
  const hitD = PUNCH.reduce((m, x) => (t >= x && t - x < m ? t - x : m), 9), hit = hitD < 0.45 ? Math.sin((hitD / 0.45) * Math.PI) : 0;
  people.forEach((p, i) => { if (!p.visible) return; p.userData.faceCam(camera); p.userData.blob.position.set(p.position.x, p.position.y + 0.02, p.position.z);
    p.userData.rig.rotation.z = Math.sin(t * 1.6 + i * 1.1) * 0.03; p.userData.headCard.rotation.z = Math.sin(t * 2.4 + i * 0.7) * 0.05 + hit * 0.08 * (i % 2 ? 1 : -1); p.userData.headCard.position.y = hit * 0.06 + Math.abs(Math.sin(t * 3.1 + i)) * 0.012;
    setPuppet(p, { look: [0, 0.6, 0, -0.6][Math.floor(t / 1.3 + i * 0.7) % 4], ...(hitD < 0.4 && !["strain", "proud", "sly", "worried"].includes(p.userData.face.expr) ? { expr: "surprise" } : {}) }); });
  workers.forEach((w) => { if (!w.lifted || !w.p.visible) return; w.p.updateMatrixWorld(true); const a = w.p.userData.arms[0].hand.getWorldPosition(new THREE.Vector3()), b = w.p.userData.arms[1].hand.getWorldPosition(new THREE.Vector3()); w.ball.position.copy(a.add(b).multiplyScalar(0.5)).add(V(0, 0.12, 0)); });
  if (motes.visible) moveMotes(t, 6); cv.style.filter = FX.blur > 0.5 ? `url(#whip) ${BASEF}` : BASEF; document.getElementById("wb")?.setAttribute("stdDeviation", `${FX.blur.toFixed(1)} 0`);
  window.__t = Math.min(1, Math.max(0, (t - K["size.42"]) / 1.0)); return r; });

// 42 m measuring bar laid along the obelisk in the drone shot
st.after = [() => {
  const el = document.getElementById("mline"); if (!el) return;
  const a = toScreen(st, [0, TOP + 0.1, -hw(0) - 1.8], 1080, 1920), b = toScreen(st, [LEN, TOP + 0.1, -hw(0) - 1.8], 1080, 1920);
  const len = Math.hypot(b.x - a.x, b.y - a.y) * Math.min(1, Math.max(0, (window.__t || 0)));
  el.style.left = a.x + "px"; el.style.top = a.y + "px"; el.style.width = len + "px"; el.style.transform = `rotate(${Math.atan2(b.y - a.y, b.x - a.x)}rad)`;
}];
