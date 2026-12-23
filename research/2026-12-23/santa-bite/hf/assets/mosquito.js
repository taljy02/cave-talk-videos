// mosquito.js v2 (owner 2026-12-19: "too big and not like a mosquito"): a real mosquito silhouette, cartoon only in the face.
// Long slender striped abdomen angled down, humped thorax, very long thin striped legs (hind pair raised up behind, as real Aedes do),
// a long needle proboscis, feathery antennae, narrow wings lying over the abdomen; small 3D head (owner's rule: 3D faces) mostly big dark eyes.
// Base size: about 7 cm nose-to-tail, legs spanning about 10 cm; shots pass a scale for readability.
// API: mosquito({scale}) -> Group (body along +x, head turned to camera); setMosquito(m, {expr, t, flap, facing, legs, roll, glow}); m.userData.faceCam(cam)
// expr: smug | manic | happy | wow | target (red bullseye eyes) | dizzy. flap: "blur" (flight) | "slow" (slow motion) | "fold" (wings back, diving).
import * as THREE from "three";
import { head3d } from "./head3d.js?v=11";
const INK = "#1b1f26";
const cvTex = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; return t; };
const stripeT = cvTex(128, 32, (g, w, h) => { g.fillStyle = "#2b2d33"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9ebee"; for (let x = 8; x < w; x += 16) g.fillRect(x, 0, 6, h); });
const legT = cvTex(16, 128, (g, w, h) => { g.fillStyle = "#1e2024"; g.fillRect(0, 0, w, h); g.fillStyle = "#eceef0"; for (let y = 14; y < h; y += 28) g.fillRect(0, y, w, 7); });
const wingT = cvTex(128, 32, (g, w, h) => { g.fillStyle = "rgba(205,225,240,0.35)"; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 4, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(40,50,70,0.55)"; g.lineWidth = 2; g.stroke();
  g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(4, h / 2); g.lineTo(w - 6, h / 2 + (k - 2) * 5); g.stroke(); } });
// motion blur of a wing beating hundreds of times a second: a soft feathered fan, no hard edges
const fanT = cvTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(0, h, 4, 0, h, w); gr.addColorStop(0, "rgba(220,235,255,0)"); gr.addColorStop(0.35, "rgba(220,235,255,0.22)"); gr.addColorStop(0.8, "rgba(230,230,255,0.12)"); gr.addColorStop(1, "rgba(230,230,255,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, h); g.arc(0, h, w, -Math.PI / 2, 0); g.closePath(); g.fill(); });
const ink = (geo, mat, w = 1.18) => { const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m); const h = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x12141a, side: THREE.BackSide })); h.scale.setScalar(w); g.add(h); return g; };
const darkM = new THREE.MeshStandardMaterial({ color: 0x34302c, roughness: 0.8, emissive: 0x1a1d24, emissiveIntensity: 0.5 });
const legM = new THREE.MeshStandardMaterial({ map: legT, roughness: 0.8 });

