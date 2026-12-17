// stick.js: the owner's character style (2026-12-17): a big round white head with a simple face, a pill-shaped body in clothes,
// thin ink stick arms and legs. Same API as puppet.js (puppet(spec), setPuppet(p, {...}), userData.faceCam/hold), so shots don't change.
// Our own character design: You = white head, green garden bucket hat, light-blue tee.
import * as THREE from "three";
import { head3d, inked } from "./head3d.js";

const INK = "#1b1f26", PX = 640;
function card(wM, hM, pivot, draw) {
  const W = Math.round(wM * PX), H = Math.round(hM * PX), pad = 20;
  const c = document.createElement("canvas"); c.width = W + pad * 2; c.height = H + pad * 2; const g = c.getContext("2d");
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; t.minFilter = THREE.LinearMipmapLinearFilter;
  const fw = (W + pad * 2) / PX, fh = (H + pad * 2) / PX; const geo = new THREE.PlaneGeometry(fw, fh);
  geo.translate(fw / 2 - (pad + pivot[0] * W) / PX, -(fh / 2 - (pad + pivot[1] * H) / PX), 0);
  const mat = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3 });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  m.userData.redraw = (fn) => { g.setTransform(1, 0, 0, 1, pad, pad); g.clearRect(-pad, -pad, c.width, c.height); g.lineCap = g.lineJoin = "round"; fn(g, W, H); t.needsUpdate = true; };
  m.userData.redraw(draw); return m;
}
const stroke = (g, w, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
const fillInk = (g, fill, w) => { g.fillStyle = fill; g.fill(); stroke(g, w); };

// ---------- head + face ----------
// faces: neutral smile grin proud sly focus surprise wow worried shout
function drawHead(spec, expr, look = 0, blink = 0) { return (g, W, H) => {
  const s = 2, cx = W / 2, cy = H / 2 + 10;
  // eyes: small dark ovals; lids for sly/focus/proud; rings for wow
  const lid = { sly: 0.5, focus: 0.55, proud: 0.45, neutral: 0.15 }[expr] || 0; const lx = look * 10 * s;
  for (const sx of [-1, 1]) { const ex = cx + sx * 40 * s + lx, ey = cy - 8 * s;
    if (expr === "wow" || expr === "surprise") { g.beginPath(); g.ellipse(ex, ey, 17 * s, 21 * s, 0, 0, 7); fillInk(g, "#fff", 5 * s); g.beginPath(); g.arc(ex, ey + 2 * s, 7 * s, 0, 7); g.fillStyle = INK; g.fill(); }
    else if (expr === "grin" || expr === "smile") { g.beginPath(); g.ellipse(ex, ey, 9 * s, 13 * s * (1 - blink * 0.85), 0, 0, 7); g.fillStyle = INK; g.fill(); }
    else { const eh = 14 * s * (1 - blink * 0.85); g.beginPath(); g.ellipse(ex, ey, 10 * s, eh, 0, 0, 7); g.fillStyle = INK; g.fill();
      if (lid > 0.2) { g.fillStyle = "#fff"; g.fillRect(ex - 13 * s, ey - eh - 2 * s, 26 * s, eh * 2 * lid + 2 * s); g.beginPath(); g.moveTo(ex - 14 * s, ey - eh + eh * 2 * lid); g.lineTo(ex + 14 * s, ey - eh + eh * 2 * lid); stroke(g, 6 * s); } }
    // brows: short thick strokes; angle tells the mood
    const by = ey - (expr === "wow" || expr === "surprise" ? 44 : expr === "worried" ? 36 : 30) * s;
    const tilt = { focus: 1, sly: 0.8, proud: 0.4, shout: 1.2, worried: -0.9 }[expr] || 0;
    g.beginPath(); g.moveTo(ex - 20 * s, by - tilt * sx * -7 * s); g.lineTo(ex + 20 * s, by + tilt * sx * -7 * s); stroke(g, 10 * s); }
  // mouth
  const my = cy + 46 * s;
  if (expr === "grin") { g.beginPath(); g.moveTo(cx - 44 * s, my - 10 * s); g.quadraticCurveTo(cx, my + 34 * s, cx + 44 * s, my - 10 * s); g.closePath(); fillInk(g, "#fff", 6 * s);
    g.beginPath(); g.moveTo(cx - 40 * s, my - 2 * s); g.lineTo(cx + 40 * s, my - 2 * s); for (let k = -2; k <= 2; k++) { g.moveTo(cx + k * 14 * s, my - 8 * s); g.lineTo(cx + k * 14 * s, my + 12 * s); } stroke(g, 3.5 * s); }
  else if (expr === "smile" || expr === "proud") { g.beginPath(); g.arc(cx, my - 22 * s, 30 * s, 0.25 * Math.PI, 0.75 * Math.PI); stroke(g, 7 * s); }
  else if (expr === "wow" || expr === "shout") { g.beginPath(); g.ellipse(cx, my + 4 * s, 16 * s, 22 * s, 0, 0, 7); fillInk(g, "#5a1c18", 6 * s); }
  else if (expr === "surprise") { g.beginPath(); g.ellipse(cx, my, 9 * s, 12 * s, 0, 0, 7); fillInk(g, "#5a1c18", 5 * s); }
  else if (expr === "worried") { g.beginPath(); g.moveTo(cx - 22 * s, my + 4 * s); g.quadraticCurveTo(cx - 8 * s, my - 8 * s, cx, my); g.quadraticCurveTo(cx + 8 * s, my + 8 * s, cx + 22 * s, my - 4 * s); stroke(g, 6 * s);
    g.beginPath(); const dx = cx + 100 * s, dy = cy - 60 * s; g.moveTo(dx, dy - 24 * s); g.quadraticCurveTo(dx + 15 * s, dy, dx, dy + 8 * s); g.quadraticCurveTo(dx - 15 * s, dy, dx, dy - 24 * s); fillInk(g, "#9fd8f5", 4 * s); }
  else if (expr === "sly") { g.beginPath(); g.moveTo(cx - 20 * s, my + 2 * s); g.quadraticCurveTo(cx + 6 * s, my + 8 * s, cx + 24 * s, my - 10 * s); stroke(g, 6 * s); }
  else { g.beginPath(); g.ellipse(cx + 4 * s, my, 8 * s, 5 * s, 0, 0, 7); g.fillStyle = INK; g.fill(); } // neutral / focus: a tiny "o" like the references
}; }
// ---------- body: a pill in clothes ----------
function drawTorso(spec) { return (g, W, H) => { const s = W / 300, cx = W / 2, c = spec.shirt;
  const body = () => { const w = 118 * s, top = 18 * s, bot = H - 8 * s; g.beginPath(); g.moveTo(cx - w, top + w * 0.7); g.quadraticCurveTo(cx - w, top, cx, top); g.quadraticCurveTo(cx + w, top, cx + w, top + w * 0.7); g.lineTo(cx + w, bot - w * 0.5); g.quadraticCurveTo(cx + w, bot, cx, bot); g.quadraticCurveTo(cx - w, bot, cx - w, bot - w * 0.5); g.closePath(); };
  body(); g.fillStyle = c; g.fill(); g.save(); body(); g.clip(); g.fillStyle = "rgba(0,0,0,0.13)"; g.fillRect(cx + 50 * s, 0, W, H); g.fillStyle = spec.pants; g.fillRect(0, H * 0.74, W, H);
  g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(cx - 100 * s, 40 * s, 14 * s, H * 0.5); g.restore();
  g.beginPath(); g.moveTo(cx - 118 * s, H * 0.74); g.lineTo(cx + 118 * s, H * 0.74); stroke(g, 6 * s);
  g.beginPath(); g.moveTo(cx - 34 * s, 22 * s); g.quadraticCurveTo(cx, 58 * s, cx + 34 * s, 22 * s); stroke(g, 6 * s); // round neckline
  g.beginPath(); g.rect(cx + 30 * s, H * 0.3, 44 * s, 40 * s); fillInk(g, "rgba(255,255,255,0.35)", 5 * s); // chest pocket
  body(); stroke(g, 10 * s); }; }
function drawStick(lenPx, end) { return (g, W, H) => { const s = W / 60, cx = W / 2; g.beginPath(); g.moveTo(cx, 6 * s); g.lineTo(cx, H - 8 * s); stroke(g, 11 * s);
  if (end === "hand") { g.beginPath(); g.arc(cx, H - 10 * s, 11 * s, 0, 7); g.fillStyle = INK; g.fill(); }
  if (end === "foot") { g.beginPath(); g.ellipse(cx + 12 * s, H - 10 * s, 22 * s, 11 * s, 0, 0, 7); g.fillStyle = INK; g.fill(); } }; }

// ---------- rig (same layout and poses as puppet.js) ----------
const POSES = {
  stand: { la: [0.12, 0.05], ra: [0.12, 0.05], ll: 0.03, rl: 0.03, lean: 0, head: 0 },
  point: { la: [0.12, 0.05], ra: [1.55, 0.1], ll: 0.03, rl: 0.03, lean: -0.03, head: -0.06 },
  pointUp: { la: [0.1, 0.05], ra: [2.6, 0.15], ll: 0.03, rl: 0.03, lean: 0, head: 0.08 },
  cheer: { la: [2.6, 0.3], ra: [2.6, 0.3], ll: 0.08, rl: 0.08, lean: 0, head: 0.06 },
  shrug: { la: [0.55, 1.5], ra: [0.55, 1.5], ll: 0.03, rl: 0.03, lean: 0, head: 0.12 },
  think: { la: [0.15, 0.05], ra: [0.45, -2.35], ll: 0.03, rl: 0.03, lean: 0.02, head: 0.08 },
  hands: { la: [0.5, -0.9], ra: [0.5, -0.9], ll: 0.03, rl: 0.03, lean: 0.02, head: -0.05 },
  cross: { la: [0.35, -2.3], ra: [0.35, -2.3], ll: 0.05, rl: 0.05, lean: -0.02, head: 0.06 },
  hip: { la: [0.7, -1.6], ra: [0.12, 0.05], ll: 0.05, rl: 0.03, lean: 0.02, head: 0.05 },
  giveup: { la: [0.9, 0.6], ra: [0.9, 0.6], ll: 0.04, rl: 0.04, lean: 0, head: 0.1 },
};
export function puppet(spec = {}) {
  spec = { shirt: "#8cc8ee", pants: "#3b5b8c", hat: "bucket", scale: 1, expr: "neutral", pose: "stand", ...spec };
  const root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(spec.scale); root.add(rig);
  const L = { leg: 0.62, torso: 0.56, upper: 0.21, fore: 0.21 };
  const hips = new THREE.Group(); hips.position.y = L.leg + 0.04; rig.add(hips);
  const legs = [-1, 1].map((sx) => { const p = new THREE.Group(); p.position.set(sx * 0.07, 0.02, -0.01); hips.add(p); p.add(card(0.06, L.leg + 0.04, [0.5, 0.02], drawStick(0, "foot"))); return p; });
  const torso = card(0.46, L.torso, [0.5, 1.0], drawTorso(spec)); torso.position.set(0, -0.06, 0.01); hips.add(torso);
  const chest = new THREE.Group(); chest.position.y = -0.06 + L.torso; hips.add(chest);
  const head = new THREE.Group(); head.position.set(0, -0.06, 0.03); chest.add(head);
  const face = { expr: spec.expr, look: 0, blink: 0 };
  const headCard = head3d({ r: 0.27 }); headCard.position.set(0, 0.25, 0); head.add(headCard); headCard.userData.redraw(drawHead(spec, face.expr));
  if (spec.hat === "bucket") { const hc = spec.hatColor || 0x4caf6a; const crown = inked(new THREE.CylinderGeometry(0.17, 0.2, 0.15, 28), hc, 0.07); crown.position.set(0, 0.24, 0); headCard.add(crown);
    const brim = inked(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 36), hc, 0.05); brim.position.set(0, 0.17, 0.01); brim.rotation.x = 0.12; headCard.add(brim);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.035, 28), new THREE.MeshStandardMaterial({ color: 0x2f7d48, roughness: 0.6 })); band.position.set(0, 0.19, 0); headCard.add(band); headCard.rotation.x = -0.08; }
  const arms = [-1, 1].map((sx) => { const sh = new THREE.Group(); sh.position.set(sx * 0.17, -0.13, -0.006); chest.add(sh); sh.add(card(0.06, L.upper, [0.5, 0.05], drawStick(0))); const el = new THREE.Group(); el.position.y = -L.upper + 0.02; sh.add(el);
    const fo = card(0.06, L.fore, [0.5, 0.05], drawStick(0, "hand")); fo.position.z = 0.002; el.add(fo); const hand = new THREE.Group(); hand.position.set(0, -L.fore + 0.02, 0.004); el.add(hand); return { sh, el, hand }; });
  root.userData = { spec, rig, hips, chest, head, headCard, arms, legs, face, pose: null,
    faceCam: (cam) => { const d = new THREE.Vector3().subVectors(cam.position, root.getWorldPosition(new THREE.Vector3())); root.rotation.y = Math.atan2(d.x, d.z); },
    hold: (obj, side = 1) => { arms[side > 0 ? 1 : 0].hand.add(obj); return obj; } };
  setPuppet(root, { pose: spec.pose, expr: spec.expr }); return root;
}
export function setPuppet(p, { pose, expr, look, blink, blend, breathe } = {}) {
  const d = p.userData; let P = POSES[pose] || (blend ? null : POSES[d.pose] || POSES.stand);
  if (blend) { const [a, b, k] = blend, X = POSES[a], Y = POSES[b], l = (u, v) => u + (v - u) * k; P = { la: [l(X.la[0], Y.la[0]), l(X.la[1], Y.la[1])], ra: [l(X.ra[0], Y.ra[0]), l(X.ra[1], Y.ra[1])], ll: l(X.ll, Y.ll), rl: l(X.rl, Y.rl), lean: l(X.lean, Y.lean), head: l(X.head, Y.head) }; }
  if (P) { d.arms[0].sh.rotation.z = -P.la[0]; d.arms[0].el.rotation.z = -P.la[1]; d.arms[1].sh.rotation.z = P.ra[0]; d.arms[1].el.rotation.z = P.ra[1]; d.legs[0].rotation.z = -P.ll; d.legs[1].rotation.z = P.rl; d.hips.rotation.z = -P.lean; d.head.rotation.z = P.head; if (pose) d.pose = pose; }
  if (breathe !== undefined) { const b = Math.sin(breathe * 2.2) * 0.01; d.chest.position.y = -0.06 + 0.56 + b; }
  const f = d.face, ne = expr ?? f.expr, nl = look ?? f.look, nb = blink === undefined ? f.blink : blink > 0.5 ? 1 : 0;
  if (ne !== f.expr || nl !== f.look || nb !== f.blink) { f.expr = ne; f.look = nl; f.blink = nb; d.headCard.userData.redraw(drawHead(d.spec, ne, nl, nb)); }
}
