// Great Pyramid explainer: every 3D scene, driven by window.TIMING (built by build.py).
// Real scale (metres). Each set lives at its own spot on one big desert so they never see each other.
import {
  THREE, stage, sandGround, steppedPyramid, smoothPyramid, worldBox, palm, boat, water, beam, log, rope,
  track, ease, boot, fitShadow, mat, toScreen, rng, person, setPerson, SKINS, blob,
} from "./stone-kit.js";

const T = window.TIMING, K = T.k;
const SC = Object.fromEntries(T.scenes.map((s) => [s.id, s]));
// window.VERT = 9:16 TikTok/Shorts render of the same scenes
const VERT = !!window.VERT, SW = VERT ? 1080 : 1920, SH_ = VERT ? 1920 : 1080;
const st = stage(document.getElementById("gl"), { width: SW, height: SH_, sunDir: [-0.6, 0.45, 0.6], warmth: 0.65, fog: 0.0012, ssaa: 2 });
const { scene, camera, renderer } = st;
renderer.localClippingEnabled = true;
scene.add(sandGround(30000));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const D2R = Math.PI / 180;
const ANCH = {}; // name -> () => [x,y,z] world point for HTML labels

// ---------------- Giza site (origin): full pyramid, partial pyramid, neighbours ----------------
const giza = new THREE.Group(); scene.add(giza);
const great = steppedPyramid(230, 146, 90, 1); giza.add(great);
const partial = steppedPyramid(230, 146, 90, 0.55); giza.add(partial);
const khafre = steppedPyramid(215, 136, 50, 1); khafre.position.set(-380, 0, -340); giza.add(khafre);
const menkaure = steppedPyramid(105, 65, 30, 1); menkaure.position.set(-700, 0, -640); giza.add(menkaure);
// casing that rises with a clip plane (keeps everything below `casingClip.constant`)
const casingClip = new THREE.Plane(V(0, -1, 0), 0);
const casingMat = mat.casing().clone(); casingMat.clippingPlanes = [casingClip]; casingMat.clipShadows = true;
const casing = smoothPyramid(236, 149.2, casingMat); giza.add(casing); // one course larger than the steps so their edges stay inside

// ramps on the partial pyramid (top of partial = 0.55 * 146 ~ 80 m)
const sandBrick = new THREE.MeshStandardMaterial({ color: 0xb08a5c, roughness: 1 });
const faceZ = (y) => 115 * (1 - y / 146); // half-width of the pyramid at height y
const straight = (() => {
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(560, 0); sh.lineTo(0, 80); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 34, bevelEnabled: false }); g.translate(0, 0, -17);
  const m = new THREE.Mesh(g, sandBrick); m.castShadow = m.receiveShadow = true;
  m.rotation.y = -Math.PI / 2; m.position.set(0, 0, faceZ(80) + 0); // runs out along +z from the south face
  return m;
})();
giza.add(straight);
function rampSeg(len, rise, w = 9) { const m = worldBox(len, 3, w, sandBrick, 8); m.userData.rise = rise; return m; }
const zigzag = new THREE.Group(); giza.add(zigzag);
for (let k = 0; k < 4; k++) { // switchbacks up the south face
  const y0 = k * 20, y1 = y0 + 20, ym = (y0 + y1) / 2, len = faceZ(ym) * 1.7;
  const s = rampSeg(len, 20); s.position.set(0, ym, faceZ(ym) + 6); s.rotation.z = (k % 2 ? 1 : -1) * Math.atan2(20, len); zigzag.add(s);
}
const spiral = new THREE.Group(); giza.add(spiral);
for (let k = 0; k < 4; k++) { // one rising leg per face, wrapping round
  const y0 = k * 20, ym = y0 + 10, len = faceZ(ym) * 2;
  const s = rampSeg(len, 20); const a = (k * Math.PI) / 2;
  s.position.set(Math.sin(a) * (faceZ(ym) + 6), ym, Math.cos(a) * (faceZ(ym) + 6)); s.rotation.set(0, a, Math.atan2(20, len)); spiral.add(s);
}
ANCH.straight = () => [0, 50, faceZ(0) + 260];
ANCH.zigzag = () => [0, 72, faceZ(70) + 8];
ANCH.spiral = () => [faceZ(50) + 8, 58, 0];

