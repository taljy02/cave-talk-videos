// squirrel.js: the deadpan squirrel, a 2D cut-out character that lives in the 3D yard (same ink style as puppet.js, 2026-12-17).
// Parts are lit cards on pivots: tail (behind), body (redrawn per pose), head (redrawn per face). The whole squirrel turns to face the camera.
// squirrel() -> Group (feet at y=0, about 0.55 m tall sitting). setSquirrel(q, {pose, expr, chew, look, blink}); q.userData.faceCam(camera).
// poses: sit | cling (arms up, hugging a pole) | leap (stretched out flying)
// faces: deadpan | chew | surprise | dizzy | smug | confused | up
import * as THREE from "three";
import { head3d, inked } from "./head3d.js";

const INK = "#1b140f", FUR = "#c9773c", FURD = "#94532a", BELLY = "#f7e6c8", PINK = "#e7a3a0", NOSE = "#3a2218";
const PX = 900;
function card(wM, hM, pivot, draw) {
  const W = Math.round(wM * PX), H = Math.round(hM * PX), pad = 20;
  const c = document.createElement("canvas"); c.width = W + pad * 2; c.height = H + pad * 2; const g = c.getContext("2d");
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; t.minFilter = THREE.LinearMipmapLinearFilter;
  const fw = (W + pad * 2) / PX, fh = (H + pad * 2) / PX; const geo = new THREE.PlaneGeometry(fw, fh);
  geo.translate(fw / 2 - (pad + pivot[0] * W) / PX, -(fh / 2 - (pad + pivot[1] * H) / PX), 0);
  const mat = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  m.userData.redraw = (fn) => { g.setTransform(1, 0, 0, 1, pad, pad); g.clearRect(-pad, -pad, c.width, c.height); g.lineCap = g.lineJoin = "round"; fn(g, W, H); t.needsUpdate = true; };
  m.userData.redraw(draw); return m;
}
function ink(g, fill, w) { if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = INK; g.lineWidth = w; g.stroke(); }

// ---------- tail: a big S-shaped plume ----------
function drawTail(g, W, H) { const s = W / 300;
  const p = () => { g.beginPath(); g.moveTo(150 * s, H - 10 * s); g.bezierCurveTo(40 * s, H - 60 * s, 10 * s, H * 0.55, 70 * s, H * 0.32); g.bezierCurveTo(110 * s, H * 0.14, 60 * s, 30 * s, 150 * s, 14 * s);
    g.bezierCurveTo(270 * s, 0, 300 * s, H * 0.2, 250 * s, H * 0.34); g.bezierCurveTo(200 * s, H * 0.46, 220 * s, H * 0.6, 260 * s, H * 0.72); g.bezierCurveTo(290 * s, H * 0.86, 240 * s, H - 6 * s, 150 * s, H - 10 * s); g.closePath(); };
  p(); g.fillStyle = FUR; g.fill(); g.save(); p(); g.clip(); g.fillStyle = FURD; g.globalAlpha = 0.45; g.beginPath(); g.ellipse(250 * s, H * 0.5, 90 * s, H * 0.6, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 6 * s; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(90 * s + k * 22 * s, H * (0.2 + k * 0.1)); g.quadraticCurveTo(140 * s + k * 18 * s, H * (0.25 + k * 0.1), 120 * s + k * 20 * s, H * (0.3 + k * 0.1)); g.stroke(); } g.restore();
  p(); g.strokeStyle = INK; g.lineWidth = 9 * s; g.stroke(); }

