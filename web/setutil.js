// Shared helpers for the «Четыре года» sets.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, glowMat, grp, place, box, cyl, sph, torus, cone, plane, tube as _tube, STR, clamp, smooth, lerp, FONT, drawFitted, wrapFitted } from './base.js';
import { drawCast } from './cast.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const _mc = new Map();
export function std(col, rough = 0.85, metal = 0, extra) {
  const k = col + '|' + rough + '|' + metal + '|' + (extra ? JSON.stringify(extra) : '');
  if (!_mc.has(k)) _mc.set(k, new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal, ...(extra || {}) }));
  return _mc.get(k);
}
export function basic(col, extra) { return new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...(extra || {}) }); }
export function gplane(w, h, canvas, opt = {}) {
  const m = glowMat(canvas, { transparent: !!opt.transparent });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  if (opt.rotY) p.rotation.y = opt.rotY;
  if (opt.rotX) p.rotation.x = opt.rotX;
  return p;
}
export function meshPlane(w, h, canvas, opt = {}) {
  const m = new THREE.MeshStandardMaterial({ map: mkTex(canvas, { repeat: false }), roughness: opt.rough ?? 0.85, metalness: opt.metal ?? 0, side: opt.side || THREE.FrontSide, transparent: !!opt.transparent });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}
