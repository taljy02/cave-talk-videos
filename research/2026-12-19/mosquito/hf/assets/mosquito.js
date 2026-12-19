// mosquito.js: the owner's mosquito ("she"): oversized just enough to read on a phone, long needle proboscis, translucent blurred wings,
// thin striped legs, a 3D head (owner's rule: 3D faces on every character) with smug half-lidded eyes that switch to a manic stare when she attacks.
// API: mosquito({scale}) -> Group (body along +x, head turned to camera); setMosquito(m, {expr, t, flap, facing, legs, glow}); m.userData.faceCam(cam)
// expr: smug | manic | happy | wow | target (red bullseye eyes) | dizzy. flap: "blur" (normal flight) | "slow" (slow motion) | "fold" (wings back, diving).
import * as THREE from "three";
import { head3d, inked } from "./head3d.js";
const INK = "#1b1f26";
const cvTex = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1; return t; };
const stripeT = cvTex(128, 32, (g, w, h) => { g.fillStyle = "#3a3d44"; g.fillRect(0, 0, w, h); g.fillStyle = "#eef0f2"; for (let x = 6; x < w; x += 22) g.fillRect(x, 0, 7, h); });
const legT = cvTex(16, 128, (g, w, h) => { g.fillStyle = "#24262b"; g.fillRect(0, 0, w, h); g.fillStyle = "#f2f2f2"; for (let y = 10; y < h; y += 26) g.fillRect(0, y, w, 8); });
const wingT = cvTex(128, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "rgba(190,230,255,0.55)"); gr.addColorStop(0.5, "rgba(240,200,255,0.45)"); gr.addColorStop(1, "rgba(200,255,230,0.5)"); g.fillStyle = gr;
  g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 3, h / 2 - 6, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(30,40,60,0.75)"; g.lineWidth = 3; g.stroke(); g.lineWidth = 1.5; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(6, h / 2); g.quadraticCurveTo(w * 0.5, h / 2 + (k - 2.5) * 9, w - 8, h / 2 + (k - 2.5) * 5); g.stroke(); } });
// motion-blur fan: what a wing beating hundreds of times a second looks like on camera
const fanT = cvTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(0, h, 4, 0, h, w); gr.addColorStop(0, "rgba(220,235,255,0.0)"); gr.addColorStop(0.25, "rgba(220,235,255,0.45)"); gr.addColorStop(0.9, "rgba(230,220,255,0.35)"); gr.addColorStop(1, "rgba(230,220,255,0)"); g.fillStyle = gr;
  g.beginPath(); g.moveTo(0, h); g.arc(0, h, w, -Math.PI / 2, 0); g.closePath(); g.fill(); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(0, h, w * k / 4, -Math.PI / 2, 0); g.stroke(); } });

