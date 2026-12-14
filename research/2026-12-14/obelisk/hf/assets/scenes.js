// "The Obelisk They Never Moved": one quarry set at real scale (metres), driven by window.TIMING (build.py).
// Obelisk lies along +x (butt at x=0, tip at x=41.75), top face flush with the bedrock at y=0.5, bottom still joined to the floor.
import { THREE, stage, sandGround, palm, stone, ease, boot, fitShadow, mat, toScreen, rng, person, setPerson, SKINS, blob } from "./stone-kit.js";

const T = window.TIMING, K = T.k;
const SW = 1080, SH = 1920;
const st = stage(document.getElementById("gl"), { width: SW, height: SH, sunDir: [-0.7, 0.35, 0.6], warmth: 0.7, fog: 0.0015, ssaa: 2 });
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

// ---------------- people ----------------
const rimZ = (x, side) => side * (hw(x) + 1.1 + 0.45);
const workers = [];
[[4, 1], [9, 1], [14, 1], [20, 1], [25, 1], [31, 1], [6, -1], [12, -1], [18, -1], [24, -1]].forEach(([x, side], i) => {
  const p = person({ pose: "stand", expr: "strain", skin: SKINS[i % 5] }); p.position.set(x, TOP, rimZ(x, side)); scene.add(p);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), dioriteM); ball.castShadow = true; scene.add(ball);
  const dust = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0 })); scene.add(dust);
  workers.push({ p, ball, dust, x, side, ph: (i * 0.37) % 1, home: p.position.clone() });
});
const hero = workers[3]; // x = 20, north rim: the close-up worker
const foreman = person({ pose: "stand", expr: "proud", skin: SKINS[2], h: 1.8 }); foreman.position.set(37.2, TOP, 0.15); scene.add(foreman);
const spotter = person({ pose: "stand", expr: "neutral", skin: SKINS[4] }); spotter.position.set(28.4, TOP, -0.5); scene.add(spotter);
// pounders left lying in the trench for "today"
const leftover = new THREE.Group(); scene.add(leftover);
{ const R = rng(21); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), dioriteM); const x = 3 + R() * 30, s = R() > 0.5 ? 1 : -1; b.position.set(x, FLOOR + 0.15, s * (hw(x) + 0.55)); b.castShadow = true; leftover.add(b); } }