// ---------------- quarry (south of the pyramid) ----------------
const Q = V(60, 0, 520);
const quarry = new THREE.Group(); quarry.position.copy(Q); scene.add(quarry);
{
  const lime = new THREE.MeshStandardMaterial({ map: mat.blocks().map, color: 0xf0e2c8, roughness: 0.95 });
  [[0, 6, -8, 40, 12, 10], [-26, 4, -4, 16, 8, 18], [24, 3, -2, 14, 6, 16], [0, 1.5, 8, 50, 3, 6]].forEach(([x, y, z, w, h, d]) => {
    const b = worldBox(w, h, d, lime, 3); b.position.set(x, y, z); quarry.add(b);
  });
  const R = rng(5);
  for (let i = 0; i < 14; i++) { const b = worldBox(1.6 + R(), 1.1, 1.1 + R() * 0.4, lime, 3); b.position.set(-18 + R() * 36, 3.55 + (i > 9 ? 1.1 : 0), 6 + R() * 3.5); b.rotation.y = R() * 0.4; quarry.add(b); }
}
// the block being split off the face, its grooves, wedges
const qBlock = worldBox(3, 1.6, 1.8, new THREE.MeshStandardMaterial({ map: mat.blocks().map, color: 0xf6e9d0, roughness: 0.95 }), 3);
qBlock.position.set(0, 3.8, -2.1); quarry.add(qBlock);
const grooveMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 1 });
const grooves = new THREE.Group(); quarry.add(grooves);
[[0, 4.62, -2.1, 3.1, 0.06, 0.1], [1.53, 3.8, -2.1, 0.06, 1.65, 0.1], [-1.53, 3.8, -2.1, 0.06, 1.65, 0.1]].forEach(([x, y, z, w, h, d]) => {
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), grooveMat); g.position.set(x, y, z - 0.9); grooves.add(g);
});
const wedgeMat = mat.wood().clone();
const wedges = [];
for (let i = 0; i < 5; i++) { const w = worldBox(0.18, 0.45, 0.12, wedgeMat, 0.5); w.position.set(-1.2 + i * 0.6, 4.75, -3.0); quarry.add(w); wedges.push(w); }
// quarry workers stand on a ledge level with the block
{ const ledge = worldBox(14, 3, 6, new THREE.MeshStandardMaterial({ map: mat.blocks().map, color: 0xf0e2c8, roughness: 0.95 }), 3); ledge.position.set(0, 1.5, -0.4); quarry.add(ledge); }
const qHammer = person({ pose: "hammer", expr: "strain", skin: SKINS[0] }); qHammer.position.set(-2.6, 3, -1.1); quarry.add(qHammer);
const qPour = person({ pose: "stand", expr: "neutral", skin: SKINS[1] }); qPour.position.set(2.5, 3, -0.9); quarry.add(qPour);
ANCH.grooves = () => [Q.x + 1.2, Q.y + 4.7, Q.z - 2.9];
ANCH.wedges = () => [Q.x - 0.6, Q.y + 5.2, Q.z - 3.0];

// ---------------- the Nile ----------------
const N = V(4000, 0, 0);
const nile = new THREE.Group(); nile.position.copy(N); scene.add(nile);
const river = water(4000, 170); river.position.y = 0.55; nile.add(river);
for (const z of [-86, 86]) { const bank = worldBox(4000, 0.5, 6, new THREE.MeshStandardMaterial({ color: 0x5a4630, roughness: 1 }), 4); bank.position.set(0, 0.35, z); nile.add(bank); }
{ const R = rng(11); for (let i = 0; i < 70; i++) { const p = palm(7 + R() * 5, i + 3); const side = i % 2 ? 1 : -1; p.position.set(-900 + i * 28 + R() * 14, 0, side * (96 + R() * 30)); nile.add(p); } }
const nileFar = steppedPyramid(230, 146, 40, 0.6); nileFar.position.set(1500, 0, -420); nile.add(nileFar);
function cargoBoat(cargoMat, seed) {
  const b = boat(20, seed);
  for (const x of [-4, 0.5]) { const c = worldBox(3.2, 1.5, 2.2, cargoMat, 2); c.position.set(x, b.userData.deck + 0.75, 0); b.add(c); }
  return b;
}
const graniteBoat = cargoBoat(mat.granite(), 1); nile.add(graniteBoat);
const limeMat = mat.casing();
const fleet = [0, 1, 2].map((i) => { const b = cargoBoat(limeMat, i + 2); nile.add(b); return b; });
[graniteBoat, ...fleet].forEach((b, i) => { const a = person({ pose: "row", expr: i ? "neutral" : "smile", skin: SKINS[i % 5] }); a.position.set(-8, b.userData.deck, 1); b.add(a); const c = person({ pose: "stand", expr: "neutral", skin: SKINS[(i + 3) % 5] }); c.position.set(7, b.userData.deck, -0.8); b.add(c); });

