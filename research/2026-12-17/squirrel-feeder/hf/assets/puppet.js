// puppet.js: 2D illustrated cut-out characters that live in the 3D world (2026-12-14).
// Each part (head, torso, upper/lower arms, legs) is a lit card with ink-line art drawn in code; parts hang on pivots so they animate like puppets.
// The whole puppet turns to face the camera (yaw only); `facing: -1` mirrors it. Cards take scene light, cast alpha-cut shadows and blur with DOF.
// puppet(spec) -> Group (feet at y=0). setPuppet(p, {pose, expr, t}) for poses and faces; p.userData.face(camera) each frame.
import * as THREE from "three";

const INK = "#1b140f";
const PX = 512; // canvas pixels per metre of part height
export const PUPPET_GLOW = { v: 0.32 }; // set before building puppets: 0.2 day, 0.35 night

// ---------- drawing helpers ----------
function card(wM, hM, pivot, draw, { z = 0 } = {}) { // pivot in canvas fractions [x,y] (0,0 top-left)
  const W = Math.round(wM * PX), H = Math.round(hM * PX), pad = 24;
  const c = document.createElement("canvas"); c.width = W + pad * 2; c.height = H + pad * 2; const g = c.getContext("2d");
  g.translate(pad, pad); g.lineCap = g.lineJoin = "round"; draw(g, W, H);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  const fw = (W + pad * 2) / PX, fh = (H + pad * 2) / PX;
  const geo = new THREE.PlaneGeometry(fw, fh); const px = (pad + pivot[0] * W) / PX, py = (pad + pivot[1] * H) / PX;
  geo.translate(fw / 2 - px, -(fh / 2 - py), z);
  const mat = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85, metalness: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: PUPPET_GLOW.v }); // soft self-light keeps the art readable against any light
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  m.userData.redraw = (fn) => { g.setTransform(1, 0, 0, 1, pad, pad); g.clearRect(-pad, -pad, c.width, c.height); g.lineCap = g.lineJoin = "round"; fn(g, W, H); t.needsUpdate = true; };
  return m;
}
const lw = (g, w) => (g.lineWidth = w);
function ink(g, fill, w = 9) { if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = INK; lw(g, w); g.stroke(); }
function shade(g, pathFn, color, clipFn) { g.save(); pathFn(); g.clip(); g.fillStyle = color; clipFn(); g.restore(); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); };

