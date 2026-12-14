// Lighting test for the Ghost Army Short: one set, three looks (?mode=night|dawn|day).
// Fixes from research/reference/segmentzero-vs-ours.md: deep shadows (low, cool fill), warm key, one practical light, glow, grade, props.
import { THREE, stage, fitShadow, mat, person, rng, blob } from "./stone-kit.js";

const mode = new URLSearchParams(location.search).get("mode") || "night";
const st = stage(document.getElementById("gl"), { width: 1080, height: 1920, sunDir: [-0.6, 0.4, 0.5], warmth: 0.6, fog: 0.01, ssaa: 1 });
const { scene, camera, renderer } = st;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hemi = scene.children.find((o) => o.isHemisphereLight);
const sky = st.sky.material.uniforms;

// ---- ground: French field with grass texture, a hedgerow, trees ----
const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ map: (() => { const t = mat.grass().map.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); t.needsUpdate = true; return t; })(), color: 0x9aa070, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const R = rng(3);
const leaf = new THREE.MeshStandardMaterial({ color: 0x3f5a2a, roughness: 1 }), bark = new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 1 });
function tree(x, z, s = 1) { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 3 * s, 8), bark); tr.position.y = 1.5 * s; g.add(tr);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.6 + R()) * s, 1), leaf); b.position.set((R() - 0.5) * 2 * s, (3.6 + R() * 1.6) * s, (R() - 0.5) * 2 * s); g.add(b); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.position.set(x, 0, z); scene.add(g); }
for (let i = 0; i < 14; i++) tree(-40 + i * 6 + R() * 3, -22 - R() * 4, 0.9 + R() * 0.5);
for (let i = 0; i < 10; i++) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 1), leaf); h.scale.set(1.6, 0.8, 1); h.position.set(-30 + i * 3.2, 0.7, -14); h.castShadow = h.receiveShadow = true; scene.add(h); }

// ---- inflatable tank: everything rounded (capsules) so it reads as rubber ----
const rubber = new THREE.MeshStandardMaterial({ color: 0x5b6236, roughness: 0.45, metalness: 0 });
function rubberTank(x, z, ry, sag = 0) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 3.6, 8, 16), rubber); hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 1.45); hull.position.y = 1.0; g.add(hull);
  for (const s of [-1, 1]) { const tr = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 4.2, 6, 12), rubber); tr.rotation.z = Math.PI / 2; tr.position.set(0, 0.55, s * 1.35); g.add(tr); }
  const tur = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), rubber); tur.scale.set(1.25, 0.7, 1.05); tur.position.set(-0.2, 2.0, 0); g.add(tur);
  const gun = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 2.8, 4, 10), rubber); gun.rotation.z = Math.PI / 2 + sag; gun.position.set(1.9, 2.05 - sag * 1.2, 0); g.add(gun);
  // tie-down rope and a star
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.42, 5), new THREE.MeshStandardMaterial({ color: 0xe9e4d2, roughness: 0.8 })); star.position.set(-0.2, 2.1, 1.08); g.add(star);
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const b = blob(5.5, 3.2); b.position.set(x, 0.02, z); b.rotation.z = ry; scene.add(b); return g;
}
rubberTank(0, 0, -0.35); rubberTank(-7.5, -5, -0.25, 0.25); rubberTank(9, -6.5, -0.5);
// camouflage net poles + a deflated tank pile + an air compressor box + crates
const net = new THREE.Mesh(new THREE.PlaneGeometry(8, 5, 12, 8), new THREE.MeshStandardMaterial({ color: 0x4d5a30, roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
{ const p = net.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -Math.abs(Math.sin(p.getX(i) * 0.6) * Math.cos(p.getY(i) * 0.8)) * 0.6); net.geometry.computeVertexNormals(); }
net.rotation.x = -Math.PI / 2 + 0.08; net.position.set(-7.5, 3.0, -5); net.castShadow = true; scene.add(net);
const crateM = new THREE.MeshStandardMaterial({ map: mat.wood().map, color: 0xb59a6a, roughness: 0.9 });
[[-1.6, 0.4, 5.2, 0.8], [-0.7, 0.35, 5.6, 0.7], [3.8, 0.4, 3.2, 0.8]].forEach(([x, y, z, s]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), crateM); c.position.set(x, y, z); c.rotation.y = R(); c.castShadow = c.receiveShadow = true; scene.add(c); });
const comp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.9), new THREE.MeshStandardMaterial({ color: 0x3e4428, roughness: 0.6 })); comp.position.set(-2.6, 0.45, 3.2); comp.castShadow = true; scene.add(comp);
const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-2.0, 0.5, 3.2), V(-1.3, 0.08, 2.6), V(-0.8, 0.1, 1.6), V(-0.6, 0.6, 1.2)]), 20, 0.05, 6), new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.5 })); hose.castShadow = true; scene.add(hose);