// ---------------- sledge test: dry lane vs wet lane ----------------
const SL = V(-4000, 0, 0);
const sled = new THREE.Group(); sled.position.copy(SL); scene.add(sled);
function sledge() {
  const g = new THREE.Group();
  // parts overlap or leave a gap; never share a face (shared faces flicker as the camera moves)
  for (const z of [-0.55, 0.55]) { const r = beam(2.6, 0.22, 0.2); r.position.set(0, 0.1, z); g.add(r); }
  for (const x of [-0.9, 0, 0.9]) { const c = beam(0.2, 1.5, 0.12); c.position.set(x, 0.25, 0); g.add(c); }
  const blk = worldBox(1.7, 1.1, 1.2, mat.casing(), 2); blk.position.y = 0.875; g.add(blk);
  const r1 = rope(), r2 = rope(); g.add(r1, r2); g.userData.ropes = [r1, r2]; return g;
}
const dry = sledge(), wet = sledge(); dry.position.z = -3.2; wet.position.z = 3.2; sled.add(dry, wet);
const wetSand = new THREE.Mesh(new THREE.PlaneGeometry(1, 2.4), new THREE.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.55 }));
wetSand.rotation.x = -Math.PI / 2; wetSand.position.set(0, 0.05, 3.2); wetSand.receiveShadow = true; sled.add(wetSand);
const DROPS = 70;
const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshStandardMaterial({ color: 0x9fd4e0, roughness: 0.1, transparent: true, opacity: 0.85 }), DROPS);
sled.add(drops);
const jar = (() => { const j = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), new THREE.MeshStandardMaterial({ color: 0x9a5a34, roughness: 0.8 })); j.scale.set(1, 1.25, 1); j.castShadow = true; return j; })();
// jar replaced by a worker pouring water
const pourer = person({ pose: "pour", expr: "neutral", skin: SKINS[2] }); sled.add(pourer);
const pullers = [];
for (const [lane, z] of [["dry", -3.2], ["wet", 3.2]]) for (let i = 0; i < 4; i++) { const p = person({ pose: "pull", expr: lane === "dry" ? "strain" : "neutral", skin: SKINS[(i + (lane === "wet" ? 2 : 0)) % 5] }); p.userData.lane = lane; p.userData.i = i; p.userData.z = z + (i % 2 ? 0.45 : -0.45); sled.add(p); pullers.push(p); }
ANCH.dry = () => [SL.x + dry.position.x, 2.6, SL.z + dry.position.z];
ANCH.wet = () => [SL.x + wet.position.x, 2.6, SL.z + wet.position.z];

// ---------------- Hatnub haul ramp ----------------
const H = V(-7000, 0, 0);
const hat = new THREE.Group(); hat.position.copy(H); scene.add(hat);
{
  const rock = new THREE.MeshStandardMaterial({ map: mat.blocks().map, color: 0xe8d6b8, roughness: 1 });
  const cliff = worldBox(60, 22, 30, rock, 5); cliff.position.set(0, 11, -15); hat.add(cliff);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(44, 0); sh.lineTo(0, 22); sh.closePath(); // ramp profile (about 27 degrees)
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false }); rg.translate(0, 0, -2);
  const ramp = new THREE.Mesh(rg, rock); ramp.castShadow = ramp.receiveShadow = true; ramp.rotation.y = -Math.PI / 2; ramp.position.set(0, 0, 0); hat.add(ramp);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 36; i++) { // stairs either side
      const z = 44 - (i + 0.5) * (44 / 36), y = 22 * (1 - z / 44);
      const s = worldBox(1.4, y, 44 / 36, rock, 3); s.position.set(side * 2.7, y / 2, z); hat.add(s);
    }
    for (let i = 0; i < 9; i++) { // post holes
      const z = 40 - i * 4.6, y = 22 * (1 - z / 44) + 0.02;
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 12), mat.dark()); h.position.set(side * 2.3, y, z); hat.add(h);
    }
  }
}
const hatSled = sledge(); hatSled.rotation.y = Math.PI / 2; hat.add(hatSled);
const haulers = [0, 1, 2, 3, 4, 5].map((i) => { const p = person({ pose: "pull", expr: i % 3 ? "strain" : "proud", skin: SKINS[i % 5] }); hat.add(p); return p; });
ANCH.stairs = () => [H.x + 2.7, 13, H.z + 16];
ANCH.posts = () => [H.x - 2.3, 9.5, H.z + 26];