// ---------- body poses ----------
function drawBody(pose, seed) { return (g, W, H) => { const s = W / 300, cx = W / 2;
  if (pose === "leap") { // stretched sideways, front paws reaching right, back legs trailing left
    g.beginPath(); g.ellipse(cx, H * 0.5, 130 * s, 62 * s, 0, 0, 7); ink(g, FUR, 9 * s);
    g.beginPath(); g.ellipse(cx + 10 * s, H * 0.6, 90 * s, 32 * s, 0, 0, 7); g.fillStyle = BELLY; g.fill();
    for (const dy of [-10, 14]) { g.beginPath(); g.ellipse(cx + 140 * s, H * 0.55 + dy * s, 44 * s, 15 * s, 0.15, 0, 7); ink(g, FUR, 7 * s); }
    for (const dy of [-6, 18]) { g.beginPath(); g.ellipse(cx - 145 * s, H * 0.58 + dy * s, 50 * s, 18 * s, -0.2, 0, 7); ink(g, FUR, 7 * s); }
    return; }
  if (pose === "cling") { // tall body, both arms raised, legs spread, hugging something
    g.beginPath(); g.ellipse(cx, H * 0.55, 92 * s, H * 0.4, 0, 0, 7); ink(g, FUR, 9 * s);
    g.beginPath(); g.ellipse(cx, H * 0.6, 56 * s, H * 0.28, 0, 0, 7); g.fillStyle = BELLY; g.fill();
    for (const sx of [-1, 1]) { g.save(); g.translate(cx + sx * 70 * s, H * 0.26); g.rotate(sx * 0.5); g.beginPath(); g.ellipse(0, -40 * s, 20 * s, 56 * s, 0, 0, 7); ink(g, FUR, 7 * s); g.restore();
      g.save(); g.translate(cx + sx * 74 * s, H * 0.86); g.rotate(-sx * 0.6); g.beginPath(); g.ellipse(0, 20 * s, 26 * s, 50 * s, 0, 0, 7); ink(g, FUR, 7 * s); g.restore(); }
    return; }
  // sit: pear body on big haunches, front paws at the chest (holding a seed when asked)
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * 70 * s, H * 0.8, 62 * s, 56 * s, 0, 0, 7); ink(g, FUR, 8 * s); g.beginPath(); g.ellipse(cx + sx * 92 * s, H - 14 * s, 50 * s, 16 * s, 0, 0, 7); ink(g, FURD, 7 * s); }
  const b = () => { g.beginPath(); g.moveTo(cx, 10 * s); g.bezierCurveTo(cx + 90 * s, 10 * s, cx + 120 * s, H * 0.6, cx + 96 * s, H * 0.84); g.quadraticCurveTo(cx, H * 0.98, cx - 96 * s, H * 0.84); g.bezierCurveTo(cx - 120 * s, H * 0.6, cx - 90 * s, 10 * s, cx, 10 * s); g.closePath(); };
  b(); g.fillStyle = FUR; g.fill(); g.beginPath(); g.ellipse(cx, H * 0.58, 58 * s, H * 0.3, 0, 0, 7); g.fillStyle = BELLY; g.fill(); b(); g.strokeStyle = INK; g.lineWidth = 9 * s; g.stroke();
  if (seed) { g.beginPath(); g.ellipse(cx, H * 0.36, 20 * s, 28 * s, 0.3, 0, 7); ink(g, "#e8d090", 6 * s); g.beginPath(); g.moveTo(cx - 6 * s, H * 0.3); g.lineTo(cx + 8 * s, H * 0.42); g.strokeStyle = "#a08040"; g.lineWidth = 4 * s; g.stroke(); }
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * 26 * s, H * 0.4, 20 * s, 26 * s, sx * 0.3, 0, 7); ink(g, FUR, 7 * s); }
}; }

