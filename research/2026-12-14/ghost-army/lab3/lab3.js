// Model check: Quaternius CC0 nature + props in the kit's day look.
import * as THREE from "three";
import { stage, fitShadow } from "/kit/stone-kit.js";
import { post, tex2, loadModel, figure } from "/kit/look.js";
const st = stage(document.getElementById("gl"), { width: 1080, height: 1920, sunDir: [-0.6, 0.55, 0.5], warmth: 0.5, fog: 0.012, ssaa: 1 });
const { scene, camera, renderer } = st; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const hemi = scene.children.find((o) => o.isHemisphereLight); hemi.color.set(0x9fbbe6); hemi.groundColor.set(0x5a5030); hemi.intensity = 1.1;
st.setSun([-0.6, 0.55, 0.5], { color: 0xffe2b8, intensity: 3.2 }); renderer.toneMappingExposure = 1.05;
const sky = st.sky.material.uniforms; sky.top.value.set(0x4f86cc); sky.bot.value.set(0xd8e6f2); scene.fog.color.set(0xc8d8e8); scene.fog.density = 0.008;
const gt = tex2.grass().clone(); gt.repeat.set(60, 60); gt.needsUpdate = true;
const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
const put = async (n, x, z, s = 1, r = 0, y = 0) => { const m = await loadModel(`./m/${n}.gltf`); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = r; scene.add(m); return m; };
await Promise.all([
  put("CommonTree_1", -5, -8, 1.3), put("CommonTree_3", 4, -12, 1.5, 1), put("Pine_2", -10, -16, 1.6), put("Pine_2", 9, -20, 1.8, 2),
  put("Bush_Common", -3, -3, 1.2), put("Bush_Common", 3.5, -4, 1, 1), put("Rock_Medium_1", 2, -1.5, 0.8), put("Flower_3_Group", -1.5, 0.5, 1.2),
  ...[[-2.5, 1.2], [0.8, 2.2], [-0.5, -1], [2.8, 0.8], [-4, -1]].map(([x, z], i) => put("Grass_Common_Tall", x, z, 1.4, i)),
  put("Table_Large", 0.6, 0.2, 1, 0.3), put("Crate_Wooden", 2.6, 1.0, 1, 0.5), put("Crate_Wooden", 2.9, 1.1, 0.8, 1.2, 1.0), put("Barrel", -1.8, 1.0, 1),
  put("Chair_1", 0.2, 1.4, 1, 3.0), put("Scroll_1", 0.6, 0.2, 1, 0.2, 0.95),
]);
const s1 = figure({ expr: "smile", pose: "point" }); s1.position.set(-0.8, 0, 1.6); s1.rotation.y = 0.5; scene.add(s1);
fitShadow(st, [0, 0, 0], 12);
camera.position.set(-1.2, 1.5, 7.5); camera.lookAt(V(0.4, 1.4, 0)); camera.fov = 42; camera.updateProjectionMatrix(); st.sky.position.copy(camera.position);
post(st, { bloom: 0.25, bloomThreshold: 0.9, dof: { focus: 6.2, aperture: 0.0009, maxblur: 0.008 }, ao: false });
st.render(); window.READY = true;