// ---------------- inside: cutaway ----------------
const I = V(8000, 0, 0);
const inside = new THREE.Group(); inside.position.copy(I); scene.add(inside);
// half pyramid built directly (each course is half as deep), no clipping: clipping 90 courses cost ~6 s a frame on software GL
{
  for (let i = 0; i < 90; i++) { const ch = 146 / 90, w = 230 * (1 - i / 90); const m = worldBox(w, ch, w / 2, mat.blocksFar(), ch * 2); m.position.set(0, ch * (i + 0.5), -w / 4); inside.add(m); }
  const sec = new THREE.Shape(); sec.moveTo(-115, 0); sec.lineTo(115, 0); sec.lineTo(0, 146); sec.closePath();
  const face = new THREE.Mesh(new THREE.ShapeGeometry(sec), new THREE.MeshStandardMaterial({ map: mat.blocks().map, color: 0xd9c7a4, roughness: 1 }));
  face.position.z = 0.4; inside.add(face);
  const rock = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), new THREE.MeshStandardMaterial({ color: 0x8a7458, roughness: 1 })); rock.position.set(0, -30, 0.4); inside.add(rock);
}
const glowMats = {};
function passage(name, pts, thick, color = 0x241a10) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1, emissive: 0xffc94a, emissiveIntensity: 0 });
  glowMats[name] = m; const g = new THREE.Group();
  for (let i = 0; i < pts.length - 1; i++) {
    const a = V(...pts[i], 0), b = V(...pts[i + 1], 0), d = b.clone().sub(a);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(d.length(), thick, 0.3), m);
    seg.position.copy(a).addScaledVector(d, 0.5).setZ(0.8); seg.rotation.z = Math.atan2(d.y, d.x); g.add(seg);
  }
  inside.add(g);
}
function room(name, x, y, w, h, color = 0x241a10) {
  const m = glowMats[name] || new THREE.MeshStandardMaterial({ color, roughness: 1, emissive: 0xffc94a, emissiveIntensity: 0 });
  glowMats[name] = m; const r = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), m); r.position.set(x, y, 0.8); inside.add(r); return r;
}
passage("desc", [[-96, 17], [-2, -30]], 1.4);
room("sub", 4, -30, 14, 3.6);
passage("asc", [[-66, 2.5], [-46, 21]], 1.4);
passage("horiz", [[-46, 21], [-2, 21]], 1.2);
room("queen", 1, 23, 5.8, 4.8);
passage("gallery", [[-46, 25], [-8, 43.5]], 8.6);
room("king", 5, 46, 10.5, 5.8);
const granite = new THREE.MeshStandardMaterial({ map: mat.granite().map, roughness: 0.6, emissive: 0xffc94a, emissiveIntensity: 0 }); glowMats.relieving = granite;
for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(12, 1.4, 0.3), granite); b.position.set(5, 50.2 + i * 2.6, 0.8); inside.add(b); }
for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(9, 1.2, 0.3), granite); r.position.set(5 + s * 3.3, 64.2, 0.8); r.rotation.z = -s * 0.6; inside.add(r); }
ANCH.gallery = () => [I.x - 30, 38, 0.3];
ANCH.king = () => [I.x + 5, 50, 0.3];
ANCH.relieving = () => [I.x + 5, 68, 0.3];
ANCH.tura = () => [0, 70, faceZ(70)];

