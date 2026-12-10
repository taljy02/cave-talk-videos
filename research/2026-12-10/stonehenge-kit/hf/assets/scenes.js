// Stonehenge explainer, all six shots in one Three.js scene (The Cave Talk kit).
// Cameras and moves copy the Blender version (blender/shots.py), converted from Z-up to Y-up.
import { THREE, stage, ground, stone, beam, log, rope, blob, stoneCircle, track, ease, boot, fitShadow, mat } from "./stone-kit.js";

const H = 4.1, D2R = Math.PI / 180;
const fovFromLens = (mm) => (2 * Math.atan(18 / mm) * 180) / Math.PI; // Blender sensor fit on the 1920 side
const st = stage(document.getElementById("gl"), { sunDir: [-0.5, 0.42, 0.7], warmth: 0.6 });
const { scene, camera } = st;
scene.add(ground(1200));

// each shot lives in its own spot on the plain so they never see each other
const spot = (x) => { const g = new THREE.Group(); g.position.x = x; scene.add(g); return g; };
const SH = { hero: spot(0), circle: spot(-400), sledge: spot(400), pit: spot(800), joints: spot(-800) };

// ---- hero ----
{
  const g = SH.hero, s = stone(2.1, 1.1, H, 3); s.rotation.y = 12 * D2R; g.add(s);
  const b = blob(2.1, 1.1); b.rotation.z = s.rotation.y; g.add(b);
  [[-9, 14], [-3, 18], [5, 17], [11, 12], [-14, 8]].forEach(([x, y], i) => {
    const o = stone(2.0, 1.0, 4.0, 10 + i); o.position.set(x, 0, -y); o.rotation.y = i * 0.37; g.add(o);
    const bb = blob(2, 1); bb.position.set(x, 0.015, -y); g.add(bb);
  });
  const l = stone(3.2, 1.0, 0.8, 30); l.position.set(-6, 4.0, -16.5); l.rotation.y = 0.2; g.add(l);
}
// ---- circle (aerial + finale) ----
SH.circle.add(stoneCircle());

// ---- sledge ----
const sled = new THREE.Group(); const sledRopes = [rope(), rope()];
{
  const g = SH.sledge;
  for (let x = -12; x < 40; x += 3) { const s = log(2.8); s.rotation.set(Math.PI / 2, 0, 0); s.position.set(x, 0.12, 0); g.add(s); }
  for (const z of [-0.75, 0.75]) { const r = log(60, 0.1); r.position.set(14, 0.3, z); g.add(r); }
  for (const z of [-0.75, 0.75]) { const r = beam(4.6, 0.28, 0.22); r.position.set(0, 0.51, z); sled.add(r); }
  for (const x of [-1.8, -0.6, 0.6, 1.8]) { const c = beam(0.25, 2.0, 0.16); c.position.set(x, 0.7, 0); sled.add(c); }
  const load = stone(4.1, 1.7, 1.1, 40); load.position.set(0, 0.78, 0); sled.add(load);
  g.add(sled); sledRopes.forEach((r) => g.add(r));
}

// ---- pit (cutaway: the front face of the earth is the section) ----
const piv = new THREE.Group(); const pitRope = rope(0.045);
{
  const g = SH.pit;
  const prof = new THREE.Shape();
  prof.moveTo(-20, 0); prof.lineTo(-2.0, 0); prof.lineTo(0.4, -2.2); prof.lineTo(2.0, -2.2); prof.lineTo(2.0, 0);
  prof.lineTo(20, 0); prof.lineTo(20, -30); prof.lineTo(-20, -30); prof.closePath();
  const eg = new THREE.ExtrudeGeometry(prof, { depth: 6, bevelEnabled: false });
  eg.translate(0, 0, -6);
  const uv = eg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 4);
  const earth = new THREE.Mesh(eg, mat.soil()); earth.receiveShadow = earth.castShadow = true; g.add(earth);
  const back = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 1), mat.soil()); back.position.set(0, -1.1, -5.6); back.receiveShadow = true; g.add(back);
  for (const [x0, x1] of [[-20, -2.0], [2.0, 20]]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.18, 6), mat.grass()); t.position.set((x0 + x1) / 2, 0.09, -3); t.receiveShadow = true; g.add(t);
  }
  const s = stone(1.1, 1.0, H, 61); s.position.set(0, 0, -1.2); piv.add(s);
  g.add(piv); g.add(pitRope);
}

