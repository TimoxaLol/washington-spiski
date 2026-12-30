// SET 3 — the district clinic office: checkered linoleum with scuffs, mint wainscot tile, a real
// window view onto the courtyard (panel houses, trees, clouds, parked cars, wires) with half-lowered
// blinds and glass reflections, medical posters, glowing X-ray lightbox, blood-pressure gauge,
// wall clock, desk with lamp/papers/stethoscope/tea glass, examination couch with sheet and pillow,
// glass cabinet with labelled jars and medicine bottles. Deterministic update(sec).
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, glowMat, grp, place, box, cyl, sph, torus, cone, plane, tube, STR, clamp, smooth, lerp, FONT, drawFitted, wrapFitted, blotch, speck, rr, std, basic, gplane, meshPlane, dynTex, blossom, leafMesh, flowerSpray, grassClump, glassBottle, tumbler, pictureFrame, V3 } from './setutil.js';

function paintLino(g, w, h) {
  const n = 8, s = w / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const odd = (i + j) % 2;
    g.fillStyle = odd ? '#3f8f8c' : '#e4ecdf'; g.fillRect(i * s, j * s, s, s);
    for (let k = 0; k < 90; k++) { g.fillStyle = odd ? `rgba(255,255,255,${0.04 + rng(i * 31 + j * 7 + k)() * 0.07})` : `rgba(60,110,100,${0.05 + rng(i * 17 + j * 5 + k)() * 0.07})`; g.fillRect(i * s + rng(k + i)() * s, j * s + rng(k + j)() * s, 3, 3); }
    // marble chips like real Soviet linoleum
    const rr2 = rng(i * 53 + j * 19 + 7);
    for (let k = 0; k < 26; k++) { g.fillStyle = odd ? 'rgba(230,245,240,0.20)' : 'rgba(60,130,124,0.18)'; g.beginPath(); g.ellipse(i * s + rr2() * s, j * s + rr2() * s, 1 + rr2() * 4, 1 + rr2() * 3, rr2() * 3, 0, 7); g.fill(); }
  }
  // soft sheen bands + scuff marks from shoes
  const sh = g.createLinearGradient(0, 0, w, h);
  sh.addColorStop(0, 'rgba(255,255,255,0.10)'); sh.addColorStop(0.45, 'rgba(255,255,255,0)'); sh.addColorStop(0.7, 'rgba(255,255,255,0.06)'); sh.addColorStop(1, 'rgba(0,0,0,0.06)');
  g.fillStyle = sh; g.fillRect(0, 0, w, h);
  const rs = rng(5033);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(20,30,30,${0.05 + rs() * 0.08})`; g.lineWidth = 1 + rs() * 2; const x = rs() * w, y = rs() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rs() - 0.5) * 60, y + (rs() - 0.5) * 16); g.stroke(); }
  g.strokeStyle = 'rgba(30,50,50,0.35)'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
}
function paintClinicWall(g, w, h) {
  g.fillStyle = '#dfeee8'; g.fillRect(0, 0, w, h);
  blotch(g, w, h, 'rgba(150,190,180,A)', 501, 14, 90, 0.12);
  blotch(g, w, h, 'rgba(255,255,250,A)', 504, 14, 100, 0.14);
  speck(g, w, h, 502, 400, 0.04);
  // faint vertical paint seams + hairline cracks
  const r = rng(505);
  g.strokeStyle = 'rgba(120,150,144,0.20)'; g.lineWidth = 1.5;
  for (let x = 60; x < w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.strokeStyle = 'rgba(100,120,116,0.22)'; g.lineWidth = 1.1;
  for (let i = 0; i < 5; i++) { let x = r() * w, y = r() * h * 0.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 34; y += 10 + r() * 20; g.lineTo(x, y); } g.stroke(); }
}
function paintTile(g, w, h) {
  g.fillStyle = '#6ea8a0'; g.fillRect(0, 0, w, h);
  const s = 64;
  for (let j = 0; j < h / s; j++) for (let i = 0; i < w / s; i++) {
    const v = 0.9 + rng(i * 13 + j * 7)() * 0.16;
    const tg = g.createLinearGradient(i * s, j * s, i * s + s, j * s + s);
    tg.addColorStop(0, `rgb(${Math.round(158 * v)},${Math.round(208 * v)},${Math.round(200 * v)})`); tg.addColorStop(0.5, `rgb(${Math.round(132 * v)},${Math.round(186 * v)},${Math.round(178 * v)})`); tg.addColorStop(1, `rgb(${Math.round(112 * v)},${Math.round(166 * v)},${Math.round(160 * v)})`);
    g.fillStyle = tg; g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    g.fillStyle = 'rgba(255,255,255,0.30)'; g.fillRect(i * s + 4, j * s + 4, s - 8, 4);
    g.fillStyle = 'rgba(30,70,70,0.18)'; g.fillRect(i * s + 4, j * s + s - 8, s - 8, 4);
  }
  g.fillStyle = 'rgba(40,70,70,0.6)'; for (let i = 0; i <= w / s; i++) g.fillRect(i * s - 1, 0, 2, h); for (let j = 0; j <= h / s; j++) g.fillRect(0, j * s - 1, w, 2);
}
function paintXray(g, w, h) {
  g.fillStyle = '#0c1620'; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16324a'); gr.addColorStop(1, '#0a1420'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(150,220,255,0.7)'; g.lineWidth = 7; g.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const y = 120 + i * 44; g.beginPath(); g.moveTo(w * 0.5, y); g.quadraticCurveTo(w * 0.2, y - 26, w * 0.16, y + 44); g.stroke(); g.beginPath(); g.moveTo(w * 0.5, y); g.quadraticCurveTo(w * 0.8, y - 26, w * 0.84, y + 44); g.stroke(); }
  g.strokeStyle = 'rgba(190,235,255,0.9)'; g.lineWidth = 16; g.beginPath(); g.moveTo(w * 0.5, 80); g.quadraticCurveTo(w * 0.46, 300, w * 0.5, 520); g.stroke();
  g.fillStyle = 'rgba(170,230,255,0.75)'; g.beginPath(); g.moveTo(w * 0.56, 300); g.bezierCurveTo(w * 0.44, 250, w * 0.34, 330, w * 0.48, 390); g.bezierCurveTo(w * 0.56, 420, w * 0.66, 392, w * 0.68, 352); g.bezierCurveTo(w * 0.72, 300, w * 0.64, 292, w * 0.56, 300); g.fill();
  g.strokeStyle = 'rgba(255,230,120,0.85)'; g.lineWidth = 4; g.setLineDash([12, 8]); g.beginPath(); g.arc(w * 0.56, 336, 82, 0, 7); g.stroke(); g.setLineDash([]);
  // faint ribs overlay + film frame markers
  g.strokeStyle = 'rgba(120,190,230,0.22)'; g.lineWidth = 2; for (let i = 0; i < 80; i++) { g.beginPath(); g.moveTo(0, i * 6 + 3); g.lineTo(w, i * 6 + 3); g.stroke(); }
  g.fillStyle = 'rgba(210,245,255,0.9)'; g.font = FONT(20, 800); g.textAlign = 'left'; g.fillText('R-ГРАММА ОГК', 18, 32); g.textAlign = 'right'; g.fillText('СЕРДЦЕ ↑', w - 18, 500);
}
function paintPoster(g, w, h) {
  g.fillStyle = '#f4f7f2'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a8a8a'; g.fillRect(0, 0, w, 74);
  g.fillStyle = '#ffffff'; g.font = FONT(34, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ЗДОРОВЬЕ РЕБЁНКА', w / 2, 38);
  g.fillStyle = '#e8f2ee'; g.fillRect(20, 92, w - 40, h - 190);
  g.fillStyle = '#2a8a8a'; g.font = FONT(22, 800); g.fillText('РОСТ И ВЕС ПО ГОДАМ', w / 2, 118);
  g.strokeStyle = '#2a6a6a'; g.lineWidth = 4; g.beginPath(); g.moveTo(50, 520); g.lineTo(50, 160); g.lineTo(w - 50, 160); g.stroke();
  g.strokeStyle = '#e06a4a'; g.lineWidth = 7; g.beginPath(); g.moveTo(70, 470); g.quadraticCurveTo(160, 380, 220, 250); g.stroke();
  g.strokeStyle = '#3a7ac8'; g.lineWidth = 7; g.beginPath(); g.moveTo(70, 490); g.quadraticCurveTo(170, 430, 230, 320); g.stroke();
  g.fillStyle = '#2a8a8a'; g.beginPath(); g.arc(220, 250, 9, 0, 7); g.fill();
  g.fillStyle = '#f2c53d'; g.beginPath(); g.arc(w - 64, 210, 26, 0, 7); g.fill();
  g.fillStyle = '#e04a3a'; g.beginPath(); g.arc(w - 64, 280, 22, 0, 7); g.fill(); g.fillStyle = '#3a8a3a'; g.beginPath(); g.ellipse(w - 52, 258, 12, 6, 0.6, 0, 7); g.fill();
  g.fillStyle = '#1e4a4a'; g.font = FONT(26, 900); g.fillText('ПРИВИВКИ ПО КАЛЕНДАРЮ', w / 2, h - 66);
  g.fillStyle = '#e04a3a'; g.fillRect(40, h - 38, w - 80, 20);
  g.strokeStyle = 'rgba(30,60,60,0.5)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
}
function paintPaperPile(g, w, h) {
  g.fillStyle = '#f2eee2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(60,90,120,0.65)'; g.lineWidth = 3;
  for (let i = 0; i < 12; i++) { const y = 22 + i * 20; g.beginPath(); g.moveTo(18, y); g.lineTo(w * (0.5 + 0.42 * Math.abs(Math.sin(i * 2.3))), y); g.stroke(); }
  g.fillStyle = 'rgba(200,60,50,0.8)'; g.fillRect(w - 92, 18, 64, 34); g.fillStyle = '#fff'; g.font = FONT(18, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('КАРТА', w - 60, 36);
}
// rich clinic window view: sunny courtyard, panel houses, trees, clouds, parked cars, power lines
function paintClinicView(g, w, h) {
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#2e7ad6'); sky.addColorStop(0.4, '#6cb0ee'); sky.addColorStop(0.68, '#b6dcf6'); sky.addColorStop(0.82, '#e8f2f6');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  // sun glow in the upper right
  const sx = w * 0.8, sy = h * 0.14;
  const sg = g.createRadialGradient(sx, sy, 4, sx, sy, w * 0.36);
  sg.addColorStop(0, 'rgba(255,252,230,1)'); sg.addColorStop(0.16, 'rgba(255,244,196,0.85)'); sg.addColorStop(0.5, 'rgba(255,232,160,0.25)'); sg.addColorStop(1, 'rgba(255,226,150,0)');
  g.fillStyle = sg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,253,240,0.95)'; g.beginPath(); g.arc(sx, sy, 20, 0, 7); g.fill();
  // clouds: layered puffs
  const cloud = (cx, cy, sc) => {
    for (const [dx, dy, r, a] of [[-48, 10, 20, 0.6], [-24, -4, 28, 0.85], [2, -10, 30, 0.95], [28, -2, 26, 0.85], [50, 10, 20, 0.6], [0, 12, 26, 0.75]]) {
      g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(cx + dx * sc, cy + dy * sc, r * sc, 0, 7); g.fill();
    }
    g.fillStyle = 'rgba(150,182,218,0.34)'; g.beginPath(); g.ellipse(cx, cy + 18 * sc, 60 * sc, 9 * sc, 0, 0, 7); g.fill();
  };
  cloud(w * 0.18, h * 0.14, 1.0); cloud(w * 0.52, h * 0.09, 0.78); cloud(w * 0.42, h * 0.24, 0.55); cloud(w * 0.92, h * 0.3, 0.5);
  // far skyline haze
  g.fillStyle = 'rgba(130,158,190,0.75)';
  for (const [x0, ww, hh] of [[0.0, 0.12, 0.10], [0.14, 0.08, 0.13], [0.3, 0.1, 0.09], [0.58, 0.12, 0.11], [0.74, 0.09, 0.14], [0.88, 0.11, 0.1]]) g.fillRect(x0 * w, h * 0.58 - hh * h, ww * w, hh * h + h * 0.24);
  // panel house facade
  const house = (x, y, ww, hh, col, col2, seed) => {
    const rr2 = rng(seed);
    const gr = g.createLinearGradient(x, y, x + ww, y); gr.addColorStop(0, col2); gr.addColorStop(0.25, col); gr.addColorStop(0.8, col); gr.addColorStop(1, col2);
    g.fillStyle = gr; g.fillRect(x, y, ww, hh);
    g.fillStyle = '#6e6a62'; g.fillRect(x - 5, y - 9, ww + 10, 11); g.fillStyle = '#85817a'; g.fillRect(x - 3, y - 15, ww + 6, 7);
    for (const ax of [0.2, 0.72]) { g.strokeStyle = '#3a3a3e'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + ww * ax, y - 15); g.lineTo(x + ww * ax, y - 46); g.moveTo(x + ww * ax - 11, y - 38); g.lineTo(x + ww * ax + 11, y - 38); g.moveTo(x + ww * ax - 7, y - 30); g.lineTo(x + ww * ax + 7, y - 30); g.stroke(); }
    const cols = Math.max(3, Math.floor(ww / 40)), rows = Math.max(4, Math.floor(hh / 36));
    const cw = ww / cols, rh = hh / rows;
    g.strokeStyle = 'rgba(60,60,64,0.20)'; g.lineWidth = 2; for (let j = 0; j <= rows; j++) { g.beginPath(); g.moveTo(x, y + j * rh); g.lineTo(x + ww, y + j * rh); g.stroke(); }
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const wx = x + i * cw + cw * 0.22, wy = y + j * rh + rh * 0.24, ww2 = cw * 0.56, hh2 = rh * 0.58;
      g.fillStyle = '#e8e4d8'; g.fillRect(wx - 3, wy - 3, ww2 + 6, hh2 + 6);
      const wg = g.createLinearGradient(wx, wy, wx + ww2, wy + hh2);
      wg.addColorStop(0, '#d4ecfa'); wg.addColorStop(0.45, '#7fa8cc'); wg.addColorStop(0.55, '#5a82a8'); wg.addColorStop(1, '#93bada');
      g.fillStyle = wg; g.fillRect(wx, wy, ww2, hh2);
      if (rr2() > 0.66) { g.fillStyle = 'rgba(245,238,220,0.9)'; g.fillRect(wx, wy, ww2 * (0.3 + rr2() * 0.3), hh2); }
      g.fillStyle = 'rgba(255,255,255,0.34)'; g.beginPath(); g.moveTo(wx + 2, wy + hh2 * 0.55); g.lineTo(wx + ww2 * 0.7, wy + 2); g.lineTo(wx + ww2 * 0.92, wy + 2); g.lineTo(wx + 2, wy + hh2 * 0.85); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(240,250,255,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(wx + ww2 * 0.5, wy); g.lineTo(wx + ww2 * 0.5, wy + hh2); g.stroke();
      if ((i + seed) % 3 === 0 && j < rows - 1) {
        g.fillStyle = 'rgba(88,90,94,0.62)'; g.fillRect(wx - 7, wy + hh2 + 3, ww2 + 14, 6);
        g.strokeStyle = 'rgba(64,68,74,0.78)'; g.lineWidth = 1.5;
        for (let k = 0; k <= 7; k++) { const bx = wx - 7 + k * (ww2 + 14) / 7; g.beginPath(); g.moveTo(bx, wy + hh2 + 3); g.lineTo(bx, wy + hh2 - 7); g.stroke(); }
        g.beginPath(); g.moveTo(wx - 7, wy + hh2 - 7); g.lineTo(wx + ww2 + 7, wy + hh2 - 7); g.stroke();
      }
    }
    const ents = Math.max(1, Math.floor(ww / 140));
    for (let e = 0; e < ents; e++) {
      const ex = x + (e + 0.5) * ww / ents - 22, ey = y + hh - 42;
      g.fillStyle = '#4a4640'; g.fillRect(ex, ey, 44, 42); g.fillStyle = '#8a6a48'; g.fillRect(ex + 5, ey + 6, 15, 36); g.fillStyle = '#5a7290'; g.fillRect(ex + 24, ey + 6, 15, 36); g.fillStyle = '#8a867e'; g.fillRect(ex - 4, ey - 6, 52, 7);
    }
  };
  const wy = h * 0.5;
  house(w * 0.02, wy, w * 0.52, h * 0.42, '#c4b8a2', '#a89c88', 11);
  house(w * 0.55, wy - 22, w * 0.47, h * 0.46, '#cfc2ae', '#b2a590', 23);
  // courtyard trees in front of the houses
  const tree = (cx, cy, rad, seed) => {
    const r2 = rng(seed), tx = cx * w, ty = cy * h;
    g.strokeStyle = '#4a3a28'; g.lineCap = 'round'; g.lineWidth = Math.max(5, rad * 0.1);
    g.beginPath(); g.moveTo(tx, ty + rad * 0.9); g.lineTo(tx + 4, ty + rad * 0.1); g.stroke();
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(tx, ty + rad * 0.5); g.quadraticCurveTo(tx + sd * rad * 0.3, ty + rad * 0.15, tx + sd * rad * 0.55, ty - rad * 0.15); g.stroke(); }
    const cols = ['#245a2c', '#347a38', '#4a9646', '#6eb45a'];
    for (let li = 0; li < 4; li++) {
      for (let i = 0; i < 12 - li * 2; i++) {
        const a = r2() * Math.PI * 2, rr3 = rad * (0.14 + r2() * 0.62) * (1 - li * 0.12);
        const px = tx + Math.cos(a) * rr3, py = ty + Math.sin(a) * rr3 * 0.7 - rad * 0.34 + li * rad * 0.12;
        g.fillStyle = cols[li]; g.beginPath(); g.arc(px, py, rad * (0.24 + r2() * 0.14) * (1 - li * 0.09), 0, 7); g.fill();
      }
    }
    g.fillStyle = 'rgba(196,226,140,0.34)'; for (let i = 0; i < 7; i++) { const a = r2() * 6.28; g.beginPath(); g.arc(tx + Math.cos(a) * rad * 0.4, ty - rad * 0.56 + Math.sin(a) * rad * 0.26, rad * 0.15, 0, 7); g.fill(); }
  };
  tree(0.22, 0.72, 88, 31); tree(0.42, 0.78, 64, 32); tree(0.78, 0.73, 96, 33); tree(0.62, 0.8, 56, 34);
  // asphalt yard with kerb, lawn strip, parked cars, fence/wires
  const gy = h * 0.84;
  g.fillStyle = '#5f8a4a'; g.fillRect(0, gy - 34, w, 20);
  g.fillStyle = 'rgba(40,70,34,0.45)'; for (let i = 0; i < 30; i++) { const x = (i * 37) % w; g.fillRect(x, gy - 34, 2, 20); }
  const ag = g.createLinearGradient(0, gy, 0, h); ag.addColorStop(0, '#7a7e86'); ag.addColorStop(0.4, '#8e929a'); ag.addColorStop(1, '#6c7078');
  g.fillStyle = ag; g.fillRect(0, gy - 14, w, h - gy + 14);
  g.fillStyle = '#c8c4b8'; g.fillRect(0, gy - 16, w, 5);
  // asphalt speckle
  for (let i = 0; i < 500; i++) { const x = rng(520 + i)() * w, y = gy - 8 + rng(620 + i)() * (h - gy); g.fillStyle = `rgba(${rng(720 + i)() > 0.5 ? 255 : 30},${rng(820 + i)() > 0.5 ? 255 : 30},${rng(920 + i)() > 0.5 ? 255 : 40},0.16)`; g.fillRect(x, y, 2, 2); }
  const car = (cx, cy, sc, col, colDark) => {
    g.save(); g.translate(cx, cy); g.scale(sc, sc);
    g.fillStyle = 'rgba(0,0,0,0.36)'; g.beginPath(); g.ellipse(0, 24, 78, 11, 0, 0, 7); g.fill();
    const bg = g.createLinearGradient(0, -28, 0, 28); bg.addColorStop(0, col); bg.addColorStop(0.55, col); bg.addColorStop(1, colDark);
    g.fillStyle = bg; g.beginPath(); g.moveTo(-70, 16); g.lineTo(-66, -6); g.quadraticCurveTo(-60, -16, -42, -18); g.lineTo(-26, -36); g.quadraticCurveTo(-18, -42, -4, -42); g.lineTo(26, -42); g.quadraticCurveTo(42, -40, 52, -20); g.quadraticCurveTo(70, -18, 74, -4); g.lineTo(76, 16); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.moveTo(-60, -8); g.lineTo(-38, -16); g.lineTo(-24, -34); g.lineTo(-8, -38); g.lineTo(-12, -16); g.closePath(); g.fill();
    g.fillStyle = '#9ad0ee'; g.beginPath(); g.moveTo(-22, -34); g.lineTo(-8, -37); g.lineTo(-8, -20); g.lineTo(-36, -20); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-2, -37); g.lineTo(22, -37); g.lineTo(34, -20); g.lineTo(-2, -20); g.closePath(); g.fill();
    g.fillStyle = '#e8e8e0'; g.beginPath(); g.roundRect(64, -6, 11, 11, 4); g.fill(); g.fillStyle = '#a82a22'; g.beginPath(); g.roundRect(-74, -4, 8, 11, 3); g.fill();
    for (const wx of [-44, 46]) { g.fillStyle = '#101218'; g.beginPath(); g.arc(wx, 19, 15, 0, 7); g.fill(); g.fillStyle = '#9aa0a8'; g.beginPath(); g.arc(wx, 19, 7, 0, 7); g.fill(); g.fillStyle = '#3a3e46'; g.beginPath(); g.arc(wx, 19, 3, 0, 7); g.fill(); }
    g.restore();
  };
  car(w * 0.2, gy + 24, 0.9, '#a82a2a', '#5a161a'); car(w * 0.62, gy + 44, 1.05, '#d8d4cc', '#8a867e'); car(w * 0.88, gy + 26, 0.8, '#3a6a9a', '#1e3a5a');
  // power lines
  g.strokeStyle = 'rgba(50,56,66,0.6)'; g.lineWidth = 1.6;
  for (const yy of [h * 0.3, h * 0.34]) { g.beginPath(); g.moveTo(0, yy); g.quadraticCurveTo(w * 0.5, yy + 26, w, yy - 6); g.stroke(); }
  // glass reflection diagonals + slight inner frame shadow
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(w * 0.02, h); g.lineTo(w * 0.32, 0); g.lineTo(w * 0.46, 0); g.lineTo(w * 0.16, h); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.moveTo(w * 0.56, h); g.lineTo(w * 0.78, 0); g.lineTo(w * 0.85, 0); g.lineTo(w * 0.63, h); g.closePath(); g.fill();
}

export function makeClinic() {
  const g = grp();
  const r = rng(5001);
  // shell
  const lino = canvasMat('clinic_lino', 512, 512, paintLino, { rx: 5, ry: 5, roughness: 0.3, normalStrength: 1.2, normalScale: 0.5, roughBias: 0.4, roughContrast: 0.55, env: 1.0 });
  const floor = plane(8.2, 9.0, lino); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 1.2); floor.receiveShadow = true; g.add(floor);
  const wallM = canvasMat('clinic_wall', 512, 512, paintClinicWall, { rx: 3, ry: 1.3, roughness: 0.92, normalStrength: 0.8, roughMap: false, env: 0.2 });
  const backWall = box(8.2, 3.0, 0.2, wallM); backWall.position.set(0, 1.5, -3.1); backWall.receiveShadow = true; g.add(backWall);
  for (const s of [-1, 1]) { const sw = box(0.2, 3.0, 8.6, wallM); sw.position.set(s * 4.0, 1.5, 1.2); g.add(sw); }
  const ceil = plane(8.2, 9.0, std('#eef4f0', 0.95)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.0, 1.2); g.add(ceil);
  // painted dark baseboard
  const base = box(8.0, 0.13, 0.035, std('#3a5e60', 0.5)); base.position.set(0, 0.065, -2.99); g.add(base);
  // tiled wainscot strip along the back wall (y 0..1.25)
  const tileM = canvasMat('clinic_tile', 512, 512, paintTile, { rx: 5, ry: 1.2, roughness: 0.22, normalStrength: 1.7, roughBias: 0.32, env: 1.0 });
  const wains = box(8.0, 1.25, 0.05, tileM); wains.position.set(0, 0.625, -2.985); wains.receiveShadow = true; g.add(wains);
  const rail = box(8.0, 0.07, 0.09, std('#2a6a70', 0.4)); rail.position.set(0, 1.27, -2.98); g.add(rail);
  // ceiling fluorescent panels (emissive) + frames
  for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [0, 0.9]]) {
    const pan = box(1.15, 0.04, 0.42, basic('#f2fbff')); pan.position.set(x, 2.97, z); g.add(pan);
    const fr = box(1.26, 0.05, 0.52, std('#c8d2d4', 0.5)); fr.position.set(x, 2.985, z); g.add(fr);
  }

  // ---- window with a real courtyard view + half-lowered blinds ----
  const winC = cvs(640, 640); paintClinicView(winC[1], 640, 640);
  const winG = gplane(1.42, 1.36, winC[0]); winG.position.set(-1.35, 1.95, -2.79); g.add(winG);
  // white plastic frame with inner bevel + central mullion
  for (const [w, h, x, y, d] of [[1.62, 0.1, -1.35, 2.68, 0.1], [1.62, 0.11, -1.35, 1.21, 0.12], [0.1, 1.58, -2.13, 1.95, 0.1], [0.1, 1.58, -0.57, 1.95, 0.1], [0.055, 1.38, -1.35, 1.95, 0.06]]) { const b = box(w, h, d, std('#f4f6f2', 0.45)); b.position.set(x, y, -2.8); g.add(b); }
  const innerFrame = box(1.44, 0.035, 0.05, std('#dce4e2', 0.5)); innerFrame.position.set(-1.35, 2.62, -2.78); g.add(innerFrame);
  // window handle on the mullion
  const handle = box(0.025, 0.11, 0.035, std('#d8dcde', 0.3, 0.7)); handle.position.set(-1.3, 1.85, -2.72); g.add(handle);
  const blinds = grp();
  for (let i = 0; i < 9; i++) { const sl = box(1.44, 0.03, 0.055, std('#e6eef2', 0.3, 0.2)); sl.position.set(-1.35, 2.56 - i * 0.064, -2.72); sl.rotation.x = 0.62; blinds.add(sl); }
  const bHead = box(1.52, 0.075, 0.11, std('#d8e2e6', 0.4)); bHead.position.set(-1.35, 2.68, -2.72); blinds.add(bHead);
  const bRail = box(1.44, 0.035, 0.05, std('#d8e2e6', 0.4)); bRail.position.set(-1.35, 2.0, -2.72); blinds.add(bRail);
  const bCord = cyl(0.006, 0.006, 0.95, 6, std('#e8eef0', 0.6)); bCord.position.set(-0.65, 2.25, -2.7); blinds.add(bCord);
  const bTassel = sph(0.016, 8, 6, std('#d8e2e6', 0.5)); bTassel.position.set(-0.65, 1.77, -2.7); blinds.add(bTassel);
  g.add(blinds);
  const sill = box(1.76, 0.06, 0.24, std('#f4f6f2', 0.45)); sill.position.set(-1.35, 1.17, -2.69); g.add(sill);
  // sill still life: potted geranium, medicine bottles, a small jar
  const sillPlant = grp();
  const spPot = cyl(0.08, 0.06, 0.12, 16, canvasMat('clinic_pot', 64, 64, (cg) => { cg.fillStyle = '#d8a878'; cg.fillRect(0, 0, 64, 64); for (let y = 0; y < 64; y += 10) { cg.fillStyle = 'rgba(90,50,20,0.25)'; cg.fillRect(0, y, 64, 2); } cg.fillStyle = 'rgba(255,235,200,0.25)'; cg.fillRect(0, 0, 8, 64); }, { roughness: 0.7, normalStrength: 1.4 })); spPot.position.y = 0.06; sillPlant.add(spPot);
  const spRim = torus(0.081, 0.013, std('#c89464', 0.65), 8, 18); spRim.rotation.x = Math.PI / 2; spRim.position.y = 0.12; sillPlant.add(spRim);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; const lf = leafMesh(0.09, i % 2 ? '#3e8a44' : '#2f7038'); lf.position.set(Math.cos(a) * 0.08, 0.16 + (i % 3) * 0.025, Math.sin(a) * 0.06); lf.rotation.set(0.5 * Math.sin(a), a, 0.7 * Math.cos(a) - 0.2); sillPlant.add(lf); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.5; const fl = blossom(0.042, i % 2 ? '#e84a5a' : '#f26a7a', 5, '#f2c53d', 150 + i); fl.position.set(Math.cos(a) * 0.07, 0.28 + (i % 3) * 0.03, Math.sin(a) * 0.05); fl.rotation.set(-0.3, 0.3 * Math.cos(a), 0); sillPlant.add(fl); }
  sillPlant.position.set(-1.92, 1.2, -2.68); g.add(sillPlant);
  for (const [bx, col, cap] of [[-0.84, '#6a3a1a', '#c9a24a'], [-0.76, '#2a5a8a', '#e8e8e8']]) { const b = glassBottle({ r: 0.032, bodyH: 0.12, neckR: 0.014, neckH: 0.055, col, op: 0.8, capCol: cap, rough: 0.07 }); b.position.set(bx, 1.2, -2.66); g.add(b); }
  const sillJar = cyl(0.045, 0.045, 0.11, 14, std('#e8f4f2', 0.15, 0.05, { transparent: true, opacity: 0.6 })); sillJar.position.set(-0.95, 1.255, -2.62); g.add(sillJar);
  const sillJarLid = cyl(0.048, 0.048, 0.02, 14, std('#c8a24a', 0.35, 0.75)); sillJarLid.position.set(-0.95, 1.32, -2.62); g.add(sillJarLid);

  // ---- posters + X-ray lightbox + pictures ----
  const posC = cvs(320, 420); paintPoster(posC[1], 320, 420);
  const posterFr = pictureFrame(0.58, 0.76, posC[0], { fw: 0.026, col: '#8a8e90', rough: 0.45, texW: 0.58, texH: 0.76 }); posterFr.position.set(-0.28, 2.02, -2.79); g.add(posterFr);
  const xrC = cvs(320, 400); paintXray(xrC[1], 320, 400);
  const xray = gplane(0.62, 0.78, xrC[0]); xray.position.set(0.86, 2.02, -2.79); g.add(xray);
  const xrFrame = box(0.72, 0.88, 0.05, std('#c8d2d4', 0.4, 0.3)); xrFrame.position.set(0.86, 2.02, -2.83); g.add(xrFrame);
  const xrRim = grp(); for (const [w, h, x, y] of [[0.74, 0.03, 0, 0.445], [0.74, 0.03, 0, -0.445], [0.03, 0.89, -0.355, 0], [0.03, 0.89, 0.355, 0]]) { const m = box(w, h, 0.06, std('#929a9e', 0.35, 0.5)); m.position.set(x, y, 0); xrRim.add(m); } xrRim.position.set(0.86, 2.02, -2.8); g.add(xrRim);
  // wall clock right of the X-ray
  const clock = grp();
  const ckRim = torus(0.16, 0.025, std('#3a4448', 0.4, 0.3), 10, 30); ckRim.rotation.x = Math.PI / 2; clock.add(ckRim);
  const ckFaceC = cvs(128, 128); { const cg = ckFaceC[1]; cg.fillStyle = '#f6f4ec'; cg.beginPath(); cg.arc(64, 64, 62, 0, 7); cg.fill(); cg.strokeStyle = '#2a2a30'; cg.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; cg.beginPath(); cg.moveTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); cg.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); cg.stroke(); } cg.lineWidth = 5; cg.beginPath(); cg.moveTo(64, 64); cg.lineTo(64 + 26, 64 - 16); cg.stroke(); cg.lineWidth = 3; cg.beginPath(); cg.moveTo(64, 64); cg.lineTo(64 - 10, 64 - 44); cg.stroke(); cg.fillStyle = '#c9342c'; cg.beginPath(); cg.arc(64, 64, 5, 0, 7); cg.fill(); }
  const ckFace = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), new THREE.MeshBasicMaterial({ map: mkTex(ckFaceC[0], { repeat: false }), toneMapped: false })); ckFace.rotation.x = -Math.PI / 2; ckFace.position.y = -0.005; clock.add(ckFace);
  clock.rotation.x = Math.PI / 2; clock.position.set(1.34, 2.42, -2.97); g.add(clock);

  // ---- desk (right) with lamp, papers, pen cup, phone, stethoscope, tea glass, medicine ----
  const woodM = canvasMat('clinic_wood', 256, 256, (cg, w, h) => { cg.fillStyle = '#8a5a34'; cg.fillRect(0, 0, w, h); const rr2 = rng(530); for (let i = 0; i < 40; i++) { cg.strokeStyle = `rgba(${50 + rr2() * 50},${30 + rr2() * 30},${14 + rr2() * 16},${0.2 + rr2() * 0.3})`; cg.lineWidth = 1 + rr2() * 2; const y = rr2() * h; cg.beginPath(); cg.moveTo(0, y); cg.bezierCurveTo(w * 0.3, y + (rr2() - 0.5) * 10, w * 0.7, y + (rr2() - 0.5) * 10, w, y); cg.stroke(); } }, { roughness: 0.46, normalStrength: 1.4, env: 0.6 });
  const desk = grp();
  const dTop = box(1.5, 0.06, 0.72, woodM); dTop.position.y = 0.78; dTop.castShadow = true; dTop.receiveShadow = true; desk.add(dTop);
  const dEdge = box(1.52, 0.025, 0.74, std('#6a4226', 0.5)); dEdge.position.y = 0.745; desk.add(dEdge);
  for (const [x, z] of [[-0.68, 0.3], [0.68, 0.3], [-0.68, -0.3], [0.68, -0.3]]) { const leg = box(0.07, 0.78, 0.07, woodM); leg.position.set(x, 0.39, z); desk.add(leg); }
  const modesty = box(1.34, 0.44, 0.03, woodM); modesty.position.set(0, 0.5, -0.32); desk.add(modesty);
  const drawer = box(0.5, 0.42, 0.62, woodM); drawer.position.set(0.4, 0.5, 0); desk.add(drawer);
  for (let i = 0; i < 3; i++) { const h = box(0.34, 0.025, 0.02, std('#d8b25c', 0.35, 0.85)); h.position.set(0.4, 0.6 - i * 0.12, 0.32); desk.add(h); }
  const paperC = cvs(256, 320); paintPaperPile(paperC[1], 256, 320);
  const papers = meshPlane(0.36, 0.46, paperC[0], { rough: 0.85 }); papers.rotation.x = -Math.PI / 2; papers.rotation.z = 0.2; papers.position.set(-0.3, 0.815, 0.04); desk.add(papers);
  const papers2 = meshPlane(0.34, 0.44, paperC[0], { rough: 0.85 }); papers2.rotation.x = -Math.PI / 2; papers2.rotation.z = -0.14; papers2.position.set(-0.18, 0.827, 0.1); desk.add(papers2);
  // folder with a red tie
  const folder = box(0.36, 0.016, 0.27, std('#c8a46a', 0.65)); folder.position.set(-0.44, 0.815, -0.16); folder.rotation.y = 0.15; desk.add(folder);
  const lamp = grp(); const lBase = cyl(0.08, 0.1, 0.03, 18, std('#2a6a70', 0.35, 0.35)); lBase.position.y = 0.015; lamp.add(lBase);
  const lArm1 = tube([V3(0, 0.02, 0), V3(0.06, 0.3, 0), V3(0.14, 0.46, 0.02)], 0.016, std('#c8d2d4', 0.28, 0.75), 10); lamp.add(lArm1);
  const lJoint = sph(0.026, 10, 8, std('#8a9296', 0.3, 0.7)); lJoint.position.set(0.06, 0.3, 0); lamp.add(lJoint);
  const lShade = cone(0.11, 0.14, 18, std('#2a8a8a', 0.4, 0.25), true); lShade.position.set(0.2, 0.44, 0.04); lShade.rotation.z = -0.5; lamp.add(lShade);
  const lBulb = sph(0.035, 12, 9, basic('#fff4d0')); lBulb.position.set(0.24, 0.4, 0.04); lamp.add(lBulb);
  lamp.position.set(0.42, 0.81, -0.14); desk.add(lamp);
  const cup = cyl(0.045, 0.04, 0.1, 16, std('#e8eef0', 0.35)); cup.position.set(-0.58, 0.86, -0.18); desk.add(cup);
  for (let i = 0; i < 4; i++) { const pen = cyl(0.007, 0.007, 0.15, 6, std(['#d8342c', '#2a5fa6', '#e8b830', '#2a2a30'][i], 0.5)); pen.position.set(-0.58 + (i - 1.5) * 0.015, 0.93, -0.18 + (i % 2) * 0.01); pen.rotation.z = (i - 1.5) * 0.12; desk.add(pen); }
  const dphone = grp();
  const phBody = box(0.2, 0.05, 0.22, std('#e8eef0', 0.35)); phBody.position.y = 0.025; dphone.add(phBody);
  const phHand = box(0.2, 0.035, 0.055, std('#dfe4e6', 0.32)); phHand.position.set(0, 0.065, -0.08); dphone.add(phHand);
  const phDial = cyl(0.06, 0.06, 0.012, 18, std('#d8dcde', 0.35)); phDial.position.set(0, 0.052, 0.035); dphone.add(phDial);
  dphone.position.set(-0.04, 0.81, -0.2); desk.add(dphone);
  // stethoscope coiled on the desk
  const steth = tube([V3(-0.14, 0, 0.2), V3(-0.02, 0, 0.26), V3(0.12, 0, 0.22), V3(0.18, 0, 0.1), V3(0.1, 0, 0.02), V3(-0.04, 0, 0.04), V3(-0.1, 0, 0.14)], 0.009, std('#22262c', 0.55), 10); steth.position.set(0.06, 0.822, 0.2); desk.add(steth);
  const stChest = cyl(0.038, 0.04, 0.018, 16, std('#c8ccd0', 0.25, 0.85)); stChest.position.set(0.17, 0.83, 0.285); desk.add(stChest);
  // doctor's tea in a glass holder + medicine bottles + a blotter calendar
  const tea = tumbler({ r: 0.042, h: 0.13, liquid: '#b8782e', fill: 0.55 }); tea.position.set(0.56, 0.81, 0.2); desk.add(tea);
  const teaCo = cyl(0.05, 0.045, 0.012, 18, std('#b8c0c4', 0.3, 0.8)); teaCo.position.set(0.56, 0.815, 0.2); desk.add(teaCo);
  const med1 = glassBottle({ r: 0.028, bodyH: 0.1, neckR: 0.012, neckH: 0.04, col: '#6a3a1a', op: 0.85, capCol: '#d8d8d8', rough: 0.07 }); med1.position.set(-0.62, 0.81, 0.1); desk.add(med1);
  const med2 = glassBottle({ r: 0.026, bodyH: 0.09, neckR: 0.012, neckH: 0.04, col: '#3a7a9a', op: 0.8, capCol: '#c9a24a', rough: 0.07 }); med2.position.set(-0.52, 0.81, 0.16); desk.add(med2);
  const deskC = cvs(128, 160); { const g2 = deskC[1]; g2.fillStyle = '#f4f0e4'; g2.fillRect(0, 0, 128, 160); g2.fillStyle = '#c8342c'; g2.fillRect(0, 0, 128, 34); g2.fillStyle = '#fff'; g2.font = FONT(22, 900); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('МАЙ', 64, 17); g2.fillStyle = '#2a2a30'; g2.font = FONT(64, 900); g2.fillText('14', 64, 86); g2.fillStyle = '#6a6a70'; g2.font = FONT(16, 800); g2.fillText('ВТОРНИК', 64, 134); g2.fillStyle = '#3a8a5a'; g2.fillRect(0, 154, 128, 6); }
  const deskCal = grp(); const dcalBack = box(0.12, 0.15, 0.012, std('#3a3e44', 0.5)); dcalBack.rotation.x = -0.28; dcalBack.position.y = 0.075; deskCal.add(dcalBack); const dcFace = meshPlane(0.11, 0.14, deskC[0], { rough: 0.8 }); dcFace.rotation.x = -0.28; dcFace.position.set(0, 0.078, 0.008); deskCal.add(dcFace); deskCal.position.set(0.62, 0.81, -0.16); deskCal.rotation.y = -0.35; desk.add(deskCal);
  // desk chair behind the desk
  const dChair = grp(); const dcSeat = box(0.46, 0.07, 0.44, std('#5a3a24', 0.55)); dcSeat.position.y = 0.46; dChair.add(dcSeat);
  for (const [lx, lz] of [[-0.2, 0.18], [0.2, 0.18], [-0.2, -0.18], [0.2, -0.18]]) { const lg = box(0.045, 0.46, 0.045, std('#4a2e1c', 0.55)); lg.position.set(lx, 0.23, lz); dChair.add(lg); }
  for (const lx of [-0.2, 0.2]) { const st = box(0.045, 0.52, 0.045, std('#4a2e1c', 0.55)); st.position.set(lx, 0.76, -0.2); dChair.add(st); }
  const dcBack = box(0.44, 0.2, 0.04, std('#6a462c', 0.5)); dcBack.position.set(0, 0.94, -0.2); dChair.add(dcBack);
  dChair.position.set(1.5, 0, -1.42); dChair.rotation.y = 0.1; desk.add(dChair);
  desk.position.set(1.45, 0, -2.35); g.add(desk);
  // doctor's stool
  const stool = grp(); const stSeat = cyl(0.22, 0.22, 0.07, 22, std('#2a8a8a', 0.55)); stSeat.position.y = 0.55; stool.add(stSeat); const stCushionTop = cyl(0.19, 0.2, 0.03, 22, std('#3aa0a0', 0.5)); stCushionTop.position.y = 0.595; stool.add(stCushionTop); const stPole = cyl(0.03, 0.035, 0.52, 12, std('#b8c4c8', 0.28, 0.82)); stPole.position.y = 0.27; stool.add(stPole); const stBase = cyl(0.24, 0.26, 0.04, 20, std('#b8c4c8', 0.3, 0.8)); stBase.position.y = 0.03; stool.add(stBase); stool.position.set(1.45, 0, -1.5); g.add(stool);

  // ---- examination couch (left) with white sheet, pillow, paper roll ----
  const couch = grp();
  const sheetM = canvasMat('clinic_sheet', 256, 256, (cg, w, h) => { cg.fillStyle = '#f4f7f4'; cg.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { cg.fillStyle = 'rgba(150,170,170,0.16)'; cg.fillRect(0, y, w, 2); } for (let x = 0; x < w; x += 8) { cg.fillStyle = 'rgba(150,170,170,0.12)'; cg.fillRect(x, 0, 2, h); } blotch(cg, w, h, 'rgba(120,150,150,A)', 521, 10, 60, 0.12); blotch(cg, w, h, 'rgba(255,255,255,A)', 522, 10, 60, 0.2); }, { roughness: 0.92, normalStrength: 1.2, env: 0.2 });
  const cBody = box(0.82, 0.5, 2.0, sheetM); cBody.position.y = 0.36; cBody.castShadow = true; cBody.receiveShadow = true; couch.add(cBody);
  const cTop = box(0.88, 0.14, 2.06, sheetM); cTop.position.y = 0.68; cTop.castShadow = true; couch.add(cTop);
  const cEdge = box(0.9, 0.035, 2.08, std('#e4eae6', 0.85)); cEdge.position.y = 0.6; couch.add(cEdge);
  const cPil = sph(0.26, 18, 12, sheetM); cPil.scale.set(1.25, 0.5, 0.85); cPil.position.set(0, 0.8, -0.72); couch.add(cPil);
  // folded blanket at the foot
  const blank = box(0.84, 0.07, 0.5, std('#b8d4d0', 0.9)); blank.position.set(0, 0.775, 0.62); couch.add(blank);
  for (let i = 0; i < 3; i++) { const fold = box(0.85, 0.022, 0.06, std('#9ec4c0', 0.9)); fold.position.set(0, 0.812 + i * 0.002, 0.42 + i * 0.16); couch.add(fold); }
  // paper towel roll on the head end
  const roll = cyl(0.055, 0.055, 0.36, 16, std('#f6f8f6', 0.8)); roll.rotation.z = Math.PI / 2; roll.position.set(0.1, 0.81, -0.94); couch.add(roll);
  for (const [x, z] of [[-0.36, 0.9], [0.36, 0.9], [-0.36, -0.9], [0.36, -0.9]]) { const leg = cyl(0.03, 0.03, 0.12, 10, std('#b8c4c8', 0.28, 0.82)); leg.position.set(x, 0.06, z); couch.add(leg); }
  couch.position.set(-1.25, 0, -2.0); couch.rotation.y = 0.08; g.add(couch);
  // folding screen behind the couch on the far left
  const screen = grp();
  for (let i = 0; i < 3; i++) { const panel = box(0.02, 1.7, 0.52, std('#e8e2d2', 0.8)); panel.position.set(0, 0.85, i * 0.52); panel.rotation.z = 0; screen.add(panel); const fr = box(0.035, 1.76, 0.045, std('#8a6a48', 0.5)); fr.position.set(0, 0.88, i * 0.52 - 0.25); screen.add(fr); }
  screen.position.set(-2.62, 0, -2.5); screen.rotation.y = 0.5; g.add(screen);

  // ---- glass cabinet with jars + labelled medicine bottles (center back, low) ----
  const cab = grp();
  const cabM = std('#e8f0ec', 0.45);
  const cabBody = box(1.0, 0.72, 0.42, cabM); cabBody.position.y = 0.4; cab.add(cabBody);
  const cabTop = box(1.06, 0.05, 0.46, std('#c8d2d4', 0.35, 0.2)); cabTop.position.y = 0.785; cab.add(cabTop);
  // glass doors with reflection + shelf edges
  const cabGlass = box(0.94, 0.62, 0.02, std('#dff0f2', 0.06, 0.1, { transparent: true, opacity: 0.28 })); cabGlass.position.set(0, 1.11, 0.2); cab.add(cabGlass);
  for (const [w, h, x, y] of [[1.0, 0.035, 0, 1.44], [0.03, 0.66, -0.49, 1.11], [0.03, 0.66, 0.49, 1.11], [0.03, 0.68, 0.2, 1.11], [0.96, 0.03, 0, 0.81]]) { const f = box(w, h, 0.04, std('#bfcacc', 0.35, 0.35)); f.position.set(x, y, 0.205); cab.add(f); }
  const cabShelf2 = box(0.94, 0.02, 0.34, std('#cfd8da', 0.4, 0.2)); cabShelf2.position.set(0, 1.12, 0); cab.add(cabShelf2);
  const cabKnob1 = sph(0.016, 8, 6, std('#d8b25c', 0.3, 0.85)); cabKnob1.position.set(0.13, 1.1, 0.23); cab.add(cabKnob1);
  const cabKnob2 = sph(0.016, 8, 6, std('#d8b25c', 0.3, 0.85)); cabKnob2.position.set(0.27, 1.1, 0.23); cab.add(cabKnob2);
  const jarCols = ['#e85a4a', '#f2c53d', '#8fd8c8', '#e8e2d2', '#c98a5a', '#7aa8e0'];
  for (let j = 0; j < 6; j++) {
    const x = -0.4 + j * 0.16;
    const jar = cyl(0.052, 0.052, 0.15, 16, std(jarCols[j], 0.15, 0.05, { transparent: true, opacity: 0.72, envMapIntensity: 1.3 })); jar.position.set(x, 0.885, 0.12); cab.add(jar);
    const fill2 = cyl(0.044, 0.044, 0.07 + (j % 3) * 0.02, 14, std(['#e8e0d0', '#c8a878', '#f6f2e8', '#a8c8c0', '#e0b090', '#d8d0b0'][j], 0.75)); fill2.position.set(x, 0.845 + (j % 2) * 0.012, 0.12); cab.add(fill2);
    const lbl = cyl(0.0535, 0.0535, 0.055, 16, std('#f4f0e2', 0.85), true); lbl.position.set(x, 0.885, 0.12); cab.add(lbl);
    const lid = cyl(0.056, 0.056, 0.022, 16, std('#3a4448', 0.45, 0.3)); lid.position.set(x, 0.971, 0.12); cab.add(lid);
  }
  // upper shelf: medicine bottles + a box of pills + cotton jar
  for (let j = 0; j < 5; j++) { const b = glassBottle({ r: 0.028, bodyH: 0.1, neckR: 0.012, neckH: 0.045, col: ['#6a3a1a', '#2a5a8a', '#3a6a3a', '#7a4a2a', '#2a6a6a'][j], op: 0.82, capCol: j % 2 ? '#c9a24a' : '#d8dcde', rough: 0.07 }); b.position.set(-0.38 + j * 0.085, 1.13, 0.1); cab.add(b); }
  const pillBox = box(0.14, 0.08, 0.09, std('#e8e0d0', 0.7)); pillBox.position.set(0.14, 1.17, 0.1); cab.add(pillBox);
  const pillStripe = box(0.142, 0.028, 0.092, std('#c9342c', 0.65)); pillStripe.position.set(0.14, 1.17, 0.1); cab.add(pillStripe);
  const cotton = cyl(0.06, 0.06, 0.14, 16, std('#eef4f6', 0.2, 0.05, { transparent: true, opacity: 0.45 })); cotton.position.set(0.34, 1.21, 0.08); cab.add(cotton);
  const cottonIn = sph(0.05, 12, 9, std('#fbfbf6', 0.95)); cottonIn.position.set(0.34, 1.18, 0.08); cab.add(cottonIn);
  const cottonLid = cyl(0.063, 0.063, 0.02, 16, std('#c8a24a', 0.35, 0.7)); cottonLid.position.set(0.34, 1.29, 0.08); cab.add(cottonLid);
  cab.position.set(0.32, 0, -2.62); g.add(cab);

  // ---- wall blood-pressure gauge with coiled tube ----
  const gauge = grp();
  const gBody = box(0.16, 0.3, 0.08, std('#2a3a40', 0.5)); gauge.add(gBody);
  const gFaceC = cvs(128, 128); { const gg = gFaceC[1]; gg.fillStyle = '#f6f2e6'; gg.beginPath(); gg.arc(64, 64, 60, 0, 7); gg.fill(); gg.strokeStyle = '#2a2a30'; gg.lineWidth = 5; for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.8 + i / 10 * Math.PI * 1.4; gg.beginPath(); gg.moveTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); gg.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); gg.stroke(); } gg.strokeStyle = '#d8342c'; gg.lineWidth = 6; gg.beginPath(); gg.moveTo(64, 64); gg.lineTo(64 + Math.cos(2.2) * 42, 64 + Math.sin(2.2) * 42); gg.stroke(); gg.fillStyle = '#2a2a30'; gg.beginPath(); gg.arc(64, 64, 7, 0, 7); gg.fill(); }
  const gFace = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), new THREE.MeshBasicMaterial({ map: mkTex(gFaceC[0], { repeat: false }), toneMapped: false })); gFace.position.set(0, 0.03, 0.045); gauge.add(gFace);
  const tube1 = tube([V3(0.06, -0.1, 0.02), V3(0.14, -0.22, 0.04), V3(0.1, -0.42, 0.04), V3(0.16, -0.56, 0.04)], 0.012, std('#22242a', 0.6), 12); gauge.add(tube1);
  const bulb = sph(0.05, 12, 8, std('#22242a', 0.6)); bulb.position.set(0.16, -0.6, 0.04); gauge.add(bulb);
  gauge.position.set(0.3, 2.05, -2.79); g.add(gauge);

  // ---- small wall shelf left of the poster with a row of medicine boxes & a first-aid tin ----
  const wshelf = grp();
  const wsBoard = box(0.52, 0.03, 0.16, std('#e8eef0', 0.5)); wsBoard.position.y = 0; wshelf.add(wsBoard);
  for (const sx of [-0.2, 0.2]) { const br = box(0.025, 0.14, 0.12, std('#bfcacc', 0.45, 0.3)); br.position.set(sx, -0.085, -0.01); wshelf.add(br); }
  const boxData = [[-0.19, 0.12, 0.09, 0.06, '#e8e2d0'], [-0.06, 0.1, 0.07, 0.08, '#d8e8e0'], [0.06, 0.14, 0.08, 0.05, '#f2e8c8']];
  for (const [bx, bw, bh, bd, col] of boxData) { const b = box(bw, bh, bd, std(col, 0.7)); b.position.set(bx, bh / 2 + 0.016, 0); wshelf.add(b); const stripe = box(bw + 0.004, bh * 0.24, bd + 0.004, std('#3a8a8a', 0.65)); stripe.position.set(bx, bh * 0.62, 0); wshelf.add(stripe); }
  const tin = cyl(0.04, 0.04, 0.1, 14, std('#c8342c', 0.4, 0.3)); tin.position.set(0.19, 0.066, 0.02); wshelf.add(tin);
  const tinTop = cyl(0.042, 0.042, 0.014, 14, std('#e8e2d0', 0.4, 0.3)); tinTop.position.set(0.19, 0.123, 0.02); wshelf.add(tinTop);
  wshelf.position.set(-0.28, 1.56, -2.83); g.add(wshelf);

  const update = (sec) => {
    // tiny blind sway from a draught (absolute time, very subtle)
    blinds.rotation.z = Math.sin(sec * 0.7) * 0.004;
  };
  return { group: g, update };
}
