// stick.js: the owner's character style (2026-12-17): a big round 3D head with a simple face, a flat pill body in clothes, thin ink limbs.
// v3 (owner's blueprint): olive-green tee, blue jeans, green bucket hat; more detail on the clothes and many more faces.
// Limbs are two-segment sticks driven by IK: a pose names where each hand sits relative to its own shoulder and each foot relative to its hip.
// API: puppet(spec) -> Group; setPuppet(p, {pose, expr, look, blink, blend:[a,b,k], breathe, over:{...}}); p.userData.faceCam(cam), hold(obj, side).
import * as THREE from "three";
import { head3d, inked } from "./head3d.js?v=11";

const INK = "#1b1f26", PX = 640;
function card(wM, hM, pivot, draw) {
  const W = Math.round(wM * PX), H = Math.round(hM * PX), pad = 20;
  const c = document.createElement("canvas"); c.width = W + pad * 2; c.height = H + pad * 2; const g = c.getContext("2d");
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; t.minFilter = THREE.LinearMipmapLinearFilter;
  const fw = (W + pad * 2) / PX, fh = (H + pad * 2) / PX; const geo = new THREE.PlaneGeometry(fw, fh);
  geo.translate(fw / 2 - (pad + pivot[0] * W) / PX, -(fh / 2 - (pad + pivot[1] * H) / PX), 0);
  const mat = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.28 });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  m.userData.redraw = (fn) => { g.setTransform(1, 0, 0, 1, pad, pad); g.clearRect(-pad, -pad, c.width, c.height); g.lineCap = g.lineJoin = "round"; fn(g, W, H); t.needsUpdate = true; };
  m.userData.redraw(draw); return m;
}
const stroke = (g, w, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
const fillInk = (g, fill, w) => { g.fillStyle = fill; g.fill(); stroke(g, w); };

// ---------- faces ----------
// neutral smile grin proud sly focus surprise wow worried shout | frown laugh disbelief smugshut smirk plot tired hopeful weary dread
const EYES_SHUT = { laugh: 1, smugshut: 1 };
export function drawHead(expr, look = 0, blink = 0) { return (g, W, H) => {
  const s = 2, cx = W / 2, cy = H / 2 + 10, lx = look * 10 * s;
  if (["smile", "grin", "laugh", "proud", "smugshut", "plot", "hopeful", "smirk"].includes(expr)) { g.fillStyle = "rgba(240,120,110,0.3)"; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * 66 * s, cy + 24 * s, 20 * s, 12 * s, 0, 0, 7); g.fill(); } }
  for (const sx of [-1, 1]) { const ex = cx + sx * 40 * s + lx, ey = cy - 8 * s;
    if (EYES_SHUT[expr] || blink > 0.5) { g.beginPath(); if (expr === "laugh") g.arc(ex, ey + 6 * s, 12 * s, Math.PI * 1.1, Math.PI * 1.9); else g.arc(ex, ey - 4 * s, 12 * s, Math.PI * 0.15, Math.PI * 0.85); stroke(g, 6 * s); }
    else if (expr === "squeeze") { for (const q of [-1, 1]) { g.beginPath(); g.moveTo(ex - sx * -17 * s, ey + q * 13 * s); g.lineTo(ex - sx * 13 * s, ey); stroke(g, 7 * s); } }
    else if (expr === "shock") { const y = ey - 34 * s; g.beginPath(); g.ellipse(ex + sx * 4 * s, y, 33 * s, 40 * s, 0, 0, 7); fillInk(g, "#fff", 7 * s); g.beginPath(); g.arc(ex - sx * 9 * s, y + 22 * s, 10 * s, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(ex - sx * 9 * s - 3 * s, y + 18 * s, 3.4 * s, 0, 7); g.fillStyle = "#fff"; g.fill(); }
    else if (expr === "crossed") { g.beginPath(); g.ellipse(ex, ey, 21 * s, 25 * s, 0, 0, 7); fillInk(g, "#fff", 5 * s); g.beginPath(); g.arc(ex - sx * 11 * s, ey + 11 * s, 7.5 * s, 0, 7); g.fillStyle = INK; g.fill(); }
    else if (["wow", "surprise", "disbelief"].includes(expr)) { const r = expr === "disbelief" ? 20 : 17; g.beginPath(); g.ellipse(ex, ey, r * s, (r + 4) * s, 0, 0, 7); fillInk(g, "#fff", 5 * s); g.beginPath(); g.arc(ex, ey + 2 * s, (expr === "disbelief" ? 5 : 7) * s, 0, 7); g.fillStyle = INK; g.fill(); }
    else {
      const lid = { sly: 0.5, focus: 0.55, proud: 0.45, frown: 0.5, plot: 0.45, tired: 0.6, weary: 0.5, smirk: 0.45, neutral: 0.12 }[expr] || 0;
      const eh = 14 * s; g.beginPath(); g.ellipse(ex, ey, 10 * s, eh, 0, 0, 7); g.fillStyle = INK; g.fill();
      g.beginPath(); g.arc(ex - 3 * s, ey - 5 * s, 3.2 * s, 0, 7); g.fillStyle = "#fff"; g.fill(); // a glint so the eyes look alive
      if (lid > 0.2) { const ly = ey - eh + eh * 2 * lid, tilt = expr === "frown" || expr === "plot" ? sx * 4 * s : expr === "tired" || expr === "weary" ? -sx * 3 * s : 0;
        g.save(); g.beginPath(); g.ellipse(ex, ey, 11 * s, eh + 1 * s, 0, 0, 7); g.clip(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(ex - 15 * s, ey - eh - 3 * s); g.lineTo(ex + 15 * s, ey - eh - 3 * s); g.lineTo(ex + 15 * s, ly + tilt); g.lineTo(ex - 15 * s, ly - tilt); g.closePath(); g.fill(); g.restore();
        g.beginPath(); g.moveTo(ex - 12 * s, ly - tilt * 0.8); g.quadraticCurveTo(ex, ly - 2 * s, ex + 12 * s, ly + tilt * 0.8); stroke(g, 6 * s); } }
    const lift = { wow: 44, surprise: 44, disbelief: 50, crossed: 46, shock: 86, squeeze: 24, worried: 36, hopeful: 38, weary: 34, dread: 40 }[expr] || 30;
    const tilt = { focus: 1, sly: 0.8, proud: 0.4, shout: 1.2, frown: 1.3, plot: 1.1, smirk: 0.6, worried: -0.9, hopeful: -0.8, weary: -0.7, dread: -1, tired: -0.4 }[expr] || 0;
    const by = ey - lift * s; g.beginPath(); g.moveTo(ex - 20 * s, by - tilt * sx * -7 * s); g.lineTo(ex + 20 * s, by + tilt * sx * -7 * s); stroke(g, 10 * s); }
  const my = cy + 46 * s;
  if (expr === "grin" || expr === "plot") { const w = expr === "plot" ? 36 : 44; g.beginPath(); g.moveTo(cx - w * s, my - 10 * s); g.quadraticCurveTo(cx, my + 34 * s, cx + w * s, my - 10 * s); g.closePath(); fillInk(g, "#fff", 6 * s);
    g.beginPath(); g.moveTo(cx - (w - 4) * s, my - 2 * s); g.lineTo(cx + (w - 4) * s, my - 2 * s); for (let k = -2; k <= 2; k++) { g.moveTo(cx + k * 13 * s, my - 8 * s); g.lineTo(cx + k * 13 * s, my + 10 * s); } stroke(g, 3.5 * s); }
  else if (expr === "laugh") { g.beginPath(); g.moveTo(cx - 40 * s, my - 14 * s); g.quadraticCurveTo(cx, my + 48 * s, cx + 40 * s, my - 14 * s); g.closePath(); fillInk(g, "#5a1c18", 6 * s);
    g.save(); g.clip(); g.fillStyle = "#fff"; g.fillRect(cx - 40 * s, my - 16 * s, 80 * s, 12 * s); g.fillStyle = "#e0736e"; g.beginPath(); g.ellipse(cx, my + 26 * s, 20 * s, 12 * s, 0, 0, 7); g.fill(); g.restore(); }
  else if (expr === "smile" || expr === "proud" || expr === "hopeful") { const r = expr === "hopeful" ? 22 : 30; g.beginPath(); g.arc(cx, my - 22 * s, r * s, 0.25 * Math.PI, 0.75 * Math.PI); stroke(g, 7 * s); }
  else if (expr === "smugshut" || expr === "smirk") { g.beginPath(); g.moveTo(cx - 26 * s, my); g.quadraticCurveTo(cx + 4 * s, my + 12 * s, cx + 28 * s, my - 12 * s); stroke(g, 7 * s); }
  else if (expr === "wow" || expr === "shout") { g.beginPath(); g.ellipse(cx, my + 4 * s, 16 * s, 22 * s, 0, 0, 7); fillInk(g, "#5a1c18", 6 * s); }
  else if (expr === "disbelief") { g.beginPath(); g.ellipse(cx, my + 14 * s, 18 * s, 34 * s, 0, 0, 7); fillInk(g, "#5a1c18", 6 * s); g.save(); g.clip(); g.fillStyle = "#e0736e"; g.beginPath(); g.ellipse(cx, my + 42 * s, 14 * s, 10 * s, 0, 0, 7); g.fill(); g.restore(); }
  else if (expr === "surprise") { g.beginPath(); g.ellipse(cx, my, 9 * s, 12 * s, 0, 0, 7); fillInk(g, "#5a1c18", 5 * s); }
  else if (expr === "frown" || expr === "tired" || expr === "dread") { g.beginPath(); g.arc(cx, my + 22 * s, 24 * s, 1.25 * Math.PI, 1.75 * Math.PI); stroke(g, 7 * s); }
  else if (expr === "worried" || expr === "weary" || expr === "squeeze") { g.beginPath(); g.moveTo(cx - 22 * s, my + 4 * s); g.quadraticCurveTo(cx - 8 * s, my - 8 * s, cx, my); g.quadraticCurveTo(cx + 8 * s, my + 8 * s, cx + 22 * s, my - 4 * s); stroke(g, 6 * s); }
  else if (expr === "sly") { g.beginPath(); g.moveTo(cx - 20 * s, my + 2 * s); g.quadraticCurveTo(cx + 6 * s, my + 8 * s, cx + 24 * s, my - 10 * s); stroke(g, 6 * s); }
  else { g.beginPath(); g.ellipse(cx + 4 * s, my, 8 * s, 5 * s, 0, 0, 7); g.fillStyle = INK; g.fill(); }
  if (["worried", "tired", "weary", "dread"].includes(expr)) { g.beginPath(); const dx = cx + 100 * s, dy = cy - 60 * s; g.moveTo(dx, dy - 24 * s); g.quadraticCurveTo(dx + 15 * s, dy, dx, dy + 8 * s); g.quadraticCurveTo(dx - 15 * s, dy, dx, dy - 24 * s); fillInk(g, "#9fd8f5", 4 * s); }
}; }

// ---------- body: a pill in an olive tee and jeans ----------
function drawTorso(spec) { return (g, W, H) => { const s = W / 300, cx = W / 2, belt = H * 0.7;
  const body = () => { const w = 118 * s, top = 18 * s, bot = H - 8 * s; g.beginPath(); g.moveTo(cx - w, top + w * 0.7); g.quadraticCurveTo(cx - w, top, cx, top); g.quadraticCurveTo(cx + w, top, cx + w, top + w * 0.7); g.lineTo(cx + w, bot - w * 0.5); g.quadraticCurveTo(cx + w, bot, cx, bot); g.quadraticCurveTo(cx - w, bot, cx - w, bot - w * 0.5); g.closePath(); };
  body(); g.fillStyle = spec.shirt; g.fill(); g.save(); body(); g.clip();
  g.fillStyle = "rgba(0,0,0,0.16)"; g.beginPath(); g.ellipse(cx + 120 * s, H * 0.4, 70 * s, H * 0.6, 0, 0, 7); g.fill();
  g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.ellipse(cx - 80 * s, H * 0.3, 18 * s, H * 0.2, 0.1, 0, 7); g.fill();
  g.strokeStyle = "rgba(30,40,10,0.45)"; g.lineWidth = 4 * s; for (const [x0, y0, x1, y1] of [[-60, 0.48, -20, 0.6], [40, 0.5, 70, 0.62], [-20, 0.56, 10, 0.64]]) { g.beginPath(); g.moveTo(cx + x0 * s, H * y0); g.quadraticCurveTo(cx + (x0 + x1) / 2 * s, H * (y0 + y1) / 2 + 8 * s, cx + x1 * s, H * y1); g.stroke(); }
  g.fillStyle = spec.pants; g.fillRect(0, belt, W, H);
  if (spec.pj) { g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, belt, W, 12 * s); g.strokeStyle = "#f4f1ea"; g.lineWidth = 4 * s; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * 8 * s, belt + 8 * s); g.quadraticCurveTo(cx + sx * 16 * s, belt + 40 * s, cx + sx * 6 * s, belt + 56 * s); g.stroke(); }
    if (spec.buttons) { for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx, H * 0.18 + k * H * 0.13, 7 * s, 0, 7); fillInk(g, "#f4f1ea", 3 * s); } g.beginPath(); g.moveTo(cx - 14 * s, 30 * s); g.lineTo(cx - 14 * s, belt); stroke(g, 3 * s, "rgba(0,0,0,0.35)"); }
    g.restore(); g.beginPath(); g.moveTo(cx - 118 * s, belt); g.lineTo(cx + 118 * s, belt); stroke(g, 5 * s); g.beginPath(); g.moveTo(cx - 36 * s, 20 * s); g.quadraticCurveTo(cx, 62 * s, cx + 36 * s, 20 * s); fillInk(g, "rgba(0,0,0,0.12)", 7 * s); body(); stroke(g, 10 * s); return; }
  g.fillStyle = "rgba(255,255,255,0.08)"; for (let y = belt; y < H; y += 7 * s) g.fillRect(0, y, W, 2 * s);
  g.fillStyle = "#5a3a22"; g.fillRect(0, belt, W, 14 * s); g.beginPath(); g.rect(cx - 16 * s, belt - 2 * s, 32 * s, 18 * s); fillInk(g, "#d7b65a", 4 * s);
  g.strokeStyle = "#e9b35a"; g.lineWidth = 3 * s; g.setLineDash([6 * s, 5 * s]); for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * 40 * s, belt + 18 * s); g.quadraticCurveTo(cx + sx * 50 * s, belt + 50 * s, cx + sx * 100 * s, belt + 52 * s); g.stroke(); }
  g.beginPath(); g.moveTo(cx + 8 * s, belt + 16 * s); g.quadraticCurveTo(cx + 12 * s, H - 30 * s, cx - 4 * s, H - 14 * s); g.stroke(); g.setLineDash([]); g.restore();
  g.beginPath(); g.moveTo(cx - 118 * s, belt); g.lineTo(cx + 118 * s, belt); stroke(g, 5 * s);
  g.beginPath(); g.moveTo(cx - 36 * s, 20 * s); g.quadraticCurveTo(cx, 62 * s, cx + 36 * s, 20 * s); fillInk(g, "rgba(0,0,0,0.12)", 7 * s); // ribbed collar
  g.beginPath(); g.rect(cx + 34 * s, H * 0.25, 42 * s, 40 * s); fillInk(g, "rgba(255,255,255,0.18)", 5 * s); // chest pocket
  body(); stroke(g, 10 * s); }; }
