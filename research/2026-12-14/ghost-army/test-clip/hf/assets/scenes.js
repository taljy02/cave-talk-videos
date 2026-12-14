// Ghost Army test clip: five shots in 10 s on one French field, using the kit's quality layer (look.js).
import * as THREE from "three";
import { stage, fitShadow, rng, blob, ease } from "./stone-kit.js";
import { post, figure, setFigure, tex2, sandbags, crate, fence, lantern, beam } from "./look.js";

const T = window.TIMING, K = T.k, [CUT1, CUT2] = T.cuts;
const st = stage(document.getElementById("gl"), { width: 1080, height: 1920, sunDir: [-0.6, 0.4, 0.5], warmth: 0.6, fog: 0.01, ssaa: 1 });
const { scene, camera, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hemi = scene.children.find((o) => o.isHemisphereLight), sky = st.sky.material.uniforms;

// ---- field ----
const gt = tex2.grass().clone(); gt.repeat.set(90, 90); gt.needsUpdate = true;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const dt = tex2.dirt().clone(); dt.repeat.set(2, 30); dt.needsUpdate = true;
const track = new THREE.Mesh(new THREE.PlaneGeometry(5, 140), new THREE.MeshStandardMaterial({ map: dt, roughness: 0.9 })); track.rotation.x = -Math.PI / 2; track.rotation.z = 0.5; track.position.set(5, 0.03, 0); track.receiveShadow = true; scene.add(track);
const R = rng(3); const leafM = [0x3f5a2a, 0x4d6b30, 0x354d24].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true })), bark = new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 1 });
function tree(x, z, s) { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.32 * s, 3.4 * s, 7), bark); tr.position.y = 1.7 * s; g.add(tr);
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.1 + R() * 0.8) * s, 1), leafM[i % 3]); b.position.set((R() - 0.5) * 2.4 * s, (3.4 + R() * 2.2) * s, (R() - 0.5) * 2.4 * s); g.add(b); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.position.set(x, 0, z); scene.add(g); }
for (let i = 0; i < 26; i++) tree(-70 + i * 5.5 + R() * 3, -24 - R() * 10, 0.9 + R() * 0.6);
for (let i = 0; i < 10; i++) tree(-60 + R() * 120, 30 + R() * 20, 1 + R() * 0.5);

// ---- rubber tanks (rounded, wrinkled rubber) ----
const rb = tex2.rubber().clone(); rb.repeat.set(2, 2); rb.needsUpdate = true;
const rubber = new THREE.MeshStandardMaterial({ color: 0x59603a, roughness: 0.5, bumpMap: rb, bumpScale: 2.5 });
const wheelM = new THREE.MeshStandardMaterial({ color: 0x3e4425, roughness: 0.6 });
function rubberTank(x, z, ry, sag = 0) { const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 3.6, 8, 20), rubber); hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 1.45); hull.position.y = 1.0; body.add(hull);
  for (const s of [-1, 1]) { const tr = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 4.2, 6, 16), rubber); tr.rotation.z = Math.PI / 2; tr.position.set(0, 0.55, s * 1.35); body.add(tr);
    for (let k = 0; k < 6; k++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 6, 16), wheelM); w.position.set(-2.1 + k * 0.84, 0.55, s * 1.92); body.add(w); } }
  const tur = new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 16), rubber); tur.scale.set(1.25, 0.7, 1.05); tur.position.set(-0.2, 2.0, 0); body.add(tur);
  const gun = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 2.8, 4, 10), rubber); gun.rotation.z = Math.PI / 2 + sag; gun.position.set(1.9, 2.05 - sag * 1.2, 0); body.add(gun); g.userData.gun = gun;
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.42, 5), new THREE.MeshStandardMaterial({ color: 0xe9e4d2, roughness: 0.8 })); star.position.set(-0.2, 2.12, 1.08); star.rotation.y = 0.1; body.add(star);
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const b = blob(5.5, 3.2); b.position.set(x, 0.04, z); b.rotation.z = ry; scene.add(b); g.userData.body = body; return g; }
const hero = rubberTank(0.5, -1, -0.35);
const field = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (r || c > 1) field.push(rubberTank(-14 + c * 9 + r * 2, -9 - r * 8, -0.35 + (R() - 0.5) * 0.2, R() * 0.2));
field.push(rubberTank(-8, -6, -0.25, 0.25));

