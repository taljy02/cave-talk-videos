// Light test v2: the new quality layer (kit/look.js). ?mode=night|dawn|day &shot=wide|close &fx=0|1
import * as THREE from "three";
import { stage, fitShadow, rng, blob } from "/kit/stone-kit.js";
import { post, figure, setFigure, tex2, sandbags, crate, fence, lantern, beam, rain } from "/kit/look.js";
const Q = new URLSearchParams(location.search), mode = Q.get("mode") || "night", shot = Q.get("shot") || "wide", fx = Q.get("fx") !== "0";
const st = stage(document.getElementById("gl"), { width: 1080, height: 1920, sunDir: [-0.6, 0.4, 0.5], warmth: 0.6, fog: 0.01, ssaa: 1 });
const { scene, camera, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hemi = scene.children.find((o) => o.isHemisphereLight), sky = st.sky.material.uniforms;
// ground: rich grass + a muddy track
const gt = tex2.grass().clone(); gt.repeat.set(90, 90); gt.needsUpdate = true;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const dt = tex2.dirt().clone(); dt.repeat.set(2, 30); dt.needsUpdate = true;
const track = new THREE.Mesh(new THREE.PlaneGeometry(5, 120), new THREE.MeshStandardMaterial({ map: dt, roughness: 0.9 })); track.rotation.x = -Math.PI / 2; track.rotation.z = 0.5; track.position.set(4, 0.03, 0); track.receiveShadow = true; scene.add(track);
// trees with more shape
const R = rng(3); const leafM = [0x3f5a2a, 0x4d6b30, 0x354d24].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true })), bark = new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 1 });
function tree(x, z, s) { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.32 * s, 3.4 * s, 7), bark); tr.position.y = 1.7 * s; g.add(tr);
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.1 + R() * 0.8) * s, 1), leafM[i % 3]); b.position.set((R() - 0.5) * 2.4 * s, (3.4 + R() * 2.2) * s, (R() - 0.5) * 2.4 * s); g.add(b); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.position.set(x, 0, z); scene.add(g); }
for (let i = 0; i < 18; i++) tree(-45 + i * 5.5 + R() * 3, -20 - R() * 8, 0.9 + R() * 0.6);
// rubber tanks with wrinkled rubber texture as bump
const rb = tex2.rubber().clone(); rb.repeat.set(2, 2); rb.needsUpdate = true;
const rubber = new THREE.MeshStandardMaterial({ color: 0x5b6236, roughness: 0.5, bumpMap: rb, bumpScale: 2.5 });
function rubberTank(x, z, ry, sag = 0) { const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 3.6, 8, 20), rubber); hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 1.45); hull.position.y = 1.0; g.add(hull);
  for (const s of [-1, 1]) { const tr = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 4.2, 6, 16), rubber); tr.rotation.z = Math.PI / 2; tr.position.set(0, 0.55, s * 1.35); g.add(tr);
    for (let k = 0; k < 6; k++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 6, 16), new THREE.MeshStandardMaterial({ color: 0x3e4425, roughness: 0.6 })); w.position.set(-2.1 + k * 0.84, 0.55, s * 1.92); g.add(w); } }
  const tur = new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 16), rubber); tur.scale.set(1.25, 0.7, 1.05); tur.position.set(-0.2, 2.0, 0); g.add(tur);
  const gun = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 2.8, 4, 10), rubber); gun.rotation.z = Math.PI / 2 + sag; gun.position.set(1.9, 2.05 - sag * 1.2, 0); g.add(gun);
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.42, 5), new THREE.MeshStandardMaterial({ color: 0xe9e4d2, roughness: 0.8 })); star.position.set(-0.2, 2.12, 1.08); star.rotation.y = 0.1; g.add(star);
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const b = blob(5.5, 3.2); b.position.set(x, 0.04, z); b.rotation.z = ry; scene.add(b); return g; }
rubberTank(0.5, -1, -0.35); rubberTank(-8, -6, -0.25, 0.25); rubberTank(9, -8, -0.5);
// props
const sb = sandbags(7, 2, 4); sb.position.set(-4.5, 0, 3.2); sb.rotation.y = 0.25; scene.add(sb);
const fn = fence(16, 6); fn.position.set(9, 0, 5.5); fn.rotation.y = -0.9; scene.add(fn);
[[2.6, 3.2, 0.3], [3.5, 3.5, 0.9]].forEach(([x, z, r]) => { const c = crate(0.8); c.position.set(x, 0, z); c.rotation.y = r; scene.add(c); }); const c2 = crate(0.7); c2.position.set(3.0, 0.8, 3.3); c2.rotation.y = 0.5; scene.add(c2);
const lamp = lantern(mode === "day" ? 0 : 38); lamp.position.set(3.0, 1.5, 3.3); scene.add(lamp); lamp.userData.halo.visible = lamp.userData.glass.material.emissiveIntensity > 0 && mode !== "day";
// searchlight beam sweeping from the left
const bm = beam(40, 5, 0xdfe8ff, 0.16); bm.position.set(-25, 9, -12); bm.rotation.set(0, 0, 1.2); bm.visible = mode === "night"; scene.add(bm);
const rn = rain(40, 30, 16, 1800); rn.userData.update(3.3); rn.visible = mode === "night" && Q.get("rain") === "1"; scene.add(rn);
// soldiers
const s1 = figure({ expr: "smirk", pose: "push" }); s1.position.set(-1.6, 0, 1.6); s1.rotation.y = 1.1; scene.add(s1);
const s2 = figure({ expr: "surprise", pose: "point" }); s2.position.set(1.2, 0, 3.6); s2.rotation.y = -0.4; scene.add(s2);
const s3 = figure({ expr: "smile", pose: "carry", uniform: 0x6a6b40 }); s3.position.set(-5.5, 0, 0.2); s3.rotation.y = 0.6; scene.add(s3);
// looks
const L = {
  night: { sun: [0.5, 0.6, 0.35], key: 0x9fbaf5, keyI: 2.2, hs: 0x4a64a0, hg: 0x1a2030, hi: 0.95, top: 0x0a1330, bot: 0x22365e, fog: 0x1a2844, fd: 0.012, exp: 1.45 },
  dawn: { sun: [-0.85, 0.16, 0.45], key: 0xffa560, keyI: 3.6, hs: 0x6f8fc8, hg: 0x3a3020, hi: 0.8, top: 0x3e5f9a, bot: 0xf2b27a, fog: 0xc9a58a, fd: 0.006, exp: 1.1 },
  day: { sun: [-0.3, 0.85, 0.4], key: 0xfff3e0, keyI: 3.2, hs: 0x9fbbe6, hg: 0x4a4430, hi: 0.6, top: 0x3d74c4, bot: 0xbcd3ec, fog: 0xbcd3ec, fd: 0.004, exp: 1.0 },
}[mode];
st.setSun(L.sun, { color: L.key, intensity: L.keyI }); hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
sky.top.value.set(L.top); sky.bot.value.set(L.bot); sky.warm.value = mode === "dawn" ? 1 : 0.15; scene.fog.color.set(L.fog); scene.fog.density = L.fd; renderer.toneMappingExposure = L.exp;
fitShadow(st, [0, 0, 1], 14);
if (shot === "close") { camera.position.set(-0.2, 1.65, 7.6); camera.lookAt(V(0.9, 1.55, 3.6)); camera.fov = 34; }
else { camera.position.set(-3.2, 1.6, 11.5); camera.lookAt(V(0.2, 2.0, 0)); camera.fov = 48; }
camera.updateProjectionMatrix(); st.sky.position.copy(camera.position);
if (fx) post(st, { bloom: mode === "night" ? 0.7 : 0.35, bloomThreshold: 0.75, dof: { focus: shot === "close" ? 4.1 : 9.5, aperture: 0.0012, maxblur: 0.01 }, ao: Q.get("ao") !== "0" });
const t0 = performance.now(); (st.render || (() => renderer.render(scene, camera)))(); renderer.getContext().finish();
const t1 = performance.now(); (st.render || (() => renderer.render(scene, camera)))(); renderer.getContext().finish();
window.MS = Math.round(performance.now() - t1); window.READY = true;
