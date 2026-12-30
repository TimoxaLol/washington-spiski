// SET 4 — the wedding hall (changed future): golden-hour banquet room, arched sunset windows with
// a real park/lake/rooftop view, a flower arch built from 3D blossoms and leaves, string lights,
// crystal chandelier, round tables with white cloths, porcelain plates, cutlery, tumblers, wine
// bottles and flower centrepieces, a tiered wedding cake, welcome board «С ДНЁМ СВАДЬБЫ!», and the
// foreground table corner with THE empty corked bottle that the hero never opened again.
// Deterministic update(sec): candles flicker, chandelier turns, tiny topper bob.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, glowMat, grp, place, box, cyl, sph, torus, cone, plane, tube, STR, clamp, smooth, lerp, FONT, drawFitted, wrapFitted, blotch, speck, rr, std, basic, gplane, meshPlane, dynTex, blossom, leafMesh, flowerSpray, grassClump, glassBottle, tumbler, glassMat, pictureFrame, V3 } from './setutil.js';

function paintHallFloor(g, w, h) {
  g.fillStyle = '#8a5a34'; g.fillRect(0, 0, w, h);
  const r = rng(6001), s = 64;
  for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
    const v = 0.86 + r() * 0.26;
    const gr = g.createLinearGradient(x, y, x + s, y + s);
    gr.addColorStop(0, `rgb(${Math.round(164 * v)},${Math.round(112 * v)},${Math.round(64 * v)})`);
    gr.addColorStop(0.5, `rgb(${Math.round(148 * v)},${Math.round(98 * v)},${Math.round(56 * v)})`);
    gr.addColorStop(1, `rgb(${Math.round(122 * v)},${Math.round(78 * v)},${Math.round(44 * v)})`);
    g.fillStyle = gr; g.fillRect(x + 1, y + 1, s - 2, s - 2);
    g.strokeStyle = 'rgba(40,22,10,0.55)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, s - 2, s - 2);
    g.strokeStyle = `rgba(70,40,18,${0.12 + r() * 0.16})`; g.lineWidth = 1.2;
    for (let k = 0; k < 3; k++) { const yy = y + 8 + r() * (s - 16); g.beginPath(); g.moveTo(x + 4, yy); g.bezierCurveTo(x + 20, yy + 4, x + 44, yy - 4, x + s - 4, yy); g.stroke(); }
    g.fillStyle = 'rgba(255,230,190,0.10)'; g.fillRect(x + 2, y + 2, s - 4, 3);
  }
  speck(g, w, h, 6002, 500, 0.06);
}
function paintWedWall(g, w, h) {
  g.fillStyle = '#efdcb8'; g.fillRect(0, 0, w, h);
  const r = rng(6011);
  for (let y = 30; y < h; y += 96) for (let x = 30; x < w; x += 96) {
    const cx = x + (Math.round(y / 96) % 2) * 48;
    g.strokeStyle = 'rgba(210,170,104,0.42)'; g.lineWidth = 3;
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; g.beginPath(); g.ellipse(cx + Math.cos(a) * 14, y + Math.sin(a) * 14, 10, 5, a, 0, 7); g.stroke(); }
    g.fillStyle = 'rgba(216,178,110,0.5)'; g.beginPath(); g.arc(cx, y, 4, 0, 7); g.fill();
  }
  blotch(g, w, h, 'rgba(150,110,60,A)', 6012, 12, 100, 0.10);
  blotch(g, w, h, 'rgba(255,250,235,A)', 6013, 12, 90, 0.12);
}
function paintSunset(g, w, h) {
  // golden-hour park seen through the banquet windows: sky, layered clouds, sun with rays, lake,
  // silhouetted park trees and a row of old town rooftops with warm lit windows
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#2c2466'); sky.addColorStop(0.2, '#5a327a'); sky.addColorStop(0.38, '#a8446a'); sky.addColorStop(0.54, '#e66c48'); sky.addColorStop(0.68, '#ffb458'); sky.addColorStop(0.8, '#ffe29a'); sky.addColorStop(0.86, '#f6b062'); sky.addColorStop(1, '#7a4a36');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const sx = w * 0.5, sy = h * 0.66;
  // sun rays
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + (i / 13) * Math.PI, len = h * (0.5 + 0.25 * (i % 3) / 2);
    const gr = g.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
    gr.addColorStop(0, 'rgba(255,232,170,0.24)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - 0.055) * len, sy + Math.sin(a - 0.055) * len); g.lineTo(sx + Math.cos(a + 0.055) * len, sy + Math.sin(a + 0.055) * len); g.closePath(); g.fill();
  }
  g.restore();
  const sg = g.createRadialGradient(sx, sy, 6, sx, sy, h * 0.46);
  sg.addColorStop(0, 'rgba(255,250,224,1)'); sg.addColorStop(0.1, 'rgba(255,232,160,0.92)'); sg.addColorStop(0.34, 'rgba(255,170,90,0.42)'); sg.addColorStop(1, 'rgba(255,140,70,0)');
  g.fillStyle = sg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff8e0'; g.beginPath(); g.arc(sx, sy, h * 0.052, 0, 7); g.fill();
  // clouds: dark purple tops with fiery under-lit edges
  const cloud = (cx, cy, ww, hh, bright) => {
    for (let k = 0; k < 6; k++) {
      const ox = (k - 2.5) * ww * 0.2, oy = (k % 2 ? -hh * 0.25 : hh * 0.12);
      g.fillStyle = bright ? 'rgba(255,168,110,0.55)' : 'rgba(104,60,120,0.62)';
      g.beginPath(); g.ellipse(cx + ox, cy + oy, ww * 0.3, hh * (0.7 + (k % 3) * 0.22), 0, 0, 7); g.fill();
    }
    const gr = g.createLinearGradient(cx - ww / 2, cy, cx + ww / 2, cy);
    gr.addColorStop(0, 'rgba(255,150,100,0.16)'); gr.addColorStop(0.5, 'rgba(255,214,140,0.50)'); gr.addColorStop(1, 'rgba(255,150,100,0.16)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy + hh * 0.5, ww * 0.46, hh * 0.3, 0, 0, 7); g.fill();
  };
  cloud(w * 0.2, h * 0.12, 150, 18, false); cloud(w * 0.72, h * 0.16, 170, 20, false); cloud(w * 0.46, h * 0.25, 120, 14, false);
  cloud(w * 0.16, h * 0.4, 170, 11, true); cloud(w * 0.82, h * 0.44, 150, 10, true); cloud(w * 0.5, h * 0.5, 190, 8, true);
  // far town rooftops with lit windows
  const ry = h * 0.73;
  const roofline = (x0, x1, hh, col, seed) => {
    const r = rng(seed);
    g.fillStyle = col; g.fillRect(x0, ry - hh, x1 - x0, hh + 26);
    const n = Math.max(2, Math.floor((x1 - x0) / 46));
    for (let i = 0; i < n; i++) {
      const rx = x0 + i * (x1 - x0) / n, rw = (x1 - x0) / n;
      g.fillStyle = col; g.beginPath(); g.moveTo(rx - 3, ry - hh); g.lineTo(rx + rw / 2, ry - hh - 14 - r() * 10); g.lineTo(rx + rw + 3, ry - hh); g.closePath(); g.fill();
      if (r() > 0.55) { g.fillRect(rx + rw * 0.6, ry - hh - 20, 8, 16); }
      for (let j = 0; j < 2; j++) {
        const wx = rx + rw * (0.25 + j * 0.4), wy = ry - hh + 12;
        g.fillStyle = r() > 0.35 ? 'rgba(255,206,120,0.95)' : 'rgba(70,40,60,0.8)'; g.fillRect(wx, wy, 9, 12);
      }
    }
  };
  roofline(0, w * 0.34, 46, '#3c2438', 631); roofline(w * 0.62, w, 58, '#33203a', 632);
  // lake with sun reflection
  const ly = h * 0.79;
  const lg = g.createLinearGradient(0, ly, 0, h);
  lg.addColorStop(0, '#e89a5a'); lg.addColorStop(0.35, '#c2704e'); lg.addColorStop(1, '#4a3448');
  g.fillStyle = lg; g.fillRect(0, ly, w, h - ly);
  const r2 = rng(633);
  for (let i = 0; i < 26; i++) {
    const t = i / 26, yy = ly + 4 + t * (h - ly) * 0.42, ww = (1 - t * 0.6) * w * 0.24 * (0.5 + r2());
    g.fillStyle = `rgba(255,232,170,${0.62 - t * 0.45})`; g.beginPath(); g.ellipse(sx + (r2() - 0.5) * 30 * (1 + t * 3), yy, ww, 2 + t * 2.5, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 18; i++) { const x = r2() * w, yy = ly + 8 + r2() * (h - ly) * 0.8; g.fillStyle = 'rgba(255,214,160,0.20)'; g.fillRect(x, yy, 18 + r2() * 40, 2); }
  // park lawn + trees on both sides (silhouettes with warm rim)
  g.fillStyle = '#2a1c2c'; g.beginPath(); g.moveTo(0, h * 0.86); g.quadraticCurveTo(w * 0.25, h * 0.79, w * 0.5, h * 0.84); g.quadraticCurveTo(w * 0.75, h * 0.88, w, h * 0.82); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
  const tree = (cx, cy, rad, seed) => {
    const rr2 = rng(seed);
    g.fillStyle = '#2a1c30';
    g.fillRect(cx - rad * 0.08, cy, rad * 0.16, rad * 1.2);
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 10 - ring * 2; i++) {
      const a = rr2() * 6.28, d = rad * (0.2 + rr2() * 0.66) * (1 - ring * 0.22);
      g.fillStyle = ring === 0 ? '#2e1e34' : '#3e2638';
      g.beginPath(); g.arc(cx + Math.cos(a) * d, cy - rad * 0.5 + Math.sin(a) * d * 0.72, rad * (0.34 + rr2() * 0.2), 0, 7); g.fill();
    }
    g.fillStyle = 'rgba(255,176,108,0.30)';
    for (let i = 0; i < 6; i++) { const a = rr2() * 6.28; g.beginPath(); g.arc(cx + Math.cos(a) * rad * 0.5, cy - rad * 0.72 + Math.sin(a) * rad * 0.3, rad * 0.2, 0, 7); g.fill(); }
  };
  tree(w * 0.08, h * 0.82, 130, 641); tree(w * 0.2, h * 0.86, 80, 642); tree(w * 0.92, h * 0.83, 140, 643); tree(w * 0.8, h * 0.87, 76, 644);
  // a little garden gazebo on the right bank with lit interior
  g.fillStyle = '#2c1e2e'; g.fillRect(w * 0.66, h * 0.76, 74, 6); g.fillStyle = 'rgba(255,214,140,0.9)'; g.fillRect(w * 0.66 + 10, h * 0.76 + 8, 54, 34); g.fillStyle = '#2c1e2e';
  for (const px of [0.66 * w, 0.66 * w + 33, 0.66 * w + 68]) g.fillRect(px, h * 0.76 + 6, 6, 56);
  g.beginPath(); g.moveTo(w * 0.66 - 8, h * 0.76 + 4); g.lineTo(w * 0.66 + 37, h * 0.76 - 34); g.lineTo(w * 0.66 + 82, h * 0.76 + 4); g.closePath(); g.fill();
  // festive string of lanterns across the park between trees
  g.strokeStyle = 'rgba(40,24,40,0.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h * 0.56); g.quadraticCurveTo(w * 0.5, h * 0.66, w, h * 0.58); g.stroke();
  for (let i = 1; i < 14; i++) { const t = i / 14, x = t * w, y = (1 - t) * (1 - t) * h * 0.56 + 2 * t * (1 - t) * h * 0.66 + t * t * h * 0.58 + 7; const gl = g.createRadialGradient(x, y, 1, x, y, 16); gl.addColorStop(0, 'rgba(255,236,170,0.95)'); gl.addColorStop(0.4, 'rgba(255,190,100,0.42)'); gl.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gl; g.fillRect(x - 16, y - 16, 32, 32); g.fillStyle = '#ffe6a4'; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); }
  // window muntins (white-cream cross bars)
  g.fillStyle = 'rgba(248,236,210,0.96)';
  g.fillRect(w * 0.5 - 3, 0, 6, h); for (const yy of [0.3, 0.6]) g.fillRect(0, h * yy - 3, w, 6);
  // inner glass shadow + sheen
  g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(w * 0.05, h); g.lineTo(w * 0.4, 0); g.lineTo(w * 0.52, 0); g.lineTo(w * 0.17, h); g.closePath(); g.fill();
}
function paintArchSky(g, w, h) {
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#2a2262'); sky.addColorStop(0.45, '#5a327a'); sky.addColorStop(0.75, '#b84a64'); sky.addColorStop(1, '#ffb65a');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const r = rng(6041);
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h * 0.5; g.fillStyle = `rgba(255,240,220,${0.3 + r() * 0.5})`; g.fillRect(x, y, 1.6, 1.6); }
  for (const [cx, cy, ww, hh] of [[w * 0.3, h * 0.3, 46, 12], [w * 0.68, h * 0.46, 54, 13], [w * 0.5, h * 0.72, 60, 14]]) {
    for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? 'rgba(255,160,110,0.5)' : 'rgba(110,64,126,0.58)'; g.beginPath(); g.ellipse(cx + (k - 2) * ww * 0.24, cy + (k % 2 ? -hh * 0.2 : hh * 0.15), ww * 0.34, hh * 0.8, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,208,140,0.42)'; g.beginPath(); g.ellipse(cx, cy + hh * 0.55, ww * 0.5, hh * 0.28, 0, 0, 7); g.fill();
  }
  // soft warm glow rising from the sun below
  const gg = g.createRadialGradient(w * 0.5, h * 1.05, 4, w * 0.5, h * 1.05, h * 0.9);
  gg.addColorStop(0, 'rgba(255,240,190,0.9)'); gg.addColorStop(0.4, 'rgba(255,190,110,0.4)'); gg.addColorStop(1, 'rgba(255,150,80,0)');
  g.fillStyle = gg; g.fillRect(0, 0, w, h);
}
function paintBoard(g, w, h) {
  g.fillStyle = '#2a1c14'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f6ecd6'; g.fillRect(18, 18, w - 36, h - 36);
  g.strokeStyle = '#c9a24a'; g.lineWidth = 6; g.strokeRect(30, 30, w - 60, h - 60);
  g.fillStyle = '#8a2a3a'; g.font = FONT(58, 900); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('С ДНЁМ', w / 2, 96); g.fillText('СВАДЬБЫ!', w / 2, 166);
  g.strokeStyle = '#c9a24a'; g.lineWidth = 4; g.beginPath(); g.moveTo(90, 220); g.lineTo(w - 90, 220); g.stroke();
  g.fillStyle = '#b8243a'; for (const [cx, cy, s] of [[w / 2, 280, 1.0], [w / 2 - 62, 300, 0.6], [w / 2 + 62, 300, 0.6]]) {
    g.save(); g.translate(cx, cy); g.scale(s, s); g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(-38, -10, -22, -38, 0, -16); g.bezierCurveTo(22, -38, 38, -10, 0, 18); g.fill(); g.restore();
  }
  g.fillStyle = '#5a4634'; g.font = FONT(24, 800); g.fillText('СЕМЬЯ — ЭТО НАВСЕГДА', w / 2, 352);
  g.fillStyle = 'rgba(138,42,58,0.7)'; g.font = FONT(20, 700); g.fillText('ИЮЛЬ · 2010 → 2026', w / 2, 386);
  // corner flourishes
  g.strokeStyle = 'rgba(201,162,74,0.8)'; g.lineWidth = 3;
  for (const [cx, cy, sx, sy] of [[44, 44, 1, 1], [w - 44, 44, -1, 1], [44, h - 44, 1, -1], [w - 44, h - 44, -1, -1]]) { g.beginPath(); g.moveTo(cx + 26 * sx, cy); g.quadraticCurveTo(cx, cy, cx, cy + 26 * sy); g.stroke(); g.beginPath(); g.arc(cx + 8 * sx, cy + 8 * sy, 3, 0, 7); g.fillStyle = '#c9a24a'; g.fill(); }
}
function paintPlate(g, w, h, col = '#f6f2e8') {
  g.clearRect(0, 0, w, h);
  g.fillStyle = col; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill();
  g.strokeStyle = 'rgba(160,130,80,0.5)'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, 7); g.stroke();
  g.strokeStyle = '#c9a24a'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, h / 2, w * 0.40, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(180,140,70,0.7)'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, w * 0.28, 0, 7); g.stroke();
  const gr = g.createRadialGradient(w * 0.42, h * 0.4, 4, w / 2, h / 2, w * 0.44); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(214,204,184,0.35)');
  g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w * 0.42, 0, 7); g.fill();
}

