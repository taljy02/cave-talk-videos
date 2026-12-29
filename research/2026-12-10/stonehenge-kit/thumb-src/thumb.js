import { THREE, stage, ground, stone, blob, stoneCircle, boot, fitShadow } from "./stone-kit.js";
const st = stage(document.getElementById("gl"), { sunDir: [-0.55, 0.5, 0.75], warmth: 0.75, fog: 0.006, ssaa: 2 }), { scene, camera } = st;
scene.add(ground(1200));
const c = stoneCircle(); c.position.set(-3, 0, -40); scene.add(c);
const lean = new THREE.Group(), s = stone(2.7, 1.4, 5.7, 3); lean.add(s); lean.position.set(1.0, -0.3, 0); lean.rotation.z = -0.2; scene.add(lean);
const b = blob(3.4, 1.8); b.position.set(1.3, 0.02, 0); scene.add(b);
boot(st, () => {
  camera.position.set(-0.3, 1.3, 13); camera.lookAt(0.1, 3.2, 0); camera.fov = 50; camera.updateProjectionMatrix(); fitShadow(st, [0, 1, 0], 12);
});
