// «2196» engine base: deterministic RNG, canvas textures, PBR material builder, crisp text labels
// with overflow tracking (no label may clip or overflow its plate), and geometry helpers.
import * as THREE from './lib/three.module.js';

export const rng = (seed) => { let s = (seed >>> 0) || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const smoother = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const FONT = (px, w = 900) => `${w} ${px}px Montserrat, "Arial Black", "DejaVu Sans", sans-serif`;

export const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

export function mkTex(canvas, opt = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = opt.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (opt.repeat) { t.wrapS = t.wrapT = opt.repeat === true ? THREE.RepeatWrapping : opt.repeat; t.repeat.set(opt.rx || 1, opt.ry || 1); }
  t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

// Every piece of written text in the world goes through fitText so it can never clip its plate.
// window.__TEXTFITS__ collects one record per text: {text, px, avail, width, ok}.
if (typeof window !== 'undefined') window.__TEXTFITS__ = window.__TEXTFITS__ || [];
export function fitText(g, text, maxW, px, opt = {}) {
  const weight = opt.weight || 900, maxPx = opt.maxPx || px, minPx = opt.minPx || Math.max(8, px * 0.45);
  let p = px;
  for (; p > minPx; p -= 1) { g.font = FONT(p, weight); if (g.measureText(text).width <= maxW) break; }
  const w = g.measureText(text).width;
  if (typeof window !== 'undefined' && (window.__TRACK_TEXTS__)) window.__TEXTFITS__.push({ text, px: Math.round(p * 10) / 10, req: px, avail: Math.round(maxW), w: Math.round(w), ok: p >= minPx && w <= maxW + 0.5, scale: opt.scale || 1 });
  return p;
}
// Draw one line centred/left at (x, y) fitted to maxW; returns the px used.
export function drawFitted(g, text, x, y, maxW, px, opt = {}) {
  const used = fitText(g, text, maxW, px, opt);
  g.font = FONT(used, opt.weight || 900);
  g.textAlign = opt.align || 'center'; g.textBaseline = opt.baseline || 'middle';
  if (opt.stroke) { g.lineJoin = 'round'; g.lineWidth = opt.stroke; g.strokeStyle = opt.strokeColor || '#000'; g.strokeText(text, x, y); }
  g.fillStyle = opt.color || '#fff'; g.fillText(text, x, y);
  return used;
}
// Wrap words into lines that fit maxW at font px (returns {lines, px}).
export function wrapFitted(g, text, maxW, px, opt = {}) {
  const weight = opt.weight || 900, maxLines = opt.maxLines || 4;
  const paras = String(text).split('\n');
  for (let p = px; p >= Math.max(8, px * 0.4); p -= 1) {
    g.font = FONT(p, weight);
    const lines = []; let ok = true;
    for (const para of paras) {
      const words = para.split(' '); let cur = '';
      for (const wd of words) {
        const trial = cur ? cur + ' ' + wd : wd;
        if (g.measureText(trial).width <= maxW) cur = trial;
        else { if (cur) lines.push(cur); cur = wd; if (g.measureText(wd).width > maxW) ok = false; }
      }
      if (cur) lines.push(cur);
    }
    if (ok && lines.length <= maxLines) {
      if (typeof window !== 'undefined' && (window.__TRACK_TEXTS__)) window.__TEXTFITS__.push({ text, px: p, req: px, avail: Math.round(maxW), lines: lines.length, ok: true, wrap: true, scale: opt.scale || 1 });
      return { lines, px: p };
    }
  }
  g.font = FONT(px, weight);
  const lines = [text]; if (typeof window !== 'undefined' && window.__TRACK_TEXTS__) window.__TEXTFITS__.push({ text, px, req: px, avail: Math.round(maxW), ok: false, wrap: true, scale: opt.scale || 1 });
  return { lines, px };
}

// ---------- PBR maps derived from a painted albedo (normal + roughness) ----------
// Height = luminance of the painted canvas; a Sobel filter turns it into a tangent-space normal map
// (brick mortar sinks, panel seams groove, wood grain and card creases catch the key light), and a
// quiet luminance-driven roughness map breaks up specular response so surfaces stop looking flat.
const _nrmCache = new Map();
export function deriveNormalCanvas(src, strength = 2.2) {
  const w = src.width, h = src.height;
  const sd = src.getContext('2d').getImageData(0, 0, w, h).data;
  const L = new Float32Array(w * h);
  for (let i = 0, j = 0; i < L.length; i++, j += 4) L[i] = (0.299 * sd[j] + 0.587 * sd[j + 1] + 0.114 * sd[j + 2]) / 255;
  const [oc, og] = cvs(w, h); const od = og.createImageData(w, h); const o = od.data;
  const at = (x, y) => L[((y + h) % h) * w + ((x + w) % w)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
    const dy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
    let nx = -dx * strength, ny = dy * strength, nz = 1;
    const il = 1 / Math.hypot(nx, ny, nz); nx *= il; ny *= il; nz *= il;
    const j = (y * w + x) * 4;
    o[j] = Math.round((nx * 0.5 + 0.5) * 255); o[j + 1] = Math.round((ny * 0.5 + 0.5) * 255); o[j + 2] = Math.round((nz * 0.5 + 0.5) * 255); o[j + 3] = 255;
  }
  og.putImageData(od, 0, 0); return oc;
}
export function deriveRoughCanvas(src, bias = 0.82, contrast = 0.55) {
  const w = src.width, h = src.height;
  const sd = src.getContext('2d').getImageData(0, 0, w, h).data;
  const [oc, og] = cvs(w, h); const od = og.createImageData(w, h); const o = od.data;
  let seed = 1234567;
  for (let i = 0, j = 0; i < w * h; i++, j += 4) {
    const l = (0.299 * sd[j] + 0.587 * sd[j + 1] + 0.114 * sd[j + 2]) / 255;
    seed = (seed * 1664525 + 1013904223) >>> 0; const n = (seed / 4294967296 - 0.5) * 0.10;
    const v = Math.min(1, Math.max(0.35, bias + (0.5 - l) * contrast + n));
    const g = Math.round(v * 255); o[j] = g; o[j + 1] = g; o[j + 2] = g; o[j + 3] = 255;
  }
  og.putImageData(od, 0, 0); return oc;
}

// ---------- PBR textured material from a painter (albedo + derived normal/roughness) ----------
const _texCache = new Map();
export function canvasMat(key, w, h, painter, opt = {}) {
  if (_texCache.has(key)) return _texCache.get(key);
  const [c, g] = cvs(w, h); painter(g, w, h);
  const wrap = opt.repeat !== false ? THREE.RepeatWrapping : false;
  const map = mkTex(c, { repeat: wrap });
  if (opt.rx || opt.ry) map.repeat.set(opt.rx || 1, opt.ry || 1);
  const matOpt = { map, roughness: opt.roughness ?? 0.8, metalness: opt.metalness ?? 0.0, ...(opt.extra || {}) };
  if (opt.pbr !== false) {
    const ns = opt.normalStrength ?? 2.2;
    if (ns > 0) {
      const nk = 'N|' + key + '|' + ns;
      let nc = _nrmCache.get(nk); if (!nc) { nc = deriveNormalCanvas(c, ns); _nrmCache.set(nk, nc); }
      const nm = mkTex(nc, { repeat: wrap, srgb: false });
      if (opt.rx || opt.ry) nm.repeat.set(opt.rx || 1, opt.ry || 1);
      matOpt.normalMap = nm; matOpt.normalScale = new THREE.Vector2(opt.normalScale ?? 0.9, opt.normalScale ?? 0.9);
    }
    if (opt.roughMap !== false) {
      const rk = 'R|' + key + '|' + (opt.roughBias ?? 0.82) + '|' + (opt.roughContrast ?? 0.55);
      let rc = _nrmCache.get(rk); if (!rc) { rc = deriveRoughCanvas(c, opt.roughBias ?? 0.82, opt.roughContrast ?? 0.55); _nrmCache.set(rk, rc); }
      const rm = mkTex(rc, { repeat: wrap, srgb: false });
      if (opt.rx || opt.ry) rm.repeat.set(opt.rx || 1, opt.ry || 1);
      matOpt.roughnessMap = rm;
    }
  }
  if (opt.emissive) { matOpt.emissive = new THREE.Color(opt.emissive); matOpt.emissiveIntensity = opt.emissiveIntensity ?? 1; if (opt.emissiveMap) matOpt.emissiveMap = map; }
  if (opt.transparent) { matOpt.transparent = true; }
  if (opt.side) matOpt.side = opt.side;
  const m = new THREE.MeshStandardMaterial(matOpt);
  m.envMapIntensity = opt.env ?? (opt.metalness >= 0.4 ? 0.9 : 0.5);
  _texCache.set(key, m); return m;
}
// Unlit bright sign material (neon / LED / screens): still crisp, punchy colour.
export function glowMat(canvas, opt = {}) {
  const map = mkTex(canvas, { repeat: false });
  const m = new THREE.MeshBasicMaterial({ map, transparent: !!opt.transparent, side: opt.side || THREE.FrontSide, toneMapped: false });
  if (opt.opacity !== undefined) m.opacity = opt.opacity;
  return m;
}

// ---------- geometry helpers ----------
export const grp = (...ch) => { const g = new THREE.Group(); ch.forEach(c => c && g.add(c)); return g; };
export const place = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const box = (w, h, d, m, bevel = 0) => {
  if (bevel > 0) {
    // chamfered look: slightly inset top box over a base = fake bevel without extra geometry
    const g = new THREE.Group();
    const a = new THREE.Mesh(new THREE.BoxGeometry(w, h - bevel * 0.6, d), m); a.castShadow = a.receiveShadow = true;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w - bevel, h * 0.6 + bevel * 0.3, d - bevel), m); b.position.y = h * 0.2 - bevel * 0.15; b.castShadow = b.receiveShadow = true;
    g.add(a, b); return g;
  }
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
};
export const cyl = (rt, rb, h, seg = 20, m, open = false) => { const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
export const sph = (r, ws = 20, hs = 14, m) => { const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
export const torus = (r, tube, m, rs = 10, ts = 26, arc = Math.PI * 2) => { const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, tube, rs, ts, arc), m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
export const cone = (r, h, seg = 20, m, open = false) => { const mesh = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg, 1, open), m); mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
export const plane = (w, h, m, sx = 1, sy = 1) => { const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h, sx, sy), m); mesh.receiveShadow = true; return mesh; };
export const tube = (pts, r, m, seg = 10) => {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 6, false), m); mesh.castShadow = true; return mesh;
};
export const STR = (r = 0.02, rows = 12) => {
  // straight pipe helper between two points
  return (a, b, m, rad = r) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const len = A.distanceTo(B);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, rows), m);
    mesh.position.copy(A).add(B).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    mesh.castShadow = true; return mesh;
  };
};
