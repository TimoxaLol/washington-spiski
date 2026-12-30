// Reusable, richly-modelled 18th-century props for the Washington sets.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, clamp, FONT } from './base.js';
import { std, basic, gplane, grp, box, cyl, sph, torus, cone, plane, STR } from './setutil.js';

const M = {
  brass: () => std('#b8862c', 0.3, 0.88),
  iron: () => std('#22242a', 0.42, 0.82),
  wax: () => std('#f2e8d0', 0.62),
  glassG: () => std('#1f4a2a', 0.08, 0.25, { envMapIntensity: 1.4, transparent: true, opacity: 0.88 }),
  glassB: () => std('#4a2a14', 0.08, 0.25, { envMapIntensity: 1.4, transparent: true, opacity: 0.9 }),
  clear: () => std('#cfe2e8', 0.05, 0.1, { envMapIntensity: 1.6, transparent: true, opacity: 0.42 }),
  pewter: () => std('#8a8e96', 0.34, 0.75),
  wood: () => std('#5a3a22', 0.62),
  dark: () => std('#2c1c12', 0.6),
};

// A single burning candle; returns { grp, flames:[mesh...] } — the caller animates flames.
export function candle(x, y, z, h = 0.2, r = 0.028, opt = {}) {
  const g = grp();
  const c = cyl(r, r * 1.08, h, 10, M.wax()); c.position.y = h / 2; g.add(c);
  // wax drips
  for (let i = 0; i < 3; i++) { const d = sph(r * 0.42, 6, 5, M.wax()); d.position.set(Math.cos(i * 2.1) * r, h * (0.55 + i * 0.14), Math.sin(i * 2.1) * r); g.add(d); }
  const fl = grp();
  const f1 = cone(r * 0.95, r * 3.4, 7, basic(opt.flame || '#ffb84a')); f1.position.y = r * 1.7; fl.add(f1);
  const f2 = cone(r * 0.5, r * 1.9, 6, basic('#fff3c8')); f2.position.y = r * 1.1; fl.add(f2);
  fl.position.y = h; g.add(fl);
  g.position.set(x, y, z);
  return { grp: g, flame: fl, baseY: y + h };
}
// Brass single candlestick with burning candle (returns object with .flame)
export function candlestick(x, y, z, opt = {}) {
  const g = grp();
  const base = cyl(0.075, 0.095, 0.028, 14, M.brass()); base.position.y = 0.014; g.add(base);
  const kn = sph(0.042, 10, 8, M.brass()); kn.position.y = 0.07; kn.scale.y = 0.8; g.add(kn);
  const stem = cyl(0.02, 0.028, 0.15, 10, M.brass()); stem.position.y = 0.15; g.add(stem);
  const cup = cyl(0.052, 0.036, 0.035, 12, M.brass()); cup.position.y = 0.24; g.add(cup);
  const c = candle(0, 0.25, 0, opt.h || 0.22, 0.03, opt); g.add(c.grp);
  g.position.set(x, y, z);
  return { grp: g, flame: c.flame, lightY: y + 0.25 + (opt.h || 0.22) };
}
// Multi-arm brass candelabra with burning candles; returns { grp, flames }
export function candelabra(x, y, z, arms = 3, opt = {}) {
  const g = grp(), flames = [];
  const base = cyl(0.1, 0.14, 0.035, 16, M.brass()); base.position.y = 0.018; g.add(base);
  const kn = sph(0.06, 10, 8, M.brass()); kn.position.y = 0.1; kn.scale.y = 0.85; g.add(kn);
  const stem = cyl(0.026, 0.036, 0.3, 12, M.brass()); stem.position.y = 0.25; g.add(stem);
  const hub = sph(0.055, 10, 8, M.brass()); hub.position.y = 0.4; g.add(hub);
  const pts = arms === 5 ? [[-0.38, 0.44], [-0.2, 0.5], [0, 0.56], [0.2, 0.5], [0.38, 0.44]] : arms === 3 ? [[-0.26, 0.46], [0, 0.58], [0.26, 0.46]] : [[0, 0.56]];
  for (const [dx, dy] of pts) {
    if (dx !== 0) {
      const a = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.4, 0), new THREE.Vector3(dx * 0.45, dy - 0.16, 0.02), new THREE.Vector3(dx, dy, 0));
      const tubeM = new THREE.Mesh(new THREE.TubeGeometry(a, 10, 0.015, 6, false), M.brass()); g.add(tubeM);
      const kn2 = sph(0.026, 8, 6, M.brass()); kn2.position.set(dx * 0.7, dy - 0.07, 0.01); g.add(kn2);
    }
    const cup = cyl(0.048, 0.024, 0.045, 12, M.brass()); cup.position.set(dx, dy + 0.02, 0); g.add(cup);
    const ch = (opt.h || 0.2) * (0.85 + 0.3 * Math.abs(Math.sin(dx * 9 + 1)));
    const c = candle(dx, dy + 0.045, 0, ch, 0.026, opt); g.add(c.grp); flames.push(c.flame);
  }
  g.position.set(x, y, z);
  return { grp: g, flames };
}
// Iron/glass lantern with glowing core (returns { grp, flame, glow })
export function lanternProp(x, y, z, opt = {}) {
  const g = grp(); const s = opt.scale || 1;
  const base = cyl(0.085 * s, 0.098 * s, 0.045 * s, 12, M.iron()); base.position.y = 0.022 * s; g.add(base);
  const top = cone(0.105 * s, 0.09 * s, 12, M.iron()); top.position.y = 0.285 * s; g.add(top);
  const ring = torus(0.035 * s, 0.008 * s, M.iron(), 6, 12); ring.position.y = 0.35 * s; g.add(ring);
  for (let i = 0; i < 4; i++) { const post = box(0.012 * s, 0.2 * s, 0.012 * s, M.iron()); post.position.set(Math.cos(i * Math.PI / 2) * 0.074 * s, 0.14 * s, Math.sin(i * Math.PI / 2) * 0.074 * s); g.add(post); }
  const core = sph(0.045 * s, 10, 8, basic(opt.color || '#ffd27a')); core.position.y = 0.14 * s; g.add(core);
  const glowM = new THREE.MeshBasicMaterial({ color: opt.glow || '#ffb45a', transparent: true, opacity: 0.26, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.62 * s, 0.62 * s), glowM); glow.position.y = 0.15 * s; g.add(glow);
  g.position.set(x, y, z);
  return { grp: g, core, glow };
}
// Tavern mug: pewter/wood cylinder + handle + foam
export function mug(x, y, z, opt = {}) {
  const g = grp(); const r = opt.r || 0.06, h = opt.h || 0.15;
  const body = cyl(r, r * 0.92, h, 14, opt.metal ? M.pewter() : std(opt.color || '#6a4a2c', 0.6)); body.position.y = h / 2; g.add(body);
  for (const yy of [h * 0.2, h * 0.8]) { const band = torus(r * 0.98, 0.008, M.brass(), 6, 16); band.rotation.x = Math.PI / 2; band.position.y = yy; g.add(band); }
  const handle = torus(r * 0.52, 0.014, opt.metal ? M.pewter() : std(opt.color || '#6a4a2c', 0.6), 7, 14, Math.PI * 1.2); handle.position.set(r + r * 0.32, h * 0.52, 0); handle.rotation.z = -Math.PI * 0.6; g.add(handle);
  if (opt.foam !== false) { const f = sph(r * 0.96, 12, 8, std('#f6eedc', 0.9)); f.position.y = h + 0.008; f.scale.y = 0.35; g.add(f); }
  g.position.set(x, y, z); g.rotation.y = opt.ry || 0; return g;
}
// Bottle / decanter
export function bottle(x, y, z, opt = {}) {
  const g = grp(); const s = opt.scale || 1;
  const mat = opt.clear ? M.clear() : (opt.color === 'green' ? M.glassG() : opt.color === 'clear' ? M.clear() : M.glassB());
  const body = cyl(0.062 * s, 0.07 * s, 0.24 * s, 14, mat); body.position.y = 0.12 * s; g.add(body);
  const sh = sph(0.063 * s, 12, 8, mat); sh.position.y = 0.24 * s; sh.scale.y = 0.72; g.add(sh);
  const neck = cyl(0.022 * s, 0.034 * s, 0.13 * s, 10, mat); neck.position.y = 0.34 * s; g.add(neck);
  const lip = torus(0.026 * s, 0.009 * s, mat, 6, 12); lip.rotation.x = Math.PI / 2; lip.position.y = 0.41 * s; g.add(lip);
  if (opt.cork !== false) { const cork = cyl(0.02 * s, 0.024 * s, 0.045 * s, 8, std('#b89464', 0.85)); cork.position.y = 0.43 * s; g.add(cork); }
  const label = box(0.075 * s, 0.09 * s, 0.004, std(opt.label || '#e8dcc0', 0.85)); label.position.set(0, 0.13 * s, 0.068 * s); g.add(label);
  g.position.set(x, y, z); return g;
}
// Flat pewter plate with food (opt.food: 'chicken' | 'bread' | 'none')
export function plate(x, y, z, opt = {}) {
  const g = grp(); const s = opt.scale || 1;
  const p = cyl(0.16 * s, 0.12 * s, 0.02 * s, 20, M.pewter()); p.position.y = 0.012 * s; g.add(p);
  const rim = torus(0.155 * s, 0.011 * s, M.pewter(), 6, 22); rim.rotation.x = Math.PI / 2; rim.position.y = 0.022 * s; g.add(rim);
  if (opt.food === 'chicken') {
    const m = std('#b87834', 0.62);
    const b = sph(0.085 * s, 12, 9, m); b.position.set(0, 0.075 * s, 0); b.scale.set(1.1, 0.75, 0.9); g.add(b);
    for (const sx of [-1, 1]) { const leg = cyl(0.024 * s, 0.034 * s, 0.12 * s, 8, m); leg.rotation.z = sx * 1.0; leg.position.set(sx * 0.11 * s, 0.075 * s, 0.02 * s); g.add(leg); const kn = sph(0.03 * s, 8, 6, std('#f0e2c8', 0.7)); kn.position.set(sx * 0.165 * s, 0.105 * s, 0.02 * s); g.add(kn); }
  } else if (opt.food === 'bread') {
    for (let i = 0; i < 3; i++) { const b = sph(0.055 * s, 10, 7, std('#c08a4a', 0.8)); b.position.set((i - 1) * 0.07 * s, 0.055 * s, (i % 2) * 0.03 * s); b.scale.set(1.2, 0.8, 0.7); g.add(b); }
  } else if (opt.food === 'fruit') {
    const cols = ['#b2322a', '#d8a02a', '#6a8a3a'];
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const f = sph(0.042 * s, 10, 8, std(cols[i % 3], 0.5)); f.position.set(Math.cos(a) * 0.075 * s, 0.058 * s, Math.sin(a) * 0.075 * s); g.add(f); }
    const top = sph(0.042 * s, 10, 8, std(cols[0], 0.5)); top.position.y = 0.125 * s; g.add(top);
  }
  g.position.set(x, y, z); return g;
}
export function barrel(x, y, z, opt = {}) {
  const g = grp(); const s = opt.scale || 1;
  const m = std(opt.color || '#6a4a2c', 0.72);
  const body = cyl(0.3 * s, 0.34 * s, 0.82 * s, 18, m); body.position.y = 0.41 * s; g.add(body);
  const belly = sph(0.36 * s, 16, 10, m); belly.position.y = 0.41 * s; belly.scale.y = 1.12; g.add(belly);
  for (const yy of [0.13, 0.41, 0.69]) { const hp = torus(0.345 * s + (yy === 0.41 ? 0.025 * s : 0), 0.018 * s, M.iron(), 6, 22); hp.rotation.x = Math.PI / 2; hp.position.y = yy * s; g.add(hp); }
  const lid = cyl(0.3 * s, 0.3 * s, 0.03 * s, 16, M.dark()); lid.position.y = 0.83 * s; g.add(lid);
  g.position.set(x, y, z); if (opt.ry) g.rotation.y = opt.ry; return g;
}
export function crate(x, y, z, s = 0.7, opt = {}) {
  const g = grp(); const m = std(opt.color || '#6e4e2e', 0.82);
  const c = box(s, s, s, m, 0.02); c.position.y = s / 2; g.add(c);
  for (const yy of [0.12, 0.88]) { const band = box(s + 0.025, 0.07, s + 0.025, M.dark()); band.position.y = yy * s; g.add(band); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const edge = box(0.06, s + 0.02, 0.06, M.dark()); edge.position.set(sx * s / 2, s / 2, sz * s / 2); g.add(edge); }
  g.position.set(x, y, z); if (opt.ry) g.rotation.y = opt.ry; return g;
}
export function bookStack(x, y, z, n = 3, opt = {}) {
  const g = grp(); const cols = ['#6a2a2a', '#23405e', '#3a5a3a', '#7a5a2a', '#4a2e56', '#8a3a28']; const r = rng(opt.seed || 5);
  let yy = 0;
  for (let i = 0; i < n; i++) {
    const w = 0.3 - i * 0.02 + r() * 0.03, d = 0.22 + r() * 0.03, h = 0.045 + r() * 0.025;
    const b = box(w, h, d, std(cols[Math.floor(r() * cols.length)], 0.72)); b.position.set((r() - 0.5) * 0.03, yy + h / 2, (r() - 0.5) * 0.03); b.rotation.y = (r() - 0.5) * 0.25; g.add(b);
    const pg = box(w - 0.02, h * 0.7, d - 0.02, std('#e8dcc0', 0.9)); pg.position.copy(b.position); pg.rotation.copy(b.rotation); pg.position.x += 0.008; g.add(pg);
    yy += h;
  }
  g.position.set(x, y, z); return g;
}
// Hourglass (wood caps + glass + sand), returns { grp, sand } for the "won time" beat
export function hourglass(x, y, z, s = 1) {
  const g = grp();
  for (const yy of [0, 0.34]) { const cap = cyl(0.095 * s, 0.095 * s, 0.03 * s, 14, M.wood()); cap.position.y = yy * s + 0.015 * s; g.add(cap); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const post = cyl(0.008 * s, 0.008 * s, 0.34 * s, 6, M.brass()); post.position.set(Math.cos(a) * 0.08 * s, 0.17 * s, Math.sin(a) * 0.08 * s); g.add(post); }
  const glassM = std('#cfe2e8', 0.06, 0.1, { envMapIntensity: 1.5, transparent: true, opacity: 0.35 });
  const g1 = cone(0.07 * s, 0.16 * s, 12, glassM); g1.position.y = 0.25 * s; g1.rotation.x = Math.PI; g.add(g1);
  const g2 = cone(0.07 * s, 0.16 * s, 12, glassM); g2.position.y = 0.115 * s; g.add(g2);
  const s1 = cone(0.052 * s, 0.1 * s, 10, std('#e0b060', 0.55)); s1.position.y = 0.095 * s; g.add(s1);
  const s2 = cone(0.036 * s, 0.07 * s, 10, std('#e0b060', 0.55)); s2.rotation.x = Math.PI; s2.position.y = 0.275 * s; g.add(s2);
  g.position.set(x, y, z); return g;
}
// Wooden side chair (with red cushion); ry rotation
export function chair(x, z, ry = 0, opt = {}) {
  const g = grp(); const w = M.wood();
  const seat = box(0.5, 0.07, 0.48, opt.cushion ? std(opt.cushion, 0.85) : w); seat.position.y = 0.48; g.add(seat);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const leg = box(0.06, 0.46, 0.06, w); leg.position.set(sx * 0.21, 0.23, sz * 0.2); g.add(leg); }
  for (const sx of [-1, 1]) { const post = box(0.065, 0.72, 0.065, w); post.position.set(sx * 0.21, 0.84, -0.21); g.add(post); }
  for (const yy of [0.82, 1.0, 1.16]) { const slat = box(0.4, 0.075, 0.035, w); slat.position.set(0, yy, -0.21); g.add(slat); }
  const crest = box(0.52, 0.1, 0.07, w); crest.position.set(0, 1.22, -0.21); g.add(crest);
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}
// Ridge tent (A-frame). opt: w (half width), len, h, tint, glow (bool)
export function ridgeTent(x, z, opt = {}) {
  const g = grp(); const w = opt.w || 1.6, len = opt.len || 2.6, h = opt.h || 2.2, ry = opt.ry || 0;
  const c = opt.tint || [210, 194, 160], col = `rgb(${c[0]},${c[1]},${c[2]})`;
  const mat = std(col, 0.92, 0, { side: THREE.DoubleSide });
  const slope = Math.hypot(w, h), ang = Math.atan2(h, w);
  for (const sx of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(slope, len), mat);
    m.position.set(sx * w / 2, h / 2, 0); m.rotation.z = sx * (Math.PI / 2 - ang); m.rotation.y = 0; m.castShadow = true; m.receiveShadow = true; g.add(m);
    // ridge pole at top
    const rope = cyl(0.03, 0.03, len + 0.5, 8, M.dark()); rope.rotation.x = Math.PI / 2; rope.position.set(0, h + 0.03, 0); g.add(rope);
  }
  // back triangle
  const tri = new THREE.Shape(); tri.moveTo(-w, 0); tri.lineTo(w, 0); tri.lineTo(0, h); tri.closePath();
  const backM = new THREE.Mesh(new THREE.ShapeGeometry(tri), mat); backM.position.z = -len / 2; g.add(backM);
  // front triangle with dark opening (if opt.open)
  if (opt.open !== false) {
    const frontM = new THREE.Mesh(new THREE.ShapeGeometry(tri), mat.clone()); frontM.position.z = len / 2 + 0.01; g.add(frontM);
    const darkM = basic(opt.glow ? '#3a2414' : '#12141e');
    const door = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-w * 0.42, 0); s.lineTo(w * 0.42, 0); s.lineTo(0, h * 0.68); s.closePath(); return s; })()), darkM); door.position.set(0, 0.01, len / 2 + 0.03); g.add(door);
    if (opt.glow) {
      const glow = gplane(1.0, 1.25, (() => { const [cv, q] = cvs(120, 150); const gr = q.createRadialGradient(60, 120, 4, 60, 90, 95); gr.addColorStop(0, 'rgba(255,214,130,1)'); gr.addColorStop(0.4, 'rgba(255,150,60,0.85)'); gr.addColorStop(1, 'rgba(120,50,10,0)'); q.fillStyle = gr; q.fillRect(0, 0, 120, 150); return cv; })());
      glow.position.set(0, h * 0.3, len / 2 + 0.05); g.add(glow);
    }
  }
  // guy ropes + pegs
  const pipe = STR(0.014, 6);
  for (const sx of [-1, 1]) { g.add(pipe([sx * w, h * 0.1, len / 2], [sx * (w + 0.7), 0.03, len / 2 + 0.5], std('#9a8660', 0.9))); g.add(pipe([sx * w, h * 0.1, -len / 2], [sx * (w + 0.7), 0.03, -len / 2 - 0.5], std('#9a8660', 0.9))); }
  g.position.set(x, 0, z); g.rotation.y = ry; return g;
}
export function pineTree(x, z, s = 1, opt = {}) {
  const g = grp(); const dark = opt.col || '#1c3a34', dark2 = opt.col2 || '#234640';
  const tr = cyl(0.12 * s, 0.19 * s, 1.2 * s, 8, std('#3a2a1e', 0.92)); tr.position.y = 0.6 * s; g.add(tr);
  for (let i = 0; i < 5; i++) { const sp = /C/.test(dark); const c = cone((1.35 - i * 0.23) * s, (1.45 - i * 0.06) * s, 9, std(i % 2 ? dark : dark2, 0.94)); c.position.y = (1.35 + i * 0.78) * s; c.rotation.y = i * 0.5; g.add(c); }
  g.position.set(x, 0, z); return g;
}
// Painted pine cut-out (2D silhouette with alpha) for layered depth — gives the "big 3D world" read
export function pineCutout(x, y, z, w, h, col, seed = 1) {
  const [cv, q] = cvs(360, 720); const r = rng(seed * 97 + 3);
  q.clearRect(0, 0, 360, 720);
  q.fillStyle = col; q.fillRect(171, 560, 18, 160);
  for (let i = 0; i < 11; i++) {
    const cy = 60 + i * 48, half = 22 + i * 14 + r() * 10, len = 62 + r() * 16;
    q.beginPath(); q.moveTo(180, cy); q.lineTo(180 - half, cy + len); q.lineTo(180 - half * 0.45, cy + len - 6); q.lineTo(180, cy + len + 6); q.lineTo(180 + half * 0.45, cy + len - 6); q.lineTo(180 + half, cy + len); q.closePath(); q.fill();
  }
  const m = new THREE.MeshBasicMaterial({ map: mkTex(cv, { repeat: false }), transparent: true, alphaTest: 0.35, toneMapped: false, side: THREE.DoubleSide });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y + h / 2, z); return p;
}
// Musket leaning or standing (muzzle up)
export function musket(x, y, z, opt = {}) {
  const g = grp();
  const stock = box(0.055, 1.1, 0.05, std('#5a3a20', 0.7)); stock.position.y = 0.55; g.add(stock);
  const butt = box(0.07, 0.26, 0.085, std('#4a2e18', 0.7)); butt.position.set(0, 0.12, 0.03); g.add(butt);
  const bar = cyl(0.016, 0.016, 0.5, 7, M.iron()); bar.position.y = 1.34; g.add(bar);
  const bay = cone(0.014, 0.2, 6, std('#c8ccd4', 0.3, 0.9)); bay.position.y = 1.68; g.add(bay);
  const lock = box(0.03, 0.07, 0.06, M.brass()); lock.position.set(0.04, 0.95, 0); g.add(lock);
  g.position.set(x, y, z); if (opt.rz) g.rotation.z = opt.rz; if (opt.ry) g.rotation.y = opt.ry; return g;
}
// Standing column candle holder (for chandelier / sconce) – returns flame group
export function sconce(x, y, z, opt = {}) {
  const g = grp();
  const plateM = M.iron();
  const plate = box(0.14, 0.34, 0.03, plateM); g.add(plate);
  const arm = cyl(0.018, 0.018, 0.26, 8, plateM); arm.rotation.x = Math.PI / 2 - 0.5; arm.position.set(0, 0.06, 0.12); g.add(arm);
  const cup = cyl(0.07, 0.04, 0.06, 12, M.brass()); cup.position.set(0, 0.16, 0.24); g.add(cup);
  const flames = [];
  for (const dx of [-0.13, 0, 0.13]) {
    const a = cyl(0.014, 0.014, 0.1, 6, plateM); a.rotation.z = Math.PI / 2; a.position.set(dx / 2, 0.05, 0.22); g.add(a);
    const c = candle(dx, 0.14, 0.24, 0.17, 0.024); g.add(c.grp); flames.push(c.flame);
  }
  g.position.set(x, y, z); if (opt.ry) g.rotation.y = opt.ry; return { grp: g, flames };
}
// Inkwell with a feathered quill standing in it — the vane grows along the upper shaft (never a detached leaf).
export function quillInk(x, y, z, opt = {}) {
  const g = grp(); const s = opt.scale || 1;
  const potM = std(opt.potCol || '#1c1e2a', 0.22, 0.25, { envMapIntensity: 1.25 });
  const base = cyl(0.078 * s, 0.09 * s, 0.03 * s, 16, potM); base.position.y = 0.015 * s; g.add(base);
  const body = cyl(0.064 * s, 0.082 * s, 0.085 * s, 16, potM); body.position.y = 0.07 * s; g.add(body);
  const collar = torus(0.056 * s, 0.012 * s, M.brass(), 8, 18); collar.rotation.x = Math.PI / 2; collar.position.y = 0.114 * s; g.add(collar);
  const inkTop = cyl(0.046 * s, 0.046 * s, 0.01 * s, 14, std('#0a0c14', 0.1, 0.2, { envMapIntensity: 1.4 })); inkTop.position.y = 0.115 * s; g.add(inkTop);
  // quill: cream shaft rising out of the ink, feather vane attached along the upper shaft
  const qv = grp(); const L = 0.40 * s;
  const shaft = cyl(0.006 * s, 0.011 * s, L, 6, std('#e6dcc4', 0.8)); shaft.position.y = L / 2; qv.add(shaft);
  const vaneM = std(opt.vaneCol || '#f4ecd8', 0.86, 0, { side: THREE.DoubleSide });
  const vaneM2 = std(opt.vaneCol2 || '#e0d4b8', 0.88, 0, { side: THREE.DoubleSide });
  const sh = new THREE.Shape();
  sh.moveTo(0.004 * s, 0.14 * s);
  sh.quadraticCurveTo(0.07 * s, 0.19 * s, 0.058 * s, 0.29 * s);
  sh.quadraticCurveTo(0.036 * s, 0.365 * s, 0.006 * s, 0.405 * s);
  sh.quadraticCurveTo(0.0, 0.35 * s, -0.026 * s, 0.29 * s);
  sh.quadraticCurveTo(-0.036 * s, 0.21 * s, 0.004 * s, 0.14 * s);
  const vane = new THREE.Mesh(new THREE.ShapeGeometry(sh), vaneM); vane.position.z = 0.002 * s; vane.castShadow = true; qv.add(vane);
  const vane2 = vane.clone(); vane2.material = vaneM2; vane2.scale.set(0.7, 0.88, 1); vane2.position.set(-0.004 * s, 0.014 * s, -0.004 * s); qv.add(vane2);
  const rib = cyl(0.004 * s, 0.006 * s, 0.26 * s, 5, std('#cfc2a4', 0.85)); rib.position.set(0.012 * s, 0.278 * s, 0.005 * s); rib.rotation.z = -0.07; qv.add(rib);
  qv.position.set(0, 0.10 * s, 0); qv.rotation.z = -(opt.tilt ?? 0.34); qv.rotation.x = 0.16;
  g.add(qv);
  g.position.set(x, y, z); if (opt.ry) g.rotation.y = opt.ry;
  return { grp: g, quill: qv };
}
// Crossed sabers hung on a wall (facing +z): curved blade + guard + grip + pommel, all attached to each other.
export function crossedSabers(x, y, z, opt = {}) {
  const g = grp(); const s = opt.scale || 1, bladeL = opt.len || 1.0, tilt = opt.tilt ?? 0.62, spread = opt.spread ?? 0.26;
  const bladeM = std(opt.bladeCol || '#c8ccd8', 0.22, 0.92, { envMapIntensity: 1.2 });
  const guardM = M.brass(), gripM = std(opt.gripCol || '#3a2a1c', 0.72);
  for (const sx of [-1, 1]) {
    const sb = grp();
    const sh = new THREE.Shape();
    sh.moveTo(-0.024, 0); sh.quadraticCurveTo(-0.07, bladeL * 0.55, -0.005, bladeL);
    sh.lineTo(0.03, bladeL * 0.97); sh.quadraticCurveTo(0.01, bladeL * 0.5, 0.026, 0); sh.closePath();
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.018, bevelEnabled: false, curveSegments: 10 }), bladeM);
    blade.castShadow = true; blade.position.z = -0.009; sb.add(blade);
    const guard = box(0.17, 0.032, 0.045, guardM); guard.position.y = -0.005; sb.add(guard);
    const gball = sph(0.024, 8, 6, guardM); gball.position.set(0.09, -0.005, 0); sb.add(gball);
    const grip = cyl(0.019, 0.022, 0.16, 8, gripM); grip.position.y = -0.085; sb.add(grip);
    const pommel = sph(0.03, 8, 6, guardM); pommel.position.y = -0.175; sb.add(pommel);
    sb.scale.setScalar(s); sb.rotation.z = sx * tilt;
    sb.position.set(x + sx * spread * s, y - 0.30 * s, z);
    g.add(sb);
  }
  return g;
}
export function flicker(flames, sec, amp = 0.16) {
  for (let i = 0; i < flames.length; i++) {
    const f = flames[i]; const a = 1 + amp * Math.sin(sec * (9.3 + i * 1.7) + i * 1.3) + amp * 0.55 * Math.sin(sec * (15.1 + i * 0.9) + i);
    f.scale.set(1 + (a - 1) * 0.4, a, 1 + (a - 1) * 0.4); f.rotation.z = 0.12 * Math.sin(sec * 7.7 + i * 2.1);
  }
}
export { M as MAT };