// ---------- faces ----------
// expressions: neutral smile grin surprise worried sly shout focus proud
function drawFace(g, cx, cy, s, expr, look = 0, blink = 0, es = 1) {
  const E = { neutral: [1, 0, 0], smile: [1, 0, 0], grin: [0.9, 0, 0], surprise: [1.25, 0.12, 0], worried: [1.05, -0.12, 1], sly: [0.55, 0.05, 0], shout: [1.15, 0.1, 0], focus: [0.6, -0.08, 0], proud: [0.65, 0.06, 0], laugh: [0.6, 0.1, 0], wow: [1.3, 0.16, 0] }[expr] || [1, 0, 0];
  const [open, browUp, sad] = E; const eo = Math.max(0.08, open * (1 - blink));
  for (const sx of [-1, 1]) {
    const ex = cx + sx * 46 * s, ey = cy - 6 * s;
    // eye: white almond with a big dark pupil and a highlight
    if (expr === "laugh") { g.beginPath(); g.moveTo(ex - 20 * s, ey + 6 * s); g.quadraticCurveTo(ex, ey - 22 * s, ex + 20 * s, ey + 6 * s); g.strokeStyle = INK; lw(g, 8 * s); g.stroke(); }
    else {
    g.beginPath(); g.ellipse(ex, ey, 21 * s * es, 25 * s * eo * es, 0, 0, Math.PI * 2); ink(g, "#ffffff", 6 * s);
    if (eo > 0.25 && expr !== "laugh") { g.save(); g.beginPath(); g.ellipse(ex, ey, 21 * s * es, 25 * s * eo * es, 0, 0, Math.PI * 2); g.clip();
      g.beginPath(); g.ellipse(ex + look * 8 * s, ey + 3 * s, 12.5 * s * es, 14.5 * s * es, 0, 0, Math.PI * 2); g.fillStyle = INK; g.fill();
      g.beginPath(); g.arc(ex + look * 8 * s - 4 * s, ey - 3 * s, 4.2 * s, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill(); g.restore(); }
    }
    // upper lid for sly/focus/proud
    if (open < 0.8 && eo > 0.25 && expr !== "laugh") { g.beginPath(); g.moveTo(ex - 24 * s, ey - 4 * s); g.quadraticCurveTo(ex, ey - 14 * s, ex + 24 * s, ey - 4 * s); g.strokeStyle = INK; lw(g, 7 * s); g.stroke(); }
    // brow
    const by = ey - 42 * s - browUp * 40 * s; const tilt = (sad ? -1 : expr === "sly" || expr === "focus" ? 1 : expr === "shout" ? 1.3 : 0) * sx * 9 * s;
    g.beginPath(); g.moveTo(ex - 22 * s, by + tilt); g.quadraticCurveTo(ex, by - 8 * s, ex + 22 * s, by - tilt); g.strokeStyle = INK; lw(g, 9 * s); g.stroke();
  }
  if (expr === "worried") { const dx = cx + 96 * s, dy = cy - 70 * s; g.beginPath(); g.moveTo(dx, dy - 26 * s); g.quadraticCurveTo(dx + 16 * s, dy, dx, dy + 8 * s); g.quadraticCurveTo(dx - 16 * s, dy, dx, dy - 26 * s); ink(g, "#9fd8f5", 5 * s); }
  // nose
  g.beginPath(); g.moveTo(cx + 4 * s, cy + 12 * s); g.quadraticCurveTo(cx + 14 * s, cy + 26 * s, cx + 2 * s, cy + 30 * s); g.strokeStyle = INK; lw(g, 6 * s); g.stroke();
  // mouth
  const my = cy + 56 * s; g.strokeStyle = INK; lw(g, 7.5 * s);
  if (expr === "smile" || expr === "proud") { g.beginPath(); g.arc(cx, my - 18 * s, 26 * s, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  else if (expr === "grin") { g.beginPath(); g.moveTo(cx - 30 * s, my - 8 * s); g.quadraticCurveTo(cx, my + 30 * s, cx + 30 * s, my - 8 * s); g.closePath(); ink(g, "#5a1c18", 7 * s);
    g.save(); g.clip(); g.fillStyle = "#fff"; g.fillRect(cx - 30 * s, my - 10 * s, 60 * s, 10 * s); g.restore(); }
  else if (expr === "laugh") { g.beginPath(); g.moveTo(cx - 36 * s, my - 12 * s); g.quadraticCurveTo(cx, my + 44 * s, cx + 36 * s, my - 12 * s); g.closePath(); ink(g, "#5a1c18", 7 * s);
    g.save(); g.clip(); g.fillStyle = "#fff"; g.fillRect(cx - 36 * s, my - 14 * s, 72 * s, 11 * s); g.fillStyle = "#d9645a"; g.beginPath(); g.ellipse(cx, my + 22 * s, 18 * s, 10 * s, 0, 0, 7); g.fill(); g.restore(); }
  else if (expr === "wow") { g.beginPath(); g.ellipse(cx, my + 4 * s, 20 * s, 26 * s, 0, 0, Math.PI * 2); ink(g, "#5a1c18", 7 * s); }
  else if (expr === "surprise") { g.beginPath(); g.ellipse(cx, my, 13 * s, 17 * s, 0, 0, Math.PI * 2); ink(g, "#5a1c18", 7 * s); }
  else if (expr === "shout") { g.beginPath(); g.ellipse(cx, my, 24 * s, 21 * s, 0, 0, Math.PI * 2); ink(g, "#5a1c18", 7 * s); g.beginPath(); g.ellipse(cx, my + 9 * s, 13 * s, 7 * s, 0, 0, Math.PI * 2); g.fillStyle = "#d9645a"; g.fill(); }
  else if (expr === "worried") { g.beginPath(); g.moveTo(cx - 22 * s, my + 4 * s); g.quadraticCurveTo(cx - 8 * s, my - 8 * s, cx, my); g.quadraticCurveTo(cx + 8 * s, my + 8 * s, cx + 22 * s, my - 4 * s); g.stroke(); }
  else if (expr === "sly") { g.beginPath(); g.moveTo(cx - 24 * s, my); g.quadraticCurveTo(cx + 6 * s, my + 10 * s, cx + 28 * s, my - 14 * s); g.stroke(); }
  else if (expr === "focus") { g.beginPath(); g.moveTo(cx - 16 * s, my); g.lineTo(cx + 16 * s, my); g.stroke(); g.beginPath(); g.ellipse(cx + 12 * s, my + 7 * s, 8 * s, 6 * s, 0.3, 0, Math.PI * 2); ink(g, "#d9645a", 5 * s); }
  else { g.beginPath(); g.moveTo(cx - 16 * s, my); g.quadraticCurveTo(cx, my + 4 * s, cx + 16 * s, my); g.stroke(); }
}

// ---------- costume parts ----------
const CLOTH = { olive: "#6d7343", oliveDark: "#4d5230", khaki: "#b8a578", officer: "#7a6a4a", navy: "#3a4a63" };
function drawHead(spec, expr, look, blink) {
  return (g, W, H) => {
    const skin = spec.skin, skinD = mix(skin, "#8a4a3a", 0.28), s = W / 300, cx = W / 2, cy = H * 0.6;
    // ears
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * 128 * s, cy + 6 * s, 22 * s, 30 * s, 0, 0, Math.PI * 2); ink(g, skin, 8 * s); }
    // head: wide rounded, slightly squared jaw
    const head = () => { g.beginPath(); g.moveTo(cx - 122 * s, cy - 40 * s); g.bezierCurveTo(cx - 128 * s, cy - 150 * s, cx + 128 * s, cy - 150 * s, cx + 122 * s, cy - 40 * s); g.bezierCurveTo(cx + 120 * s, cy + 60 * s, cx + 84 * s, cy + 112 * s, cx, cy + 114 * s); g.bezierCurveTo(cx - 84 * s, cy + 112 * s, cx - 120 * s, cy + 60 * s, cx - 122 * s, cy - 40 * s); g.closePath(); };
    head(); g.fillStyle = skin; g.fill();
    shade(g, head, skinD, () => { g.beginPath(); g.ellipse(cx + 150 * s, cy + 40 * s, 90 * s, 160 * s, 0, 0, Math.PI * 2); g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1; });
    head(); g.strokeStyle = INK; lw(g, 10 * s); g.stroke();
    // cheeks + freckles
    g.fillStyle = "rgba(225,110,95,0.35)"; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * 78 * s, cy + 44 * s, 22 * s, 13 * s, 0, 0, Math.PI * 2); g.fill(); }
    if (spec.freckles) { g.fillStyle = "rgba(140,80,50,0.6)"; [[-70, 30], [-58, 40], [-82, 42], [70, 30], [58, 40], [82, 42]].forEach(([x, y]) => { g.beginPath(); g.arc(cx + x * s, cy + y * s, 3 * s, 0, 7); g.fill(); }); }
    if (spec.mustache) { g.beginPath(); g.moveTo(cx - 40 * s, cy + 46 * s); g.quadraticCurveTo(cx - 20 * s, cy + 26 * s, cx, cy + 38 * s); g.quadraticCurveTo(cx + 20 * s, cy + 26 * s, cx + 40 * s, cy + 46 * s); g.quadraticCurveTo(cx, cy + 50 * s, cx - 40 * s, cy + 46 * s); ink(g, spec.hair || "#4a3020", 6 * s); }
    drawFace(g, cx, cy, s, expr, look, blink, spec.glasses ? 0.62 : 1);
    if (spec.glasses) { for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * 46 * s, cy - 6 * s, 40 * s, 0, 7); g.fillStyle = "rgba(200,225,240,0.18)"; g.fill(); g.strokeStyle = INK; lw(g, 7 * s); g.stroke(); } g.beginPath(); g.moveTo(cx - 8 * s, cy - 10 * s); g.quadraticCurveTo(cx, cy - 18 * s, cx + 8 * s, cy - 10 * s); g.stroke(); }
    // headgear
    if (spec.hat === "helmet") {
      const helm = () => { g.beginPath(); g.moveTo(cx - 150 * s, cy - 50 * s); g.bezierCurveTo(cx - 150 * s, cy - 230 * s, cx + 150 * s, cy - 230 * s, cx + 150 * s, cy - 50 * s); g.quadraticCurveTo(cx, cy - 74 * s, cx - 150 * s, cy - 50 * s); g.closePath(); };
      helm(); g.fillStyle = spec.helmet || CLOTH.olive; g.fill();
      shade(g, helm, mix(spec.helmet || CLOTH.olive, "#000000", 0.3), () => { g.fillRect(cx + 40 * s, cy - 260 * s, 200 * s, 260 * s); });
      g.save(); helm(); g.clip(); g.strokeStyle = "rgba(40,45,20,0.55)"; lw(g, 3 * s); // camouflage net
      for (let k = -8; k <= 8; k++) { g.beginPath(); g.moveTo(cx + k * 26 * s, cy - 220 * s); g.lineTo(cx + k * 26 * s + 90 * s, cy - 40 * s); g.stroke(); g.beginPath(); g.moveTo(cx + k * 26 * s, cy - 220 * s); g.lineTo(cx + k * 26 * s - 90 * s, cy - 40 * s); g.stroke(); }
      g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.ellipse(cx - 60 * s, cy - 150 * s, 50 * s, 22 * s, -0.4, 0, 7); g.fill(); g.restore();
      helm(); g.strokeStyle = INK; lw(g, 10 * s); g.stroke();
      // chin strap
      for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * 116 * s, cy - 56 * s); g.quadraticCurveTo(cx + sx * 112 * s, cy + 40 * s, cx + sx * 70 * s, cy + 92 * s); g.strokeStyle = "#5a4630"; lw(g, 9 * s); g.stroke(); }
    } else if (spec.hat === "cap") { // officer peaked cap
      g.beginPath(); g.ellipse(cx, cy - 104 * s, 136 * s, 54 * s, 0, 0, Math.PI * 2); ink(g, CLOTH.officer, 10 * s);
      g.beginPath(); g.moveTo(cx - 112 * s, cy - 96 * s); g.lineTo(cx - 104 * s, cy - 60 * s); g.lineTo(cx + 104 * s, cy - 60 * s); g.lineTo(cx + 112 * s, cy - 96 * s); g.closePath(); ink(g, mix(CLOTH.officer, "#000000", 0.2), 9 * s);
      g.beginPath(); g.moveTo(cx - 100 * s, cy - 60 * s); g.quadraticCurveTo(cx, cy - 26 * s, cx + 100 * s, cy - 60 * s); g.quadraticCurveTo(cx, cy - 44 * s, cx - 100 * s, cy - 60 * s); ink(g, "#2a2218", 8 * s);
      g.beginPath(); g.arc(cx, cy - 92 * s, 14 * s, 0, 7); ink(g, "#e0b84a", 5 * s);
    } else if (spec.hat === "bowler" || spec.hat === "flat") { // 1900s hats: bowler (dome + brim) or a sailor's flat cap
      g.beginPath(); g.moveTo(cx - 124 * s, cy - 30 * s); g.bezierCurveTo(cx - 140 * s, cy - 120 * s, cx + 140 * s, cy - 120 * s, cx + 124 * s, cy - 30 * s); g.quadraticCurveTo(cx + 60 * s, cy - 80 * s, cx - 124 * s, cy - 30 * s); ink(g, spec.hair || "#4a3020", 9 * s);
      const hc = spec.hatColor || (spec.hat === "bowler" ? "#2a2420" : "#2e3a52");
      if (spec.hat === "bowler") { g.beginPath(); g.moveTo(cx - 100 * s, cy - 70 * s); g.bezierCurveTo(cx - 104 * s, cy - 230 * s, cx + 104 * s, cy - 230 * s, cx + 100 * s, cy - 70 * s); g.closePath(); ink(g, hc, 10 * s);
        g.beginPath(); g.ellipse(cx, cy - 72 * s, 150 * s, 24 * s, 0, 0, 7); ink(g, hc, 9 * s); g.beginPath(); g.moveTo(cx - 98 * s, cy - 96 * s); g.lineTo(cx + 98 * s, cy - 96 * s); g.strokeStyle = "#6a5a4a"; lw(g, 12 * s); g.stroke();
        g.fillStyle = "rgba(255,255,255,0.2)"; g.beginPath(); g.ellipse(cx - 40 * s, cy - 170 * s, 30 * s, 14 * s, -0.4, 0, 7); g.fill(); }
      else { g.beginPath(); g.moveTo(cx - 126 * s, cy - 60 * s); g.bezierCurveTo(cx - 120 * s, cy - 190 * s, cx + 130 * s, cy - 180 * s, cx + 130 * s, cy - 60 * s); g.closePath(); ink(g, hc, 10 * s);
        g.beginPath(); g.moveTo(cx + 40 * s, cy - 66 * s); g.quadraticCurveTo(cx + 150 * s, cy - 70 * s, cx + 176 * s, cy - 44 * s); g.quadraticCurveTo(cx + 110 * s, cy - 40 * s, cx + 40 * s, cy - 60 * s); ink(g, hc, 8 * s); }
    } else { // hair
      g.beginPath(); g.moveTo(cx - 124 * s, cy - 30 * s); g.bezierCurveTo(cx - 140 * s, cy - 170 * s, cx + 140 * s, cy - 170 * s, cx + 124 * s, cy - 30 * s); g.quadraticCurveTo(cx + 60 * s, cy - 100 * s, cx - 124 * s, cy - 30 * s); ink(g, spec.hair || "#4a3020", 9 * s);
    }
    if (spec.headphones) { g.beginPath(); g.moveTo(cx - 132 * s, cy); g.bezierCurveTo(cx - 140 * s, cy - 220 * s, cx + 140 * s, cy - 220 * s, cx + 132 * s, cy); g.strokeStyle = INK; lw(g, 20 * s); g.stroke(); g.strokeStyle = "#555"; lw(g, 10 * s); g.stroke();
      for (const sx of [-1, 1]) { rr(g, cx + sx * 132 * s - 26 * s, cy - 30 * s, 52 * s, 70 * s, 18 * s); ink(g, "#3a3a3a", 8 * s); } }
    if (spec.pencil) { g.save(); g.translate(cx + 140 * s, cy - 10 * s); g.rotate(-0.9); rr(g, -8 * s, -60 * s, 16 * s, 110 * s, 4 * s); ink(g, "#f2c94c", 6 * s); g.beginPath(); g.moveTo(-8 * s, -60 * s); g.lineTo(0, -84 * s); g.lineTo(8 * s, -60 * s); ink(g, "#e9d3a8", 5 * s); g.restore(); }
  };
}
function drawTorso(spec) {
  return (g, W, H) => {
    const s = W / 300, c = spec.uniform, cd = mix(c, "#000000", 0.3), cx = W / 2;
    const body = () => { g.beginPath(); g.moveTo(cx - 100 * s, 30 * s); g.quadraticCurveTo(cx - 130 * s, 50 * s, cx - 126 * s, 140 * s); g.lineTo(cx - 116 * s, H - 20 * s); g.quadraticCurveTo(cx, H + 6 * s, cx + 116 * s, H - 20 * s); g.lineTo(cx + 126 * s, 140 * s); g.quadraticCurveTo(cx + 130 * s, 50 * s, cx + 100 * s, 30 * s); g.quadraticCurveTo(cx, 6 * s, cx - 100 * s, 30 * s); g.closePath(); };
    body(); g.fillStyle = c; g.fill(); shade(g, body, cd, () => { g.globalAlpha = 0.55; g.fillRect(cx + 50 * s, 0, 200 * s, H); g.globalAlpha = 1; }); body(); g.strokeStyle = INK; lw(g, 10 * s); g.stroke();
    // collar + neck
    g.beginPath(); g.moveTo(cx - 40 * s, 22 * s); g.lineTo(cx, 70 * s); g.lineTo(cx + 40 * s, 22 * s); ink(g, mix(spec.skin, "#8a4a3a", 0.15), 7 * s);
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * 40 * s, 22 * s); g.lineTo(cx + sx * 4 * s, 72 * s); g.lineTo(cx + sx * 70 * s, 70 * s); g.closePath(); ink(g, c, 7 * s); }
    if (!spec.tunic) {
    // placket + buttons
    g.beginPath(); g.moveTo(cx, 72 * s); g.lineTo(cx, H - 10 * s); g.strokeStyle = INK; lw(g, 5 * s); g.stroke();
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx + 10 * s, (100 + k * 46) * s, 6 * s, 0, 7); ink(g, "#c9b37a", 3 * s); }
    // chest pockets with flaps
    for (const sx of [-1, 1]) { rr(g, cx + sx * 62 * s - 34 * s, 96 * s, 68 * s, 62 * s, 8 * s); ink(g, mix(c, "#000", 0.08), 6 * s); g.beginPath(); g.moveTo(cx + sx * 62 * s - 38 * s, 96 * s); g.lineTo(cx + sx * 62 * s + 38 * s, 96 * s); g.lineTo(cx + sx * 62 * s + 30 * s, 118 * s); g.lineTo(cx + sx * 62 * s - 30 * s, 118 * s); g.closePath(); ink(g, c, 6 * s); }
    }
    if (spec.stripes) { for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx - 116 * s, (70 + k * 14) * s); g.lineTo(cx - 98 * s, (82 + k * 14) * s); g.lineTo(cx - 80 * s, (70 + k * 14) * s); g.strokeStyle = "#e0b84a"; lw(g, 6 * s); g.stroke(); } }
    if (spec.tie) { g.beginPath(); g.moveTo(cx - 10 * s, 70 * s); g.lineTo(cx + 10 * s, 70 * s); g.lineTo(cx + 14 * s, 160 * s); g.lineTo(cx, 176 * s); g.lineTo(cx - 14 * s, 160 * s); g.closePath(); ink(g, "#5a4a32", 5 * s); }
    // belt with pouches + buckle
    const by = H - 64 * s; rr(g, cx - 122 * s, by, 244 * s, 30 * s, 6 * s); ink(g, spec.tunic ? spec.sash || "#b8432e" : "#8a7a52", 7 * s);
    if (!spec.tunic) { rr(g, cx - 16 * s, by - 2 * s, 32 * s, 34 * s, 4 * s); ink(g, "#c9b37a", 5 * s); }
    if (spec.pouches !== false && !spec.tunic) for (const x of [-92, -56, 56, 92]) { rr(g, cx + x * s - 15 * s, by + 18 * s, 30 * s, 34 * s, 5 * s); ink(g, "#7a6c48", 5 * s); }
    if (spec.strap) { g.beginPath(); g.moveTo(cx - 96 * s, 40 * s); g.lineTo(cx + 110 * s, by); g.strokeStyle = INK; lw(g, 20 * s); g.stroke(); g.strokeStyle = "#8a7a52"; lw(g, 12 * s); g.stroke(); }
  };
}
function drawLimb(color, len, wid, end) { // a sleeve/trouser segment, optional hand or boot at the end
  return (g, W, H) => {
    const s = W / 100, cx = W / 2, top = 6 * s, bot = H - 6 * s;
    const bot2 = H - 6 * s; const seg = () => rr(g, cx - wid * s / 2, top, wid * s, (end === "leg" ? bot2 : bot) - top, wid * s / 2.2);
    seg(); g.fillStyle = color; g.fill(); shade(g, seg, mix(color, "#000", 0.3), () => { g.globalAlpha = 0.5; g.fillRect(cx + wid * s * 0.1, 0, W, H); g.globalAlpha = 1; });
    if (end === "leg") { g.save(); seg(); g.clip(); g.fillStyle = "#c8b48a"; g.fillRect(0, bot - (bot - top) * 0.3, W, H); g.strokeStyle = "rgba(60,45,25,0.6)"; lw(g, 2.5 * s);
      for (let k = 1; k < 4; k++) { const y = bot - (bot - top) * 0.3 + k * (bot - top) * 0.075; g.beginPath(); g.moveTo(cx - wid * s / 2, y); g.lineTo(cx + wid * s / 2, y); g.stroke(); }
      g.beginPath(); g.moveTo(cx - wid * s * 0.3, (top + bot) * 0.48); g.quadraticCurveTo(cx, (top + bot) * 0.52, cx + wid * s * 0.3, (top + bot) * 0.46); g.strokeStyle = "rgba(20,15,10,0.45)"; lw(g, 3 * s); g.stroke();
      rr(g, cx - wid * s * 0.42, top + (bot - top) * 0.12, wid * s * 0.5, (bot - top) * 0.22, 4 * s); g.strokeStyle = "rgba(20,15,10,0.5)"; g.stroke(); g.restore();
      g.beginPath(); g.moveTo(cx - wid * s / 2, bot - (bot - top) * 0.3); g.lineTo(cx + wid * s / 2, bot - (bot - top) * 0.3); g.strokeStyle = INK; lw(g, 3 * s); g.stroke(); }
    if (end === "sleeve") { g.beginPath(); g.moveTo(cx - wid * s / 2, top + (bot - top) * 0.25); g.quadraticCurveTo(cx, top + (bot - top) * 0.3, cx + wid * s / 2, top + (bot - top) * 0.22); g.strokeStyle = "rgba(20,15,10,0.35)"; lw(g, 3 * s); g.stroke(); }
    seg(); g.strokeStyle = INK; lw(g, 9 * s / 3); g.stroke();
  };
}
function drawHand(skin) { return (g, W, H) => { const s = W / 100, cx = W / 2, cy = H / 2;
  g.beginPath(); g.ellipse(cx, cy, 30 * s, 34 * s, 0, 0, 7); ink(g, skin, 7 * s); g.beginPath(); g.ellipse(cx - 26 * s, cy - 8 * s, 12 * s, 18 * s, -0.5, 0, 7); ink(g, skin, 6 * s);
  g.beginPath(); g.moveTo(cx - 10 * s, cy + 12 * s); g.lineTo(cx + 18 * s, cy + 12 * s); g.moveTo(cx - 8 * s, cy + 22 * s); g.lineTo(cx + 16 * s, cy + 22 * s); g.strokeStyle = INK; lw(g, 4 * s); g.stroke(); }; }