// ---- props ----
const sb = sandbags(7, 2, 4); sb.position.set(-4.5, 0, 3.2); sb.rotation.y = 0.25; scene.add(sb);
const fn = fence(16, 6); fn.position.set(9, 0, 5.5); fn.rotation.y = -0.9; scene.add(fn);
[[4.4, 2.2, 0.3], [5.3, 2.5, 0.9]].forEach(([x, z, r]) => { const c = crate(0.8); c.position.set(x, 0, z); c.rotation.y = r; scene.add(c); }); const c2 = crate(0.7); c2.position.set(4.8, 0.8, 2.3); c2.rotation.y = 0.5; scene.add(c2);
const lamp = lantern(38); lamp.position.set(4.8, 1.5, 2.3); scene.add(lamp);
const comp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.8), new THREE.MeshStandardMaterial({ color: 0x3e4428, roughness: 0.6 })); comp.position.set(-2.4, 0.4, 2.2); comp.castShadow = true; scene.add(comp);
const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-1.9, 0.45, 2.1), V(-1.3, 0.06, 1.7), V(-1.0, 0.1, 0.9), V(-0.9, 0.6, 0.6)]), 20, 0.05, 6), new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.5 })); hose.castShadow = true; scene.add(hose);
const search = beam(46, 5.5, 0xdfe8ff, 0.17); search.position.set(-26, 10, -14); scene.add(search);

// ---- soldiers ----
const s1 = figure({ expr: "smirk", pose: "stand" }); s1.position.set(1.4, 0, 3.4); s1.rotation.y = -0.3; scene.add(s1); // hero soldier
const s2 = figure({ expr: "smile", pose: "push" }); s2.position.set(-2.0, 0, 1.4); s2.rotation.y = 1.2; scene.add(s2); // at the compressor
const crew = [0, 1, 2, 3, 4].map((i) => { const f = figure({ expr: i % 2 ? "smile" : "neutral", pose: i % 2 ? "carry" : "walk1", uniform: [0x5b6236, 0x6a6b40][i % 2] }); f.position.set(-12 + i * 6, 0, -4 - (i % 3) * 7); f.rotation.y = 0.4 + i * 0.3; scene.add(f); return f; });
[s1, s2, ...crew].forEach((f) => { const b = blob(0.9, 0.6); b.position.set(f.position.x, 0.05, f.position.z); scene.add(b); });

// ---- looks ----
const LOOK = {
  night: { sun: [0.5, 0.6, 0.35], key: 0x9fbaf5, keyI: 2.2, hs: 0x4a64a0, hg: 0x1a2030, hi: 0.95, top: 0x0a1330, bot: 0x22365e, fog: 0x1a2844, fd: 0.012, exp: 1.45, lamp: 38, warm: 0.15 },
  dawn: { sun: [-0.85, 0.18, 0.45], key: 0xffa560, keyI: 3.6, hs: 0x6f8fc8, hg: 0x3a3020, hi: 0.8, top: 0x3e5f9a, bot: 0xf2b27a, fog: 0xc9a58a, fd: 0.006, exp: 1.1, lamp: 6, warm: 1 },
};
let lookNow = null;
function setLook(name) { if (lookNow === name) return; lookNow = name; const L = LOOK[name];
  st.setSun(L.sun, { color: L.key, intensity: L.keyI }); hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
  sky.top.value.set(L.top); sky.bot.value.set(L.bot); sky.warm.value = L.warm; scene.fog.color.set(L.fog); scene.fog.density = L.fd; renderer.toneMappingExposure = L.exp;
  lamp.userData.light.intensity = L.lamp; lamp.userData.halo.material.opacity = name === "night" ? 0.8 : 0.25; search.visible = name === "night"; if (st.bloom) st.bloom.strength = name === "night" ? 0.7 : 0.35; }
post(st, { bloom: 0.6, bloomThreshold: 0.8, dof: { focus: 4, aperture: 0.0012, maxblur: 0.01 }, ao: false });

const prog = (t, a, b, e = ease.inOut) => e(Math.min(1, Math.max(0, (t - a) / (b - a))));
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function look(pos, tgt, fov, focus) { camera.position.copy(pos); camera.lookAt(tgt); camera.fov = fov; camera.near = 0.1; camera.updateProjectionMatrix(); st.focus(focus ?? pos.distanceTo(tgt)); }
function whip(t, s0, pos, tgt) { const w = Math.max(0, 1 - (t - s0) / 0.28); return tgt.clone().add(new THREE.Vector3().subVectors(tgt, pos).cross(V(0, 1, 0)).normalize().multiplyScalar(-pos.distanceTo(tgt) * 0.35 * w * w)); }