function face(expr, blink) { return (g, W) => { const s = W / 512, cx = W / 2, cy = W / 2;
  for (const sx of [-1, 1]) { const ex = cx + sx * 100 * s, ey = cy - 10 * s;
    if (expr === "happy" || blink) { g.beginPath(); g.arc(ex, ey + 20 * s, 70 * s, Math.PI * 1.15, Math.PI * 1.85); g.strokeStyle = INK; g.lineWidth = 30 * s; g.stroke(); continue; }
    if (expr === "dizzy") { g.strokeStyle = INK; g.lineWidth = 22 * s; g.beginPath(); for (let a = 0; a < 12; a += 0.2) g.lineTo(ex + Math.cos(a) * a * 6 * s, ey + Math.sin(a) * a * 6 * s); g.stroke(); continue; }
    // big dark compound eyes with a glint: the mosquito read
    g.beginPath(); g.ellipse(ex, ey, 95 * s, 110 * s, sx * 0.25, 0, 7); g.fillStyle = expr === "target" ? "#ff3a2e" : "#141419"; g.fill(); g.strokeStyle = INK; g.lineWidth = 14 * s; g.stroke();
    if (expr === "target") { for (const [r, c] of [[66, "#ffffff"], [42, "#ff3a2e"], [18, "#ffffff"]]) { g.beginPath(); g.arc(ex, ey, r * s, 0, 7); g.fillStyle = c; g.fill(); } continue; }
    const gr = expr === "manic" ? 14 : expr === "wow" ? 30 : 24; g.beginPath(); g.arc(ex - sx * 20 * s - 10 * s, ey - 34 * s, gr * s, 0, 7); g.fillStyle = "#fff"; g.fill(); g.beginPath(); g.arc(ex + 22 * s, ey + 30 * s, 9 * s, 0, 7); g.fill();
    if (expr === "smug") { g.fillStyle = "#4a4540"; g.beginPath(); g.moveTo(ex - 110 * s, ey - 125 * s); g.lineTo(ex + 110 * s, ey - 125 * s); g.lineTo(ex + 110 * s, ey - 15 * s + sx * 14 * s); g.lineTo(ex - 110 * s, ey - 15 * s - sx * 14 * s); g.closePath(); g.save(); g.beginPath(); g.ellipse(ex, ey, 97 * s, 112 * s, sx * 0.25, 0, 7); g.clip(); g.fill(); g.restore();
      g.beginPath(); g.moveTo(ex - 88 * s, ey - 15 * s - sx * 12 * s); g.lineTo(ex + 88 * s, ey - 15 * s + sx * 12 * s); g.strokeStyle = INK; g.lineWidth = 16 * s; g.stroke(); }
    if (expr === "manic") { g.beginPath(); g.moveTo(ex - 90 * s, ey - 150 * s - sx * 30 * s); g.lineTo(ex + 90 * s, ey - 125 * s + sx * 30 * s); g.strokeStyle = INK; g.lineWidth = 28 * s; g.stroke(); } } }; }


// ---- style "card": a crisp drawn side-view body (like the hero's 2D body) with the 3D head on top ----
const PXM = 5090, CW = 560, CH = 360, CX = 300, CY = 150; // canvas px per metre; thorax centre in the canvas
function drawBody(g) { g.lineCap = g.lineJoin = "round"; const ink = (w) => { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
  const leg = (pts) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); ink(7); g.strokeStyle = "#f2f2f2"; g.lineWidth = 3; g.setLineDash([5, 16]); g.stroke(); g.setLineDash([]); };
  // legs: front pair reaching forward-down, mid pair down, hind pair raised up and back (the Aedes pose)
  leg([[312, 172], [372, 142], [456, 250], [486, 340]]); leg([[306, 176], [352, 156], [420, 262], [442, 342]]);
  leg([[296, 180], [258, 146], [222, 262], [210, 342]]); leg([[292, 182], [300, 146], [304, 262], [298, 344]]);
  leg([[284, 176], [222, 136], [146, 108], [100, 52]]); leg([[288, 179], [232, 150], [164, 136], [130, 86]]);
  // abdomen: long, tapered, angled down and back, black with white bands
  g.beginPath(); g.moveTo(268, 128); g.bezierCurveTo(215, 140, 150, 170, 92, 204); g.quadraticCurveTo(84, 214, 98, 222); g.bezierCurveTo(160, 206, 222, 186, 272, 172); g.closePath(); g.fillStyle = "#24262b"; g.fill(); ink(6);
  g.save(); g.clip(); g.strokeStyle = "#eef0f2"; g.lineWidth = 7; for (let k = 0; k < 7; k++) { const x = 250 - k * 24, y = 150 + k * 9; g.beginPath(); g.moveTo(x + 6, y - 26); g.lineTo(x - 6, y + 26); g.stroke(); } g.restore();
  // thorax: humped, dark, with the white lyre marking
  g.beginPath(); g.ellipse(CX, CY, 42, 36, -0.25, 0, 7); g.fillStyle = "#2f2b28"; g.fill(); ink(6);
  g.strokeStyle = "#f4f4f4"; g.lineWidth = 4; g.beginPath(); g.moveTo(292, 124); g.quadraticCurveTo(276, 146, 294, 170); g.stroke(); g.beginPath(); g.moveTo(312, 122); g.quadraticCurveTo(326, 144, 310, 168); g.stroke();
  // needle proboscis, palps, feathery antennae (from where the 3D head sits)
  g.beginPath(); g.moveTo(392, 166); g.lineTo(512, 226); ink(6); g.beginPath(); g.moveTo(392, 166); g.lineTo(512, 226); g.strokeStyle = "#4a4540"; g.lineWidth = 2.5; g.stroke();
  g.beginPath(); g.moveTo(390, 160); g.lineTo(432, 176); ink(5);
  for (const [x1, y1] of [[436, 66], [422, 58]]) { g.beginPath(); g.moveTo(378, 128); g.lineTo(x1, y1); ink(3); for (let k = 1; k < 7; k++) { const x = 378 + (x1 - 378) * k / 7, y = 128 + (y1 - 128) * k / 7; g.beginPath(); g.moveTo(x - 7, y - 3); g.lineTo(x + 7, y + 3); ink(2); } } }