// ---------- face ----------
function drawHead(expr, chew = 0, look = 0, blink = 0) { return (g, W, H) => { const s = 1.9, cx = W / 2, cy = H / 2 + 6;
  g.fillStyle = BELLY; g.beginPath(); g.ellipse(cx, cy + 150, 150, 100, 0, 0, 7); g.fill();
  g.fillStyle = "rgba(225,120,110,0.35)"; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * 150, cy + 70, 40, 24, 0, 0, 7); g.fill(); }
  // eyes: big and dark with a cream ring (squirrel, not cat); lids for the deadpan look
  const lid = { deadpan: 0.45, chew: 0.45, smug: 0.5, surprise: 0, dizzy: 0, confused: 0.2, up: 0.1 }[expr] ?? 0.4;
  for (const sx of [-1, 1]) { const ex = cx + sx * 92, ey = cy - 40, rx = 50, ry = (expr === "surprise" ? 62 : 54) * (1 - blink * 0.9);
    g.beginPath(); g.ellipse(ex, ey, rx + 16, Math.max(4, ry) + 16, 0, 0, 7); g.fillStyle = BELLY; g.fill();
    g.beginPath(); g.ellipse(ex, ey, rx, Math.max(3, ry), 0, 0, 7); g.fillStyle = "#1e1410"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    if (expr === "dizzy") { g.beginPath(); for (let a = 0; a < 12; a += 0.3) g.lineTo(ex + Math.cos(a * sx) * a * 3.6, ey + Math.sin(a * sx) * a * 3.6); g.strokeStyle = "#fff"; g.lineWidth = 7; g.stroke(); continue; }
    if (blink < 0.7) { const px = ex + look * 16, py = ey + (expr === "up" ? -22 : 0); g.beginPath(); g.arc(px - 14, py - 16, 13, 0, 7); g.fillStyle = "#fff"; g.fill(); g.beginPath(); g.arc(px + 12, py + 10, 6, 0, 7); g.fill();
      const lidH = (expr === "confused" && sx > 0 ? 0 : lid) * ry * 2; if (lidH > 0) { g.save(); g.beginPath(); g.ellipse(ex, ey, rx + 1, ry + 1, 0, 0, 7); g.clip(); g.fillStyle = FUR; g.fillRect(ex - rx - 4, ey - ry - 4, rx * 2 + 8, lidH + 4); g.restore();
        g.beginPath(); g.moveTo(ex - rx, ey - ry + lidH); g.lineTo(ex + rx, ey - ry + lidH); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); } }
    const up = expr === "surprise" ? 36 : (expr === "confused" && sx > 0) || (expr === "smug" && sx < 0) ? 26 : 0;
    g.beginPath(); g.moveTo(ex - 40, ey - 84 - up); g.lineTo(ex + 40, ey - 84 - up - (expr === "smug" ? sx * 8 : 0)); g.strokeStyle = INK; g.lineWidth = 14; g.stroke(); }
}; }