function drawBoot(spec = {}) { return (g, W, H) => { const s = W / 120; if (spec.tunic) { rr(g, 10 * s, 6 * s, 100 * s, H - 12 * s, 22 * s); ink(g, spec.skin, 7 * s); rr(g, 6 * s, H - 26 * s, 108 * s, 18 * s, 6 * s); ink(g, "#7a4a26", 5 * s); g.beginPath(); g.moveTo(40 * s, 8 * s); g.lineTo(60 * s, H - 24 * s); g.strokeStyle = "#7a4a26"; lw(g, 8 * s); g.stroke(); return; } rr(g, 10 * s, 6 * s, 100 * s, H - 12 * s, 22 * s); ink(g, "#3a2a1c", 7 * s); g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.ellipse(36 * s, H * 0.35, 16 * s, 8 * s, -0.3, 0, 7); g.fill();
  rr(g, 10 * s, 6 * s, 100 * s, 24 * s, 8 * s); ink(g, "#c9b37a", 6 * s); }; }

// ---------- puppet ----------
const POSES = { // la/ra = [upper arm, forearm] raise angles in radians, positive = away from the body (mirrored per side); ll/rl legs outward; lean; head tilt
  stand: { la: [0.12, 0.05], ra: [0.12, 0.05], ll: 0.03, rl: 0.03, lean: 0, head: 0 },
  point: { la: [0.12, 0.05], ra: [1.55, 0.1], ll: 0.03, rl: 0.03, lean: -0.03, head: -0.06 },
  pointUp: { la: [0.1, 0.05], ra: [2.6, 0.15], ll: 0.03, rl: 0.03, lean: 0, head: 0.08 },
  cheer: { la: [2.6, 0.3], ra: [2.6, 0.3], ll: 0.08, rl: 0.08, lean: 0, head: 0.06 },
  pump: { la: [0.35, -1.25], ra: [0.35, -1.25], ll: 0.25, rl: 0.05, lean: 0.06, head: -0.05 },
  carry: { la: [2.75, -0.55], ra: [2.75, -0.55], ll: 0.08, rl: 0.08, lean: 0, head: 0.1 },
  shrug: { la: [0.55, 1.5], ra: [0.55, 1.5], ll: 0.03, rl: 0.03, lean: 0, head: 0.12 },
  think: { la: [0.15, 0.05], ra: [0.45, -2.35], ll: 0.03, rl: 0.03, lean: 0.02, head: 0.08 },
  walk1: { la: [0.25, 0.15], ra: [0.05, 0.05], ll: 0.2, rl: -0.1, lean: 0.03, head: 0 },
  walk2: { la: [0.05, 0.05], ra: [0.25, 0.15], ll: -0.1, rl: 0.2, lean: 0.03, head: 0 },
  salute: { la: [0.12, 0.05], ra: [1.35, -2.25], ll: 0.02, rl: 0.02, lean: 0, head: 0 },
  hands: { la: [0.5, -0.9], ra: [0.5, -0.9], ll: 0.03, rl: 0.03, lean: 0.02, head: -0.05 },
  cross: { la: [0.42, -2.25], ra: [0.42, -2.25], ll: 0.05, rl: 0.05, lean: -0.02, head: 0.06 }, // arms folded across the chest (squirrel Short)
  giveup: { la: [0.9, 0.6], ra: [0.9, 0.6], ll: 0.04, rl: 0.04, lean: 0, head: 0.1 },
};
export function puppet(spec = {}) {
  spec = { skin: "#f2dcc4", uniform: CLOTH.olive, trousers: CLOTH.olive, hat: "helmet", scale: 1, facing: 1, expr: "neutral", pose: "stand", ...spec };
  const root = new THREE.Group(); const rig = new THREE.Group(); rig.scale.set(spec.facing * spec.scale, spec.scale, spec.scale); root.add(rig);
  const L = { leg: 0.5, torso: 0.62, upper: 0.3, fore: 0.3, head: 0.66 };
  const hips = new THREE.Group(); hips.position.y = L.leg + 0.06; rig.add(hips);
  const legs = [-1, 1].map((sx) => { const p = new THREE.Group(); p.position.set(sx * 0.1, 0, sx * -0.004); hips.add(p);
    const leg = card(0.2, L.leg, [0.5, 0.02], drawLimb(spec.trousers, L.leg, 54, spec.tunic ? "bare" : "leg")); p.add(leg);
    const boot = card(0.24, 0.13, [0.35, 0.5], drawBoot(spec)); boot.position.set(sx * 0.02, -L.leg + 0.02, 0.004); p.add(boot); return p; });
  const torso = card(0.6, L.torso, [0.5, 1.0], drawTorso(spec)); torso.position.set(0, -0.05, 0.01); hips.add(torso);
  const chest = new THREE.Group(); chest.position.y = -0.05 + L.torso; hips.add(chest);
  const head = new THREE.Group(); head.position.set(0, -0.02, 0.03); chest.add(head);
  let face = { expr: spec.expr, look: 0, blink: 0 };
  const headCard = card(0.8, 0.9, [0.5, 0.92], drawHead(spec, face.expr, 0, 0)); headCard.position.y = 0; head.add(headCard);
  const arms = [-1, 1].map((sx) => { const sh = new THREE.Group(); sh.position.set(sx * 0.215, -0.09, sx > 0 ? 0.025 : -0.006); chest.add(sh);
    const up = card(0.16, L.upper, [0.5, 0.06], drawLimb(spec.uniform, L.upper, 66, "sleeve")); sh.add(up);
    const el = new THREE.Group(); el.position.y = -L.upper + 0.075; sh.add(el);
    const fo = card(0.15, L.fore, [0.5, 0.06], drawLimb(spec.tunic ? spec.skin : spec.uniform, L.fore, 58)); fo.position.z = 0.002; el.add(fo);
    const hand = card(0.15, 0.15, [0.5, 0.35], drawHand(spec.skin)); hand.position.set(0, -L.fore + 0.03, 0.004); el.add(hand);
    return { sh, el, hand }; });
  root.userData = { spec, rig, hips, chest, head, headCard, arms, legs, face, pose: null,
    faceCam: (cam) => { const d = new THREE.Vector3().subVectors(cam.position, root.getWorldPosition(new THREE.Vector3())); root.rotation.y = Math.atan2(d.x, d.z); },
    hold: (obj, side = 1) => { const h = arms[side > 0 ? 1 : 0].hand; h.add(obj); return obj; } };
  setPuppet(root, { pose: spec.pose, expr: spec.expr });
  return root;
}
// setPuppet(p, {pose, expr, look, blink, mix: [poseA, poseB, k], breathe: t})
export function setPuppet(p, { pose, expr, look, blink, blend, breathe } = {}) {
  const d = p.userData;
  const A = POSES[pose] || (blend ? null : POSES[d.pose] || POSES.stand);
  let P = A;
  if (blend) { const [a, b, k] = blend; const X = POSES[a], Y = POSES[b]; const lerp = (u, v) => u + (v - u) * k;
    P = { la: [lerp(X.la[0], Y.la[0]), lerp(X.la[1], Y.la[1])], ra: [lerp(X.ra[0], Y.ra[0]), lerp(X.ra[1], Y.ra[1])], ll: lerp(X.ll, Y.ll), rl: lerp(X.rl, Y.rl), lean: lerp(X.lean, Y.lean), head: lerp(X.head, Y.head) }; }
  if (P) { d.arms[0].sh.rotation.z = -P.la[0]; d.arms[0].el.rotation.z = -P.la[1]; d.arms[1].sh.rotation.z = P.ra[0]; d.arms[1].el.rotation.z = P.ra[1];
    d.legs[0].rotation.z = -P.ll; d.legs[1].rotation.z = P.rl; d.hips.rotation.z = -P.lean; d.head.rotation.z = P.head; if (pose) d.pose = pose; }
  if (breathe !== undefined) { const b = Math.sin(breathe * 2.2) * 0.012; d.chest.position.y = -0.05 + 0.62 + b; d.head.position.y = -0.02 + b * 0.6; }
  const f = d.face; const ne = expr ?? f.expr, nl = look ?? f.look, nb = blink ?? f.blink;
  if (ne !== f.expr || nl !== f.look || nb !== f.blink) { f.expr = ne; f.look = nl; f.blink = nb; d.headCard.userData.redraw(drawHead(d.spec, ne, nl, nb)); }
}
export const PUPPET_POSES = Object.keys(POSES);
