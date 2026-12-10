// The Cave Talk 3D kit: fast Three.js scenes for HyperFrames object explainers.
// Everything is drawn from timeline time (hf-seek), seeded, no clocks or loops.
import * as THREE from "./three.module.min.js";
export { THREE };

// ---------- seeded randomness ----------
export function rng(seed = 1) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash3(x, y, z) {
  let h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
}
function vnoise(x, y, z) { // smooth value noise, 0..1
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const s = (t) => t * t * (3 - 2 * t);
  const u = s(xf), v = s(yf), w = s(zf);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (i, j, k) => hash3(xi + i, yi + j, zi + k);
  return l(l(l(c(0,0,0), c(1,0,0), u), l(c(0,1,0), c(1,1,0), u), v),
           l(l(c(0,0,1), c(1,0,1), u), l(c(0,1,1), c(1,1,1), u), v), w);
}
export function fbm(x, y, z, oct = 4) {
  let a = 0.5, f = 1, sum = 0;
  for (let i = 0; i < oct; i++) { sum += a * vnoise(x * f, y * f, z * f); f *= 2; a *= 0.5; }
  return sum;
}

// ---------- palette (brand.md) ----------
export const C = { cream: 0xf2e3bf, ink: 0x1d140e, tan: 0xc79c62, fire: 0xe2632b, gold: 0xffe066 };