const POSE = { // head position + tilt, tail position + rotation, body card size/pivot
  sit: { body: [0.34, 0.36, [0.5, 1]], head: [0, 0.38, 0], tail: [-0.12, 0.02, 0.15] },
  cling: { body: [0.34, 0.46, [0.5, 1]], head: [0, 0.5, 0], tail: [-0.1, 0.05, -0.5] },
  leap: { body: [0.5, 0.22, [0.5, 1]], head: [0.24, 0.16, -0.2], tail: [-0.28, 0.12, 1.25] },
};
export function squirrel({ scale = 1 } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(scale); root.add(rig);
  const tailPiv = new THREE.Group(); rig.add(tailPiv); const tail = card(0.3, 0.5, [0.5, 1], drawTail); tail.position.z = -0.02; tailPiv.add(tail);
  const bodies = {}; for (const [k, P] of Object.entries(POSE)) { const b = card(P.body[0], P.body[1], P.body[2], drawBody(k, false)); b.visible = false; rig.add(b); bodies[k] = b; }
  const headPiv = new THREE.Group(); rig.add(headPiv); const head = head3d({ r: 0.13, color: 0xc9773c, sx: 1.05, sy: 1.0, outline: 0.06 }); head.position.z = 0.02; headPiv.add(head); head.userData.redraw(drawHead("deadpan"));
  for (const sx of [-1, 1]) { const ear = inked(new THREE.SphereGeometry(0.04, 16, 12), 0xc9773c, 0.12); ear.scale.set(0.8, 1.25, 0.45); ear.position.set(sx * 0.085, 0.115, -0.02); ear.rotation.z = -sx * 0.3; head.add(ear);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf0b08a, roughness: 0.7 })); inner.scale.set(1, 1, 0.4); inner.position.set(0, -0.004, 0.03); ear.add(inner);
    const tuft = inked(new THREE.ConeGeometry(0.014, 0.05, 8), 0x94532a, 0.15); tuft.position.set(0, 0.052, 0); ear.add(tuft); }
  const snout = new THREE.Group(); snout.position.set(0, -0.04, 0.1); head.add(snout);
  const muz = inked(new THREE.SphereGeometry(0.055, 24, 16), 0xf7e6c8, 0.08); muz.scale.set(1.15, 0.8, 0.85); snout.add(muz);
  const nose = inked(new THREE.SphereGeometry(0.019, 14, 10), 0x3a2218, 0.12, new THREE.MeshStandardMaterial({ color: 0x3a2218, roughness: 0.3 })); nose.scale.set(1.3, 0.9, 1); nose.position.set(0, 0.022, 0.045); snout.add(nose);
  const teeth = inked(new THREE.BoxGeometry(0.034, 0.03, 0.01), 0xfffdf2, 0.12); teeth.position.set(0, -0.045, 0.035); snout.add(teeth);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.02, 14, 10), new THREE.MeshStandardMaterial({ color: 0x5a1c18, roughness: 0.8 })); mouth.scale.set(1, 0.2, 0.4); mouth.position.set(0, -0.03, 0.04); snout.add(mouth);
  head.userData.snout = snout; head.userData.teeth = teeth; head.userData.mouth = mouth;
  root.userData = { rig, tailPiv, headPiv, head, bodies, st: {}, faceCam: (cam) => { const d = new THREE.Vector3().subVectors(cam.position, root.getWorldPosition(new THREE.Vector3())); root.rotation.y = Math.atan2(d.x, d.z); } };
  setSquirrel(root, { pose: "sit", expr: "deadpan" }); return root;
}
export function setSquirrel(q, { pose, expr, chew, look, blink, seed, facing, sway } = {}) {
  const d = q.userData, st = d.st;
  if (pose && pose !== st.pose) { st.pose = pose; const P = POSE[pose]; for (const [k, b] of Object.entries(d.bodies)) b.visible = k === pose; d.headPiv.position.set(P.head[0], P.head[1], 0); d.headPiv.rotation.z = P.head[2]; d.tailPiv.position.set(P.tail[0], P.tail[1], 0); d.tailPiv.userData.r0 = P.tail[2]; }
  if (seed !== undefined && seed !== st.seed && st.pose === "sit") { st.seed = seed; d.bodies.sit.userData.redraw(drawBody("sit", seed)); }
  const ne = expr ?? st.expr, nc = chew === undefined ? st.chew : chew ? 1 : 0, nl = look ?? st.look ?? 0, nb = blink === undefined ? st.blink ?? 0 : blink > 0.5 ? 1 : 0;
  if (ne !== st.expr || nc !== st.chew || nl !== st.look || nb !== st.blink) { st.expr = ne; st.chew = nc; st.look = nl; st.blink = nb; d.head.userData.redraw(drawHead(ne, nc, nl, nb)); d.head.scale.x = 1.05 * (ne === "chew" ? 1.05 + 0.04 * nc : 1); const open = ne === "surprise" ? 1 : ne === "chew" ? 0.5 * nc : 0; d.head.userData.mouth.scale.y = 0.2 + open * 0.9; d.head.userData.teeth.position.y = -0.045 - open * 0.012; d.head.userData.snout.scale.y = 1 + (ne === "chew" ? 0.06 * nc : 0); }
  if (facing !== undefined) d.rig.scale.x = Math.abs(d.rig.scale.x) * facing;
  d.tailPiv.rotation.z = (d.tailPiv.userData.r0 || 0) + (sway || 0);
}