// ---- joints ----
const lintel = new THREE.Group();
{
  const g = SH.joints;
  for (const x of [-1.25, 1.25]) {
    const u = stone(2.1, 1.1, H, x > 0 ? 71 : 72, 0.07); u.position.x = x; g.add(u);
    const b = blob(2.1, 1.1); b.position.x = x; g.add(b);
    const ten = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.34, 20), mat.stonePlain()); ten.position.set(x, H + 0.12, 0); ten.castShadow = ten.receiveShadow = true; g.add(ten);
  }
  // lintel = slab with two sockets underneath + solid top slab
  const sh = new THREE.Shape(); sh.moveTo(-2.3, -0.525); sh.lineTo(2.3, -0.525); sh.lineTo(2.3, 0.525); sh.lineTo(-2.3, 0.525); sh.closePath();
  for (const x of [-1.25, 1.25]) { const h = new THREE.Path(); h.absarc(x, 0, 0.27, 0, Math.PI * 2, true); sh.holes.push(h); }
  const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  lg.rotateX(Math.PI / 2); lg.translate(0, -0.08, 0); // slab spans y -0.4 .. -0.08
  const uv = lg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3);
  const lower = new THREE.Mesh(lg, mat.stonePlain()); lower.castShadow = lower.receiveShadow = true; lintel.add(lower);
  const top = stone(4.6, 1.05, 0.5, 77, 0.05); top.position.y = -0.1; lintel.add(top);
  for (const x of [-1.25, 1.25]) { // dark socket floor so the holes read
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), new THREE.MeshStandardMaterial({ color: 0x2b261f, roughness: 1 }));
    d.rotation.x = Math.PI / 2; d.position.set(x, -0.1, 0); lintel.add(d);
  }
  g.add(lintel);
}

// ---------- timeline (seconds), from the Blender keyframes at 24 fps ----------
const f = (n) => n / 24;
const heroCam = track([[0, [0.6, 0.35, 9.5]], [4.42, [0.3, 0.55, 6.2]]]);
const aerialCam = track([[4.4, [0, 48, 22]], [8.3, [0, 43, 19.5]]], ease.linear);
const S0 = 8.3, sledX = track([[S0, 0], [S0 + f(264), 7.5]]);
const sledCam = track([[S0, [-4.5, 2.2, 8.5]], [S0 + f(264), [5.5, 2.6, 7.5]]]);
const sledTgt = track([[S0, [0.6, 1.1, 0]], [S0 + f(264), [8.0, 1.1, 0]]]);
const P0 = 19.3, pk = (n) => P0 + f(n);
const pivPos = track([[pk(1), [-6.5, 0.55]], [pk(40), [-6.5, 0.55]], [pk(80), [-0.6, -1.9]], [pk(100), [-0.4, -2.1]], [pk(150), [1.2, -2.2]]]);
const pivRot = track([[pk(1), 90], [pk(40), 90], [pk(80), 52], [pk(100), 48], [pk(150), 0]]);
const J0 = 26.2, jk = (n) => J0 + f(n);
const linPos = track([[jk(1), [0, H + 2.6, 0.6]], [jk(70), [0, H + 2.2, 0.4]], [jk(130), [0, H + 1.3, 0]], [jk(176), [0, H + 0.4, 0]]]);
const linRot = track([[jk(1), -68], [jk(70), -60], [jk(130), 0]]);
const jointCam = track([[J0, [0.4, H + 1.1, 8.5]], [J0 + 9, [-1.6, H + 0.4, 8.0]]]);
const F0 = 35.2, finCam = track([[F0, [6, 2.2, 14]], [F0 + f(104), [24, 14, 34]]]);

function aim(base, pos, tgt, lens) {
  camera.position.set(base.x + pos[0], pos[1], pos[2]);
  camera.lookAt(base.x + tgt[0], tgt[1], tgt[2]);
  camera.fov = fovFromLens(lens); camera.updateProjectionMatrix();
}

boot(st, (t) => {
  if (t < 4.4) { aim(SH.hero.position, heroCam(t), [0, 2.6, 0], 28); fitShadow(st, [0, 0, -6], 20); }
  else if (t < 8.3) { aim(SH.circle.position, aerialCam(t), [0, 0, 0], 32); fitShadow(st, [-400, 0, 0], 26); }
  else if (t < 19.3) {
    const x = sledX(t); sled.position.x = x;
    [-0.6, 0.6].forEach((z, i) => sledRopes[i].userData.set([x + 2.3, 1.0, z], [x + 32, 1.0, z * 2.2]));
    aim(SH.sledge.position, sledCam(t), sledTgt(t), 26); fitShadow(st, [400 + x, 0, 0], 12);
  } else if (t < 26.2) {
    const [px, py] = pivPos(t), a = pivRot(t) * D2R; piv.position.set(px, py, 0); piv.rotation.z = -a;
    const topW = new THREE.Vector3(0, H - 0.1, -1.2).applyEuler(piv.rotation).add(piv.position);
    pitRope.userData.set([topW.x, topW.y, topW.z], [-14, 2.6, -1.2]);
    aim(SH.pit.position, [-1.2, 0.0, 17.5], [-1.2, -0.9, 0], 30); fitShadow(st, [800, -1, -2], 14);
  } else if (t < 35.2) {
    lintel.position.set(...linPos(t)); lintel.rotation.x = linRot(t) * D2R;
    aim(SH.joints.position, jointCam(t), [0, H + 0.6, 0], 32); fitShadow(st, [-800, 3, 0], 9);
  } else { aim(SH.circle.position, finCam(t), [0, 3, 0], 24); fitShadow(st, [-400, 0, 0], 26); }
});