// limb cards: sleeve (upper arm), stick + hand (forearm), jean (thigh), stick + sneaker (shin)
function drawLimb(kind, col, o = {}) { return (g, W, H) => { const s = W / 60, cx = W / 2;
  if (kind === "sleeve" || kind === "jean") { const w0 = kind === "sleeve" ? 22 : 17, w1 = kind === "sleeve" ? 16 : 14, h = kind === "sleeve" ? (o.long ? H - 30 * s : 42 * s) : o.shorts ? H * 0.55 : H - 4 * s;
    if (kind === "jean" && o.shorts) { g.beginPath(); g.moveTo(cx, 6 * s); g.lineTo(cx, H - 8 * s); stroke(g, 11 * s); }
    if (kind === "sleeve") { g.beginPath(); g.moveTo(cx, 6 * s); g.lineTo(cx, H - 8 * s); stroke(g, 11 * s); }
    g.beginPath(); g.moveTo(cx - w0 * s, 2 * s); g.lineTo(cx + w0 * s, 2 * s); g.lineTo(cx + w1 * s, h); g.lineTo(cx - w1 * s, h); g.closePath(); fillInk(g, col, 5 * s);
    if (kind === "jean" && !o.shorts && !o.pj) { g.strokeStyle = "#e9b35a"; g.lineWidth = 2.5 * s; g.setLineDash([5 * s, 4 * s]); g.beginPath(); g.moveTo(cx + 9 * s, 8 * s); g.lineTo(cx + 7 * s, h - 6 * s); g.stroke(); g.setLineDash([]); }
    return; }
  g.beginPath(); g.moveTo(cx, 6 * s); g.lineTo(cx, H - 8 * s); stroke(g, 11 * s);
  if (kind === "hand" && o.long) { g.beginPath(); g.moveTo(cx - 16 * s, 2 * s); g.lineTo(cx + 16 * s, 2 * s); g.lineTo(cx + 13 * s, H - 30 * s); g.lineTo(cx - 13 * s, H - 30 * s); g.closePath(); fillInk(g, col, 5 * s); }
  if (kind === "hand") { g.beginPath(); g.arc(cx, H - 10 * s, 12 * s, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(cx - 9 * s, H - 17 * s, 5 * s, 0, 7); g.fill(); }
  if (kind === "shin" && (o.shorts || o.pj)) { if (o.pj) { g.beginPath(); g.moveTo(cx - 15 * s, 2 * s); g.lineTo(cx + 15 * s, 2 * s); g.lineTo(cx + 14 * s, H - 26 * s); g.lineTo(cx - 14 * s, H - 26 * s); g.closePath(); fillInk(g, col, 5 * s); }
    g.beginPath(); g.ellipse(cx + 10 * s, H - 11 * s, 20 * s, 10 * s, 0, 0, 7); g.fillStyle = INK; g.fill(); return; }
  if (kind === "shin") { g.beginPath(); g.moveTo(cx - 15 * s, 2 * s); g.lineTo(cx + 15 * s, 2 * s); g.lineTo(cx + 14 * s, 26 * s); g.lineTo(cx - 14 * s, 26 * s); g.closePath(); fillInk(g, col, 5 * s); // jean cuff
    g.beginPath(); g.ellipse(cx + 12 * s, H - 13 * s, 25 * s, 14 * s, 0, 0, 7); fillInk(g, "#f4f1ea", 5 * s); g.beginPath(); g.moveTo(cx - 12 * s, H - 7 * s); g.lineTo(cx + 36 * s, H - 7 * s); stroke(g, 5 * s, "#c8453f"); } }; }

// ---------- poses (metres): hands from their shoulder, feet from their hip; x to the character's right on screen ----------
const A = 0.21, LEG = 0.33;
const POSES = {
  stand:    { l: [-0.03, -0.41], r: [0.03, -0.41], lf: [-0.02, -0.64], rf: [0.02, -0.64] },
  point:    { l: [-0.03, -0.41], r: [0.41, 0.02], lf: [-0.02, -0.64], rf: [0.02, -0.64], lean: -0.03 },
  hang:     { l: [-0.05, -0.4], r: [0.2, 0.36], lf: [-0.02, -0.64], rf: [0.04, -0.64], head: 0.1 },
  window:   { l: [-0.1, 0.3], r: [0.1, 0.3], lf: [-0.04, -0.64], rf: [0.04, -0.64], front: 0.34, lean: 0.02 },
  kneel:    { l: [0.1, -0.28], r: [0.3, -0.15], lf: [-0.12, -0.36], rf: [0.16, -0.42], hipY: -0.24, front: 0.12, lean: 0.06 },
  hips:     { l: [0.05, -0.3], r: [-0.05, -0.3], lf: [-0.1, -0.63], rf: [0.1, -0.63], lean: -0.04, head: 0.12 },
  cheeks:   { l: [0.0, 0.27], r: [0.0, 0.27], lf: [-0.03, -0.64], rf: [0.03, -0.64], front: 0.34 },
  wrench:   { l: [-0.1, -0.38], r: [0.18, 0.34], lf: [-0.06, -0.64], rf: [0.06, -0.64], head: 0.14 },
  cross:    { l: [0.29, -0.22], r: [-0.29, -0.22], lf: [-0.06, -0.64], rf: [0.06, -0.64], front: 0.1, head: 0.06 },
  tap:      { l: [-0.03, -0.41], r: [0.38, -0.05], lf: [-0.02, -0.64], rf: [0.02, -0.64], lean: -0.04 },
  fist:     { l: [-0.1, -0.37], r: [0.1, 0.39], lf: [-0.05, -0.64], rf: [0.07, -0.62], head: 0.1, lean: 0.04 },
  carry:    { l: [-0.03, -0.28], r: [0.03, -0.28], lf: [-0.03, -0.64], rf: [0.03, -0.64], front: 0.16, lean: 0.06, head: -0.12 },
  hammer:   { l: [-0.08, -0.35], r: [0.2, 0.32], lf: [-0.08, -0.63], rf: [0.08, -0.63], lean: 0.05 },
  hammerDn: { l: [-0.08, -0.35], r: [0.34, -0.18], lf: [-0.08, -0.63], rf: [0.08, -0.63], lean: 0.08 },
  wipe:     { l: [-0.03, -0.41], r: [-0.12, 0.38], lf: [-0.04, -0.64], rf: [0.04, -0.64], front: 0.34, head: -0.06 },
  mug:      { l: [-0.03, -0.41], r: [-0.07, -0.06], lf: [-0.03, -0.64], rf: [0.03, -0.64], front: 0.16 },
  facepalm: { l: [0.12, 0.24], r: [-0.12, 0.24], lf: [-0.03, -0.64], rf: [0.03, -0.64], front: 0.34, head: -0.18, lean: 0.04 },
  giveup:   { l: [-0.1, -0.39], r: [0.1, -0.39], lf: [-0.04, -0.64], rf: [0.04, -0.64], head: 0.12 },
};
// two-segment IK in the limb's plane: angle 0 = hanging straight down, + = toward +x; bend picks which way the elbow/knee points
function ik(tx, ty, L, out) { const d = Math.min(Math.hypot(tx, ty), 2 * L - 1e-3), base = Math.atan2(tx, -ty), al = Math.acos(d / (2 * L)); const b = Math.sin(base + al) * out >= Math.sin(base - al) * out ? 1 : -1; return [base + b * al, -2 * b * al]; }
// out = which side the elbow/knee should point (-1 = -x, +1 = +x); of the two IK solutions the one whose joint sits further that way wins
export function puppet(spec = {}) {
  spec = { shirt: "#7c8a3a", pants: "#3f63a0", hat: "bucket", scale: 1, expr: "neutral", pose: "stand", ...spec };
  const root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(spec.scale); root.add(rig);
  const T = 0.56, HIP = 2 * LEG - 0.02;
  const hips = new THREE.Group(); hips.position.y = HIP; rig.add(hips);
  const legs = [-1, 1].map((sx) => { const th = new THREE.Group(); th.position.set(sx * 0.07, 0.04, -0.01); hips.add(th); th.add(card(0.07, LEG + 0.02, [0.5, 0.02], drawLimb("jean", spec.pants, spec)));
    const kn = new THREE.Group(); kn.position.y = -LEG + 0.01; th.add(kn); const kc = new THREE.Mesh(new THREE.CircleGeometry(0.022, 16), new THREE.MeshBasicMaterial({ color: INK })); kc.position.z = 0.004; kn.add(kc); const sh = card(0.08, LEG + 0.04, [0.5, 0.02], drawLimb("shin", spec.pants, spec)); sh.position.z = 0.002; kn.add(sh); return { th, kn }; });
  const torso = card(0.46, T, [0.5, 1.0], drawTorso(spec)); torso.position.set(0, -0.06, 0.01); hips.add(torso);
  const chest = new THREE.Group(); chest.position.y = -0.06 + T; hips.add(chest);
  const head = new THREE.Group(); head.position.set(0, -0.06, 0.03); chest.add(head);
  const face = { expr: spec.expr, look: 0, blink: 0 };
  const headCard = head3d({ r: 0.27 }); headCard.position.set(0, 0.25, 0); head.add(headCard); headCard.userData.redraw(drawHead(face.expr));
  if (spec.hat === "bucket") { const hc = spec.hatColor || 0x4c9a4f; const crown = inked(new THREE.CylinderGeometry(0.17, 0.2, 0.15, 28), hc, 0.07); crown.position.set(0, 0.24, 0); headCard.add(crown);
    const brim = inked(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 36), hc, 0.05); brim.position.set(0, 0.17, 0.01); brim.rotation.x = 0.12; headCard.add(brim);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.035, 28), new THREE.MeshStandardMaterial({ color: 0x2f6b33, roughness: 0.6 })); band.position.set(0, 0.19, 0); headCard.add(band);
    const stitch = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.003, 4, 48), new THREE.MeshBasicMaterial({ color: 0x2f6b33 })); stitch.rotation.x = Math.PI / 2 - 0.12; stitch.position.set(0, 0.182, 0.012); headCard.add(stitch);
    headCard.rotation.x = -0.08; }
  if (spec.hat === "tuft") { for (const [x, z, rz, h] of [[-0.05, 0.02, 0.5, 0.11], [0.0, 0.0, -0.1, 0.14], [0.06, 0.02, -0.6, 0.1]]) { const c = inked(new THREE.ConeGeometry(0.035, h, 20), spec.hair || 0x3b2a1e, 0.1); c.position.set(x, 0.26, z); c.rotation.z = rz; headCard.add(c); } }
  const arms = [-1, 1].map((sx) => { const sh = new THREE.Group(); sh.position.set(sx * 0.17, -0.13, -0.006); chest.add(sh); sh.add(card(0.08, A, [0.5, 0.05], drawLimb("sleeve", spec.shirt, spec))); const el = new THREE.Group(); el.position.y = -A + 0.02; sh.add(el); const ec = new THREE.Mesh(new THREE.CircleGeometry(0.02, 16), new THREE.MeshBasicMaterial({ color: INK })); ec.position.z = 0.004; el.add(ec);
    const fo = card(0.06, A, [0.5, 0.05], drawLimb("hand", spec.shirt, spec)); fo.position.z = 0.002; el.add(fo); const hand = new THREE.Group(); hand.position.set(0, -A + 0.02, 0.004); el.add(hand); return { sh, el, hand, sx }; });
  root.userData = { spec, rig, hips, chest, head, headCard, arms, legs, face, pose: null, HIP,
    faceCam: (cam) => { const d = new THREE.Vector3().subVectors(cam.position, root.getWorldPosition(new THREE.Vector3())); root.rotation.y = Math.atan2(d.x, d.z); },
    hold: (obj, side = 1) => { arms[side > 0 ? 1 : 0].hand.add(obj); return obj; } };
  setPuppet(root, { pose: spec.pose, expr: spec.expr }); return root;
}
const lerp = (a, b, k) => a + (b - a) * k, L2 = (u, v, k) => [lerp(u[0], v[0], k), lerp(u[1], v[1], k)];
export function setPuppet(p, { pose, expr, look, blink, blend, breathe, over } = {}) {
  const d = p.userData; let P = POSES[pose] || (blend ? null : POSES[d.pose] || POSES.stand);
  if (blend) { const [a, b, k] = blend, X = POSES[a], Y = POSES[b]; P = { l: L2(X.l, Y.l, k), r: L2(X.r, Y.r, k), lf: L2(X.lf, Y.lf, k), rf: L2(X.rf, Y.rf, k), lean: lerp(X.lean || 0, Y.lean || 0, k), head: lerp(X.head || 0, Y.head || 0, k), hipY: lerp(X.hipY || 0, Y.hipY || 0, k), front: lerp(X.front || 0, Y.front || 0, k) }; }
  if (P) { if (over) P = { ...P, ...over };
    const [la, le] = ik(P.l[0], P.l[1], A, -1), [ra, re] = ik(P.r[0], P.r[1], A, 1); // elbows point outward
    d.arms[0].sh.rotation.z = la; d.arms[0].el.rotation.z = le; d.arms[1].sh.rotation.z = ra; d.arms[1].el.rotation.z = re;
    d.arms.forEach((a, i) => { const hy = (i ? P.r : P.l)[1]; a.sh.position.z = -0.006 + Math.max(P.front || 0, hy > 0.05 ? 0.38 : 0); }); // a hand above the shoulder passes in front of the head
    const [lt, lk] = ik(P.lf[0], P.lf[1], LEG, -1), [rt, rk] = ik(P.rf[0], P.rf[1], LEG, 1); // knees point outward
    d.legs[0].th.rotation.z = lt; d.legs[0].kn.rotation.z = lk; d.legs[1].th.rotation.z = rt; d.legs[1].kn.rotation.z = rk;
    d.hips.position.y = d.HIP + (P.hipY || 0); d.hips.rotation.z = -(P.lean || 0); d.head.rotation.z = P.head || 0; if (pose) d.pose = pose; }
  if (breathe !== undefined) { const b = Math.sin(breathe * 2.2) * 0.01; d.chest.position.y = -0.06 + 0.56 + b; }
  const f = d.face, ne = expr ?? f.expr, nl = look ?? f.look, nb = blink === undefined ? f.blink : blink > 0.5 ? 1 : 0;
  if (ne !== f.expr || nl !== f.look || nb !== f.blink) { f.expr = ne; f.look = nl; f.blink = nb; d.headCard.userData.redraw(drawHead(ne, nl, nb)); }
}