// ---------- procedural textures (canvas, seeded) ----------
function canvasTex(size, paint, repeat = 1) {
  const cv = document.createElement("canvas"); cv.width = cv.height = size;
  const g = cv.getContext("2d"); const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const [r, gg, b] = paint(x / size, y / size); const i = (y * size + x) * 4;
    img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 4;
  return t;
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
let _tex = {};
export const tex = {
  stone: () => _tex.stone ||= canvasTex(512, (u, v) => {
    const n = fbm(u * 10, v * 10, 1.3, 6), p = fbm(u * 60, v * 60, 8.7, 3);
    const pit = p < 0.36 ? -(0.36 - p) * 1.6 : 0, fine = fbm(u * 220, v * 220, 3, 2) * 0.16;
    return mix([70, 66, 58], [196, 186, 162], Math.max(0, Math.min(1, n * 1.3 - 0.1 + pit + fine)));
  }),
  grass: () => _tex.grass ||= canvasTex(256, (u, v) => {
    const n = fbm(u * 6, v * 6, 4.1, 5), fine = hash3(u * 512, v * 512, 9);
    return mix([48, 72, 22], [112, 140, 52], Math.min(1, n * 0.9 + fine * 0.25));
  }, 60),
  wood: () => _tex.wood ||= canvasTex(128, (u, v) => {
    const ring = Math.sin((u * 30 + fbm(u * 3, v * 20, 7, 3) * 6)) * 0.5 + 0.5;
    return mix([74, 44, 22], [140, 92, 52], ring * 0.7 + 0.15);
  }),
  soil: () => _tex.soil ||= canvasTex(256, (u, v) => {
    const n = fbm(u * 10, v * 10, 3, 5), pebble = hash3(Math.floor(u * 60), Math.floor(v * 60), 5) > 0.92 ? 0.25 : 0;
    return mix([86, 62, 38], [150, 116, 76], Math.min(1, n + pebble));
  }, 4),
};

// ---------- stage: renderer, sky, sun ----------
export function stage(canvas, { width = 1080, height = 1920, sunDir = [-0.6, 0.45, 0.5], warmth = 0.5, fog = 0.012 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const horizon = new THREE.Color().setHSL(0.08, 0.55, 0.72 - warmth * 0.1);
  const zenith = new THREE.Color().setHSL(0.58, 0.45, 0.55 - warmth * 0.12);
  scene.fog = new THREE.FogExp2(horizon, fog);
  const sun = new THREE.Vector3(...sunDir).normalize();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: zenith }, bot: { value: horizon }, sun: { value: sun }, warm: { value: warmth } },
    vertexShader: "varying vec3 vd; void main(){ vd = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: `uniform vec3 top; uniform vec3 bot; uniform vec3 sun; uniform float warm; varying vec3 vd;
      void main(){ float h = clamp(vd.y,0.0,1.0); vec3 c = mix(bot, top, pow(h,0.55));
        float s = max(dot(normalize(vd), sun),0.0); c += vec3(1.0,0.75,0.45)*(pow(s,8.0)*0.35*warm + pow(s,400.0)*2.0);
        gl_FragColor = vec4(c,1.0); }`,
  }));
  scene.add(sky);

  scene.add(new THREE.HemisphereLight(0xd6e2f5, 0x6a5232, 1.0));
  const key = new THREE.DirectionalLight(new THREE.Color().setHSL(0.085, 0.85, 0.74), 3.3);
  key.position.copy(sun).multiplyScalar(60); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; key.shadow.radius = 3;
  Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 });
  scene.add(key, key.target);

  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 2000);
  return { renderer, scene, camera, key, sun };
}
export function fitShadow(st, center, radius) { // keep shadows sharp around the action
  const k = st.key; k.target.position.set(...center);
  k.position.copy(st.sun).multiplyScalar(60).add(k.target.position);
  Object.assign(k.shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius });
  k.shadow.camera.updateProjectionMatrix();
}

// ---------- props ----------
const mats = {};
export const mat = {
  stone: () => mats.stone ||= new THREE.MeshStandardMaterial({ map: tex.stone(), bumpMap: tex.stone(), bumpScale: 6, roughness: 0.95, vertexColors: true }),
  stonePlain: () => mats.stonePlain ||= new THREE.MeshStandardMaterial({ map: tex.stone(), bumpMap: tex.stone(), bumpScale: 6, roughness: 0.95 }), // for shapes without vertex colours
  grass: () => mats.grass ||= new THREE.MeshStandardMaterial({ map: tex.grass(), roughness: 1 }),
  wood: () => mats.wood ||= new THREE.MeshStandardMaterial({ map: tex.wood(), roughness: 0.85 }),
  soil: () => mats.soil ||= new THREE.MeshStandardMaterial({ map: tex.soil(), roughness: 1 }),
  rope: () => mats.rope ||= new THREE.MeshStandardMaterial({ color: 0x9c7c48, roughness: 1 }),
};
function shadowed(m) { m.castShadow = m.receiveShadow = true; return m; }

export function ground(size = 600) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat.grass());
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true; return g;
}

// rough standing stone: w (x) by d (z) by h (y), base sits on y=0
export function stone(w, d, h, seed = 1, rough = 0.12) {
  const seg = (n) => Math.max(2, Math.round(n * 3));
  const geo = new THREE.BoxGeometry(w, h, d, seg(w), seg(h), seg(d));
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // round the corners a little, then dent with noise
    const k = 0.92 + 0.08 * (1 - Math.abs(v.y) / (h / 2)) ** 2;
    v.x *= k; v.z *= k;
    const n = fbm(v.x * 0.9 + seed * 3.1, v.y * 0.9, v.z * 0.9 + seed, 4) - 0.5;
    const len = v.length() || 1;
    v.addScaledVector(v.clone().divideScalar(len), n * rough * 2.2);
    p.setXYZ(i, v.x, v.y + h / 2, v.z);
  }
  geo.computeVertexNormals();
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const c = 0.55 + 0.45 * Math.min(1, y / Math.min(1.2, h * 0.5)); col.set([c, c, c], i * 3); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return shadowed(new THREE.Mesh(geo, mat.stone()));
}

export function beam(len, w = 0.25, h = 0.2) { return shadowed(new THREE.Mesh(new THREE.BoxGeometry(len, h, w), mat.wood())); }
export function log(len, r = 0.12) {
  const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), mat.wood())); m.rotation.z = Math.PI / 2; return m;
}
// rope between two points (call again each frame with new points via setRope)
export function rope(r = 0.035) {
  const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), mat.rope()));
  m.userData.set = (a, b) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    m.position.copy(A).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  };
  return m;
}

// ring of standing stones with lintels, like Stonehenge
export function stoneCircle(r = 15, n = 30, gaps = [11, 12, 19]) {
  const g = new THREE.Group(); const R = rng(7);
  for (let i = 0; i < n; i++) {
    if (gaps.includes(i)) continue;
    const a = (i / n) * Math.PI * 2; const s = stone(2.1, 1.1, 4.1, i + 1);
    s.position.set(r * Math.cos(a), 0, r * Math.sin(a)); s.rotation.y = -a + Math.PI / 2; g.add(s);
    const b = blob(2.1, 1.1); b.position.x = s.position.x; b.position.z = s.position.z; b.rotation.z = s.rotation.y; g.add(b);
    if (i % 3 !== 0 && ![10, 13, 18, 20].includes(i)) {
      const a2 = ((i + 0.5) / n) * Math.PI * 2; const l = stone(3.2, 1.0, 0.8, 100 + i);
      l.position.set(r * Math.cos(a2), 4.05, r * Math.sin(a2)); l.rotation.y = -a2 + Math.PI / 2; g.add(l);
    }
  }
  [[200, 6.0], [235, 6.6], [270, 7.2], [305, 6.6], [340, 6.0]].forEach(([deg, hh], j) => {
    const a = (deg * Math.PI) / 180, cx = 7 * Math.cos(a), cz = 7 * Math.sin(a), tx = -Math.sin(a), tz = Math.cos(a);
    for (const sgn of [-1, 1]) {
      const s = stone(2.2, 1.2, hh, 50 + j * 2 + (sgn > 0)); s.position.set(cx + sgn * 1.3 * tx, -0.1, cz + sgn * 1.3 * tz); s.rotation.y = -a + Math.PI / 2; g.add(s);
    }
    if (j !== 1) { const l = stone(4.6, 1.1, 0.9, 80 + j); l.position.set(cx, hh - 0.1, cz); l.rotation.y = -a + Math.PI / 2; g.add(l); }
  });
  for (let k = 0; k < 14; k++) {
    const a = R() * Math.PI * 2, rr = 9 + R() * 10; const s = stone(1.6 + R() * 1.6, 1.0, 0.6 + R() * 0.4, 200 + k);
    s.position.set(rr * Math.cos(a), -0.05, rr * Math.sin(a)); s.rotation.y = R() * 3; g.add(s);
  }
  return g;
}

// ---------- keyframes ----------
export const ease = {
  linear: (t) => t, inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  out: (t) => 1 - (1 - t) ** 3, in: (t) => t * t * t,
};
// track([[time, value or [x,y,z]], ...], easeFn) -> f(t)
export function track(keys, e = ease.inOut) {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, a] = keys[i], [t1, b] = keys[i + 1];
      if (t <= t1) {
        const k = e((t - t0) / (t1 - t0));
        return Array.isArray(a) ? a.map((v, j) => v + (b[j] - v) * k) : a + (b - a) * k;
      }
    }
    return keys[keys.length - 1][1];
  };
}

// ---------- HyperFrames hookup ----------
// boot(st, draw): draw(t) sets the scene for time t; the kit renders and waits for the GPU.
export function boot(st, draw, keyName = "kit3d") {
  const gl = st.renderer.getContext(); const px = new Uint8Array(4);
  const frame = (t) => { draw(t); st.renderer.render(st.scene, st.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady[keyName] = st.renderer.compileAsync(st.scene, st.camera).then(() => frame(0));
  window.addEventListener("hf-seek", (e) => frame(e.detail.time));
}

// soft dark patch on the ground under an object (fake ambient occlusion)
let _blobTex;
export function blob(w, d) {
  _blobTex ||= (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d");
    const gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); })();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.7, d * 2.4), new THREE.MeshBasicMaterial({ map: _blobTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.015; return m;
}

// 4. film grain: one seeded noise tile, shifted every 1/12 s (one image, so seeking stays cheap)
export function grain(el, tl, duration, { opacity = 0.14 } = {}) {
  const R = rng(99), cv = document.createElement("canvas"); cv.width = cv.height = 256;
  const g = cv.getContext("2d"), img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (R() - 0.5) * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  Object.assign(el.style, { position: "absolute", inset: "0", pointerEvents: "none", mixBlendMode: "overlay", opacity: String(opacity),
    backgroundImage: `url(${cv.toDataURL()})`, backgroundSize: "256px 256px" });
  for (let i = 0, t = 0; t < duration; i++, t = i / 12) tl.set(el, { backgroundPosition: `${(i * 97) % 256}px ${(i * 61) % 256}px` }, t);
}