export function makeWedding() {
  const g = grp();
  const r = rng(6001);
  const BW = 10.4, BD = 10.6, BH = 3.4, Z0 = -4.7, ZC = 0.6;

  // ---- shell ----
  const floorMat = canvasMat('wed_floor', 512, 512, paintHallFloor, { rx: 6, ry: 6.2, roughness: 0.3, normalStrength: 2.2, roughBias: 0.36, roughContrast: 0.62, env: 1.0 });
  const floor = plane(BW, BD, floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, ZC); floor.receiveShadow = true; g.add(floor);
  const wallMat = canvasMat('wed_wall', 512, 512, paintWedWall, { rx: 3, ry: 1, roughness: 0.88, normalStrength: 1.2, roughMap: false, env: 0.25 });
  const backWall = box(BW, BH, 0.2, wallMat); backWall.position.set(0, BH / 2, Z0); g.add(backWall);
  for (const s of [-1, 1]) { const sw = box(0.2, BH, BD, wallMat); sw.position.set(s * (BW / 2 - 0.1), BH / 2, ZC); g.add(sw); }
  const ceil = plane(BW, BD, std('#f6ead0', 0.95)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, BH, ZC); g.add(ceil);
  // skirting + crown moulding + pilasters
  const gold = std('#d8b25c', 0.28, 0.88), cream = std('#f6ecd6', 0.55), wood = canvasMat('wed_wood', 256, 256, (cg, w, h) => { cg.fillStyle = '#6a4226'; cg.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { cg.fillStyle = `rgba(${90 + i % 3 * 14},${58 + i % 3 * 8},${30 + i % 2 * 8},0.5)`; cg.fillRect(0, i * 22, w, 20); cg.fillStyle = 'rgba(20,10,4,0.7)'; cg.fillRect(0, i * 22 + 20, w, 2); } }, { roughness: 0.46, normalStrength: 2.2, env: 0.7 });
  for (const [w, h, d, x, y, z] of [[BW, 0.16, 0.08, 0, 0.08, Z0 + 0.13], [0.08, 0.16, BD, -BW / 2 + 0.2, 0.08, ZC], [0.08, 0.16, BD, BW / 2 - 0.2, 0.08, ZC]]) { const b = box(w, h, d, cream); b.position.set(x, y, z); g.add(b); }
  const crown = box(BW, 0.2, 0.16, cream); crown.position.set(0, BH - 0.1, Z0 + 0.16); g.add(crown);
  const crownGold = box(BW, 0.035, 0.18, gold); crownGold.position.set(0, BH - 0.21, Z0 + 0.17); g.add(crownGold);
  for (const x of [-4.2, -2.8, 2.8, 4.2]) {
    const pil = box(0.34, BH, 0.14, cream); pil.position.set(x, BH / 2, Z0 + 0.15); g.add(pil);
    const cap = box(0.46, 0.14, 0.2, gold); cap.position.set(x, BH - 0.3, Z0 + 0.17); g.add(cap);
    const base = box(0.46, 0.2, 0.2, cream); base.position.set(x, 0.1, Z0 + 0.17); g.add(base);
    const flute = box(0.04, BH - 0.6, 0.03, std('#e6d8b8', 0.7)); flute.position.set(x, BH / 2, Z0 + 0.22); g.add(flute);
  }

  // ---- three arched sunset windows on the back wall ----
  const winC = cvs(512, 900); paintSunset(winC[1], 512, 900);
  const archC = cvs(320, 320); paintArchSky(archC[1], 320, 320);
  const winMat = glowMat(winC[0]);
  const archMatG = glowMat(archC[0]);
  const winX = [-1.9, 0, 1.9];
  for (const wx of winX) {
    const wg = grp();
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.2), winMat); glass.position.y = 1.72; wg.add(glass);
    const archG = new THREE.Mesh(new THREE.CircleGeometry(0.625, 32, 0, Math.PI), archMatG); archG.position.y = 2.82; wg.add(archG);
    // silhouette mullion over the arch
    const archBar = box(0.035, 0.62, 0.02, cream); archBar.position.set(0, 3.12, 0.02); wg.add(archBar);
    for (const s of [-1, 1]) { const j = box(0.12, 2.2, 0.12, cream); j.position.set(s * 0.68, 1.72, 0.03); wg.add(j); const j2 = box(0.06, 2.05, 0.05, gold); j2.position.set(s * 0.6, 1.72, 0.08); wg.add(j2); }
    const sill = box(1.62, 0.1, 0.3, cream); sill.position.set(0, 0.6, 0.1); wg.add(sill);
    const sillG = box(1.66, 0.03, 0.32, gold); sillG.position.set(0, 0.565, 0.1); wg.add(sillG);
    const ring = torus(0.625, 0.06, cream, 8, 32, Math.PI); ring.position.set(0, 2.82, 0.04); wg.add(ring);
    const ringG = torus(0.655, 0.018, gold, 6, 32, Math.PI); ringG.position.set(0, 2.82, 0.07); wg.add(ringG);
    // window box with blossoms on the sill
    const boxM = std('#f2ead8', 0.6), wbox = box(0.72, 0.11, 0.15, boxM); wbox.position.set(0, 0.7, 0.2); wg.add(wbox);
    const bq = flowerSpray({ n: 8, h: 0.2, spread: 0.24, cols: ['#f2a0b4', '#f8c8d2', '#fff4e2', '#e87a96'], leafCol: '#4a7a4a', seed: 6100 + Math.round(wx * 10), size: 0.045, petals: 6 }); bq.scale.set(1.6, 1, 1); bq.position.set(0, 0.72, 0.22); wg.add(bq);
    wg.position.set(wx, 0, Z0 + 0.115); g.add(wg);
  }

  // ---- flower arch (back centre, in front of the middle window) ----
  const arch = grp();
  const archMat = std('#e8d8b8', 0.55);
  const aPts = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * (i / 20); aPts.push(V3(-1.15 * Math.cos(a), 0.95 * Math.sin(a), 0)); }
  for (const s of [-1, 1]) { const post = cyl(0.07, 0.09, 2.15, 12, archMat); post.position.set(s * 1.15, 1.07, 0); arch.add(post); const pbase = cyl(0.14, 0.16, 0.12, 12, archMat); pbase.position.set(s * 1.15, 0.06, 0); arch.add(pbase); }
  const arcTube = tube(aPts, 0.085, archMat, 24); arcTube.position.y = 2.14; arch.add(arcTube);
  // blossoms + leaves along the arch (real petal clusters, not spheres)
  const flCols = ['#f2a0b4', '#f8c8d2', '#fff4e2', '#e87a96', '#f6dcc4', '#ffd8e0'];
  const leafCols = ['#4a7a4a', '#3f6a40', '#5a8a52'];
  const rA = rng(6031);
  const putCluster = (cx, cy, cz, n, spread, sc) => {
    for (let k = 0; k < n; k++) {
      const bl = blossom((0.05 + rA() * 0.035) * sc, flCols[Math.floor(rA() * flCols.length)], 5 + (k % 2), k % 3 === 0 ? '#f6d47a' : '#f2c53d', 3000 + Math.floor(rA() * 9999));
      bl.position.set(cx + (rA() - 0.5) * spread, cy + (rA() - 0.5) * spread, cz + 0.05 + rA() * 0.1);
      bl.rotation.set((rA() - 0.5) * 1.4 - 0.3, (rA() - 0.5) * 0.9, rA() * 6.28);
      arch.add(bl);
    }
    for (let k = 0; k < 2; k++) {
      const lf = leafMesh((0.075 + rA() * 0.03) * sc, leafCols[Math.floor(rA() * 3)]);
      lf.position.set(cx + (rA() - 0.5) * spread * 1.4, cy + (rA() - 0.5) * spread * 1.3, cz + (rA() - 0.5) * 0.08);
      lf.rotation.set((rA() - 0.5) * 1.2, (rA() - 0.5) * 1.4, rA() * 6.28);
      arch.add(lf);
    }
  };
  for (let i = 0; i <= 22; i++) {
    const t = i / 22, a = Math.PI * (1 - t);
    const cx = -1.15 * Math.cos(a), cy = 2.2 + 0.95 * Math.sin(a), cz = 0.04 + (i % 2) * 0.05;
    putCluster(cx, cy, cz, i % 3 === 0 ? 4 : 3, 0.24, 1);
    if (i % 4 === 0) { // trailing greenery sprigs hanging under the arch
      const fr = new THREE.Group();
      const lf = leafMesh(0.09, '#3f7a44'); lf.rotation.x = 0.6; fr.add(lf);
      const bl = blossom(0.03, '#f8c8d2', 5, '#f2c53d', 400 + i); bl.position.set(0.03, -0.06, 0.02); fr.add(bl);
      fr.position.set(cx + (rA() - 0.5) * 0.1, cy - 0.12, 0.1); arch.add(fr);
    }
  }
  for (const s of [-1, 1]) for (let k = 0; k < 12; k++) {
    const y = 0.35 + k * 0.17 + rA() * 0.05;
    putCluster(s * 1.15 + (rA() - 0.5) * 0.08, y, 0.07 + rA() * 0.06, k % 2 ? 3 : 2, 0.22, 0.94);
  }
  // a bigger arrangement at the top centre + at each post foot
  putCluster(0, 3.16, 0.1, 6, 0.44, 1.25);
  for (const s of [-1, 1]) { putCluster(s * 1.15, 0.2, 0.14, 5, 0.34, 1.2); const gc = grassClump(7, 0.24, '#4a7a4a', 6500 + s, 0.06); gc.position.set(s * 1.22, 0, 0.12); arch.add(gc); }
  // ivory drape fabric tails from the arch posts (layered folds)
  const drapeM = std('#fff4e2', 0.9);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const dr = sph(0.16, 14, 10, drapeM); dr.scale.set(0.42 - k * 0.07, 3.0 - k * 0.3, 0.3); dr.position.set(s * (1.32 + k * 0.035), 1.25 - k * 0.06, -0.03 + k * 0.03); dr.rotation.z = s * (0.12 + k * 0.03); arch.add(dr);
    }
    const tie = torus(0.12, 0.03, gold, 8, 18); tie.rotation.x = Math.PI / 2; tie.position.set(s * 1.34, 1.02, 0.0); arch.add(tie);
  }
  arch.position.set(0, 0, -3.55); g.add(arch);

  // ---- string lights across the ceiling + garlands on the back wall ----
  const bulbMat = basic('#ffe8a8'), wireMat = std('#2a221a', 0.7);
  const stringBulbs = [];
  for (let row = 0; row < 4; row++) {
    const zz = -3.9 + row * 1.4, pts = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20, x = -5 + t * 10; pts.push(V3(x, 3.15 - Math.sin(t * Math.PI) * 0.42 - (row % 2) * 0.12, zz)); }
    g.add(tube(pts, 0.012, wireMat, 24));
    for (let i = 1; i < 20; i += 1) {
      const p = pts[i];
      const socket = cyl(0.016, 0.02, 0.04, 8, wireMat); socket.position.set(p.x, p.y - 0.03, p.z); g.add(socket);
      const b = sph(0.034, 10, 8, bulbMat); b.scale.set(1, 1.25, 1); b.position.set(p.x, p.y - 0.075, p.z); g.add(b);
      stringBulbs.push(b);
    }
  }
  for (const [x0, x1] of [[-5, -2], [-2, 2], [2, 5]]) {
    const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(V3(lerp(x0, x1, t), 3.2 - Math.sin(t * Math.PI) * 0.28, Z0 + 0.3)); }
    g.add(tube(pts, 0.045, std('#3f6a3f', 0.85), 18));
    for (let i = 1; i < 14; i += 2) {
      const bl = blossom(0.05, flCols[i % 5], 5, '#f2c53d', 700 + i); bl.position.set(pts[i].x, pts[i].y - 0.05, pts[i].z + 0.05); bl.rotation.set(-0.5, 0.2, i); g.add(bl);
      if (i % 4 === 1) { const lf = leafMesh(0.07, '#3f7a44'); lf.position.set(pts[i].x + 0.06, pts[i].y - 0.02, pts[i].z + 0.03); lf.rotation.set(0.4, 0.2, i * 1.3); g.add(lf); }
    }
  }

  // ---- crystal chandelier ----
  const chand = grp();
  const chRod = cyl(0.02, 0.02, 0.55, 10, gold); chRod.position.y = 0.35; chand.add(chRod);
  const chCanopy = cone(0.12, 0.1, 14, gold); chCanopy.position.y = 0.62; chand.add(chCanopy);
  const chRing1 = torus(0.48, 0.035, gold, 10, 36); chRing1.rotation.x = Math.PI / 2; chand.add(chRing1);
  const chRing2 = torus(0.3, 0.028, gold, 10, 30); chRing2.rotation.x = Math.PI / 2; chRing2.position.y = 0.14; chand.add(chRing2);
  const chCore = sph(0.09, 16, 12, gold); chand.add(chCore);
  const chCoreGlow = sph(0.05, 12, 9, basic('#fff4cc')); chCoreGlow.position.y = -0.06; chand.add(chCoreGlow);
  const crystalMat = glassMat('#fff2cc', 0.72, 0.03, 0.4);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, rad = i % 2 ? 0.48 : 0.3;
    const c = cone(0.032, 0.15, 6, crystalMat); c.rotation.x = Math.PI; c.position.set(Math.cos(a) * rad, -0.03 - (i % 2) * 0.1, Math.sin(a) * rad); chand.add(c);
    const drop = cyl(0.004, 0.004, 0.1, 5, gold); drop.position.set(Math.cos(a) * rad, 0.04 - (i % 2) * 0.1, Math.sin(a) * rad); chand.add(drop);
    const cand = sph(0.036, 10, 8, basic('#fff4d0')); cand.scale.set(1, 1.4, 1); cand.position.set(Math.cos(a) * rad, 0.11 - (i % 2) * 0.1, Math.sin(a) * rad); chand.add(cand);
    const cup = cyl(0.03, 0.018, 0.035, 10, gold); cup.position.set(Math.cos(a) * rad, 0.06 - (i % 2) * 0.1, Math.sin(a) * rad); chand.add(cup);
  }
  // central cascade of crystals
  for (let i = 0; i < 7; i++) { const c = cone(0.024, 0.11, 6, crystalMat); c.rotation.x = Math.PI; c.position.set(Math.cos(i * 2.4) * 0.07, -0.2 - i * 0.07, Math.sin(i * 2.4) * 0.07); chand.add(c); }
  chand.position.set(0, 2.82, -1.2); g.add(chand);

  // ---- welcome board on an easel (left of the arch) ----
  const boardC = cvs(320, 400); paintBoard(boardC[1], 320, 400);
  const board = grp();
  const bFrame = box(0.72, 0.9, 0.035, wood); board.add(bFrame);
  const bFace = meshPlane(0.66, 0.84, boardC[0], { rough: 0.75 }); bFace.position.z = 0.02; board.add(bFace);
  for (const s of [-1, 1]) { const leg = box(0.04, 1.15, 0.04, wood); leg.position.set(s * 0.34, -0.52, -0.04); leg.rotation.x = 0.18; board.add(leg); }
  const backLeg = box(0.04, 1.1, 0.04, wood); backLeg.position.set(0, -0.5, 0.22); backLeg.rotation.x = -0.32; board.add(backLeg);
  board.position.set(-2.0, 1.0, -2.55); board.rotation.y = 0.22; g.add(board);

  // ---- round banquet tables + chairs ----
  const clothMat = std('#f6f0e4', 0.88), goldM = gold;
  const plateC = cvs(128, 128); paintPlate(plateC[1], 128, 128);
  const plateMat = new THREE.MeshStandardMaterial({ map: mkTex(plateC[0], { repeat: false }), roughness: 0.28, metalness: 0.05, transparent: true, side: THREE.DoubleSide });
  const spunM = std('#c8ccd2', 0.22, 0.9);
  const napkinM = std('#f8f2e6', 0.9);
  const wineLblC = cvs(128, 128); { const lg = wineLblC[1]; lg.fillStyle = '#f2e8ce'; lg.fillRect(0, 0, 128, 128); lg.fillStyle = '#8a2a3a'; lg.fillRect(0, 0, 128, 20); lg.fillRect(0, 108, 128, 20); lg.fillStyle = '#8a2a3a'; lg.font = FONT(22, 900); lg.textAlign = 'center'; lg.textBaseline = 'middle'; lg.fillText('ВИНО', 64, 54); lg.fillStyle = '#6a5a40'; lg.font = FONT(14, 800); lg.fillText('2010', 64, 82); }
  const makeTable = (x, z, rad = 0.82) => {
    const t = grp();
    const top = cyl(rad, rad, 0.05, 32, clothMat); top.position.y = 0.76; t.add(top);
    const skirt = cyl(rad + 0.02, rad + 0.24, 0.74, 32, clothMat, true); skirt.position.y = 0.38; t.add(skirt);
    const sash = torus(rad * 0.62, 0.07, std('#c9a24a', 0.45, 0.3), 10, 28); sash.rotation.x = Math.PI / 2; sash.position.y = 0.42; t.add(sash);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + 0.3, px = Math.cos(a) * rad * 0.62, pz = Math.sin(a) * rad * 0.62;
      const pl = new THREE.Mesh(new THREE.CircleGeometry(0.115, 24), plateMat); pl.rotation.x = -Math.PI / 2; pl.position.set(px, 0.79, pz); t.add(pl);
      const gl = tumbler({ r: 0.032, h: 0.13, liquid: i % 2 ? '#d86a7a' : '#f2c060', fill: 0.58 }); gl.position.set(px + Math.cos(a + 1.4) * 0.13, 0.785, pz + Math.sin(a + 1.4) * 0.13); t.add(gl);
      // folded napkin + fork and knife
      const nk = box(0.09, 0.02, 0.14, napkinM); nk.position.set(px - Math.cos(a) * 0.19, 0.795, pz - Math.sin(a) * 0.19); nk.rotation.y = -a; t.add(nk);
      for (const sd of [-1, 1]) {
        const fork = grp(); const hnd = box(0.012, 0.006, 0.13, spunM); hnd.position.z = -0.02; fork.add(hnd); const head = box(0.024, 0.008, 0.045, spunM); head.position.z = 0.06; fork.add(head);
        fork.position.set(px - Math.cos(a) * 0.15 + Math.cos(a + Math.PI / 2) * 0.13 * sd, 0.792, pz - Math.sin(a) * 0.15 + Math.sin(a + Math.PI / 2) * 0.13 * sd); fork.rotation.y = -a; t.add(fork);
      }
    }
    // candles (pair) + flame meshes
    for (const [cx, cz] of [[0.13, 0.08], [-0.14, -0.1]]) {
      const c = cyl(0.035, 0.042, 0.19, 14, std('#f6e6c8', 0.6)); c.position.set(cx, 0.88, cz); t.add(c);
      const fl = sph(0.026, 10, 8, basic('#ffe0a0')); fl.scale.set(1, 1.8, 1); fl.position.set(cx, 1.005, cz); t.add(fl); t.userData.flames = t.userData.flames || []; t.userData.flames.push(fl);
      const hol = cyl(0.05, 0.05, 0.02, 14, goldM); hol.position.set(cx, 0.795, cz); t.add(hol);
    }
    // glass vase with a real flower bouquet
    const vase = grp();
    const vbody = cyl(0.07, 0.05, 0.2, 18, glassMat('#e8f4f6', 0.32, 0.03, 0.2)); vbody.position.y = 0.1; vase.add(vbody);
    const vwater = cyl(0.056, 0.045, 0.1, 14, std('#cfe6e4', 0.1, 0.0, { transparent: true, opacity: 0.5 })); vwater.position.y = 0.06; vase.add(vwater);
    const bq = flowerSpray({ n: 9, h: 0.3, spread: 0.17, cols: flCols, leafCol: '#4a7a4a', seed: 6200 + Math.round(x * 100), size: 0.052, petals: 6 });
    bq.position.y = 0.18; vase.add(bq);
    vase.position.set(0, 0.785, 0); t.add(vase);
    // two wine bottles + a water carafe
    const wb1 = glassBottle({ r: 0.04, bodyH: 0.17, neckR: 0.016, neckH: 0.1, col: '#1f3a2a', op: 0.88, capCol: '#c9a24a', label: wineLblC[0], rough: 0.06 }); wb1.position.set(0.42, 0.785, -0.22); t.add(wb1);
    const wb2 = glassBottle({ r: 0.038, bodyH: 0.16, neckR: 0.015, neckH: 0.09, col: '#2a2a1a', op: 0.88, capCol: '#d8b25c', label: wineLblC[0], rough: 0.06 }); wb2.position.set(-0.44, 0.785, 0.2); t.add(wb2);
    t.position.set(x, 0, z); return t;
  };
  const tables = [makeTable(-2.85, -1.0), makeTable(3.1, 0.35), makeTable(-2.6, 1.65, 0.78), makeTable(1.9, -2.3, 0.86)];
  tables.forEach(t => g.add(t));
  // chairs around the tables (white covers, gold sash, oval back)
  const makeChair = (x, z, ry) => {
    const ch = grp();
    const seat = box(0.46, 0.09, 0.44, clothMat); seat.position.y = 0.46; ch.add(seat);
    const seatTop = box(0.44, 0.03, 0.42, std('#fbf6ec', 0.85)); seatTop.position.y = 0.515; ch.add(seatTop);
    for (const [lx, lz] of [[-0.2, 0.18], [0.2, 0.18], [-0.2, -0.18], [0.2, -0.18]]) { const lg = cyl(0.022, 0.022, 0.46, 8, goldM); lg.position.set(lx, 0.23, lz); ch.add(lg); }
    const back = sph(0.24, 16, 12, clothMat); back.scale.set(1.0, 1.25, 0.22); back.position.set(0, 0.86, -0.2); ch.add(back);
    const backRim = torus(0.25, 0.018, goldM, 8, 26); backRim.scale.set(1.0, 1.24, 1.0); backRim.position.set(0, 0.86, -0.16); ch.add(backRim);
    const sash = box(0.4, 0.11, 0.02, std('#c9a24a', 0.4, 0.3)); sash.position.set(0, 0.66, 0.24); ch.add(sash);
    for (const s of [-1, 1]) { const tl = box(0.07, 0.36, 0.015, std('#c9a24a', 0.4, 0.3)); tl.position.set(s * 0.07, 0.46, 0.25); tl.rotation.z = s * 0.14; ch.add(tl); }
    ch.position.set(x, 0, z); ch.rotation.y = ry; return ch;
  };
  const chairs = [];
  const tbls = [[-2.85, -1.0, 0.9], [3.1, 0.35, 0.9], [-2.6, 1.65, 0.86], [1.9, -2.3, 0.86]];
  for (const [tx, tz, rad] of tbls) for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.4; const cx = tx + Math.cos(a) * (rad + 0.32), cz = tz + Math.sin(a) * (rad + 0.32); chairs.push(makeChair(cx, cz, -a - Math.PI / 2)); }
  chairs.forEach(c => g.add(c));

  // ---- wedding cake on its own small table (left-front) ----
  const cakeT = grp();
  const ctTop = cyl(0.55, 0.55, 0.05, 28, clothMat); ctTop.position.y = 0.74; cakeT.add(ctTop);
  const ctSkirt = cyl(0.56, 0.72, 0.72, 28, clothMat, true); ctSkirt.position.y = 0.37; cakeT.add(ctSkirt);
  const ctSash = torus(0.5, 0.05, std('#c9a24a', 0.45, 0.3), 8, 26); ctSash.rotation.x = Math.PI / 2; ctSash.position.y = 0.5; cakeT.add(ctSash);
  const ctStand = cyl(0.4, 0.36, 0.04, 28, std('#e8e2d6', 0.25, 0.15)); ctStand.position.y = 0.785; cakeT.add(ctStand);
  const ctStandRim = torus(0.4, 0.018, goldM, 8, 30); ctStandRim.rotation.x = Math.PI / 2; ctStandRim.position.y = 0.805; cakeT.add(ctStandRim);
  const cakeWhite = std('#fbf6ea', 0.55);
  const tiers = [[0.32, 0.2, 0.9], [0.24, 0.17, 1.1], [0.16, 0.14, 1.27]];
  tiers.forEach(([tr, th, ty], ti) => {
    const t = cyl(tr, tr, th, 28, cakeWhite); t.position.y = ty; cakeT.add(t);
    const drip = torus(tr, 0.022, std('#e8c878', 0.35, 0.35), 8, 28); drip.rotation.x = Math.PI / 2; drip.position.y = ty + th / 2 - 0.02; cakeT.add(drip);
    const ribbon = torus(tr + 0.005, 0.012, std('#d8344a', 0.5), 6, 28); ribbon.rotation.x = Math.PI / 2; ribbon.position.y = ty - th * 0.1; cakeT.add(ribbon);
    // piped pearls around both edges + sugar blossoms
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; const pr = sph(0.012, 6, 5, std('#fffdf6', 0.4)); pr.position.set(Math.cos(a) * tr, ty - th / 2 + 0.016, Math.sin(a) * tr); cakeT.add(pr); }
    if (ti < 2) for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + ti * 0.4, rr2 = tr * 0.82;
      const bl = blossom(0.042, ti ? '#f8c8d2' : '#f2a0b4', 6, '#f6d47a', 800 + ti * 20 + i); bl.position.set(Math.cos(a) * rr2, ty + th / 2 + 0.012, Math.sin(a) * rr2); bl.rotation.x = -Math.PI / 2 + 0.2; bl.rotation.z = i; cakeT.add(bl);
      const lf = leafMesh(0.04, '#4a8a4a'); lf.position.set(Math.cos(a + 0.3) * rr2, ty + th / 2 + 0.002, Math.sin(a + 0.3) * rr2); lf.rotation.x = -Math.PI / 2; lf.rotation.z = a; cakeT.add(lf);
    }
  });
  const topper = grp();
  for (const s of [-1, 1]) { const fig = sph(0.04, 10, 8, std(s < 0 ? '#f6f2e8' : '#2a2e3c', 0.55)); fig.scale.set(0.8, 1.9, 0.7); fig.position.set(s * 0.045, 1.46, 0); topper.add(fig); const hd = sph(0.026, 8, 6, std('#fffdf7', 0.55)); hd.position.set(s * 0.045, 1.54, 0); topper.add(hd); }
  const heart = sph(0.035, 10, 8, std('#e0344a', 0.45)); heart.scale.set(1.2, 1, 0.7); heart.position.set(0, 1.59, 0); topper.add(heart);
  cakeT.add(topper);
  cakeT.position.set(-2.2, 0, 0.45); cakeT.rotation.y = 0.3; g.add(cakeT);

  // ---- foreground table corner (p29): white cloth, plates, cutlery, glasses, candles, flower vase, THE empty corked bottle ----
  const fgTable = grp();
  const fgTop = box(1.55, 0.06, 1.05, clothMat); fgTop.position.set(0, 0.755, 0); fgTable.add(fgTop);
  const fgCloth = box(1.6, 0.72, 1.1, canvasMat('wed_cloth', 256, 256, (cg, w, h) => { cg.fillStyle = '#f6f0e4'; cg.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 5) { cg.fillStyle = 'rgba(190,180,160,0.20)'; cg.fillRect(0, y, w, 1); } for (let x = 0; x < w; x += 5) { cg.fillStyle = 'rgba(255,255,255,0.18)'; cg.fillRect(x, 0, 1, h); } blotch(cg, w, h, 'rgba(150,130,100,A)', 6041, 8, 50, 0.10); }, { roughness: 0.92, normalStrength: 0.8, env: 0.2 })); fgCloth.position.set(0, 0.38, 0); fgCloth.castShadow = true; fgCloth.receiveShadow = true; fgTable.add(fgCloth);
  // drape folds hanging on the front/side of the cloth (vertical soft ridges)
  for (let i = 0; i < 9; i++) { const fold = cyl(0.035, 0.035, 0.68, 8, std('#efe8da', 0.9)); fold.position.set(-0.72 + i * 0.18, 0.38, 0.555); fold.scale.set(1, 1, 0.35); fgTable.add(fold); }
  const fgEdge = box(1.58, 0.03, 1.08, std('#fbf6ec', 0.85)); fgEdge.position.set(0, 0.79, 0); fgTable.add(fgEdge);
  // plates + cutlery
  const fgPlate = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), plateMat); fgPlate.rotation.x = -Math.PI / 2; fgPlate.position.set(-0.42, 0.795, -0.2); fgTable.add(fgPlate);
  const fgPlate2 = new THREE.Mesh(new THREE.CircleGeometry(0.145, 28), plateMat); fgPlate2.rotation.x = -Math.PI / 2; fgPlate2.position.set(-0.05, 0.795, 0.08); fgTable.add(fgPlate2);
  for (const [fx, fz] of [[-0.26, -0.2], [-0.58, -0.2], [0.1, 0.08]]) { const fork = grp(); const hnd = box(0.014, 0.007, 0.15, spunM); hnd.position.z = -0.02; fork.add(hnd); const head = box(0.028, 0.009, 0.05, spunM); head.position.z = 0.07; fork.add(head); fork.position.set(fx, 0.798, fz); fork.rotation.y = 0.2; fgTable.add(fork); }
  // tumblers with wine and a water carafe
  for (let i = 0; i < 3; i++) { const gl = tumbler({ r: 0.036, h: 0.15, liquid: i % 2 ? '#c84a5a' : '#e8b050', fill: 0.55 - i * 0.08 }); gl.position.set(-0.1 + i * 0.17, 0.79, -0.36 + (i % 2) * 0.07); fgTable.add(gl); }
  const carafe = grp(); const crBody = cyl(0.06, 0.075, 0.17, 18, glassMat('#e8f4f6', 0.3, 0.03, 0.2)); crBody.position.y = 0.085; carafe.add(crBody); const crNeck = cyl(0.03, 0.05, 0.08, 14, glassMat('#e8f4f6', 0.3, 0.03, 0.2)); crNeck.position.y = 0.2; carafe.add(crNeck); const crWater = cyl(0.058, 0.07, 0.09, 14, std('#d2e8ea', 0.1, 0, { transparent: true, opacity: 0.45 })); crWater.position.y = 0.06; carafe.add(crWater); carafe.position.set(-0.62, 0.79, -0.38); fgTable.add(carafe);
  // foreground flower vase + candle pair
  // low centrepiece so the foreground flowers never hide the actors behind them
  const fgVase = grp(); const fvBody = cyl(0.085, 0.065, 0.035, 20, goldM); fvBody.position.y = 0.018; fgVase.add(fvBody); const fvIn = cyl(0.07, 0.06, 0.012, 20, std('#8a2a22', 0.5)); fvIn.position.y = 0.038; fgVase.add(fvIn); const fvQ = flowerSpray({ n: 5, h: 0.07, spread: 0.075, cols: flCols, leafCol: '#4a7a4a', seed: 6901, size: 0.034, petals: 6 }); fvQ.position.y = 0.02; fgVase.add(fvQ); fgVase.position.set(-0.34, 0.79, -0.44); fgTable.add(fgVase);
  const fgCandles = [];
  for (const [cx, cz, hh] of [[-0.58, 0.02, 0.17], [0.08, -0.52, 0.22]]) {
    const hol = grp(); const hb = cyl(0.055, 0.065, 0.02, 16, goldM); hol.add(hb); const hs = cyl(0.02, 0.03, 0.07, 10, goldM); hs.position.y = 0.045; hol.add(hs); const hc = cyl(0.04, 0.03, 0.025, 12, goldM); hc.position.y = 0.09; hol.add(hc);
    const c = cyl(0.032, 0.036, hh, 14, std('#f6e6c8', 0.6)); c.position.y = 0.1 + hh / 2; hol.add(c);
    const fl = sph(0.028, 10, 8, basic('#ffe2a4')); fl.scale.set(1, 1.9, 1); fl.position.y = 0.1 + hh + 0.035; hol.add(fl); fgCandles.push(fl);
    hol.position.set(cx, 0.79, cz); fgTable.add(hol);
  }
  // the bottle: dark green glass, cork sealed, label, standing in the corner of the table
  const bottle = grp();
  const glassG = std('#1f4a34', 0.1, 0.18, { transparent: true, opacity: 0.9, envMapIntensity: 1.5 });
  const bBody = cyl(0.062, 0.066, 0.24, 24, glassG); bBody.position.y = 0.12; bottle.add(bBody);
  const bShoulder = cyl(0.026, 0.062, 0.09, 24, glassG); bShoulder.position.y = 0.285; bottle.add(bShoulder);
  const bNeck = cyl(0.024, 0.025, 0.1, 20, glassG); bNeck.position.y = 0.38; bottle.add(bNeck);
  const bLip = torus(0.026, 0.007, glassG, 8, 20); bLip.rotation.x = Math.PI / 2; bLip.position.y = 0.43; bottle.add(bLip);
  const bCork = cyl(0.021, 0.019, 0.05, 16, std('#c8a068', 0.85)); bCork.position.y = 0.445; bottle.add(bCork);
  // wax seal / foil collar + shoulder highlight ring
  const bFoil = cyl(0.0265, 0.0265, 0.035, 16, std('#8a2a22', 0.35, 0.45)); bFoil.position.y = 0.415; bottle.add(bFoil);
  const bLblC = cvs(256, 256); { const lg = bLblC[1]; lg.fillStyle = '#efe4c8'; lg.fillRect(0, 0, 256, 256); lg.strokeStyle = '#8a2a22'; lg.lineWidth = 8; lg.strokeRect(12, 12, 232, 232); lg.fillStyle = '#8a2a22'; lg.font = FONT(40, 900); lg.textAlign = 'center'; lg.textBaseline = 'middle'; lg.fillText('ГОРЬКАЯ', 128, 92); lg.fillStyle = '#b8243a'; for (const [cx, cy, s] of [[128, 168, 1.5], [92, 176, 0.8], [164, 176, 0.8]]) { lg.save(); lg.translate(cx, cy); lg.scale(s, s); lg.beginPath(); lg.moveTo(0, 18); lg.bezierCurveTo(-38, -10, -22, -38, 0, -16); lg.bezierCurveTo(22, -38, 38, -10, 0, 18); lg.fill(); lg.restore(); } lg.fillStyle = 'rgba(60,40,20,0.65)'; lg.font = FONT(22, 800); lg.fillText('1996', 128, 226); }
  const bLblMat = new THREE.MeshStandardMaterial({ map: mkTex(bLblC[0], { repeat: false }), roughness: 0.8 });
  const bLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.0635, 0.0665, 0.17, 24, 1, true, -0.95, 1.9), bLblMat); bLabel.position.y = 0.12; bLabel.rotation.y = 0.0; bottle.add(bLabel);
  bottle.position.set(0.52, 0.785, 0.12); bottle.rotation.y = -0.35; fgTable.add(bottle);
  // a glass standing next to it, untouched
  const fgGlass = tumbler({ r: 0.036, h: 0.17, liquid: '#c84a5a', fill: 0.42 }); fgGlass.position.set(0.22, 0.79, 0.24); fgTable.add(fgGlass);
  // folded napkin with a sprig of lavender + place card
  const fgNap = grp(); const nn = box(0.12, 0.03, 0.16, napkinM); fgNap.add(nn); const nring = torus(0.03, 0.008, goldM, 6, 14); nring.rotation.x = Math.PI / 2; nring.position.y = 0.02; fgNap.add(nring); fgNap.position.set(0.3, 0.81, -0.14); fgNap.rotation.y = 0.3; fgTable.add(fgNap);
  fgTable.position.set(0.55, 0, 2.75); fgTable.rotation.y = -0.3; g.add(fgTable);

  // ---- update: gentle candle flicker + chandelier turn (deterministic, absolute time) ----
  const update = (sec) => {
    topper.rotation.y = Math.sin(sec * 0.8) * 0.08;
    chand.rotation.y = sec * 0.12;
    bottle.rotation.y = -0.35 + Math.sin(sec * 0.5) * 0.015;
    for (let ti = 0; ti < tables.length; ti++) {
      const fl = tables[ti].userData.flames || [];
      for (let k = 0; k < fl.length; k++) { const s = 0.9 + 0.14 * Math.sin(sec * 7.3 + ti * 2.1 + k * 3.4); fl[k].scale.set(s, 1.8 * s, s); }
    }
    for (let k = 0; k < fgCandles.length; k++) { const s = 0.9 + 0.14 * Math.sin(sec * 8.1 + k * 2.7); fgCandles[k].scale.set(s, 1.9 * s, s); }
    for (let k = 0; k < stringBulbs.length; k++) { const s = 1 + 0.07 * Math.sin(sec * 1.6 + k * 0.9); stringBulbs[k].scale.set(s, 1.25 * s, s); }
  };
  update(0);
  return { group: g, update, bottle };
}
