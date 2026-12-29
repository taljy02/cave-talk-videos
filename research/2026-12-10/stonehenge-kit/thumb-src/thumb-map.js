import { THREE, stage, ground, stoneCircle, boot, fitShadow } from "./stone-kit.js";
const st = stage(document.getElementById("gl"), { sunDir: [-0.5, 0.42, 0.7], warmth: 0.6, fog: 0.002, ssaa: 2 }), { scene, camera } = st;
const gr = ground(1200); gr.traverse((o) => { if (o.material) for (const k of ["map", "bumpMap", "roughnessMap", "normalMap"]) { const m = o.material[k]; if (m) { m.wrapS = m.wrapT = THREE.MirroredRepeatWrapping; m.needsUpdate = true; } } }); scene.add(gr); scene.add(stoneCircle());
boot(st, () => { camera.position.set(0, 45, 23); camera.lookAt(0, 0, -3.6); camera.fov = 61; camera.updateProjectionMatrix(); fitShadow(st, [0, 0, 0], 26); });