const bodyT = cvTex(CW, CH, drawBody);
function cardBody(rig) { const geo = new THREE.PlaneGeometry(CW / PXM, CH / PXM); geo.translate((CW / 2 - CX) / PXM, -(CH / 2 - CY) / PXM, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: bodyT, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffffff, emissiveMap: bodyT, emissiveIntensity: 0.3 }));
  m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: bodyT, alphaTest: 0.5 }); rig.add(m); }
const cpx = (x, y) => [(x - CX) / PXM, -(y - CY) / PXM];

export function mosquito({ scale = 1, style = "cardreal" } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(scale); root.add(rig);
  const isCard = style === "card" || style === "cardreal"; let head, legs = [];
  if (isCard) { cardBody(rig); const [hx, hy] = cpx(372, 146); head = head3d({ r: style === "card" ? 0.0095 : 0.0062, color: style === "card" ? 0x9a948c : 0x2f2b28, outline: 0.1, px: 256 }); head.position.set(hx, hy, 0.001); rig.add(head); }
  else {
  // humped thorax, slender abdomen angled down and back
  const thorax = ink(new THREE.SphereGeometry(0.009, 16, 12), darkM); thorax.scale.set(1.15, 1.05, 0.95); thorax.position.set(0, 0.002, 0); rig.add(thorax);
  for (const [x, y] of [[-0.002, 0.009], [0.004, 0.0085]]) { const sp = new THREE.Mesh(new THREE.SphereGeometry(0.0018, 8, 6), new THREE.MeshStandardMaterial({ color: 0xf2f2f2 })); sp.position.set(x, y, 0.004); rig.add(sp); }
  const ab = new THREE.Group(); ab.position.set(-0.008, -0.001, 0); ab.rotation.z = 0.32; rig.add(ab);
  const abd = ink(new THREE.CylinderGeometry(0.0042, 0.0026, 0.046, 14, 1), new THREE.MeshStandardMaterial({ map: stripeT, roughness: 0.85, emissive: 0x20242c, emissiveIntensity: 0.5 }), 1.25); abd.rotation.z = Math.PI / 2; abd.position.x = -0.022; ab.add(abd);
  const tip = ink(new THREE.SphereGeometry(0.0035, 10, 8), darkM, 1.25); tip.position.x = -0.045; ab.add(tip);
  // small head: mostly eyes
  head = head3d({ r: style === "toon" ? 0.017 : 0.0085, color: 0x9a948c, outline: 0.12, px: 256 }); head.position.set(style === "toon" ? 0.02 : 0.012, style === "toon" ? 0.012 : 0.005, 0.002); rig.add(head);
  const pl = style === "toon" ? 0.05 : 0.03; const prob = ink(new THREE.CylinderGeometry(0.0007, 0.0012, pl, 6), darkM, 1.6); prob.position.set(style === "toon" ? 0.045 : 0.026, style === "toon" ? -0.006 : -0.004, 0.003); prob.rotation.z = Math.PI / 2 + 0.55; rig.add(prob);
  for (const sz of [-1, 1]) { const an = new THREE.Group(); an.position.set(0.017, 0.011, 0.003 + sz * 0.003); an.rotation.set(sz * 0.35, 0, -0.45); rig.add(an);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.0004, 0.0006, 0.016, 5), darkM); st.position.y = 0.008; an.add(st);
    for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.0003, 0.0003, 0.005, 4), darkM); f.position.set(0, 0.004 + k * 0.0025, 0); f.rotation.z = Math.PI / 2; an.add(f); } }
  // six long legs: thigh up and out, shin down; the hind pair curls up behind
  [[0.004, 0.55, 1, 0], [0.0, 0.05, 1, 0], [-0.004, -0.6, 1, 1], [0.004, 0.55, -1, 0], [0.0, 0.05, -1, 0], [-0.004, -0.6, -1, 1]].forEach(([x, sp, sz, hind]) => {
    const hip = new THREE.Group(); hip.position.set(x, -0.004, sz * 0.004); hip.rotation.set(sz * 0.45, sp * 0.7, 0); rig.add(hip);
    const ug = new THREE.Group(); ug.rotation.z = hind ? 1.9 : -0.55 - sp * 0.5; hip.add(ug); const up = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0008, 0.032, 5), legM); up.position.y = 0.016; ug.add(up);
    const kn = new THREE.Group(); kn.position.y = 0.032; ug.add(kn); const lg = new THREE.Group(); lg.rotation.z = hind ? -1.2 : 2.25; kn.add(lg); const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.0004, 0.0006, 0.04, 5), legM); lo.position.y = 0.02; lg.add(lo);
    legs.push({ ug, lg, sp, hind }); });
  }
  // narrow wings over the abdomen, and the blur fan for flight
  const wings = [-1, 1].map((sz) => { const pv = new THREE.Group(); pv.position.set(isCard ? 0.0 : -0.002, isCard ? 0.006 : 0.009, sz * 0.003); rig.add(pv);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.042, 0.009), new THREE.MeshBasicMaterial({ map: wingT, transparent: true, depthWrite: false, side: THREE.DoubleSide })); w.position.x = -0.021; pv.add(w);
    const fan = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.045), new THREE.MeshBasicMaterial({ map: fanT, transparent: true, depthWrite: false, side: THREE.DoubleSide })); fan.position.set(-0.0225, 0.0225, 0); fan.rotation.z = Math.PI / 2; fan.scale.x = -1; pv.add(fan);
    return { pv, w, fan, sz }; });
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.036, 0.039, 48), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); halo.position.set(-0.004, 0.014, 0); rig.add(halo);
  root.userData = { rig, head, legs, wings, halo, expr: null, blink: 0,
    faceCam: (cam) => { const d = new THREE.Vector3().subVectors(cam.position, root.getWorldPosition(new THREE.Vector3())); root.rotation.y = Math.atan2(d.x, d.z); } };
  setMosquito(root, { expr: "smug", t: 0 }); return root;
}
export function setMosquito(m, { expr, t = 0, flap = "blur", facing = 1, legs = 0, blink = 0, roll = 0, glow = 0 } = {}) {
  const d = m.userData; d.rig.scale.x = Math.abs(d.rig.scale.x) * facing; d.rig.rotation.z = roll;
  const ne = expr ?? d.expr, nb = blink > 0.5 ? 1 : 0; if (ne !== d.expr || nb !== d.blink) { d.expr = ne; d.blink = nb; d.head.userData.redraw(face(ne, nb)); }
  d.head.userData.face.material.emissiveIntensity = 0.12 + glow;
  d.legs.forEach((L, i) => { L.ug.rotation.z = (L.hind ? 1.9 : -0.55 - L.sp * 0.5) + legs * (i % 2 ? 0.45 : -0.35) + Math.sin(t * 6 + i) * 0.06; });
  const slow = flap === "slow", fold = flap === "fold";
  d.wings.forEach((W, i) => { const a = fold ? 0.08 : slow ? 0.9 * Math.sin(t * Math.PI * 2 * 3) : 0.7 * Math.sin(t * 61.3 + i * 0.4); W.pv.rotation.set(W.sz * (fold ? 0.12 : 0.9), 0, fold ? 0.02 : a);
    W.w.visible = fold || slow; W.fan.visible = !fold && !slow; W.fan.material.opacity = 0.75 + 0.15 * Math.sin(t * 37 + i); });
  d.halo.material.opacity = slow ? 0.35 + 0.2 * Math.sin(t * 8) : 0; d.halo.scale.setScalar(slow ? 1 + 0.1 * Math.sin(t * 6) : 1); d.halo.rotation.y = Math.PI / 2;
}