for (const p of [...workers.map((w) => w.p), foreman, spotter]) { const b = blob(0.9, 0.6); b.position.y = 0.02; p.userData.blob = b; scene.add(b); }
function syncBlobs() { for (const p of [...workers.map((w) => w.p), foreman, spotter]) { const b = p.userData.blob; b.visible = p.visible; b.position.x = p.position.x; b.position.z = p.position.z; b.position.y = p.position.y + 0.02; } }
function puffTex() {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(225,190,170,0.9)"); gr.addColorStop(1, "rgba(225,190,170,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------- helpers ----------------
const fogAt = (d) => (scene.fog.density = d);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const prog = (t, a, b, e = ease.inOut) => e(Math.min(1, Math.max(0, (t - a) / (b - a))));
function look(pos, tgt, fov, t, s0, up = [0, 1, 0]) {
  // whip-in: for 0.3 s after a cut the target swings in from the side (matches the CSS blur in index.html)
  const w = s0 > 0 ? Math.max(0, 1 - (t - s0) / 0.3) : 0;
  const side = new THREE.Vector3().subVectors(tgt, pos).cross(V(...up)).normalize().multiplyScalar(-pos.distanceTo(tgt) * 0.35 * w * w);
  camera.up.set(...up); camera.position.copy(pos); camera.lookAt(tgt.clone().add(side)); camera.fov = fov;
  camera.near = Math.min(2, Math.max(0.05, pos.distanceTo(tgt) * 0.02)); camera.updateProjectionMatrix();
}
function light(dir, color, intensity, fog) { st.setSun(dir, { color, intensity }); fogAt(fog); }
function pounding(t, on) { // each worker lifts a pounder overhead, drops it into the trench, dust puffs
  workers.forEach((w) => {
    w.p.visible = on; w.ball.visible = on; w.dust.visible = on; if (!on) return;
    w.p.position.copy(w.home);
    const c = (t * 0.62 + w.ph) % 1; // 1.6 s cycle: 0-0.55 lifted, 0.55-0.7 falling, then on the floor
    const hx = w.x, hz = w.home.z - w.side * 0.35;
    if (c < 0.55) { w.ball.position.set(hx, TOP + 2.05, hz); setPerson(w.p, { pose: "cheer", expr: "strain" }); }
    else { const f = Math.min(1, (c - 0.55) / 0.15); const tz = w.side * (hw(hx) + 0.55);
      w.ball.position.set(hx, TOP + 2.05 - f * f * (TOP + 2.05 - FLOOR - 0.15), hz + (tz - hz) * f); setPerson(w.p, { pose: "stand", expr: c < 0.75 ? "strain" : "neutral" }); }
    const d = c > 0.7 ? (c - 0.7) / 0.3 : -1;
    w.dust.material.opacity = d >= 0 ? 0.75 * (1 - d) : 0; const sc = 0.5 + 1.6 * Math.max(0, d);
    w.dust.scale.set(sc, sc, 1); w.dust.position.set(hx, FLOOR + 0.25 + 0.5 * Math.max(0, d), w.side * (hw(hx) + 0.55));
  });
}
const SCN = Object.fromEntries(T.scenes.map((s) => [s.id, s]));
const ANCH = {};

// ---------------- per-frame draw ----------------
boot(st, (t) => { const key = draw(t); syncBlobs(); window.__t = Math.min(1, Math.max(0, (t - K.m42) / 1.0)); return key; });
function draw(t) {
  const s = T.scenes.find((x) => t >= x.start && t < x.end) || T.scenes[T.scenes.length - 1];
  const u = (a, b, e) => prog(t, a, b, e);
  crack.children.forEach((c, i) => (c.visible = t > K.cracked - 0.15 + i * 0.05));
  leftover.visible = s.id === "today";
  foreman.visible = spotter.visible = ["hook", "carve", "size", "crack"].includes(s.id);
  setPerson(foreman, { expr: "proud" }); setPerson(spotter, { expr: "neutral" });
  switch (s.id) {
    case "hook": {
      light([-0.75, 0.3, 0.6], 0xffb46b, 3.6, 0.0015); fitShadow(st, [30, 0, 0], 24); pounding(t, true);
      const k = u(0, s.end, ease.out);
      look(lerpV(V(44.6, -0.6, 3.3), V(43.4, -0.55, 3.0), k), V(35, 1.6, 0.2), 48, t, s.start);
      return null;
    }
    case "carve": {
      light([-0.65, 0.4, 0.55], 0xffc17a, 3.4, 0.0015); pounding(t, true);
      const mid = K.years + 3.3;
      if (t >= mid && t < K.balls - 0.15) { // down in the trench: pounders fall past the wall
        fitShadow(st, [14, 0, 3], 16);
        const k = u(mid, K.balls, ease.linear), z = hw(4) + 0.55;
        look(V(1.2 + 1.2 * k, FLOOR + 1.3, z), V(24, FLOOR + 2.6, hw(24) + 0.55), 50, t, mid);
      } else if (t < K.balls - 0.15) { // wide 3/4 view of the whole trench, slow orbit
        fitShadow(st, [20, 0, 0], 34);
        const k = u(s.start, mid, ease.linear), a = (-62 + 10 * k) * Math.PI / 180;
        look(V(20 + Math.sin(a) * 34, 15 - 2 * k, Math.cos(a) * 34), V(20, -0.5, 0), 48, t, s.start);
      } else { // locked close-up on one worker and his pounder (camera locked: moving close to sprites shimmers)
        fitShadow(st, [20, 0, 3], 8);
        look(V(17.3, 0.95, 7.2), V(20.1, 0.4, 2.8), 52, t, K.balls - 0.15);
      }
      return null;
    }
    case "size": { // drone straight down, obelisk running up the screen
      light([-0.6, 0.5, 0.5], 0xffd39a, 3.4, 0.0008); fitShadow(st, [21, 0, 0], 34); pounding(t, true);
      setPerson(foreman, { expr: "proud" });
      const k = u(s.start, s.end, ease.out);
      look(V(21, 46 + 8 * k, 0.001), V(21, 0, 0), 55, t, s.start, [-1, 0, 0]);
      return null;
    }
    case "crack": { // locked close-up: the crack runs past the spotter's feet, his face changes
      light([-0.7, 0.35, 0.55], 0xffb46b, 3.4, 0.0015); fitShadow(st, [27, 0, 0], 10); pounding(t, false);
      setPerson(spotter, { expr: t > K.cracked + 0.1 ? "surprise" : "neutral" }); setPerson(foreman, { expr: t > K.cracked + 0.25 ? "wow" : "proud" });
      look(V(25.2, 1.55, 3.9), V(28.2, 0.95, -0.2), 50, t, s.start);
      return null;
    }
    case "leave": { // sunset, the crew walks off along the rim, camera rises slowly
      light([-0.92, 0.1, 0.38], 0xff7a3a, 3.8, 0.0022); fitShadow(st, [14, 0, 0], 40);
      const k = u(s.start, s.end, ease.linear);
      workers.forEach((w, i) => { w.p.visible = true; w.ball.visible = w.dust.visible = false;
        w.p.position.set(w.home.x - k * 9 - (i % 3) * 0.4, TOP + Math.abs(Math.sin(t * 4 + i)) * 0.05, w.home.z); setPerson(w.p, { pose: "stand", expr: "neutral" }); });
      look(lerpV(V(58, 7, 26), V(60, 11, 31), k), V(14, 0, 0), 46, t, s.start);
      return null;
    }
    case "today":
    default: { // match cut to the opening angle, midday light, nobody left
      light([-0.35, 0.8, 0.35], 0xfff0d8, 3.1, 0.0012); fitShadow(st, [24, 0, 0], 30); pounding(t, false);
      const k = u(s.start, T.end, ease.out);
      look(lerpV(V(45.2, 1.05, 4.2), V(46.5, 3.2, 5.0), k), V(34, 1.2, -0.4), 46, t, s.start);
      return t > s.start + 0.35 ? "today" : null;
    }
  }
}

// 42 m measuring bar laid along the obelisk in the drone shot
st.after = [() => {
  const el = document.getElementById("mline"); if (!el) return;
  const a = toScreen(st, [0, TOP + 0.1, -hw(0) - 1.8], SW, SH), b = toScreen(st, [LEN, TOP + 0.1, -hw(0) - 1.8], SW, SH);
  const len = Math.hypot(b.x - a.x, b.y - a.y) * Math.min(1, Math.max(0, (window.__t || 0)));
  el.style.left = a.x + "px"; el.style.top = a.y + "px"; el.style.width = len + "px"; el.style.transform = `rotate(${Math.atan2(b.y - a.y, b.x - a.x)}rad)`;
}];
