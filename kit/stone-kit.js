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
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 1; // >1 is costly on software GL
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
  // wood: few, soft grain stripes in a big texture (fine stripes in a small texture made moire that flickered frame to frame)
  wood: () => _tex.wood ||= canvasTex(512, (u, v) => {
    const ring = Math.sin(u * Math.PI * 2 * 6 + fbm(u * 2, v * 6, 7, 3) * 3) * 0.5 + 0.5;
    return mix([88, 54, 28], [138, 92, 54], ring * 0.45 + fbm(u * 8, v * 30, 2, 3) * 0.35);
  }),
  soil: () => _tex.soil ||= canvasTex(256, (u, v) => {
    const n = fbm(u * 10, v * 10, 3, 5), pebble = hash3(Math.floor(u * 60), Math.floor(v * 60), 5) > 0.92 ? 0.25 : 0;
    return mix([86, 62, 38], [150, 116, 76], Math.min(1, n + pebble));
  }, 4),
};

// ---------- stage: renderer, sky, sun ----------
export function stage(canvas, { width = 1080, height = 1920, sunDir = [-0.6, 0.45, 0.5], warmth = 0.5, fog = 0.012, ssaa = 1 } = {}) { // ssaa must be a whole number: 1.4 flickered every third frame (measured 2026-12-11)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  // ssaa > 1 renders a bigger buffer that the browser scales down: smooth edges, no crawling on thin shapes (costs about ssaa^2)
  renderer.setPixelRatio(ssaa); renderer.setSize(width, height, false);
  canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const horizon = new THREE.Color().setHSL(0.08, 0.55, 0.72 - warmth * 0.1);
  const zenith = new THREE.Color().setHSL(0.58, 0.45, 0.55 - warmth * 0.12);
  scene.fog = new THREE.FogExp2(horizon, fog);
  const sun = new THREE.Vector3(...sunDir).normalize();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.ShaderMaterial({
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

  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 4000);
  const st = { renderer, scene, camera, key, sun, sky };
  st.setSun = (dir, { color, intensity } = {}) => { sun.set(...dir).normalize(); sky.material.uniforms.sun.value.copy(sun); if (color !== undefined) key.color.set(color); if (intensity !== undefined) key.intensity = intensity; };
  return st;
}
export function fitShadow(st, center, radius) { // keep shadows sharp around the action
  // snap the centre to whole shadow texels so moving cameras don't make shadow edges shimmer
  const texel = (2 * radius) / st.key.shadow.mapSize.x;
  center = center.map((v) => Math.round(v / texel) * texel);
  const k = st.key; k.target.position.set(...center);
  k.position.copy(st.sun).multiplyScalar(Math.max(60, radius * 3)).add(k.target.position);
  Object.assign(k.shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius, far: Math.max(200, radius * 7) });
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

export function beam(len, w = 0.25, h = 0.2) { return worldBox(len, h, w, mat.wood(), 1.5); }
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
  // draw(t) may return a string key: "nothing casting shadows moved since the last frame with this key".
  // Then the shadow map is reused instead of redrawn (the biggest per-frame saving on software GL).
  let lastKey = null;
  const frame = (t) => {
    const k = draw(t);
    const reuse = !!(k && k === lastKey); lastKey = k || null;
    st.renderer.shadowMap.autoUpdate = !reuse; st.renderer.shadowMap.needsUpdate = !reuse; // explicit: redraw the shadow map unless the shot is keyed static
    if (st.sky) st.sky.position.copy(st.camera.position);
    if (st.render) st.render(); else st.renderer.render(st.scene, st.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    (st.after || []).forEach((fn) => fn(t));
  };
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
export function grain(el, tl, duration, { opacity = 0.14, still = false } = {}) {
  const R = rng(99), cv = document.createElement("canvas"); cv.width = cv.height = 256;
  const g = cv.getContext("2d"), img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (R() - 0.5) * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  Object.assign(el.style, { position: "absolute", inset: "0", pointerEvents: "none", mixBlendMode: "overlay", opacity: String(opacity),
    backgroundImage: `url(${cv.toDataURL()})`, backgroundSize: "256px 256px" });
  if (still) return; // still grain: dithers gradients without frame-to-frame speckle
  for (let i = 0, t = 0; t < duration; i++, t = i / 12) tl.set(el, { backgroundPosition: `${(i * 97) % 256}px ${(i * 61) % 256}px` }, t);
}


// ======================= desert / Egypt pieces =======================
const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
Object.assign(tex, {
  sand: () => _tex.sand ||= canvasTex(256, (u, v) => {
    const n = fbm(u * 5, v * 5, 2.2, 5), r = Math.sin((u * 40 + fbm(u * 4, v * 4, 9, 3) * 8)) * 0.5 + 0.5, f = hash3(u * 700, v * 700, 4) * 0.12;
    return mix3([176, 138, 92], [226, 194, 146], Math.min(1, n * 0.8 + r * 0.15 + f));
  }, 200),
  // limestone blocks: 1 texture tile = 4 x 2 blocks, joints dark
  blocks: () => _tex.blocks ||= canvasTex(512, (u, v) => {
    const row = Math.floor(v * 2), off = row % 2 ? 0.125 : 0, bu = (u + off) * 4, bv = v * 2;
    const ju = Math.abs(bu - Math.round(bu)), jv = Math.abs(bv - Math.round(bv));
    const joint = Math.min(ju, jv) < 0.018 ? 1 : 0;
    const blockTone = hash3(Math.floor(bu), Math.floor(bv), 11) * 0.25;
    const n = fbm(u * 14, v * 14, 6.1, 5) * 0.6 + blockTone;
    return joint ? [96, 78, 56] : mix3([168, 140, 102], [222, 196, 152], Math.min(1, n));
  }),
  casing: () => _tex.casing ||= canvasTex(256, (u, v) => { const n = fbm(u * 6, v * 6, 3.3, 4) * 0.35; return mix3([214, 204, 184], [246, 240, 226], n + 0.55); }),
  granite: () => _tex.granite ||= canvasTex(256, (u, v) => {
    const n = fbm(u * 30, v * 30, 1.7, 3), sp = hash3(u * 600, v * 600, 7);
    return sp > 0.8 ? [40, 34, 34] : sp < 0.12 ? [235, 225, 220] : mix3([150, 96, 90], [200, 150, 140], n);
  }),
});
Object.assign(mat, {
  sand: () => mats.sand ||= new THREE.MeshStandardMaterial({ map: tex.sand(), roughness: 1 }),
  blocks: () => mats.blocks ||= new THREE.MeshStandardMaterial({ map: tex.blocks(), bumpMap: tex.blocks(), bumpScale: 3, roughness: 0.95 }),
  blocksFar: () => mats.blocksFar ||= new THREE.MeshStandardMaterial({ map: tex.blocks(), roughness: 0.95 }), // no bump: for surfaces seen from far away (bump on minified texture is the slowest thing on software GL)
  casing: () => mats.casing ||= new THREE.MeshStandardMaterial({ map: tex.casing(), roughness: 0.45 }),
  granite: () => mats.granite ||= new THREE.MeshStandardMaterial({ map: tex.granite(), roughness: 0.6 }),
  dark: () => mats.dark ||= new THREE.MeshStandardMaterial({ color: 0x24190f, roughness: 1 }),
  cream: () => mats.cream ||= new THREE.MeshStandardMaterial({ color: 0xefe2c4, roughness: 0.9, side: THREE.DoubleSide }),
  leaf: () => mats.leaf ||= new THREE.MeshStandardMaterial({ color: 0x4f6b2a, roughness: 0.9, side: THREE.DoubleSide }),
  trunk: () => mats.trunk ||= new THREE.MeshStandardMaterial({ color: 0x6b5236, roughness: 1 }),
});
export function sandGround(size = 8000) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat.sand()); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; return g;
}
// box whose UVs are in world units / tile (so textures keep their scale on any size)
export function worldBox(w, h, d, m, tile = 6) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const [a, b] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h];
    uv.setXY(i, (uv.getX(i) * a) / tile, (uv.getY(i) * b) / tile);
  }
  return shadowed(new THREE.Mesh(g, m));
}
// stepped core: `courses` stacked slabs, base side `base`, height `height`; build up to fraction `upto`
export function steppedPyramid(base = 230, height = 146, courses = 90, upto = 1) {
  const g = new THREE.Group(), ch = height / courses, n = Math.max(1, Math.round(courses * upto));
  for (let i = 0; i < n; i++) {
    const w = base * (1 - i / courses);
    const m = worldBox(w, ch, w, mat.blocks(), ch * 2); m.position.y = ch * (i + 0.5); g.add(m);
  }
  g.userData = { base, height, courses, ch };
  return g;
}
// smooth four-sided pyramid (casing)
export function smoothPyramid(base = 230, height = 146, m = mat.casing()) {
  const geo = new THREE.ConeGeometry(base / Math.SQRT2, height, 4, 1); geo.rotateY(Math.PI / 4); geo.translate(0, height / 2, 0);
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 8, uv.getY(i) * 6);
  geo.computeVertexNormals();
  return shadowed(new THREE.Mesh(geo, m));
}
export function palm(h = 9, seed = 1) {
  const g = new THREE.Group(), R = rng(seed), lean = (R() - 0.5) * 0.3;
  for (let i = 0; i < 6; i++) {
    const s = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.22 - i * 0.02, 0.26 - i * 0.02, h / 6, 7), mat.trunk()));
    s.position.set(lean * i * i * 0.25, h / 12 + (i * h) / 6, 0); s.rotation.z = -lean * i * 0.15; g.add(s);
  }
  const top = new THREE.Vector3(lean * 25 * 0.25, h, 0);
  for (let k = 0; k < 9; k++) {
    const leaf = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.5, 4.2, 3, 1, true), mat.leaf()));
    leaf.scale.set(1, 1, 0.12); leaf.geometry.translate(0, 2.1, 0);
    leaf.position.copy(top); leaf.rotation.set(0, (k / 9) * Math.PI * 2 + R(), 1.9 + R() * 0.35, "YXZ"); g.add(leaf);
  }
  return g;
}
// Nile boat: crescent hull, mast, sail; returns group with .deck height
export function boat(len = 18, seed = 1) {
  const g = new THREE.Group(), sh = new THREE.Shape();
  sh.moveTo(-len / 2, 1.6); sh.quadraticCurveTo(-len * 0.35, 0, 0, 0); sh.quadraticCurveTo(len * 0.35, 0, len / 2, 1.8);
  sh.lineTo(len * 0.42, 1.2); sh.lineTo(-len * 0.42, 1.1); sh.closePath();
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false }); hg.translate(0, -0.6, -2);
  const hull = shadowed(new THREE.Mesh(hg, mat.wood())); g.add(hull);
  const deck = worldBox(len * 0.8, 0.2, 3.8, mat.wood(), 2); deck.position.y = 0.55; g.add(deck);
  const mast = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 11, 8), mat.trunk())); mast.position.set(len * 0.12, 6, 0); g.add(mast);
  const sail = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(5.5, 7.5, 6, 6), mat.cream()));
  const sp = sail.geometry.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.sin((sp.getX(i) / 5.5 + 0.5) * Math.PI) * 0.9);
  sail.geometry.computeVertexNormals(); sail.position.set(len * 0.12, 7.2, 0); sail.rotation.y = Math.PI / 2; g.add(sail);
  g.userData.deck = 0.65; return g;
}
// wavy water strip; call .userData.update(t) each frame
export function water(w = 3000, d = 160, color = 0x2f6a6e) {
  const geo = new THREE.PlaneGeometry(w, d, 240, 16); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.12, metalness: 0.1 }));
  m.receiveShadow = true; const p = geo.attributes.position, base = Float32Array.from(p.array);
  m.userData.update = (t) => {
    for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2];
      p.setY(i, Math.sin(x * 0.08 + t * 1.3) * 0.18 + Math.sin(z * 0.21 - t * 0.9 + x * 0.03) * 0.14); }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  return m;
}
// screen position (px) of a world point for HTML labels
export function toScreen(st, v, w = st.renderer.domElement.width, h = st.renderer.domElement.height) {
  const p = new THREE.Vector3(...v).project(st.camera);
  return { x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h, visible: p.z < 1 };
}

