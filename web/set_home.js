// SET 2 — the 2010 living room (home by day / homeNight): parquet, wallpaper, wall carpet (ковёр),
// window with live street view (day / ambulance / night), curtains, TV with live match feed,
// sofa, grandpa's armchair, sideboard under the window with a memorial still-life, wall clock,
// tear-off calendar 2010, floor lamp, pendant lamp and a "millionaire" table with cash bundles.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, glowMat, grp, place, box, cyl, sph, torus, cone, plane, tube, STR, clamp, smooth, lerp, FONT, drawFitted, wrapFitted, blotch, speck, rr, std, basic, gplane, meshPlane, dynTex, portraitCanvas, blossom, leafMesh, flowerSpray, grassClump, glassBottle, tumbler, pictureFrame, V3 } from './setutil.js';
import { drawCast } from './cast.js';

function paintParquet(g, w, h) {
  g.fillStyle = '#9a6a38'; g.fillRect(0, 0, w, h);
  const r = rng(401), ph = 64;
  for (let y = 0; y < h; y += ph) {
    const off = ((y / ph) % 2) * 80;
    for (let x = -80; x < w; x += 160) {
      const bx = x + off, v = 0.82 + r() * 0.34;
      g.fillStyle = `rgb(${Math.round(154 * v)},${Math.round(104 * v)},${Math.round(52 * v)})`;
      g.fillRect(bx + 1, y + 1, 158, ph - 2);
      g.strokeStyle = 'rgba(40,22,8,0.65)'; g.lineWidth = 2; g.strokeRect(bx + 1, y + 1, 158, ph - 2);
      for (let k = 0; k < 7; k++) { g.strokeStyle = `rgba(70,40,16,${0.12 + r() * 0.2})`; g.lineWidth = 1 + r() * 1.6; const yy = y + 6 + r() * (ph - 12); g.beginPath(); g.moveTo(bx + 6, yy); g.bezierCurveTo(bx + 50, yy + (r() - 0.5) * 8, bx + 100, yy - (r() - 0.5) * 8, bx + 156, yy); g.stroke(); }
    }
  }
  speck(g, w, h, 402, 900, 0.08);
}
function paintWallpaper(g, w, h) {
  g.fillStyle = '#e7d3ac'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(210,170,110,0.35)'; g.fillRect(x, 0, 26, h); g.fillStyle = 'rgba(255,244,214,0.35)'; g.fillRect(x + 26, 0, 6, h); }
  const r = rng(411);
  for (let y = 22; y < h; y += 84) for (let x = 46; x < w; x += 96) {
    const cx = x + (Math.round(y / 84) % 2) * 48;
    g.strokeStyle = 'rgba(176,128,74,0.5)'; g.lineWidth = 3;
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.beginPath(); g.ellipse(cx + Math.cos(a) * 9, y + Math.sin(a) * 9, 6, 3.4, a, 0, 7); g.stroke(); }
    g.fillStyle = 'rgba(196,144,80,0.55)'; g.beginPath(); g.arc(cx, y, 3.2, 0, 7); g.fill();
  }
  blotch(g, w, h, 'rgba(120,86,40,A)', 412, 16, 90, 0.14);
}
function paintCarpet(g, w, h) {
  g.fillStyle = '#7c1f24'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d8b25c'; g.lineWidth = 20; g.strokeRect(26, 26, w - 52, h - 52);
  g.strokeStyle = '#2a4a5a'; g.lineWidth = 10; g.strokeRect(48, 48, w - 96, h - 96);
  g.strokeStyle = '#e8c878'; g.lineWidth = 5; g.strokeRect(64, 64, w - 128, h - 128);
  const med = (cx, cy, rx, ry, cols) => {
    for (let i = 0; i < cols.length; i++) { g.fillStyle = cols[i]; g.beginPath(); g.ellipse(cx, cy, rx * (1 - i * 0.24), ry * (1 - i * 0.24), 0, 0, 7); g.fill(); }
  };
  med(w / 2, h / 2, 150, 220, ['#d8b25c', '#1e3a48', '#e8dcc0', '#a82a2e', '#d8b25c', '#1e3a48', '#e8dcc0']);
  for (const [cx, cy] of [[110, 110], [w - 110, 110], [110, h - 110], [w - 110, h - 110]]) med(cx, cy, 62, 62, ['#d8b25c', '#1e3a48', '#e85a5a', '#e8dcc0']);
  for (const [cx, cy] of [[w / 2, 120], [w / 2, h - 120], [120, h / 2], [w - 120, h / 2]]) med(cx, cy, 46, 80, ['#2a4a5a', '#e8c878', '#a82a2e']);
}
function paintWallCarpet(g, w, h) {
  g.fillStyle = '#274a44'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c9a24a'; g.lineWidth = 14; g.strokeRect(16, 16, w - 32, h - 32);
  g.strokeStyle = '#e8d8a8'; g.lineWidth = 4; g.strokeRect(34, 34, w - 68, h - 68);
  const cx = w / 2, cy = h / 2;
  for (let i = 0; i < 7; i++) { g.fillStyle = ['#c9a24a', '#7a2a2e', '#e8d8a8', '#1e3a48', '#c9a24a', '#7a2a2e', '#e8d8a8'][i]; g.beginPath(); g.ellipse(cx, cy, 130 - i * 16, 190 - i * 24, 0, 0, 7); g.fill(); }
  for (const [x, y] of [[96, 96], [w - 96, 96], [96, h - 96], [w - 96, h - 96]]) { g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(x, y, 38, 0, 7); g.fill(); g.fillStyle = '#7a2a2e'; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); }
}
function paintRug(g, w, h) {
  g.fillStyle = '#7a2c30'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8a3a3c'; g.fillRect(18, 18, w - 36, h - 36);
  g.strokeStyle = '#d8b25c'; g.lineWidth = 8; g.strokeRect(18, 18, w - 36, h - 36);
  g.strokeStyle = '#e8d8b0'; g.lineWidth = 4; g.strokeRect(34, 34, w - 68, h - 68);
  g.strokeStyle = 'rgba(216,178,92,0.5)'; g.lineWidth = 3;
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(60 + i * 44, 60); g.lineTo(60 + i * 44, h - 60); g.stroke(); }
  for (let j = 0; j < 6; j++) { g.beginPath(); g.moveTo(60, 60 + j * 78); g.lineTo(w - 60, 60 + j * 78); g.stroke(); }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i + j) % 2 ? 'rgba(232,216,176,0.75)' : 'rgba(216,178,92,0.8)'; g.beginPath(); g.moveTo(60 + i * 44 + 22, 60 + j * 78 + 14); g.lineTo(60 + i * 44 + 36, 60 + j * 78 + 39); g.lineTo(60 + i * 44 + 22, 60 + j * 78 + 64); g.lineTo(60 + i * 44 + 8, 60 + j * 78 + 39); g.closePath(); g.fill(); }
}
function fabricTex(kind) {
  return (g, w, h) => {
    const base = kind === 'sofa' ? [92, 112, 76] : kind === 'arm' ? [112, 54, 44] : [196, 132, 64];
    g.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(0, y, w, 2); }
    for (let x = 0; x < w; x += 4) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x, 0, 2, h); }
    blotch(g, w, h, 'rgba(10,10,10,A)', base[0] + base[1], 18, 70, 0.22);
    if (kind === 'sofa') { g.strokeStyle = 'rgba(255,240,200,0.22)'; g.lineWidth = 4; for (let y = 28; y < h; y += 56) for (let x = 28; x < w; x += 56) { g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 10, y); g.lineTo(x, y + 10); g.lineTo(x - 10, y); g.closePath(); g.stroke(); } }
    if (kind === 'arm') { g.strokeStyle = 'rgba(255,214,160,0.2)'; g.lineWidth = 3; for (let y = 32; y < h; y += 64) for (let x = 32; x < w; x += 64) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); } }
  };
}
function paintWoodFurn(g, w, h) {
  g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h);
  const r = rng(431);
  for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(${70 + r() * 40},${44 + r() * 26},${22 + r() * 16},0.5)`; g.fillRect(0, i * 44, w, 42); g.fillStyle = 'rgba(16,8,4,0.8)'; g.fillRect(0, i * 44 + 42, w, 3); for (let k = 0; k < 10; k++) { g.strokeStyle = `rgba(26,14,8,${0.15 + r() * 0.25})`; g.lineWidth = 1 + r() * 2; const yy = i * 44 + 6 + r() * 30; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + 5, w * 0.6, yy - 5, w, yy); g.stroke(); } }
  speck(g, w, h, 432, 700, 0.1);
}
function paintStucco(g, w, h) { g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h); blotch(g, w, h, 'rgba(150,130,100,A)', 441, 16, 80, 0.12); speck(g, w, h, 442, 500, 0.05); }

// ---- live canvas: the window (street view) ----
function drawWindow(g, w, h, mode, sec) {
  const night = mode === 'night';
  // sky
  const sky = g.createLinearGradient(0, 0, 0, h);
  if (night) { sky.addColorStop(0, '#060c24'); sky.addColorStop(0.45, '#132048'); sky.addColorStop(0.75, '#2a3558'); sky.addColorStop(1, '#3a3c50'); }
  else { sky.addColorStop(0, '#2f7bd8'); sky.addColorStop(0.42, '#6fb0ee'); sky.addColorStop(0.72, '#b4d9f6'); sky.addColorStop(1, '#e4eef4'); }
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  if (night) {
    const rs = rng(4101);
    for (let i = 0; i < 90; i++) { const x = rs() * w, y = rs() * h * 0.46, s2 = 0.6 + rs() * 1.5; g.fillStyle = `rgba(220,232,255,${0.25 + rs() * 0.6})`; g.fillRect(x, y, s2, s2); }
    const mx = w * 0.78, my = h * 0.15;
    const mgl = g.createRadialGradient(mx, my, 6, mx, my, 120);
    mgl.addColorStop(0, 'rgba(235,240,255,0.42)'); mgl.addColorStop(0.35, 'rgba(170,195,255,0.16)'); mgl.addColorStop(1, 'rgba(120,150,255,0)');
    g.fillStyle = mgl; g.fillRect(mx - 120, my - 120, 240, 240);
    g.fillStyle = '#f2ecd4'; g.beginPath(); g.arc(mx, my, 30, 0, 7); g.fill();
    g.fillStyle = 'rgba(200,196,178,0.5)'; for (const [dx, dy, rr2] of [[-9, -6, 5], [7, 5, 7], [-3, 10, 4], [11, -9, 3]]) { g.beginPath(); g.arc(mx + dx, my + dy, rr2, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(10,18,48,0.96)'; g.beginPath(); g.arc(mx + 13, my - 7, 27, 0, 7); g.fill();
  } else {
    const sx = w * 0.18, sy = h * 0.14;
    const sgl = g.createRadialGradient(sx, sy, 4, sx, sy, 130);
    sgl.addColorStop(0, 'rgba(255,252,232,1)'); sgl.addColorStop(0.14, 'rgba(255,244,196,0.9)'); sgl.addColorStop(0.45, 'rgba(255,232,160,0.3)'); sgl.addColorStop(1, 'rgba(255,226,150,0)');
    g.fillStyle = sgl; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,252,236,0.95)'; g.beginPath(); g.arc(sx, sy, 22, 0, 7); g.fill();
  }
  // soft layered clouds drifting slowly
  const cloud = (cx, cy, sc, tone) => {
    const x = cx * w + Math.sin(sec * 0.045 + cx * 9) * 12, y = cy * h;
    const base = night ? [58, 72, 112] : [255, 255, 255];
    for (const [dx, dy, rr2, a] of [[-52, 12, 24, 0.55], [-26, -4, 31, 0.8], [2, -12, 34, 0.9], [30, -2, 28, 0.8], [54, 12, 22, 0.55], [0, 14, 30, 0.7]]) {
      g.fillStyle = `rgba(${base[0] - tone * 22},${base[1] - tone * 18},${base[2] - tone * 10},${(night ? 0.38 : 0.78) * a})`;
      g.beginPath(); g.arc(x + dx * sc, y + dy * sc, rr2 * sc, 0, 7); g.fill();
    }
    g.fillStyle = night ? 'rgba(30,40,72,0.35)' : 'rgba(150,180,215,0.32)';
    g.beginPath(); g.ellipse(x, y + 20 * sc, 64 * sc, 10 * sc, 0, 0, 7); g.fill();
  };
  cloud(0.22, 0.16, 1.05, 0); cloud(0.6, 0.1, 0.85, 1); cloud(0.88, 0.24, 0.62, 0); cloud(0.44, 0.27, 0.5, 1); cloud(0.06, 0.32, 0.45, 0);
  // far skyline
  g.fillStyle = night ? '#141c32' : '#8fa6bd';
  for (const [x0, tw, th] of [[0.03, 0.12, 0.07], [0.16, 0.08, 0.1], [0.3, 0.14, 0.06], [0.52, 0.1, 0.09], [0.7, 0.15, 0.065], [0.9, 0.1, 0.08]]) g.fillRect(x0 * w, h * 0.56 - th * h * 1.6, tw * w, th * h * 1.6 + h * 0.2);
  // panel houses with facade detail (seams, balconies, frames, lit rooms, antennas)
  const house = (x, y, ww, hh, col, col2, winCol, seed) => {
    const rh = rng(seed);
    const gr = g.createLinearGradient(x, y, x + ww, y);
    gr.addColorStop(0, col2); gr.addColorStop(0.25, col); gr.addColorStop(0.8, col); gr.addColorStop(1, col2);
    g.fillStyle = gr; g.fillRect(x, y, ww, hh);
    g.strokeStyle = night ? 'rgba(0,0,0,0.35)' : 'rgba(70,70,70,0.18)'; g.lineWidth = 2;
    const floorH = hh / Math.max(5, Math.round(hh / 34));
    for (let yy = y; yy < y + hh; yy += floorH) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + ww, yy); g.stroke(); }
    g.fillStyle = night ? '#0e1424' : '#5c5850'; g.fillRect(x - 5, y - 10, ww + 10, 12);
    g.fillStyle = night ? '#1a2236' : '#77736a'; g.fillRect(x - 3, y - 16, ww + 6, 7);
    for (const ax of [0.22, 0.68]) { g.strokeStyle = night ? '#05070e' : '#3a3a3e'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + ww * ax, y - 16); g.lineTo(x + ww * ax, y - 52); g.moveTo(x + ww * ax - 12, y - 44); g.lineTo(x + ww * ax + 12, y - 44); g.moveTo(x + ww * ax - 8, y - 36); g.lineTo(x + ww * ax + 8, y - 36); g.stroke(); }
    const cols = Math.max(3, Math.floor(ww / 42)), rows = Math.max(4, Math.floor(hh / 38));
    const cw = ww / cols, rh2 = hh / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const wx = x + i * cw + cw * 0.22, wy = y + j * rh2 + rh2 * 0.24, ww2 = cw * 0.56, hh2 = rh2 * 0.58;
      const lit = night && ((i * 7 + j * 3 + seed) % 5 < 2);
      g.fillStyle = night ? '#0c1220' : '#e8e4d8'; g.fillRect(wx - 3, wy - 3, ww2 + 6, hh2 + 6);
      const wg = g.createLinearGradient(wx, wy, wx + ww2, wy + hh2);
      if (lit) { wg.addColorStop(0, '#ffe6a8'); wg.addColorStop(0.6, '#ffcf78'); wg.addColorStop(1, '#d89a48'); }
      else if (night) { wg.addColorStop(0, '#1a2646'); wg.addColorStop(0.55, '#0e1630'); wg.addColorStop(1, '#182444'); }
      else { wg.addColorStop(0, '#c8e4f6'); wg.addColorStop(0.45, '#7fa8cc'); wg.addColorStop(0.55, '#5a82a8'); wg.addColorStop(1, '#8fb6d6'); }
      g.fillStyle = wg; g.fillRect(wx, wy, ww2, hh2);
      if (lit && rh() > 0.35) { g.fillStyle = 'rgba(120,70,40,0.45)'; g.fillRect(wx, wy, ww2 * 0.28, hh2); g.fillRect(wx + ww2 * 0.72, wy, ww2 * 0.28, hh2); }
      g.strokeStyle = night ? 'rgba(160,180,220,0.25)' : 'rgba(240,250,255,0.45)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(wx + ww2 * 0.5, wy); g.lineTo(wx + ww2 * 0.5, wy + hh2); g.stroke();
      g.fillStyle = night ? 'rgba(210,225,255,0.10)' : 'rgba(255,255,255,0.30)'; g.beginPath(); g.moveTo(wx + 2, wy + hh2 * 0.55); g.lineTo(wx + ww2 * 0.7, wy + 2); g.lineTo(wx + ww2 * 0.92, wy + 2); g.lineTo(wx + 2, wy + hh2 * 0.85); g.closePath(); g.fill();
      if ((i + Math.floor(seed / 3)) % 3 === 0 && j < rows - 1) {
        g.fillStyle = night ? 'rgba(12,18,32,0.9)' : 'rgba(90,92,96,0.55)'; g.fillRect(wx - 8, wy + hh2 + 3, ww2 + 16, 6);
        g.strokeStyle = night ? 'rgba(80,96,128,0.65)' : 'rgba(70,74,80,0.7)'; g.lineWidth = 1.5;
        for (let k = 0; k <= 8; k++) { const bx = wx - 8 + k * (ww2 + 16) / 8; g.beginPath(); g.moveTo(bx, wy + hh2 + 3); g.lineTo(bx, wy + hh2 - 7); g.stroke(); }
        g.beginPath(); g.moveTo(wx - 8, wy + hh2 - 7); g.lineTo(wx + ww2 + 8, wy + hh2 - 7); g.stroke();
        if (rh() > 0.6) { g.fillStyle = night ? '#1a2238' : '#9a9488'; g.fillRect(wx + ww2 * 0.1, wy + hh2 + 9, 22, 14); }
      }
    }
    const ents = Math.max(1, Math.floor(ww / 150));
    for (let e = 0; e < ents; e++) {
      const ex = x + (e + 0.5) * ww / ents - 24, ey = y + hh - 44;
      g.fillStyle = night ? '#0a0e18' : '#3c3a38'; g.fillRect(ex, ey, 48, 44);
      g.fillStyle = night ? '#ffd58a' : '#8a6a48'; g.fillRect(ex + 6, ey + 6, 16, 38);
      g.fillStyle = night ? '#ffcf80' : '#5a7290'; g.fillRect(ex + 26, ey + 6, 16, 38);
      g.fillStyle = night ? '#131a2c' : '#8a867e'; g.fillRect(ex - 4, ey - 6, 56, 7);
      if (night) { const eg = g.createRadialGradient(ex + 24, ey + 8, 2, ex + 24, ey + 8, 46); eg.addColorStop(0, 'rgba(255,210,130,0.55)'); eg.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = eg; g.fillRect(ex - 24, ey - 40, 96, 96); }
    }
  };
  const wy = h * 0.50;
  house(w * 0.02, wy, w * 0.4, h * 0.5, night ? '#1a2238' : '#b8b0a0', night ? '#121a2e' : '#9c9484', '#5a7a9a', 11);
  house(w * 0.5, wy - 24, w * 0.48, h * 0.54, night ? '#1e263e' : '#c6baa6', night ? '#141c32' : '#aa9e8a', '#5f82a4', 23);
  // trees in the yard: layered foliage with lit top and dark underside
  const tree = (cx, cy, rad, seed) => {
    const rt = rng(seed);
    const tx = cx * w, ty = cy * h;
    g.strokeStyle = night ? '#0e0e14' : '#4a3a28'; g.lineWidth = Math.max(5, rad * 0.1); g.lineCap = 'round';
    g.beginPath(); g.moveTo(tx, ty + rad * 0.85); g.lineTo(tx + 4, ty + rad * 0.15); g.stroke();
    for (const sdir of [-1, 1]) { g.beginPath(); g.moveTo(tx, ty + rad * 0.5); g.quadraticCurveTo(tx + sdir * rad * 0.3, ty + rad * 0.15, tx + sdir * rad * 0.55, ty - rad * 0.15); g.stroke(); }
    const dark = night ? '#0d2018' : '#2c6230', mid = night ? '#12291e' : '#3f8a3c', light = night ? '#183424' : '#66aa56';
    for (let li = 0; li < 3; li++) {
      const col = [dark, mid, light][li], n = 16 - li * 3;
      for (let i = 0; i < n; i++) {
        const a = rt() * Math.PI * 2, rr2 = rad * (0.15 + rt() * 0.65) * (1 - li * 0.16);
        const px = tx + Math.cos(a) * rr2, py = ty + Math.sin(a) * rr2 * 0.72 - rad * 0.3 + li * rad * 0.12;
        g.fillStyle = col; g.beginPath(); g.arc(px, py, rad * (0.26 + rt() * 0.16) * (1 - li * 0.1), 0, 7); g.fill();
      }
    }
    if (!night) { g.fillStyle = 'rgba(180,220,130,0.30)'; for (let i = 0; i < 7; i++) { const a = rt() * 6.28; g.beginPath(); g.arc(tx + Math.cos(a) * rad * 0.4, ty - rad * 0.5 + Math.sin(a) * rad * 0.28, rad * 0.16, 0, 7); g.fill(); } }
  };
  tree(0.14, 0.7, 96, 31); tree(0.3, 0.77, 74, 32); tree(0.86, 0.72, 104, 33); tree(0.68, 0.8, 62, 34); tree(0.47, 0.74, 56, 35);
  // street, sidewalk, parked cars, street lamps
  const roadY = h * 0.86;
  const swg = g.createLinearGradient(0, roadY - 14, 0, roadY);
  swg.addColorStop(0, night ? '#20242e' : '#b0aaa0'); swg.addColorStop(1, night ? '#141822' : '#8e8a82');
  g.fillStyle = swg; g.fillRect(0, roadY - 14, w, 16);
  g.fillStyle = night ? '#0d1018' : '#6e6c68'; g.fillRect(0, roadY, w, 5);
  const ag = g.createLinearGradient(0, roadY, 0, h);
  if (night) { ag.addColorStop(0, '#181c28'); ag.addColorStop(0.5, '#202636'); ag.addColorStop(1, '#10141e'); }
  else { ag.addColorStop(0, '#666a72'); ag.addColorStop(0.35, '#888c94'); ag.addColorStop(1, '#6e727a'); }
  g.fillStyle = ag; g.fillRect(0, roadY + 4, w, h - roadY);
  g.fillStyle = night ? 'rgba(210,200,160,0.65)' : 'rgba(240,238,220,0.9)';
  for (let x = 26; x < w; x += 68) g.fillRect(x, roadY + (h - roadY) * 0.56, 34, 5);
  for (let i = 0; i < 4; i++) g.fillRect(w * 0.06 + i * 17, roadY + 12, 9, (h - roadY) * 0.5);
  const car = (cx, cy, sc2, col, colDark, lightsOn) => {
    g.save(); g.translate(cx, cy); g.scale(sc2, sc2);
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(0, 26, 82, 12, 0, 0, 7); g.fill();
    const bg = g.createLinearGradient(0, -28, 0, 28); bg.addColorStop(0, col); bg.addColorStop(0.55, col); bg.addColorStop(1, colDark);
    g.fillStyle = bg; g.beginPath(); g.moveTo(-74, 16); g.lineTo(-70, -6); g.quadraticCurveTo(-64, -16, -44, -18); g.lineTo(-28, -38); g.quadraticCurveTo(-20, -44, -4, -44); g.lineTo(28, -44); g.quadraticCurveTo(44, -42, 54, -20); g.quadraticCurveTo(74, -18, 78, -4); g.lineTo(80, 16); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(-64, -8); g.lineTo(-40, -16); g.lineTo(-26, -36); g.lineTo(-8, -40); g.lineTo(-12, -16); g.closePath(); g.fill();
    g.fillStyle = night ? '#162238' : '#9ad0ee';
    g.beginPath(); g.moveTo(-24, -36); g.lineTo(-8, -39); g.lineTo(-8, -20); g.lineTo(-38, -20); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-2, -39); g.lineTo(24, -39); g.lineTo(36, -20); g.lineTo(-2, -20); g.closePath(); g.fill();
    g.strokeStyle = colDark; g.lineWidth = 3; g.beginPath(); g.moveTo(-2, -40); g.lineTo(-2, -18); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-34, -18); g.lineTo(-36, 16); g.moveTo(14, -18); g.lineTo(18, 16); g.stroke();
    g.fillStyle = lightsOn ? '#fff2c0' : (night ? '#3a3428' : '#e8e8e0'); g.beginPath(); g.roundRect(68, -6, 12, 12, 4); g.fill();
    g.fillStyle = night ? '#e83a2a' : '#a82a22'; g.beginPath(); g.roundRect(-78, -4, 8, 12, 3); g.fill();
    if (lightsOn) { const lg = g.createRadialGradient(96, 0, 2, 130, 0, 60); lg.addColorStop(0, 'rgba(255,232,170,0.55)'); lg.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = lg; g.fillRect(70, -50, 120, 100); }
    for (const wx of [-46, 48]) { g.fillStyle = '#101218'; g.beginPath(); g.arc(wx, 20, 16, 0, 7); g.fill(); g.fillStyle = '#8a9098'; g.beginPath(); g.arc(wx, 20, 8, 0, 7); g.fill(); g.fillStyle = '#3a3e46'; g.beginPath(); g.arc(wx, 20, 3, 0, 7); g.fill(); }
    g.restore();
  };
  car(w * 0.34, roadY + 26, 0.95, night ? '#2a2e3a' : '#8a2a2a', night ? '#141722' : '#521418', false);
  car(w * 0.73, roadY + 46, 1.1, night ? '#30364a' : '#c8c4bc', night ? '#181c2c' : '#8a867e', night);
  car(w * 0.92, roadY + 22, 0.8, night ? '#242836' : '#3a5a7a', night ? '#121622' : '#1e3248', false);
  for (const lx of [0.08, 0.58]) {
    const px = lx * w, py = roadY - 8;
    g.strokeStyle = night ? '#0a0c14' : '#3a4048'; g.lineWidth = 4; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - 108); g.quadraticCurveTo(px, py - 120, px + 18, py - 120); g.stroke();
    g.fillStyle = night ? '#fff0c0' : '#e8e4d4'; g.beginPath(); g.ellipse(px + 20, py - 117, 9, 4, 0, 0, 7); g.fill();
    if (night) {
      const lg = g.createRadialGradient(px + 20, py - 114, 2, px + 20, py - 114, 90);
      lg.addColorStop(0, 'rgba(255,224,150,0.62)'); lg.addColorStop(0.4, 'rgba(255,200,110,0.2)'); lg.addColorStop(1, 'rgba(255,190,90,0)');
      g.fillStyle = lg; g.fillRect(px - 90, py - 204, 220, 200);
      g.fillStyle = 'rgba(255,220,150,0.14)'; g.beginPath(); g.ellipse(px + 20, roadY + 24, 70, 16, 0, 0, 7); g.fill();
    }
  }
  g.strokeStyle = night ? 'rgba(0,0,0,0.5)' : 'rgba(50,50,60,0.35)'; g.lineWidth = 1.5;
  for (const wy2 of [roadY - 86, roadY - 78]) { g.beginPath(); g.moveTo(0, wy2); g.quadraticCurveTo(w * 0.5, wy2 + 14, w, wy2 - 2); g.stroke(); }
  // ambulance (week later beat)
  if (mode === 'amb') {
    const ax = w * 0.10 + Math.sin(sec * 1.1) * 3, ay = h * 0.72;
    g.fillStyle = 'rgba(0,0,0,0.42)'; g.beginPath(); g.ellipse(ax + 148, ay + 126, 152, 15, 0, 0, 7); g.fill();
    const abg = g.createLinearGradient(0, ay, 0, ay + 116); abg.addColorStop(0, '#ffffff'); abg.addColorStop(0.55, '#eef1f4'); abg.addColorStop(1, '#c4cad2');
    g.fillStyle = abg; g.strokeStyle = '#151820'; g.lineWidth = 5; g.beginPath(); g.roundRect(ax, ay, 214, 108, 12); g.fill(); g.stroke();
    const cbg = g.createLinearGradient(0, ay + 26, 0, ay + 108); cbg.addColorStop(0, '#ffffff'); cbg.addColorStop(1, '#bfc6ce');
    g.fillStyle = cbg; g.beginPath(); g.moveTo(ax + 206, ay + 36); g.lineTo(ax + 260, ay + 36); g.quadraticCurveTo(ax + 286, ay + 44, ax + 292, ay + 68); g.lineTo(ax + 294, ay + 108); g.lineTo(ax + 206, ay + 108); g.closePath(); g.fill(); g.stroke();
    const wg2 = g.createLinearGradient(ax + 236, ay + 40, ax + 280, ay + 76); wg2.addColorStop(0, '#cfeaf8'); wg2.addColorStop(0.5, '#6fa6cc'); wg2.addColorStop(1, '#365e82');
    g.fillStyle = wg2; g.beginPath(); g.moveTo(ax + 226, ay + 44); g.lineTo(ax + 258, ay + 44); g.quadraticCurveTo(ax + 274, ay + 48, ax + 282, ay + 76); g.lineTo(ax + 226, ay + 76); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#d8342c'; g.fillRect(ax + 4, ay + 58, 202, 20);
    g.fillStyle = '#ffffff'; g.font = FONT(26, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('03', ax + 104, ay + 68);
    g.fillStyle = '#d8342c'; g.fillRect(ax + 88, ay + 12, 36, 10); g.fillRect(ax + 101, ay - 4, 10, 38);
    g.strokeStyle = 'rgba(20,24,30,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax + 54, ay + 6); g.lineTo(ax + 54, ay + 100); g.moveTo(ax + 126, ay + 6); g.lineTo(ax + 126, ay + 100); g.stroke();
    g.fillStyle = '#e8b830'; g.fillRect(ax + 12, ay + 88, 40, 6);
    for (const wx of [ax + 50, ax + 230]) { g.fillStyle = '#0f1116'; g.beginPath(); g.arc(wx, ay + 108, 27, 0, 7); g.fill(); g.fillStyle = '#9aa0aa'; g.beginPath(); g.arc(wx, ay + 108, 13, 0, 7); g.fill(); g.fillStyle = '#4a505a'; g.beginPath(); g.arc(wx, ay + 108, 6, 0, 7); g.fill(); }
    const flash = Math.floor(sec * 5) % 2 === 0;
    g.fillStyle = flash ? '#56beff' : '#1a3a8a'; g.beginPath(); g.roundRect(ax + 216, ay + 12, 44, 16, 7); g.fill();
    const bl = g.createRadialGradient(ax + 238, ay + 20, 4, ax + 238, ay + 20, 96);
    bl.addColorStop(0, flash ? 'rgba(120,205,255,0.75)' : 'rgba(60,110,220,0.28)'); bl.addColorStop(1, 'rgba(80,160,255,0)');
    g.fillStyle = bl; g.fillRect(ax + 140, ay - 80, 200, 200);
    g.fillStyle = flash ? 'rgba(90,180,255,0.22)' : 'rgba(40,80,200,0.10)'; g.beginPath(); g.ellipse(ax + 200, ay + 136, 130, 12, 0, 0, 7); g.fill();
  }
  // glass reflection streaks
  g.fillStyle = night ? 'rgba(160,190,255,0.06)' : 'rgba(255,255,255,0.11)';
  g.beginPath(); g.moveTo(w * 0.05, h); g.lineTo(w * 0.33, 0); g.lineTo(w * 0.49, 0); g.lineTo(w * 0.21, h); g.closePath(); g.fill();
  g.fillStyle = night ? 'rgba(160,190,255,0.035)' : 'rgba(255,255,255,0.07)';
  g.beginPath(); g.moveTo(w * 0.6, h); g.lineTo(w * 0.8, 0); g.lineTo(w * 0.87, 0); g.lineTo(w * 0.67, h); g.closePath(); g.fill();
}

// ---- live canvas: the TV screen ----
function drawTv(g, w, h, mode, sec) {
  if (mode === 'off') {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#10141a'); gr.addColorStop(0.5, '#1a2028'); gr.addColorStop(1, '#0a0c10'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(180,210,255,0.08)'; g.beginPath(); g.moveTo(w * 0.1, h); g.lineTo(w * 0.45, 0); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.27, h); g.closePath(); g.fill();
    return;
  }
  // football broadcast: ЧМ-2010 final, Spain vs Netherlands, 1:0 at 116'
  g.fillStyle = '#1f7a3c'; g.fillRect(0, 0, w, h);
  // mown pitch stripes
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#258a44' : '#1f7a3c'; g.fillRect(0, i * h / 8, w, h / 8 + 1); }
  // slight perspective stands
  g.fillStyle = '#16324e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * 0.16); g.lineTo(0, h * 0.16); g.closePath(); g.fill();
  g.fillStyle = '#e85a2a'; for (let i = 0; i < 40; i++) { g.fillRect(20 + i * 34, h * 0.06 + (i % 3) * 6, 22, 12); }
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(0, h * 0.16, w, 4);
  // pitch lines
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 4; g.strokeRect(w * 0.06, h * 0.24, w * 0.88, h * 0.62);
  g.beginPath(); g.moveTo(w * 0.5, h * 0.24); g.lineTo(w * 0.5, h * 0.86); g.stroke();
  g.beginPath(); g.arc(w * 0.5, h * 0.55, h * 0.14, 0, 7); g.stroke();
  g.strokeRect(w * 0.24, h * 0.33, w * 0.52, h * 0.44);
  // players (red Spain vs orange Netherlands) moving deterministically
  const t = sec;
  for (let i = 0; i < 10; i++) {
    const red = i < 5; const bx = w * (0.2 + 0.6 * ((Math.sin(t * 0.55 + i * 1.7) * 0.5 + 0.5 + i * 0.11) % 1));
    const by = h * (0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.4 + i * 2.3)));
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(bx + 3, by + 12, 11, 4, 0, 0, 7); g.fill();
    g.fillStyle = red ? '#d8342c' : '#f08a1e'; g.strokeStyle = '#16181e'; g.lineWidth = 3; g.beginPath(); g.roundRect(bx - 8, by - 6, 16, 20, 5); g.fill(); g.stroke();
    g.fillStyle = '#f2e2c8'; g.beginPath(); g.arc(bx, by - 14, 8, 0, 7); g.fill(); g.stroke();
  }
  // ball rolls toward the goal at the 116th minute feel
  const bx = w * (0.3 + 0.42 * ((sec * 0.18) % 1)), by = h * 0.62 + Math.sin(sec * 3) * 8;
  g.fillStyle = '#fff'; g.strokeStyle = '#16181e'; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, 8, 0, 7); g.fill(); g.stroke();
  // scoreboard (crisp broadcast bug, top)
  g.fillStyle = 'rgba(8,14,26,0.92)'; g.beginPath(); g.roundRect(24, 18, w - 48, 74, 12); g.fill(); g.strokeStyle = '#e8b830'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#e8b830'; g.font = FONT(24, 900); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('ЧМ-2010', 42, 40);
  g.fillStyle = '#ffffff'; g.font = FONT(34, 900); g.fillText('ИСПАНИЯ', 42, 72);
  g.fillStyle = '#ffd43a'; g.font = FONT(40, 900); g.textAlign = 'center'; g.fillText('1 : 0', w * 0.5, 66);
  g.fillStyle = '#ffffff'; g.font = FONT(34, 900); g.textAlign = 'right'; g.fillText('НИДЕРЛАНДЫ', w - 42, 72);
  g.fillStyle = '#e8b830'; g.font = FONT(24, 900); g.textAlign = 'right'; g.fillText('116′', w - 42, 40);
  // bottom ticker
  g.fillStyle = 'rgba(190,30,30,0.94)'; g.fillRect(0, h - 44, w, 44);
  g.fillStyle = '#fff'; g.font = FONT(26, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ГОЛ! ИНЬЕСТА — ИСПАНИЯ ЧЕМПИОН МИРА!', w / 2, h - 21);
  // live bug blink
  if (Math.floor(sec * 2) % 2 === 0) { g.fillStyle = '#ff3a2a'; g.beginPath(); g.arc(w - 70, 112, 9, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; g.font = FONT(22, 900); g.textAlign = 'right'; g.fillText('ПРЯМОЙ ЭФИР', w - 86, 113);
  // scanline-free crisp vignette
  const vg = g.createLinearGradient(0, 0, 0, h); vg.addColorStop(0, 'rgba(0,0,0,0.18)'); vg.addColorStop(0.2, 'rgba(0,0,0,0)'); vg.addColorStop(0.85, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.22)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
}

export function makeHome() {
  const g = grp();
  const r = rng(4001);
  // ---- shell ----
  const parquet = canvasMat('home_parquet', 512, 512, paintParquet, { rx: 4, ry: 4, roughness: 0.42, normalStrength: 2.4, roughBias: 0.5, roughContrast: 0.6, env: 0.7 });
  const floor = plane(7.2, 8.4, parquet); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.6); g.add(floor);
  const wp = canvasMat('home_wall', 512, 512, paintWallpaper, { rx: 3, ry: 1.2, roughness: 0.9, normalStrength: 1.4, roughMap: false, env: 0.25 });
  const backWall = box(7.2, 2.95, 0.2, wp); backWall.position.set(0, 1.475, -2.9); g.add(backWall);
  const leftWall = box(0.2, 2.95, 8.0, wp); leftWall.position.set(-3.5, 1.475, 0.9); g.add(leftWall);
  const rightWall = box(0.2, 2.95, 8.0, wp); rightWall.position.set(3.5, 1.475, 0.9); g.add(rightWall);
  const ceil = plane(7.2, 8.4, std('#f4efe4', 0.95)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 2.95, 0.6); g.add(ceil);
  // skirting boards + door frame on the right wall (for medics)
  for (const [w, h, d, x, y, z] of [[7.0, 0.14, 0.05, 0, 0.07, -2.78], [0.05, 0.14, 7.6, -3.38, 0.07, 0.9], [0.05, 0.14, 7.6, 3.38, 0.07, 0.9]]) { const s = box(w, h, d, std('#f6f2e8', 0.6)); s.position.set(x, y, z); g.add(s); }
  // wall frame + door on the right wall (near z=0.6)
  const doorFrame = box(0.12, 2.15, 0.95, std('#d8cdb8', 0.7)); doorFrame.position.set(3.36, 1.07, 0.2); g.add(doorFrame);
  const door = box(0.06, 2.02, 0.8, canvasMat('home_door', 256, 512, paintWoodFurn, { roughness: 0.55, normalStrength: 2 })); door.position.set(3.3, 1.03, 0.2); g.add(door);
  const knob = sph(0.035, 12, 8, std('#d8b25c', 0.25, 0.9)); knob.position.set(3.24, 1.02, 0.48); g.add(knob);

  // ---- rug ----
  const rugC = cvs(512, 384); paintRug(rugC[1], 512, 384);
  const rug = meshPlane(3.4, 2.5, rugC[0], { rough: 0.95 }); rug.rotation.x = -Math.PI / 2; rug.position.set(0.05, 0.014, -0.05); rug.receiveShadow = true; g.add(rug);

  // ---- window (x -1.35) with dynamic street view + curtains ----
  const winTex = dynTex(640, 600, drawWindow);
  const windowGrp = grp();
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.3), winTex.mat); glass.position.set(0, 0, 0); windowGrp.add(glass);
  const frameM = std('#f6f2ea', 0.55);
  for (const [w, h, x, y] of [[1.62, 0.09, 0, 0.7], [1.62, 0.1, 0, -0.7], [0.09, 1.5, -0.76, 0], [0.09, 1.5, 0.76, 0], [0.06, 1.3, 0, 0], [1.42, 0.06, 0, 0.04]]) { const b = box(w, h, 0.08, frameM); b.position.set(x, y, 0.02); windowGrp.add(b); }
  const sill = box(1.86, 0.07, 0.26, frameM); sill.position.set(0, -0.735, 0.11); windowGrp.add(sill);
  windowGrp.position.set(-1.35, 1.78, -2.78); g.add(windowGrp);
  // windowsill items: potted plant + radio
  const plant = grp();
  const pot = cyl(0.09, 0.065, 0.14, 18, canvasMat('home_pot', 64, 64, (cg) => { cg.fillStyle = '#b85a3a'; cg.fillRect(0, 0, 64, 64); for (let y = 0; y < 64; y += 8) { cg.fillStyle = 'rgba(60,20,10,0.22)'; cg.fillRect(0, y, 64, 2); } cg.fillStyle = 'rgba(255,210,170,0.18)'; cg.fillRect(6, 0, 8, 64); }, { roughness: 0.72, normalStrength: 1.6 })); pot.position.y = 0.07; plant.add(pot);
  const potRim = torus(0.09, 0.014, std('#a84e32', 0.65), 8, 20); potRim.rotation.x = Math.PI / 2; potRim.position.y = 0.14; plant.add(potRim);
  const soil = cyl(0.078, 0.078, 0.016, 16, std('#2e2016', 0.95)); soil.position.y = 0.135; plant.add(soil);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3, len = 0.09 + (i % 3) * 0.018; const lf = leafMesh(0.085, i % 2 ? '#3f8a44' : '#2f7038'); lf.position.set(Math.cos(a) * len * 0.7, 0.19 + (i % 4) * 0.028, Math.sin(a) * len * 0.5); lf.rotation.set(0.5 * Math.sin(a), a, 0.7 * Math.cos(a) - 0.3); plant.add(lf); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.8; const fl = blossom(0.042, i % 2 ? '#e0485a' : '#f6f2ea', 5, '#f2c53d', 120 + i); fl.position.set(Math.cos(a) * 0.065, 0.27 + (i % 3) * 0.03, Math.sin(a) * 0.05); fl.rotation.set(-0.35 + 0.3 * Math.sin(a), 0.3 * Math.cos(a), 0); plant.add(fl); }
  plant.position.set(-1.86, -0.71, -2.62); g.add(plant);
  const radio = box(0.26, 0.15, 0.09, std('#3a3f4a', 0.5, 0.3)); radio.position.set(-0.92, -0.625, -2.66); g.add(radio);
  const spk = cyl(0.045, 0.045, 0.012, 14, std('#16181e', 0.6)); spk.rotation.x = Math.PI / 2; spk.position.set(-0.97, -0.625, -2.61); g.add(spk);
  const spk2 = cyl(0.028, 0.028, 0.012, 12, std('#16181e', 0.6)); spk2.rotation.x = Math.PI / 2; spk2.position.set(-0.88, -0.625, -2.61); g.add(spk2);
  const dial = cyl(0.028, 0.028, 0.012, 14, std('#e8dcc0', 0.4)); dial.rotation.x = Math.PI / 2; dial.position.set(-0.8, -0.61, -2.61); g.add(dial);
  const dialNeedle = box(0.004, 0.022, 0.006, std('#c9342c', 0.5)); dialNeedle.position.set(-0.792, -0.605, -2.60); dialNeedle.rotation.z = -0.5; g.add(dialNeedle);
  const ant = cyl(0.003, 0.003, 0.42, 5, std('#c8ccd4', 0.3, 0.85)); ant.position.set(-0.78, -0.4, -2.64); ant.rotation.z = -0.35; g.add(ant);
  // curtains (terracotta fabric with folds), rod
  const curC = cvs(128, 256); { const cg = curC[1]; cg.fillStyle = '#b8573a'; cg.fillRect(0, 0, 128, 256); for (let x = 0; x < 128; x += 4) { const sh = 0.5 + 0.5 * Math.sin(x * 0.42); cg.fillStyle = `rgba(60,20,10,${0.34 * (1 - sh)})`; cg.fillRect(x, 0, 2, 256); cg.fillStyle = `rgba(255,220,180,${0.22 * sh})`; cg.fillRect(x + 2, 0, 2, 256); } blotch(cg, 128, 256, 'rgba(255,220,180,A)', 451, 8, 50, 0.2); }
  const curMat = canvasMat('home_curtain', 128, 256, (cg) => { cg.drawImage(curC[0], 0, 0); }, { repeat: true, roughness: 0.95, normalStrength: 0.8, env: 0.2 });
  for (const s of [-1, 1]) {
    const cur = box(0.42, 1.95, 0.07, curMat); cur.position.set(-1.35 + s * 0.92, 1.62, -2.69); g.add(cur);
    const tie = box(0.44, 0.05, 0.09, std('#e8c878', 0.6)); tie.position.set(-1.35 + s * 0.92, 1.06, -2.68); g.add(tie);
  }
  const pelmet = box(2.36, 0.2, 0.1, std('#a84a32', 0.9)); pelmet.position.set(-1.35, 2.6, -2.67); g.add(pelmet);
  const rod = cyl(0.022, 0.022, 2.7, 10, std('#d8b25c', 0.35, 0.85)); rod.rotation.z = Math.PI / 2; rod.position.set(-1.35, 2.72, -2.66); g.add(rod);
  for (const s of [-1, 1]) { const fin = sph(0.055, 12, 9, std('#d8b25c', 0.3, 0.9)); fin.position.set(-1.35 + s * 1.38, 2.72, -2.66); g.add(fin); }

  // ---- sideboard under the window with dishes, family photo, memorial ----
  const woodM = canvasMat('home_wood', 512, 512, paintWoodFurn, { roughness: 0.5, normalStrength: 2.4, env: 0.6 });
  const sb = grp();
  const sbBody = box(1.56, 0.92, 0.46, woodM); sbBody.position.y = 0.52; sb.add(sbBody);
  const sbTop = box(1.66, 0.06, 0.54, woodM); sbTop.position.y = 1.0; sb.add(sbTop);
  for (let i = 0; i < 4; i++) { const leg = box(0.08, 0.08, 0.08, woodM); leg.position.set(-0.68 + i * 0.453, 0.04, 0.17); sb.add(leg); leg.position.z = 0.17; const lb = leg.clone(); lb.position.z = -0.17; sb.add(lb); }
  // glass doors: framed panels with a warm inner glow and stacked plates
  const doorGlass = cvs(256, 256); { const dg = doorGlass[1]; dg.fillStyle = '#2a1c14'; dg.fillRect(0, 0, 256, 256); dg.fillStyle = '#6a4428'; dg.fillRect(10, 10, 236, 236); dg.fillStyle = '#f0e6d2'; for (let i = 0; i < 6; i++) { dg.beginPath(); dg.ellipse(128, 176 - i * 16, 82, 12, 0, 0, 7); dg.fill(); dg.strokeStyle = 'rgba(120,90,60,0.5)'; dg.lineWidth = 2; dg.stroke(); } for (let i = 0; i < 4; i++) { dg.fillStyle = i % 2 ? '#b8d8e0' : '#e8c878'; dg.beginPath(); dg.roundRect(34 + i * 52, 40, 34, 54, 6); dg.fill(); dg.strokeStyle = 'rgba(40,30,20,0.6)'; dg.stroke(); } }
  for (const x of [-0.4, 0.4]) { const gp = meshPlane(0.62, 0.6, doorGlass[0], { rough: 0.3 }); gp.position.set(x, 0.52, 0.235); sb.add(gp); }
  // family photo frame + vase on top
  const frameC = cvs(256, 192); { const fg = frameC[1]; fg.fillStyle = '#f2ead8'; fg.fillRect(0, 0, 256, 192); const por = portraitCanvas('mother', 100, 100, '#cfe2ee', 'smile'); fg.drawImage(por, 14, 50, 84, 100); const por2 = portraitCanvas('child', 100, 100, '#cfe2ee', 'smile'); fg.drawImage(por2, 84, 50, 84, 100); const por3 = portraitCanvas('sister', 100, 100, '#cfe2ee', 'smile'); fg.drawImage(por3, 150, 50, 84, 100); fg.fillStyle = 'rgba(30,24,20,0.75)'; fg.font = FONT(17, 900); fg.textAlign = 'center'; fg.fillText('2010', 128, 34); }
  const frame = grp(); const frB = box(0.3, 0.23, 0.02, std('#4a3424', 0.6)); frame.add(frB); const frP = meshPlane(0.26, 0.19, frameC[0], { rough: 0.6 }); frP.position.z = 0.012; frame.add(frP); frame.position.set(0.55, 1.15, -2.58); frame.rotation.x = -0.12; frame.rotation.y = -0.3; g.add(frame);
  // sideboard still-life: ceramic vase with garden flowers, teapot, a glass bottle and tea glasses
  const sbVase = grp();
  const svBody = cyl(0.075, 0.05, 0.2, 18, canvasMat('home_vase', 128, 128, (cg, cw, ch) => { cg.fillStyle = '#e8eef0'; cg.fillRect(0, 0, cw, ch); for (let y = 8; y < ch; y += 22) { cg.fillStyle = 'rgba(42,96,150,0.7)'; cg.fillRect(0, y, cw, 5); } for (let x = 8; x < cw; x += 26) { cg.fillStyle = 'rgba(200,70,60,0.55)'; cg.beginPath(); cg.arc(x, (x % 52 ? 40 : 96), 6, 0, 7); cg.fill(); } }, { roughness: 0.25, normalStrength: 0.8, env: 0.9 })); svBody.position.y = 0.1; sbVase.add(svBody);
  const svNeck = cyl(0.045, 0.07, 0.08, 16, std('#e8eef0', 0.25, 0.05)); svNeck.position.y = 0.24; sbVase.add(svNeck);
  const svRim = torus(0.05, 0.012, std('#2a6096', 0.3), 8, 18); svRim.rotation.x = Math.PI / 2; svRim.position.y = 0.285; sbVase.add(svRim);
  const svFl = flowerSpray({ n: 9, h: 0.42, spread: 0.16, cols: ['#f6f0e2', '#e85a6a', '#f2c53d', '#f8b0c0'], seed: 1401, size: 0.048, petals: 6 }); svFl.position.y = 0.27; sbVase.add(svFl);
  sbVase.position.set(-0.68, 1.03, -0.02); sb.add(sbVase);
  // teapot
  const tp = grp();
  const tpBody = sph(0.1, 18, 14, std('#f4efe2', 0.22, 0.05, { envMapIntensity: 1.1 })); tpBody.scale.set(1, 0.86, 1); tpBody.position.y = 0.085; tp.add(tpBody);
  const tpSpout = tube([V3(0.08, 0.08, 0), V3(0.13, 0.11, 0), V3(0.16, 0.16, 0)], 0.016, std('#f4efe2', 0.22, 0.05), 10); tp.add(tpSpout);
  const tpH = torus(0.055, 0.013, std('#f4efe2', 0.22, 0.05), 8, 16, Math.PI * 1.2); tpH.position.set(-0.09, 0.09, 0); tpH.rotation.z = -0.6; tp.add(tpH);
  const tpLid = cyl(0.05, 0.06, 0.02, 14, std('#e8e2d2', 0.25, 0.05)); tpLid.position.y = 0.17; tp.add(tpLid);
  const tpKnob = sph(0.02, 10, 8, std('#2a6096', 0.3)); tpKnob.position.y = 0.2; tp.add(tpKnob);
  tp.position.set(-0.24, 1.03, -0.04); sb.add(tp);
  const sbBottle = glassBottle({ r: 0.045, bodyH: 0.18, neckR: 0.017, neckH: 0.085, col: '#6a3a1a', op: 0.88, capCol: '#c9a24a', rough: 0.06 });
  sbBottle.position.set(0.3, 1.03, 0.06); sb.add(sbBottle);
  const sbGl1 = tumbler({ r: 0.038, h: 0.13, liquid: '#a8602a', fill: 0.5 }); sbGl1.position.set(0.42, 1.03, -0.06); sb.add(sbGl1);
  const sbGl2 = tumbler({ r: 0.036, h: 0.125, liquid: '#b8742e', fill: 0.38 }); sbGl2.position.set(0.29, 1.03, -0.12); sb.add(sbGl2);
  for (let i = 0; i < 4; i++) { const pl = cyl(0.085, 0.07, 0.014, 20, std('#f2ede0', 0.25, 0.05)); pl.position.set(0.12, 1.04 + i * 0.015, 0.14); sb.add(pl); }
  sb.position.set(-1.35, 0, -2.62); g.add(sb);
  // memorial still-life (appears for "Дед умер от сердца"): portrait with black ribbon, candle, glass of water
  const memorial = grp();
  const memFrame = grp(); const mb = box(0.36, 0.46, 0.025, std('#1a1614', 0.5)); memFrame.add(mb);
  const mpC = cvs(256, 320); { const mg = mpC[1]; mg.fillStyle = '#2a2622'; mg.fillRect(0, 0, 256, 320); const por = portraitCanvas('grandpa', 256, 256, '#8a8478', 'smile', { sepia: true, zoom: 1.12 }); mg.drawImage(por, 0, 0, 256, 256); mg.fillStyle = 'rgba(0,0,0,0.25)'; mg.fillRect(0, 256, 256, 64); mg.fillStyle = '#e8dcc0'; mg.font = FONT(24, 900); mg.textAlign = 'center'; mg.fillText('ДЕД', 128, 296); }
  const mp = meshPlane(0.31, 0.4, mpC[0], { rough: 0.5 }); mp.position.z = 0.015; memFrame.add(mp);
  // black ribbon crossing the corner
  const rib = box(0.4, 0.055, 0.01, std('#0e0e12', 0.6)); rib.position.set(0.02, -0.2, 0.022); rib.rotation.z = -0.62; memFrame.add(rib);
  memFrame.position.set(0, 0.58, 0); memFrame.rotation.x = -0.1; memorial.add(memFrame);
  const candle = cyl(0.035, 0.04, 0.2, 12, std('#f2ead8', 0.6)); candle.position.set(0.42, 0.72, 0.02); memorial.add(candle);
  const flame = sph(0.024, 10, 8, basic('#ffd98a')); flame.scale.set(1, 1.7, 1); flame.position.set(0.42, 0.86, 0.02); memorial.add(flame);
  const mGlass = cyl(0.04, 0.032, 0.14, 12, std('#cfe6ee', 0.08, 0.1, { transparent: true, opacity: 0.6 })); mGlass.position.set(-0.44, 0.8, 0.02); memorial.add(mGlass);
  const mLid = cyl(0.043, 0.043, 0.02, 12, std('#e8dcc0', 0.7)); mLid.position.set(-0.44, 0.95, 0.02); memorial.add(mLid);
  memorial.position.set(-1.35, 1.03, -2.5); memorial.visible = false; g.add(memorial);

  // ---- calendar (2010) + wall clock + wall carpet + TV ----
  const calC = cvs(256, 360); { const cg = calC[1];
    cg.fillStyle = '#f6f0e2'; cg.fillRect(0, 0, 256, 360);
    const pic = cg.createLinearGradient(0, 0, 0, 170); pic.addColorStop(0, '#4a94e0'); pic.addColorStop(1, '#bfe4f8'); cg.fillStyle = pic; cg.fillRect(10, 10, 236, 160);
    cg.fillStyle = '#ffe27a'; cg.beginPath(); cg.arc(196, 52, 30, 0, 7); cg.fill(); cg.fillStyle = '#3f8a3c'; cg.fillRect(10, 128, 236, 42); cg.fillStyle = '#e85a6a'; for (let i = 0; i < 9; i++) { cg.beginPath(); cg.arc(30 + i * 26, 130 + (i % 2) * 8, 9, 0, 7); cg.fill(); }
    cg.fillStyle = '#b8242a'; cg.font = FONT(66, 900); cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText('2010', 128, 206);
    cg.fillStyle = '#2a2622'; cg.font = FONT(30, 900); cg.fillText('ИЮЛЬ', 128, 250);
    cg.fillStyle = 'rgba(40,36,32,0.85)'; cg.font = FONT(19, 800); for (let wd = 0; wd < 7; wd++) cg.fillText('ПВСЧПСВ'[wd], 34 + wd * 31, 284);
    cg.font = FONT(17, 700); let d = 1; for (let row = 0; row < 5; row++) for (let wd = 0; wd < 7; wd++) { const wd0 = (row * 7 + wd + 3) % 7; if (row === 0 && wd < 3) continue; if (d > 31) continue; cg.fillStyle = wd0 >= 5 ? '#b8242a' : '#2a2622'; cg.fillText(String(d), 34 + wd * 31, 304 + row * 19); d++; }
    cg.fillStyle = '#3a322a'; cg.fillRect(0, 0, 256, 8);
  }
  const cal = meshPlane(0.5, 0.7, calC[0], { rough: 0.8 }); cal.position.set(-0.42, 1.86, -2.79); g.add(cal);
  const calPin = sph(0.022, 8, 6, std('#d8342c', 0.5)); calPin.position.set(-0.42, 2.21, -2.77); g.add(calPin);

  // wall clock
  const clockGrp = grp();
  const clRim = torus(0.19, 0.035, std('#4a2e1c', 0.5, 0.1), 8, 28); clockGrp.add(clRim);
  const clC = cvs(256, 256); { const cg = clC[1]; cg.fillStyle = '#f6f0e2'; cg.beginPath(); cg.arc(128, 128, 124, 0, 7); cg.fill(); cg.strokeStyle = '#2a2622'; cg.fillStyle = '#2a2622'; cg.font = FONT(26, 900); cg.textAlign = 'center'; cg.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; cg.save(); cg.translate(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); cg.rotate(a); cg.fillRect(-3, -12, 6, 24); cg.restore(); }
    for (const [n, a] of [['12', 0], ['3', 0.5], ['6', 1], ['9', 1.5]]) { const an = a * Math.PI * 2; cg.fillText(n, 128 + Math.sin(an) * 66, 128 - Math.cos(an) * 66); }
  }
  const clFace = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), new THREE.MeshBasicMaterial({ map: mkTex(clC[0], { repeat: false }), toneMapped: false })); clFace.position.z = 0.0; clockGrp.add(clFace);
  const handH = box(0.022, 0.11, 0.008, std('#16161c', 0.5)); handH.position.set(0, 0.045, 0.012); const handHP = grp(); handHP.add(handH); clockGrp.add(handHP);
  const handM = box(0.016, 0.16, 0.008, std('#16161c', 0.5)); handM.position.set(0, 0.07, 0.016); const handMP = grp(); handMP.add(handM); clockGrp.add(handMP);
  const clCap = cyl(0.018, 0.018, 0.02, 10, std('#d8b25c', 0.3, 0.9)); clCap.rotation.x = Math.PI / 2; clCap.position.z = 0.022; clockGrp.add(clCap);
  clockGrp.position.set(-0.02, 2.42, -2.79); g.add(clockGrp);

  // wall carpet above the TV zone
  const wcC = cvs(384, 448); paintWallCarpet(wcC[1], 384, 448);
  const wc = grp(); const wcP = meshPlane(0.95, 1.14, wcC[0], { rough: 0.98 }); wc.add(wcP); const wcPole = cyl(0.02, 0.02, 1.12, 8, std('#c9a24a', 0.4, 0.6)); wcPole.rotation.z = Math.PI / 2; wcPole.position.y = 0.58; wc.add(wcPole);
  wc.position.set(0.62, 2.06, -2.785); g.add(wc);

  // TV + stand
  const tvGrp = grp();
  const standM = woodM;
  const tvStand = grp();
  const tsBody = box(1.42, 0.5, 0.46, standM); tsBody.position.y = 0.29; tvStand.add(tsBody);
  const tsTop = box(1.52, 0.05, 0.52, standM); tsTop.position.y = 0.565; tvStand.add(tsTop);
  for (const x of [-0.44, 0.44]) { const dr = meshPlane(0.56, 0.34, (() => { const [c, cg] = cvs(128, 96); cg.fillStyle = '#6a4526'; cg.fillRect(0, 0, 128, 96); cg.strokeStyle = 'rgba(20,10,4,0.8)'; cg.lineWidth = 6; cg.strokeRect(5, 5, 118, 86); cg.fillStyle = '#d8b25c'; cg.beginPath(); cg.arc(96, 48, 6, 0, 7); cg.fill(); return c; })(), { rough: 0.5 }); dr.position.set(x, 0.3, 0.235); tvStand.add(dr); }
  tvStand.position.set(0, 0, 0.1); tvGrp.add(tvStand);
  const tvBody = box(1.3, 0.78, 0.07, std('#14161c', 0.35, 0.25)); tvBody.position.y = 0.98; tvGrp.add(tvBody);
  const tvTex = dynTex(640, 360, drawTv);
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.675), tvTex.mat); tvScreen.position.set(0, 0.98, 0.038); tvGrp.add(tvScreen);
  const tvLed = sph(0.012, 8, 6, basic('#3aff6a')); tvLed.position.set(0.56, 0.62, 0.04); tvGrp.add(tvLed);
  // set-top box + discs on the stand
  const stb = box(0.42, 0.07, 0.3, std('#22242c', 0.4, 0.3)); stb.position.set(-0.42, 0.62, 0.04); tvGrp.add(stb);
  const stbLed = sph(0.012, 8, 6, basic('#ff5a3a')); stbLed.position.set(-0.26, 0.62, 0.2); tvGrp.add(stbLed);
  for (let i = 0; i < 3; i++) { const cs = box(0.16, 0.014, 0.16, std(['#d8342c', '#2a5fa6', '#e8b830'][i], 0.4)); cs.position.set(0.36, 0.6 + i * 0.016, 0.06); cs.rotation.y = i * 0.4 - 0.3; tvGrp.add(cs); }
  // remote control with buttons + a TV antenna on top of the set
  const remote = box(0.06, 0.025, 0.17, std('#22242a', 0.45)); remote.position.set(-0.02, 0.605, 0.16); remote.rotation.y = 0.4; tvGrp.add(remote);
  for (let i = 0; i < 5; i++) { const btn = cyl(0.008, 0.008, 0.008, 8, std(i === 0 ? '#d8342c' : '#c8ccd0', 0.5)); btn.position.set(-0.02 + Math.sin(0.4) * (-0.05 + i * 0.026), 0.62, 0.16 + Math.cos(0.4) * (-0.05 + i * 0.026)); tvGrp.add(btn); }
  for (const s of [-1, 1]) { const ant = cyl(0.005, 0.005, 0.5, 6, std('#b8bcc4', 0.3, 0.85)); ant.position.set(s * 0.16, 1.55, 0); ant.rotation.z = s * 0.55; tvGrp.add(ant); }
  const antBase = sph(0.05, 10, 8, std('#1a1c22', 0.4)); antBase.scale.set(1.6, 0.6, 1); antBase.position.set(0, 1.39, 0); tvGrp.add(antBase);
  tvGrp.position.set(1.25, 0, -2.62); g.add(tvGrp);

  // ---- sofa ----
  const sofaM = canvasMat('home_sofa', 256, 256, fabricTex('sofa'), { rx: 2, ry: 2, roughness: 0.95, normalStrength: 1.6, env: 0.2, roughMap: false });
  const sofa = grp();
  const sBase = box(2.1, 0.34, 0.92, sofaM); sBase.position.set(0, 0.3, 0); sofa.add(sBase);
  const sBack = box(2.1, 0.9, 0.24, sofaM); sBack.position.set(0, 0.9, -0.36); sBack.rotation.x = -0.1; sofa.add(sBack);
  for (const s of [-1, 1]) { const arm = box(0.24, 0.62, 0.94, sofaM); arm.position.set(s * 1.05, 0.55, 0); sofa.add(arm); const ar = sph(0.13, 12, 8, sofaM); ar.position.set(s * 1.05, 0.87, 0); ar.scale.set(1, 0.6, 3.4); sofa.add(ar); }
  for (let i = 0; i < 3; i++) { const cu = box(0.62, 0.17, 0.74, sofaM); cu.position.set(-0.63 + i * 0.63, 0.535, 0.05); cu.rotation.x = 0.03; sofa.add(cu); const bk = box(0.62, 0.5, 0.2, sofaM); bk.position.set(-0.63 + i * 0.63, 0.86, -0.24); bk.rotation.x = -0.14; sofa.add(bk); }
  for (const [x, z] of [[-1.05, 0.4], [1.05, 0.4], [-1.05, -0.4], [1.05, -0.4]]) { const leg = cyl(0.035, 0.025, 0.14, 8, std('#2a1c12', 0.6)); leg.position.set(x, 0.07, z); sofa.add(leg); }
  // throw pillow + plaid on the right arm
  const pil = sph(0.2, 14, 10, std('#d8a24a', 0.9)); pil.scale.set(1.2, 0.9, 0.55); pil.position.set(-0.82, 0.72, -0.08); pil.rotation.z = 0.25; sofa.add(pil);
  const plaid = box(0.5, 0.06, 0.86, canvasMat('home_plaid', 128, 128, (cg) => { cg.fillStyle = '#a84a2e'; cg.fillRect(0, 0, 128, 128); cg.strokeStyle = 'rgba(240,220,180,0.7)'; cg.lineWidth = 4; for (let i = -128; i < 256; i += 26) { cg.beginPath(); cg.moveTo(i, 0); cg.lineTo(i + 128, 128); cg.stroke(); cg.beginPath(); cg.moveTo(i + 128, 0); cg.lineTo(i, 128); cg.stroke(); } }, { roughness: 0.95, env: 0.15 })); plaid.position.set(0.62, 0.66, 0.1); plaid.rotation.z = 0.08; sofa.add(plaid);
  sofa.position.set(-1.15, 0, -2.16); g.add(sofa);
  // blanket for the sick-sister beat: a plaid folded on the left sofa cushion with a short drape
  // over the cushion edge, plus a white pillow propped on the left armrest behind her.
  const blanketMat = canvasMat('home_blanket', 128, 128, (cg) => { cg.fillStyle = '#c9a24a'; cg.fillRect(0, 0, 128, 128); cg.fillStyle = 'rgba(140,60,40,0.7)'; for (let y = 0; y < 128; y += 32) cg.fillRect(0, y, 128, 8); cg.fillStyle = 'rgba(250,240,210,0.6)'; for (let x = 0; x < 128; x += 32) cg.fillRect(x, 0, 5, 128); }, { roughness: 0.95, env: 0.15 });
  const blanket = grp();
  const blTop = box(0.86, 0.055, 0.8, blanketMat); blTop.position.set(0, 0, 0); blTop.rotation.y = 0.04; blanket.add(blTop);
  const blFront = box(0.86, 0.27, 0.04, blanketMat); blFront.position.set(0, -0.16, 0.385); blFront.rotation.x = -0.04; blanket.add(blFront);
  blanket.position.set(-1.6, 0.655, -2.07); blanket.visible = false; g.add(blanket);
  // white pillow for the sick beat (propped on the left armrest, behind the sister)
  const sickPil = sph(0.2, 14, 10, std('#f2eee2', 0.9)); sickPil.scale.set(1.1, 0.85, 0.45); sickPil.position.set(-1.88, 0.84, -2.2); sickPil.rotation.z = -0.35; sickPil.visible = false; g.add(sickPil);

  // ---- grandpa's armchair ----
  const armM = canvasMat('home_armchair', 256, 256, fabricTex('arm'), { rx: 2, ry: 2, roughness: 0.95, normalStrength: 1.1, env: 0.2, roughMap: false });
  const chair = grp();
  const chBase = box(0.95, 0.36, 0.86, armM); chBase.position.set(0, 0.3, 0); chair.add(chBase);
  const chBack = box(0.95, 1.12, 0.22, armM); chBack.position.set(0, 0.86, -0.34); chBack.rotation.x = -0.14; chair.add(chBack);
  const chTop = sph(0.28, 14, 10, armM); chTop.scale.set(1.75, 0.55, 0.6); chTop.position.set(0, 1.42, -0.4); chair.add(chTop);
  for (const s of [-1, 1]) { const arm = box(0.22, 0.5, 0.88, armM); arm.position.set(s * 0.52, 0.62, 0); chair.add(arm); const roll = cyl(0.12, 0.12, 0.88, 12, armM); roll.rotation.x = Math.PI / 2; roll.position.set(s * 0.52, 0.88, 0); chair.add(roll); }
  const chCush = box(0.7, 0.16, 0.68, armM); chCush.position.set(0, 0.55, 0.06); chair.add(chCush);
  const doily = box(0.5, 0.02, 0.3, std('#f2eee2', 0.9)); doily.position.set(0, 1.5, -0.36); doily.rotation.x = -0.14; chair.add(doily);
  for (const [x, z] of [[-0.45, 0.36], [0.45, 0.36], [-0.45, -0.36], [0.45, -0.36]]) { const leg = cyl(0.04, 0.03, 0.16, 8, std('#2a1a10', 0.5)); leg.position.set(x, 0.08, z); chair.add(leg); }
  chair.position.set(1.52, 0, -1.86); chair.rotation.y = -0.34; g.add(chair);

  // ---- floor lamp beside the sofa ----
  const lampGrp = grp();
  const lbase = cyl(0.19, 0.22, 0.04, 16, std('#2a2622', 0.5, 0.4)); lbase.position.y = 0.02; lampGrp.add(lbase);
  const lpole = cyl(0.02, 0.025, 1.62, 10, std('#c9a24a', 0.35, 0.8)); lpole.position.y = 0.84; lampGrp.add(lpole);
  const lshade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.27, 0.34, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#f6dfb0', emissive: '#ffca7a', emissiveIntensity: 0.75, roughness: 0.9, side: THREE.DoubleSide })); lshade.position.y = 1.72; lampGrp.add(lshade);
  const lbulb = sph(0.075, 12, 8, basic('#fff0c8')); lbulb.position.y = 1.68; lampGrp.add(lbulb);
  lampGrp.position.set(-2.42, 0, -2.05); g.add(lampGrp);

  // ---- pendant lamp ----
  const pend = grp(); const pcord = cyl(0.01, 0.01, 0.42, 6, std('#2a2622', 0.6)); pcord.position.y = 0.21; pend.add(pcord);
  const pshade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.22, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#f2e2c2', emissive: '#ffd28a', emissiveIntensity: 0.5, roughness: 0.9, side: THREE.DoubleSide })); pshade.position.y = -0.08; pend.add(pshade);
  const pbulb = sph(0.06, 12, 8, basic('#fff2d0')); pbulb.position.y = -0.06; pend.add(pbulb);
  pend.position.set(0, 2.86, -0.7); g.add(pend);

  // ---- "millionaire" table with cash bundles (only for that beat) ----
  const money = grp();
  const mt = grp();
  const mtop = box(1.24, 0.06, 0.66, woodM); mtop.position.y = 0.72; mt.add(mtop);
  for (const [x, z] of [[-0.54, 0.26], [0.54, 0.26], [-0.54, -0.26], [0.54, -0.26]]) { const leg = box(0.07, 0.72, 0.07, woodM); leg.position.set(x, 0.36, z); mt.add(leg); }
  const mApron = box(1.12, 0.09, 0.56, woodM); mApron.position.y = 0.655; mt.add(mApron);
  const mShelf = box(1.06, 0.035, 0.5, woodM); mShelf.position.y = 0.2; mt.add(mShelf);
  // tea things + bottle for the "millionaire" beat (same table serves the 'table' pose shots)
  const mBottle = glassBottle({ r: 0.05, bodyH: 0.2, neckR: 0.019, neckH: 0.09, col: '#1f4a34', op: 0.9, capCol: '#c9a24a', rough: 0.06 }); mBottle.position.set(-0.57, 0.75, 0.2); mt.add(mBottle);
  const mGl1 = tumbler({ r: 0.042, h: 0.14, liquid: '#b8742e', fill: 0.62 }); mGl1.position.set(-0.44, 0.75, 0.25); mt.add(mGl1);
  const mGl2 = tumbler({ r: 0.04, h: 0.13, liquid: '#c07a32', fill: 0.45 }); mGl2.position.set(0.55, 0.75, 0.23); mt.add(mGl2);
  const mAsh = cyl(0.07, 0.06, 0.024, 16, std('#c8d2d4', 0.3, 0.4)); mAsh.position.set(0.36, 0.762, 0.26); mt.add(mAsh);
  const mAshIn = cyl(0.055, 0.05, 0.01, 14, std('#3a3430', 0.9)); mAshIn.position.set(0.36, 0.775, 0.26); mt.add(mAshIn);
  // folded newspaper
  const newsC = cvs(256, 192); { const ng = newsC[1]; ng.fillStyle = '#e8e2d2'; ng.fillRect(0, 0, 256, 192); ng.fillStyle = '#2a2622'; ng.font = FONT(30, 900); ng.fillText('ВЕСТИ', 14, 36); ng.fillRect(120, 14, 122, 10); ng.fillStyle = 'rgba(40,36,32,0.7)'; for (let y = 60; y < 180; y += 16) ng.fillRect(14, y, (y % 32 ? 150 : 190), 6); ng.fillStyle = '#8a8a8a'; ng.fillRect(186, 56, 56, 70); }
  const news = meshPlane(0.3, 0.22, newsC[0], { rough: 0.85 }); news.rotation.x = -Math.PI / 2; news.rotation.z = -0.25; news.position.set(0.12, 0.754, 0.26); mt.add(news);
  mt.position.set(0.1, 0, -0.95); mt.visible = false; g.add(mt);
  // cash bundles: banknote stacks with paper bands
  const noteA = canvasMat('home_note', 128, 64, (cg) => { cg.fillStyle = '#7a9a6a'; cg.fillRect(0, 0, 128, 64); cg.strokeStyle = '#3a5a34'; cg.lineWidth = 4; cg.strokeRect(5, 5, 118, 54); cg.fillStyle = '#3a5a34'; cg.beginPath(); cg.arc(64, 32, 16, 0, 7); cg.fill(); cg.fillStyle = '#c9d8b8'; cg.font = FONT(16, 900); cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText('1000', 64, 32); cg.fillStyle = '#e8dcc0'; cg.fillRect(46, 0, 36, 64); }, { roughness: 0.85, env: 0.2 });
  const noteB = canvasMat('home_note5', 128, 64, (cg) => { cg.fillStyle = '#8a8a9a'; cg.fillRect(0, 0, 128, 64); cg.strokeStyle = '#3a4a6a'; cg.lineWidth = 4; cg.strokeRect(5, 5, 118, 54); cg.fillStyle = '#3a4a6a'; cg.beginPath(); cg.arc(64, 32, 15, 0, 7); cg.fill(); cg.fillStyle = '#e8dcc0'; cg.fillRect(46, 0, 36, 64); }, { roughness: 0.85, env: 0.2 });
  const stack = (x, y, z, n, mat, rot) => { const s = grp(); for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.02, 0.085), [std('#c9d0c0', 0.9), std('#c9d0c0', 0.9), mat, mat, mat, mat]); b.position.set((r() - 0.5) * 0.008, i * 0.021, (r() - 0.5) * 0.008); b.rotation.y = (r() - 0.5) * 0.06; b.castShadow = true; s.add(b); } s.position.set(x, y, z); s.rotation.y = rot; return s; };
  for (const [x, y, z, n, m, rot] of [[-0.4, 0.75, -0.12, 16, noteA, 0.2], [-0.18, 0.75, -0.16, 20, noteA, -0.1], [0.06, 0.75, -0.1, 13, noteB, 0.15], [0.28, 0.75, -0.14, 18, noteA, -0.2], [0.46, 0.75, -0.02, 11, noteB, 0.3], [-0.3, 0.75, 0.12, 9, noteB, 0.05], [0.18, 0.75, 0.14, 8, noteA, -0.12], [-0.02, 1.085, -0.14, 6, noteA, 0.22]]) money.add(stack(x, y, z, n, m, rot));
  // scattered loose notes on the table + floor
  for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.075), (i % 2 ? noteA : noteB)); b.rotation.x = -Math.PI / 2; b.rotation.z = r() * 6.28; const onFloor = i > 9; b.position.set((r() - 0.5) * (onFloor ? 2.8 : 1.1), onFloor ? 0.02 : 0.752 + 0.002, onFloor ? -0.6 + r() * 1.3 : -0.25 + r() * 0.5); money.add(b); }
  money.position.set(0.1, 0, -0.95); money.visible = false; g.add(money);

  // ---- clock hands + dynamic surfaces ----
  const update = (sec, shot) => {
    const tvMode = (shot && shot.tv) || 'off';
    tvTex.update(tvMode, Math.round(sec * 30) / 30);
    winTex.update((shot && shot.win) || 'day', Math.round(sec * 12) / 12);
    handMP.rotation.z = -sec * 0.6;
    handHP.rotation.z = -sec * 0.05 - 0.6;
    memorial.visible = !!(shot && shot.memorial);
    blanket.visible = sickPil.visible = !!(shot && shot.sick);
    money.visible = !!(shot && shot.money);
    mt.visible = !!(shot && (shot.money || shot.table));
  };
  return { group: g, update };
}