function face(expr, blink) { return (g, W) => { const s = W / 512, cx = W / 2, cy = W / 2;
  for (const sx of [-1, 1]) { const ex = cx + sx * 92 * s, ey = cy - 20 * s;
    if (expr === "happy" || blink) { g.beginPath(); g.arc(ex, ey + 10 * s, 46 * s, Math.PI * 1.15, Math.PI * 1.85); g.strokeStyle = INK; g.lineWidth = 16 * s; g.stroke(); continue; }
    if (expr === "dizzy") { g.strokeStyle = INK; g.lineWidth = 14 * s; g.beginPath(); for (let a = 0; a < 12; a += 0.2) g.lineTo(ex + Math.cos(a) * a * 4 * s, ey + Math.sin(a) * a * 4 * s); g.stroke(); continue; }
    g.beginPath(); g.ellipse(ex, ey, 78 * s, 86 * s, 0, 0, 7); g.fillStyle = expr === "target" ? "#ff3a2e" : "#ffffff"; g.fill(); g.strokeStyle = INK; g.lineWidth = 14 * s; g.stroke();
    if (expr === "target") { for (const [r, c] of [[56, "#ffffff"], [36, "#ff3a2e"], [16, "#ffffff"]]) { g.beginPath(); g.arc(ex, ey, r * s, 0, 7); g.fillStyle = c; g.fill(); } continue; }
    const pr = expr === "manic" ? 18 : expr === "wow" ? 30 : 34, px = ex + (expr === "smug" ? sx * -6 : 0) * s;
    g.beginPath(); g.arc(px, ey + 8 * s, pr * s, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(px - 10 * s, ey - 4 * s, 9 * s, 0, 7); g.fillStyle = "#fff"; g.fill();
    if (expr === "smug") { g.fillStyle = "#3a3d44"; g.beginPath(); g.moveTo(ex - 84 * s, ey - 95 * s); g.lineTo(ex + 84 * s, ey - 95 * s); g.lineTo(ex + 84 * s, ey - 8 * s + sx * 6 * s); g.lineTo(ex - 84 * s, ey - 8 * s - sx * 6 * s); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(ex - 80 * s, ey - 8 * s - sx * 6 * s); g.lineTo(ex + 80 * s, ey - 8 * s + sx * 6 * s); g.strokeStyle = INK; g.lineWidth = 14 * s; g.stroke(); }
    if (expr === "manic") { g.beginPath(); g.moveTo(ex - 70 * s, ey - 120 * s - sx * 20 * s); g.lineTo(ex + 70 * s, ey - 100 * s + sx * 20 * s); g.strokeStyle = INK; g.lineWidth = 20 * s; g.stroke(); } }
  // tiny mouth under the proboscis root
  g.strokeStyle = INK; g.lineWidth = 12 * s; g.beginPath();
  if (expr === "smug" || expr === "happy") { g.moveTo(cx - 40 * s, cy + 110 * s); g.quadraticCurveTo(cx + 10 * s, cy + 140 * s, cx + 50 * s, cy + 96 * s); }
  else if (expr === "wow" || expr === "target") { g.ellipse(cx, cy + 122 * s, 18 * s, 22 * s, 0, 0, 7); }
  else { g.moveTo(cx - 34 * s, cy + 120 * s); g.lineTo(cx + 34 * s, cy + 112 * s); }
  g.stroke(); }; }

export function mosquito({ scale = 1 } = {}) {
  const root = new THREE.Group(), rig = new THREE.Group(); rig.scale.setScalar(scale); root.add(rig);
  const ab = new THREE.Group(); ab.position.set(-0.055, 0.004, 0); ab.rotation.z = 0.18; rig.add(ab);
  const abM = new THREE.MeshStandardMaterial({ map: stripeT, roughness: 0.9 }); const abd = inked(new THREE.SphereGeometry(0.03, 20, 14), 0, 0.08, abM); abd.scale.set(2.4, 0.62, 0.62); ab.add(abd);
  const thorax = inked(new THREE.SphereGeometry(0.026, 20, 14), 0x4a4440, 0.08); thorax.position.set(0.005, 0.008, 0); rig.add(thorax);
  for (const [x, y] of [[0.0, 0.03], [0.014, 0.028]]) { const sp = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 6), new THREE.MeshStandardMaterial({ color: 0xf2f2f2 })); sp.position.set(x, y, 0.012); rig.add(sp); }
  const head = head3d({ r: 0.026, color: 0x55504c, outline: 0.09, px: 512 }); head.position.set(0.038, 0.016, 0.004); rig.add(head);
  const prob = inked(new THREE.CylinderGeometry(0.0018, 0.0028, 0.075, 6), 0x2a2622, 0.2); prob.position.set(0.07, -0.004, 0.016); prob.rotation.z = Math.PI / 2 + 0.55; rig.add(prob);
  for (const sx of [-1, 1]) { const an = new THREE.Group(); an.position.set(0.045, 0.035, 0.012 + sx * 0.01); an.rotation.set(sx * 0.3, 0, -0.6); rig.add(an);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0015, 0.04, 5), new THREE.MeshStandardMaterial({ color: 0x2a2622 })); st.position.y = 0.02; an.add(st);
    for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.012, 4), st.material); f.position.set(0, 0.01 + k * 0.008, 0); f.rotation.z = Math.PI / 2; an.add(f); } }
  // six long striped legs, two segments each
  const legM = new THREE.MeshStandardMaterial({ map: legT, roughness: 0.6 }); const legs = [];
  [[-0.008, 0.6, 1], [0.004, 0.1, 1], [0.016, -0.5, 1], [-0.008, 0.6, -1], [0.004, 0.1, -1], [0.016, -0.5, -1]].forEach(([x, sp, sz], i) => {
    const hip = new THREE.Group(); hip.position.set(x, -0.006, sz * 0.012); hip.rotation.set(sz * 0.5, sp * 0.6, 0); rig.add(hip);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.002, 0.07, 5), legM); up.position.y = 0.035; const ug = new THREE.Group(); ug.rotation.z = -0.9 - sp * 0.6; ug.add(up); hip.add(ug);
    const kn = new THREE.Group(); kn.position.y = 0.07; ug.add(kn); const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0016, 0.085, 5), legM); lo.position.y = 0.0425; const lg = new THREE.Group(); lg.rotation.z = 2.4; lg.add(lo); kn.add(lg);
    legs.push({ ug, lg, sp }); });
  // wings: a sharp wing (slow motion / folded) and a blur fan (normal flight)
  const wings = [-1, 1].map((sz) => { const pv = new THREE.Group(); pv.position.set(0.0, 0.03, sz * 0.008); rig.add(pv);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.03), new THREE.MeshBasicMaterial({ map: wingT, transparent: true, depthWrite: false, side: THREE.DoubleSide })); w.position.x = -0.05; pv.add(w);
    const fan = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.11), new THREE.MeshBasicMaterial({ map: fanT, transparent: true, depthWrite: false, side: THREE.DoubleSide })); fan.position.set(-0.055, 0.055, 0); fan.rotation.z = Math.PI / 2; fan.scale.x = -1; pv.add(fan);
    return { pv, w, fan, sz }; });
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.09, 0.1, 48), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); halo.position.set(-0.01, 0.04, 0); rig.add(halo);
  root.userData = { rig, head, legs, wings, halo, expr: null, blink: 0,
    faceCam: (cam) => { const d = new THREE.Vector3().subVectors(cam.position, root.getWorldPosition(new THREE.Vector3())); root.rotation.y = Math.atan2(d.x, d.z); } };
  setMosquito(root, { expr: "smug", t: 0 }); return root;
}
export function setMosquito(m, { expr, t = 0, flap = "blur", facing = 1, legs = 0, blink = 0, roll = 0, glow = 0 } = {}) {
  const d = m.userData; d.rig.scale.x = Math.abs(d.rig.scale.x) * facing; d.rig.rotation.z = roll;
  const ne = expr ?? d.expr, nb = blink > 0.5 ? 1 : 0; if (ne !== d.expr || nb !== d.blink) { d.expr = ne; d.blink = nb; d.head.userData.redraw(face(ne, nb)); }
  d.head.userData.face.material.emissiveIntensity = 0.12 + glow;
  d.legs.forEach((L, i) => { L.ug.rotation.z = -0.9 - L.sp * 0.6 + legs * (i % 2 ? 0.5 : -0.4) + Math.sin(t * 7 + i) * 0.05; });
  const slow = flap === "slow", fold = flap === "fold";
  d.wings.forEach((W, i) => { const a = fold ? 0.15 : slow ? 0.9 * Math.sin(t * Math.PI * 2 * 3) : 0.7 * Math.sin(t * 61.3 + i * 0.4); W.pv.rotation.set(W.sz * (fold ? 0.25 : 0.9), 0, fold ? 0.05 : a);
    W.w.visible = fold || slow; W.fan.visible = !fold && !slow; W.fan.material.opacity = 0.85 + 0.15 * Math.sin(t * 37 + i); });
  d.halo.material.opacity = slow ? 0.35 + 0.2 * Math.sin(t * 8) : 0; d.halo.scale.setScalar(slow ? 1 + 0.1 * Math.sin(t * 6) : 1); d.halo.rotation.y = Math.PI / 2;
}