// ======================= flat 2D people (billboards with readable faces) =======================
// person({pose, expr, skin, cloth, h}) -> THREE.Sprite standing on y=0. Swap faces with setPerson(sprite, {expr, pose}).
const _personTex = {};
function drawPerson(pose, expr, skin, cloth) {
  const key = [pose, expr, skin, cloth].join("|"); if (_personTex[key]) return _personTex[key];
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 512; const g = cv.getContext("2d");
  const INK = "#1d140e"; g.lineCap = g.lineJoin = "round"; g.strokeStyle = INK;
  const lean = { pull: 0.3, push: 0.28, hammer: 0, pour: 0, stand: 0, cheer: 0, row: -0.15 }[pose] || 0;
  g.translate(128, 500); g.rotate(lean); g.translate(-128, -500);
  const limb = (pts, w = 22, col = skin) => { g.lineWidth = w + 10; g.strokeStyle = INK; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((p) => g.lineTo(...p)); g.stroke(); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
  // legs
  const legs = pose === "pull" ? [[[118, 330], [90, 410], [70, 495]], [[138, 330], [150, 415], [175, 495]]] : [[[115, 330], [108, 410], [100, 495]], [[141, 330], [148, 410], [156, 495]]];
  legs.forEach((l) => limb(l));
  // kilt + torso
  g.lineWidth = 8; g.fillStyle = cloth; g.beginPath(); g.moveTo(92, 290); g.lineTo(164, 290); g.lineTo(178, 360); g.lineTo(78, 360); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = skin; g.beginPath(); g.moveTo(98, 190); g.quadraticCurveTo(128, 175, 158, 190); g.lineTo(164, 292); g.lineTo(92, 292); g.closePath(); g.fill(); g.stroke();
  // arms by pose
  const arms = {
    stand: [[[100, 200], [86, 260], [84, 315]], [[156, 200], [170, 260], [172, 315]]],
    pull: [[[100, 205], [60, 215], [18, 222]], [[156, 205], [80, 232], [24, 240]]],
    push: [[[100, 205], [160, 220], [225, 220]], [[156, 205], [200, 240], [240, 250]]],
    hammer: [[[100, 200], [80, 255], [90, 300]], [[156, 200], [200, 150], [215, 90]]],
    pour: [[[100, 205], [150, 175], [205, 165]], [[156, 205], [200, 205], [228, 190]]],
    cheer: [[[100, 200], [70, 140], [60, 80]], [[156, 200], [186, 140], [196, 80]]],
    row: [[[100, 205], [150, 250], [210, 270]], [[156, 205], [190, 255], [220, 280]]],
  }[pose] || [];
  arms.forEach((a) => limb(a, 20));
  if (pose === "hammer") { g.fillStyle = "#8a6a44"; g.lineWidth = 6; g.fillRect(205, 40, 26, 60); g.strokeRect(205, 40, 26, 60); }
  if (pose === "pour") { g.fillStyle = "#9a5a34"; g.lineWidth = 7; g.beginPath(); g.ellipse(222, 168, 34, 28, -0.9, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = "#9fd4e0"; g.fillRect(244, 182, 9, 120); }
  // head (big, so the face reads at a distance)
  g.lineWidth = 8; g.fillStyle = skin; g.beginPath(); g.arc(128, 112, 66, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(128, 100, 68, Math.PI * 1.02, Math.PI * 1.98); g.lineTo(196, 112); g.quadraticCurveTo(128, 70, 60, 112); g.closePath(); g.fill(); // hair
  // face
  const eye = (x, open) => { g.fillStyle = "#fff"; g.lineWidth = 5; g.beginPath(); g.ellipse(x, 118, 15, open, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + 2, 120, open > 8 ? 7 : 4, 0, Math.PI * 2); g.fill(); };
  const open = { strain: 6, surprise: 17, wow: 17, smile: 11, neutral: 12, proud: 9 }[expr] ?? 12;
  eye(104, open); eye(152, open);
  g.lineWidth = 7; g.beginPath();
  const brow = { strain: [[88, 92], [118, 104], [138, 104], [168, 92]], surprise: [[88, 86], [118, 80], [138, 80], [168, 86]], wow: [[88, 84], [118, 78], [138, 78], [168, 84]] }[expr] || [[88, 96], [118, 94], [138, 94], [168, 96]];
  g.moveTo(...brow[0]); g.lineTo(...brow[1]); g.moveTo(...brow[2]); g.lineTo(...brow[3]); g.stroke();
  g.lineWidth = 7; g.fillStyle = INK;
  if (expr === "smile" || expr === "proud") { g.beginPath(); g.arc(128, 140, 24, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  else if (expr === "strain") { g.fillStyle = "#fff"; g.beginPath(); g.rect(106, 146, 44, 16); g.fill(); g.stroke(); g.beginPath(); for (let x = 117; x < 150; x += 11) { g.moveTo(x, 146); g.lineTo(x, 162); } g.stroke();
    g.fillStyle = "#9fd4e0"; g.beginPath(); g.moveTo(185, 90); g.quadraticCurveTo(196, 108, 185, 114); g.quadraticCurveTo(174, 108, 185, 90); g.fill(); }
  else if (expr === "surprise" || expr === "wow") { g.beginPath(); g.ellipse(128, 152, 12, 16, 0, 0, Math.PI * 2); g.fill(); }
  else { g.beginPath(); g.moveTo(112, 150); g.lineTo(144, 150); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1;
  return (_personTex[key] = t);
}
export function person({ pose = "stand", expr = "neutral", skin = "#a86b3c", cloth = "#f4efe2", h = 1.75 } = {}) {
  const m = new THREE.SpriteMaterial({ map: drawPerson(pose, expr, skin, cloth), transparent: true, alphaTest: 0.05, fog: true });
  const s = new THREE.Sprite(m); s.center.set(0.5, 0); s.scale.set(h * 0.5, h, 1);
  s.userData = { pose, expr, skin, cloth, h };
  return s;
}
export function setPerson(s, { pose, expr } = {}) {
  const d = s.userData; if (pose) d.pose = pose; if (expr) d.expr = expr;
  const tx = drawPerson(d.pose, d.expr, d.skin, d.cloth); if (s.material.map !== tx) s.material.map = tx;
}
export const SKINS = ["#a86b3c", "#8a5530", "#c07f4e", "#7a4a2a", "#b5784a"];