// tube() that accepts both Vector3 objects and [x,y,z] arrays
export function tube(pts, r, m, seg = 10) { return _tube(pts.map(p => Array.isArray(p) ? p : [p.x, p.y, p.z]), r, m, seg); }
export function blotch(g, w, h, col, seed, n = 40, rmax = 120, a = 0.15) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rad = 20 + r() * rmax;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, col.replace('A', (a * (0.4 + r())).toFixed(3))); gr.addColorStop(1, col.replace('A', '0'));
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}
export function speck(g, w, h, seed, n = 1500, a = 0.12) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a * r()})` : `rgba(0,0,0,${a * 1.6 * r()})`;
    const s = 1 + r() * 3; g.fillRect(r() * w, r() * h, s, s);
  }
}
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
// ---- decorative 3D flora (shared unit geometries; blossoms lie in the XY plane facing +z) ----
const _petalGeo = new THREE.SphereGeometry(1, 8, 6);
const _leafGeo = new THREE.SphereGeometry(1, 6, 4);
// one multi-petal blossom: two layered rings of flattened petals around a raised centre
export function blossom(r, col, petals = 6, center = '#f2c53d', seed = 1) {
  const b = new THREE.Group(); const rr = rng(seed * 7919 + 13);
  const pm = std(col, 0.7), pmIn = std(col, 0.52);
  for (let ring = 0; ring < 2; ring++) {
    const n = ring === 0 ? petals : Math.max(4, petals - 1);
    const rad = r * (ring === 0 ? 0.66 : 0.36), pr = r * (ring === 0 ? 0.66 : 0.50);
    for (let i = 0; i < n; i++) {
      const a = (i + ring * 0.5) / n * Math.PI * 2 + rr() * 0.22;
      const p = new THREE.Mesh(_petalGeo, ring === 0 ? pm : pmIn);
      p.position.set(Math.cos(a) * rad, Math.sin(a) * rad, r * (ring === 0 ? 0.04 : 0.16));
      p.scale.set(pr * 1.22, pr * 0.82, pr * 0.30);
      p.rotation.z = a; p.rotation.y = (ring === 0 ? 0.35 : -0.3) * Math.cos(a); p.rotation.x = (ring === 0 ? 0.35 : -0.3) * Math.sin(a);
      b.add(p);
    }
  }
  if (center) { const c = new THREE.Mesh(_petalGeo, std(center, 0.75)); c.scale.set(r * 0.34, r * 0.34, r * 0.22); c.position.z = r * 0.30; b.add(c); }
  return b;
}
// a single leaf (flattened ellipsoid)
export function leafMesh(r, col = '#3f7a3f') {
  const l = new THREE.Mesh(_leafGeo, std(col, 0.82));
  l.scale.set(r * 1.7, r * 0.55, r * 0.24);
  return l;
}
// a small bouquet sprig: n stems fanning out from the origin with blossoms + leaves
export function flowerSpray(opt = {}) {
  const { n = 7, h = 0.3, spread = 0.16, cols = ['#f6f0e2', '#e85a6a', '#f2c53d'], leafCol = '#3f7a3f', seed = 1, size = 0.05, petals = 6, stems = true } = opt;
  const g = new THREE.Group(); const rr = rng(seed * 104729 + 7);
  const sm = std(leafCol, 0.85);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + rr() * 0.9, rad = spread * (0.3 + rr() * 0.8);
    const hx = Math.cos(a) * rad, hy = h * (0.72 + rr() * 0.4), hz = Math.sin(a) * rad * 0.75;
    if (stems) {
      const len = Math.hypot(hx, hy, hz) || 0.01;
      const st = new THREE.Mesh(_petalGeo, sm);
      st.scale.set(0.007, len / 2, 0.007);
      st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(hx, hy, hz).normalize());
      st.position.set(hx / 2, hy / 2, hz / 2); g.add(st);
    }
    const col = cols[Math.floor(rr() * cols.length)];
    const bl = blossom(size * (0.8 + rr() * 0.5), col, petals, col === '#f2c53d' || col === '#ffd45a' ? '#8a4a1c' : '#f2c53d', seed * 31 + i);
    bl.position.set(hx, hy, hz); bl.rotation.set((rr() - 0.5) * 1.1, (rr() - 0.5) * 0.9, rr() * 6.28); g.add(bl);
    if (rr() > 0.2) { const lf = leafMesh(size * 0.95, leafCol); lf.position.set(hx * 0.58 + (rr() - 0.5) * 0.03, hy * 0.55, hz * 0.58 + (rr() - 0.5) * 0.03); lf.rotation.set(rr() * 1.3 - 0.65, rr() * 3, rr() * 6); g.add(lf); }
  }
  return g;
}
// a clump of grass blades (thin bent cones) — cheap 3D greenery for the cemetery and window boxes
export function grassClump(n = 9, h = 0.22, col = '#3f6a3a', seed = 1, spread = 0.07) {
  const g = new THREE.Group(); const rr = rng(seed * 15485863 + 3);
  const cols = [col, '#4a7a40', '#355c32', '#5a8a48'];
  for (let i = 0; i < n; i++) {
    const hh = h * (0.6 + rr() * 0.7), blade = new THREE.Mesh(new THREE.ConeGeometry(0.012 + rr() * 0.006, hh, 4), std(cols[Math.floor(rr() * cols.length)], 0.88));
    const a = rr() * Math.PI * 2, rr2 = rr() * spread;
    blade.position.set(Math.cos(a) * rr2, hh * 0.48, Math.sin(a) * rr2);
    blade.rotation.set((rr() - 0.5) * 0.7, rr() * 3, (rr() - 0.5) * 0.7);
    g.add(blade);
  }
  return g;
}
// framed picture / photograph (frame box + textured front plane, optional mat)
export function pictureFrame(w, h, canvas, opt = {}) {
  const { fw = 0.035, col = '#4a3424', rough = 0.55, texW = w, texH = h } = opt;
  const g = new THREE.Group();
  const fr = box(texW + fw * 2, texH + fw * 2, 0.024, std(col, rough, 0.1)); g.add(fr);
  const pic = meshPlane(texW, texH, canvas, { rough: 0.6 }); pic.position.z = 0.014; g.add(pic);
  return g;
}
// drinking glass / bottle helpers (transparent glossy glass, PBR env reflections)
export function glassMat(col = '#dcecf2', op = 0.38, rough = 0.04, metal = 0.15) {
  return std(col, rough, metal, { transparent: true, opacity: op, envMapIntensity: 1.6 });
}
// tall faceted tumbler with tea/liquid inside
export function tumbler(opt = {}) {
  const { r = 0.04, h = 0.14, liquid = '#b8742e', fill = 0.62 } = opt;
  const g = new THREE.Group();
  const outer = cyl(r, r * 0.72, h, 14, glassMat('#e2f0f4', 0.34, 0.03, 0.2)); outer.position.y = h / 2; g.add(outer);
  if (liquid && fill > 0) { const lq = cyl(r * 0.9, r * 0.66, h * fill, 12, std(liquid, 0.15, 0.0, { transparent: true, opacity: 0.85 })); lq.position.y = h * fill / 2 + 0.012; g.add(lq); }
  const base = cyl(r * 0.74, r * 0.68, 0.012, 12, glassMat('#cfe2e8', 0.55, 0.05, 0.3)); base.position.y = 0.006; g.add(base);
  return g;
}
// glass bottle (wine / lemonade / medicine) with neck, cap and optional label canvas
export function glassBottle(opt = {}) {
  const { r = 0.05, bodyH = 0.2, neckR = 0.02, neckH = 0.1, col = '#1f4a34', op = 0.9, capCol = '#c9a24a', label = null, rough = 0.08, metal = 0.15 } = opt;
  const g = new THREE.Group(); const gm = std(col, rough, metal, { transparent: op < 1, opacity: op, envMapIntensity: 1.5 });
  const b = cyl(r, r * 1.06, bodyH, 18, gm); b.position.y = bodyH / 2; g.add(b);
  const sh = cyl(neckR, r, bodyH * 0.36, 18, gm); sh.position.y = bodyH + bodyH * 0.18; g.add(sh);
  const nk = cyl(neckR, neckR, neckH, 14, gm); nk.position.y = bodyH + bodyH * 0.36 + neckH / 2 - 0.01; g.add(nk);
  if (capCol) { const cp = cyl(neckR * 1.15, neckR * 1.15, 0.024, 14, std(capCol, 0.3, 0.8)); cp.position.y = bodyH + bodyH * 0.36 + neckH + 0.004; g.add(cp); }
  if (label) { const lm = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.012, r * 1.07, bodyH * 0.62, 18, 1, true, -0.85, 1.7), new THREE.MeshStandardMaterial({ map: mkTex(label, { repeat: false }), roughness: 0.8 })); lm.position.y = bodyH * 0.46; g.add(lm); }
  return g;
}

// pi-shaped dynamic canvas texture wrapper
export function dynTex(w, h, draw) {
  const [c, g] = cvs(w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  let last = '';
  const update = (...a) => { const key = a.join('|'); if (key === last) return; last = key; g.clearRect(0, 0, w, h); draw(g, w, h, ...a); tex.needsUpdate = true; };
  return { c, g, tex, mat, update };
}
// simple picture / portrait of a cast member rendered with the same doodle renderer
export function portraitCanvas(who, w, h, bg = '#e8dcc4', expr = 'smile', opt = {}) {
  const [c, g] = cvs(w, h);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.save();
  // vignette rings behind the head
  const gr = g.createRadialGradient(w / 2, h * 0.42, w * 0.05, w / 2, h * 0.42, w * 0.62);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.restore();
  // draw the cast card into an offscreen canvas, crop the head (local 900x1000 coords: head centre 450,230)
  const [cv2, g2] = cvs(900, 1000);
  drawCast(g2, who, { pose: 'hang', expr, look: 0, blink: false, lean: 0, tilt: 0 }, 0);
  const cropX = 230, cropY = 50, cropW = 440, cropH = 440;
  const s = Math.min(w / cropW, h / cropH) * (opt.zoom || 1.06);
  g.drawImage(cv2, cropX, cropY, cropW, cropH, (w - cropW * s) / 2, (h - cropH * s) / 2 + (opt.dy || 0), cropW * s, cropH * s);
  if (opt.sepia) {
    g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,0.85)'; g.fillRect(0, 0, w, h); g.restore();
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(90,74,56,1)'; g.fillRect(0, 0, w, h); g.restore();
    g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(40,32,20,0.55)'; g.fillRect(0, 0, w, h); g.restore();
  }
  return c;
}
export { THREE, cvs, mkTex, rng, canvasMat, glowMat, grp, place, box, cyl, sph, torus, cone, plane, STR, clamp, smooth, lerp, FONT, drawFitted, wrapFitted };
