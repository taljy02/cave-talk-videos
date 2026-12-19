// head3d.js: real 3D heads for the flat 2D characters (owner's rule, 2026-12-17: "2D bodies but 3D faces for every single character").
// A lit sphere (so it shades like a ball), a thick ink outline (inverted hull), and the face painted on the front through a front-on
// projection: the face canvas is drawn flat (centre = front of the head, edge = the head's outline), then wraps onto the sphere.
import * as THREE from "three";
const INK = 0x1b1f26;
export function head3d({ r = 0.27, color = 0xffffff, sy = 1, sx = 1, outline = 0.045, px = 512 } = {}) {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, emissive: color, emissiveIntensity: 0.12 })); shell.castShadow = true; g.add(shell);
  const hull = new THREE.Mesh(new THREE.SphereGeometry(r * (1 + outline), 40, 28), new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })); g.add(hull);
  const fg = new THREE.SphereGeometry(r * 1.004, 64, 48); const pos = fg.attributes.position, uv = fg.attributes.uv;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); if (z > 0) uv.setXY(i, 0.5 + x / (2 * r * 1.004), 0.5 + y / (2 * r * 1.004)); else uv.setXY(i, 0.001, 0.001); }
  const c = document.createElement("canvas"); c.width = c.height = px; const cx = c.getContext("2d"); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 1;
  const face = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3, roughness: 0.6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12, roughness: 0.9, depthWrite: false })); g.add(face);
  g.scale.set(sx, sy, sx); g.userData = { shell, face, hull, redraw: (fn) => { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, px, px); cx.lineCap = cx.lineJoin = "round"; fn(cx, px, px); t.needsUpdate = true; } };
  return g;
}
// extra 3D bits with the same ink outline (ears, hats, beaks)
export function inked(geo, color, outline = 0.06, mat) { const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat || new THREE.MeshStandardMaterial({ color, roughness: 0.85 })); m.castShadow = true; g.add(m);
  const h = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })); h.scale.setScalar(1 + outline); g.add(h); return g; }