boot(st, (t) => {
  const u = (a, b, e) => prog(t, a, b, e);
  // defaults
  hero.userData.body.scale.set(1, 1, 1); hero.rotation.z = 0; hero.position.y = 0; s2.visible = true;
  setFigure(s1, { pose: "stand", expr: "smirk" }); setFigure(s2, { pose: "push", expr: "smile" });
  crew.forEach((f, i) => setFigure(f, { pose: i % 2 ? "carry" : Math.floor(t * 3 + i) % 2 ? "walk1" : "walk2" }));
  if (t < CUT1) { // A: close on the hero soldier by lantern light, slow push-in
    setLook("night"); fitShadow(st, [1, 0, 3], 8);
    hero.userData.body.scale.set(1, 0.3, 1); // tank still flat behind him
    const k = u(0, CUT1, ease.out);
    const pos = lerpV(V(-0.4, 1.75, 7.4), V(-0.2, 1.72, 6.7), k), tgt = V(1.6, 1.62, 3.0);
    look(pos, tgt, 34, pos.distanceTo(V(1.4, 1.62, 3.4)));
    return null;
  }
  if (t < K.army - 0.2) { // B: the tank inflates (wobbly overshoot), crewman at the compressor
    setLook("night"); fitShadow(st, [0, 0, 0], 10);
    const k = u(CUT1, K.air, ease.inOut), wob = t > K.air ? Math.sin((t - K.air) * 18) * Math.exp(-(t - K.air) * 4) * 0.08 : 0;
    const sy = 0.3 + 0.7 * k + wob; hero.userData.body.scale.set(1 + (1 - k) * 0.08, sy, 1 + (1 - k) * 0.1);
    hero.userData.gun.rotation.z = Math.PI / 2 + (1 - k) * 0.9;
    setFigure(s1, { pose: t > K.air ? "cheer" : "stand", expr: t > K.air ? "smile" : "smirk" });
    const kk = u(CUT1, K.army, ease.linear);
    const pos = lerpV(V(-3.0, 2.3, 12.5), V(-2.4, 2.1, 11.4), kk), tgt = V(0.4, 1.1, -1);
    look(pos, whip(t, CUT1, pos, tgt), 44, 12);
    return null;
  }
  if (t < CUT2) { // C: searchlight sweeps over the rubber army, low dolly
    setLook("night"); fitShadow(st, [-4, 0, -6], 18);
    search.rotation.set(0, 0, 1.0 + u(K.army - 0.2, CUT2, ease.inOut) * 0.45);
    const kk = u(K.army - 0.2, CUT2, ease.linear);
    const pos = lerpV(V(13, 1.3, 1), V(12, 1.4, 2.5), kk), tgt = V(-6, 1.8, -9);
    look(pos, whip(t, K.army - 0.2, pos, tgt), 44, 14);
    return null;
  }
  if (t < SC("name").start) { // D: dawn crane over the whole fake army
    setLook("dawn"); fitShadow(st, [-4, 0, -10], 26); s2.visible = false;
    const kk = u(CUT2, SC("name").start, ease.out);
    const pos = lerpV(V(14, 5, 12), V(17, 13, 15), kk), tgt = V(-4, 0.5, -10);
    look(pos, whip(t, CUT2, pos, tgt), 46, pos.distanceTo(tgt));
    return null;
  }
  // E: the punchline: he lifts a whole tank with one hand, sly face
  setLook("dawn"); fitShadow(st, [0, 0, 1], 10); s2.visible = false;
  const s0 = SC("name").start, lift = u(s0 + 0.5, s0 + 1.4, ease.out);
  hero.rotation.x = -lift * 0.28; hero.position.y = lift * 0.9;
  setFigure(s1, { pose: lift > 0.2 ? "cheer" : "stand", expr: lift > 0.6 ? "sly" : "smirk", look: 0 });
  s1.rotation.y = -0.3;
  const kk = u(s0, T.end, ease.out);
  const pos = lerpV(V(-1.6, 1.4, 10.4), V(-1.2, 1.45, 9.6), kk), tgt = V(0.9, 1.9, 2.0);
  look(pos, whip(t, s0, pos, tgt), 40, pos.distanceTo(V(1.4, 1.6, 3.4)));
  return null;
});
function SC(id) { return T.scenes.find((s) => s.id === id); }
import { boot } from "./stone-kit.js";