// ---- the soldier (flat face, big) ----
const gi = person({ pose: "cheer", expr: "smile", skin: "#e0b48c", cloth: "#5b6236", h: 1.8 }); gi.position.set(-3.4, 0, 4.4); scene.add(gi); const gb = blob(0.9, 0.6); gb.position.set(-3.4, 0.02, 4.4); scene.add(gb);

// ---- the practical light: a lantern on a crate (warm point light + glow sprite) ----
const lamp = new THREE.PointLight(0xffa34a, 0, 14, 1.6); lamp.position.set(-1.6, 1.25, 5.2); lamp.castShadow = true; lamp.shadow.mapSize.set(512, 512); scene.add(lamp);
const glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,230,180,1)"); gr.addColorStop(0.15, "rgba(255,170,80,0.7)"); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); glow.position.copy(lamp.position); glow.scale.set(2.6, 2.6, 1); scene.add(glow);
const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.32, 10), new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb060, emissiveIntensity: 2 })); lantern.position.set(-1.6, 1.1, 5.2); scene.add(lantern);

// ---- looks ----
const LOOK = {
  // moonlight: cool blue fill, dim blue key from high side, the lantern is the only warm thing
  night: { sun: [0.5, 0.6, 0.35], key: 0x8fb0f0, keyI: 2.0, hemiSky: 0x3a5488, hemiGround: 0x141a24, hemiI: 0.9, top: 0x0a1330, bot: 0x1f3155, fog: 0x14203a, fogD: 0.012, lampI: 45, glow: 1, exp: 1.3 },
  // dawn: low warm sun, blue sky fill, long dark shadows
  dawn: { sun: [-0.85, 0.16, 0.45], key: 0xffa560, keyI: 3.6, hemiSky: 0x6f8fc8, hemiGround: 0x3a3020, hemiI: 0.8, top: 0x3e5f9a, bot: 0xf2b27a, fog: 0xc9a58a, fogD: 0.006, lampI: 10, glow: 0.7, exp: 1.15 },
  // day (the aerial recon look): high white sun, hard short shadows, clear blue
  day: { sun: [-0.3, 0.85, 0.4], key: 0xfff3e0, keyI: 3.2, hemiSky: 0x9fbbe6, hemiGround: 0x4a4430, hemiI: 0.5, top: 0x3d74c4, bot: 0xbcd3ec, fog: 0xbcd3ec, fogD: 0.004, lampI: 0, glow: 0, exp: 1.0 },
}[mode];
st.setSun(LOOK.sun, { color: LOOK.key, intensity: LOOK.keyI });
hemi.color.set(LOOK.hemiSky); hemi.groundColor.set(LOOK.hemiGround); hemi.intensity = LOOK.hemiI;
sky.top.value.set(LOOK.top); sky.bot.value.set(LOOK.bot); sky.warm.value = mode === "dawn" ? 1 : 0.15;
scene.fog.color.set(LOOK.fog); scene.fog.density = LOOK.fogD; renderer.toneMappingExposure = LOOK.exp;
lamp.intensity = LOOK.lampI; glow.material.opacity = LOOK.glow; lantern.visible = mode !== "day";
document.body.dataset.mode = mode;
fitShadow(st, [0, 0, 0], 16);
camera.position.set(-6.5, 1.1, 12.5); camera.lookAt(V(0.5, 3.4, 0)); camera.fov = 48; camera.updateProjectionMatrix();
st.sky.position.copy(camera.position);
renderer.render(scene, camera);
window.READY = true;