// ---------------- camera helpers ----------------
const fogAt = (d) => (scene.fog.density = d);
function look(pos, tgt, fov = 35) {
  camera.position.copy(pos); camera.lookAt(tgt); camera.fov = VERT ? (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * 1.9) * 180) / Math.PI : fov;
  camera.near = Math.min(4, Math.max(0.1, pos.distanceTo(tgt) * 0.02)); camera.updateProjectionMatrix();
}
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const prog = (t, a, b, e = ease.inOut) => e(Math.min(1, Math.max(0, (t - a) / (b - a))));
// far shots use the bump-free stone (much cheaper when the texture is shrunk)
let farNow = null;
function far(on) { if (farNow === on) return; farNow = on; const m = on ? mat.blocksFar() : mat.blocks(); [great, partial, khafre, menkaure, nileFar].forEach((g) => g.traverse((o) => { if (o.isMesh) o.material = m; })); }
function show(groups) { [great, partial, casing, straight, zigzag, spiral].forEach((g) => (g.visible = groups.includes(g))); }

// ---------------- per-frame draw ----------------
boot(st, (t) => {
  const s = T.scenes.find((x) => t >= x.start && t < x.end) || T.scenes[T.scenes.length - 1];
  const u = (a, b) => prog(t, a, b);
  switch (s.id) {
    case "hook": {
      far(t > 4.5); show([great]); casingClip.constant = 0; fogAt(0.0011);
      st.setSun([-0.85, 0.22, 0.45], { color: 0xffb46b, intensity: 3.4 }); fitShadow(st, [-200, 0, -200], 520);
      const k = u(s.start, s.end);
      look(lerpV(V(140, 2.5, 175), V(340, 70, 420), k), lerpV(V(0, 70, 0), V(-40, 50, -40), k), 38);
      return "hook";
    }
    case "scale": {
      far(true); show([great]); fogAt(0.0011);
      st.setSun([-0.45, 0.7, 0.55], { color: 0xffe1b0, intensity: 3.2 }); fitShadow(st, [-200, 0, -200], 520);
      const k = u(s.start, s.end);
      look(V(0, 75, 560 - 50 * k), V(0, 75, 0), 30);
      return "scale";
    }
    case "quarry": {
      far(true); show([partial]); fogAt(0.0016);
      st.setSun([-0.5, 0.55, 0.65], { color: 0xffe1b0, intensity: 3.2 }); fitShadow(st, [Q.x, 0, Q.z], 30);
      const gs = u(K.grooves - 0.2, K.grooves + 0.8); grooves.scale.set(gs || 0.001, 1, 1);
      wedges.forEach((w, i) => { const k = u(K.wedges + i * 0.15, K.wedges + i * 0.15 + 0.35, ease.out); w.position.y = 4.75 + (1 - k) * 2.5; w.visible = t > K.wedges + i * 0.15; });
      const wetK = u(K.soak, K.soak + 1.5); wedgeMat.color.setRGB(1 - 0.45 * wetK, 1 - 0.4 * wetK, 1 - 0.3 * wetK);
      setPerson(qHammer, { pose: t < K.crack ? (Math.floor(t * 2.5) % 2 ? "hammer" : "stand") : "cheer", expr: t < K.crack ? "strain" : "wow" });
      setPerson(qPour, { pose: t > K.soak && t < K.crack ? "pour" : t >= K.crack ? "cheer" : "stand", expr: t >= K.crack ? "smile" : "neutral" });
      const ck = u(K.crack, K.crack + 0.6, ease.out); qBlock.position.z = -2.1 + ck * 0.35; qBlock.rotation.x = ck * 0.05;
      wedges.forEach((w) => (w.position.z = -3.0 + ck * 0.1));
      const k = u(s.start, s.end);
      look(lerpV(V(Q.x + 7, 4.6, Q.z + 9), V(Q.x + 3.2, 4.8, Q.z + 4.6), k), V(Q.x, 4.4, Q.z - 2.4), 34);
      return null;
    }
    case "nile": {
      far(true);
      fogAt(0.0022);
      st.setSun([-0.6, 0.42, 0.5], { color: 0xffc98a, intensity: 3.3 });
      river.userData.update(t);
      const bx = -300 + (t - s.start) * 5; graniteBoat.position.set(bx, 0.58 + Math.sin(t * 1.4) * 0.06, -20); graniteBoat.rotation.z = Math.sin(t * 1.1) * 0.012;
      fleet.forEach((b, i) => { b.position.set(300 + (t - s.start) * 6 - i * 40, 0.58 + Math.sin(t * 1.3 + i) * 0.06, 25 - i * 8); });
      if (t < K.merer) {
        fitShadow(st, [N.x + bx, 0, -20], 40);
        look(V(N.x + bx - 16, 4.5, -20 + 30), V(N.x + bx + 3, 3, -20), 34);
      } else {
        const k = u(K.merer, s.end); const fx = 300 + (t - s.start) * 6;
        fitShadow(st, [N.x + fx - 40, 0, 15], 90);
        look(lerpV(V(N.x + fx - 150, 30, 80), V(N.x + fx - 120, 22, 60), k), V(N.x + fx + 200, 10, -60), 36);
      }
      return null;
    }
    case "sledge": {
      fogAt(0.006);
      st.setSun([-0.45, 0.6, 0.7], { color: 0xffe1b0, intensity: 3.2 }); fitShadow(st, [SL.x + 4, 0, 0], 30);
      const go = Math.max(0, t - K.tested);
      dry.position.x = go * 0.45; wet.position.x = go * 0.9;
      [dry, wet].forEach((g) => { const [a, b] = g.userData.ropes; a.userData.set([1.3, 0.5, -0.4], [30, 0.5, -1.2]); b.userData.set([1.3, 0.5, 0.4], [30, 0.5, 1.2]); });
      const wl = Math.max(0.001, u(K.pour, K.pour + 3) * 14 + go * 0.9); wetSand.scale.x = wl; wetSand.position.x = wl / 2 + 0.9;
      jar.visible = false;
      const px = wet.position.x + 1.7; pourer.position.set(px, 0, 4.4); pourer.visible = t > K.pour - 1.5;
      setPerson(pourer, { expr: t > K.half - 0.6 ? "smile" : "neutral" });
      const jx = px + 0.05;
      pullers.forEach((p) => { const sx = (p.userData.lane === "dry" ? dry : wet).position.x; const bob = Math.abs(Math.sin(t * 3.2 + p.userData.i)) * 0.06;
        p.position.set(sx + 4.2 + p.userData.i * 1.7, bob, p.userData.z);
        if (p.userData.lane === "wet") setPerson(p, { expr: t > K.half - 0.6 ? "smile" : t > K.tested ? "neutral" : "neutral" }); });
      const m4 = new THREE.Matrix4();
      for (let i = 0; i < DROPS; i++) {
        const ph = (i / DROPS + (t - K.pour) * 1.6) % 1, on = t > K.pour;
        m4.makeTranslation(jx + 0.37 + Math.sin(i * 12.9) * 0.04, on ? 1.1 - ph * 1.1 : -5, 4.4 + Math.cos(i * 7.7) * 0.06); drops.setMatrixAt(i, m4);
      }
      drops.instanceMatrix.needsUpdate = true;
      // locked-off cameras: a moving camera this close to the sledges shimmered (measured); the cut between the two shots carries the motion
      if (t < K.sledges + 3.2) look(V(-2.5, 1.9, 7.8).add(SL), V(SL.x + 0.5, 0.8, 3.2), 34);
      else look(V(1, 4.2, 11.5).add(SL), V(SL.x + 6, 0.9, 0), 38);
      return null;
    }
    case "ramps": {
      const cutT = K.hatnub - 3.0;
      if (t < cutT) {
        far(true); show([partial, straight, zigzag, spiral]); fogAt(0.0011);
        st.setSun([-0.5, 0.6, 0.6], { color: 0xffe1b0, intensity: 3.2 }); fitShadow(st, [0, 0, 150], 420);
        const sk = u(K.straight - 0.3, K.straight + 1.2, ease.out), sx = u(K.zigzag - 0.6, K.zigzag, ease.in);
        straight.visible = sk > 0.01 && sx < 0.99; straight.scale.set(1, 1, 1); straight.scale.x = Math.max(0.001, sk * (1 - sx));
        zigzag.visible = t > K.zigzag - 0.2; zigzag.children.forEach((c, i) => (c.scale.x = Math.max(0.001, u(K.zigzag + i * 0.15, K.zigzag + i * 0.15 + 0.5, ease.out))));
        spiral.visible = t > K.wrap - 0.2; spiral.children.forEach((c, i) => (c.scale.x = Math.max(0.001, u(K.wrap + i * 0.2, K.wrap + i * 0.2 + 0.5, ease.out))));
        const a = (-35 + 40 * u(s.start, cutT, ease.linear)) * D2R, wide = u(K.straight - 0.8, K.straight + 1.5);
        const r = 520 + 260 * wide * (1 - u(K.zigzag - 0.6, K.zigzag + 0.6));
        look(V(Math.sin(a) * r, 140 + 60 * wide, Math.cos(a) * r), V(0, 40, 60 * wide), 35);
        return null;
      }
      fogAt(0.004); st.setSun([-0.55, 0.55, 0.6], { color: 0xffe1b0, intensity: 3.2 }); fitShadow(st, [H.x, 0, 20], 40);
      const p = u(cutT, s.end, ease.linear); hatSled.position.set(0, 22 * (1 - (40 - 30 * p) / 44) + 0.05, 40 - 30 * p); hatSled.rotation.x = -Math.atan2(22, 44);
      hatSled.userData.ropes.forEach((r, i) => r.userData.set([1.3, 0.5, i ? 0.4 : -0.4], [26, 0.5, i ? 0.8 : -0.8]));
      haulers.forEach((h, i) => { const z = Math.max(1.5, 40 - 30 * p - 5 - (i >> 1) * 2.4); h.position.set((i % 2 ? 1 : -1) * 2.7, 22 * (1 - z / 44) + Math.abs(Math.sin(t * 3 + i)) * 0.05, z); });
      const k = u(cutT, s.end);
      look(lerpV(V(H.x + 26, 8, 54), V(H.x + 22, 14, 44), k), V(H.x, 9, 20), 38);
      return null;
    }
    case "inside": {
      fogAt(0.0011); st.setSun([-0.3, 0.6, 0.75], { color: 0xffe9c4, intensity: 3.0 }); fitShadow(st, [I.x, 0, -60], 200);
      const g = (n, a) => (glowMats[n].emissiveIntensity = 0.8 * u(a, a + 0.8));
      g("gallery", K.gallery); g("king", K.king); g("relieving", K.relieving);
      const k = u(s.start + 0.8, K.gallery + 0.6);
      look(lerpV(V(I.x - 10, 70, 360), V(I.x - 14, 36, 105), k), lerpV(V(I.x, 60, 0), V(I.x - 14, 36, 0), k), 32);
      return "inside";
    }
    case "casing":
    default: {
      fogAt(0.0011);
      const rise = u(K.tura - 1.2, K.tura + 2.6), strip = u(K.stripped - 0.2, K.stripped + 1.8);
      far(true); show([great, casing]); casingClip.constant = 147 * rise * (1 - strip) + 0.001; casing.visible = casingClip.constant > 0.5;
      if (t < K.standing) {
        st.setSun([-0.55, 0.45, 0.6], { color: 0xffdcaa, intensity: 3.3 }); fitShadow(st, [-200, 0, -200], 520);
        const k = u(s.start, K.standing);
        look(lerpV(V(360, 70, 380), V(290, 55, 430), k), V(0, 60, 0), 36);
      } else {
        fogAt(0.0005); st.setSun([-0.9, 0.16, 0.35], { color: 0xff9c55, intensity: 3.6 }); fitShadow(st, [-300, 0, -300], 650);
        const k = u(K.standing, T.end, ease.out);
        look(lerpV(V(330, 30, 470), V(600, 90, 820), k), V(-200, 55, -200), 36);
      }
      return null;
    }
  }
});

// HTML labels follow their 3D anchor points
st.after = [() => {
  document.querySelectorAll("[data-anchor]").forEach((el) => {
    const f = ANCH[el.dataset.anchor]; if (!f) return;
    const p = toScreen(st, f(), SW, SH_); el.style.left = Math.min(SW - 200, Math.max(200, p.x)) + "px"; // keep labels on screen el.style.top = p.y - 40 + "px";
  });
  // height bar beside the pyramid in the scale scene
  const hl = document.getElementById("hline");
  if (hl) { const a = toScreen(st, [115, 146, 0], SW, SH_), b = toScreen(st, [115, 0, 0], SW, SH_);
    hl.style.top = a.y + "px"; hl.style.bottom = "auto"; hl.style.height = b.y - a.y + "px"; hl.style.left = Math.min(SW - 60, b.x + 70) + "px"; }
}];
