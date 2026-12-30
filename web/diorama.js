// Shared "painted-diorama" kit for the 1776 Washington sets: canvas painters with volume,
// PBR materials, crisp glow planes and reusable richly-modelled furniture / props.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, clamp, smooth, lerp, FONT } from './base.js';
import { std, basic, gplane, meshPlane, blotch, speck, grp, box, cyl, sph, torus, cone, plane, STR } from './setutil.js';

export { THREE, cvs, mkTex, rng, canvasMat, std, basic, gplane, meshPlane, blotch, speck, grp, box, cyl, sph, torus, cone, plane, STR, FONT };

// ---------- texture painters ----------
export function paintPlanks(g, w, h, o = {}) {
  const base = o.base || [104, 68, 40], r = rng(o.seed || 11), rows = o.rows || 8, ph = h / rows;
  g.fillStyle = `rgb(${base[0] * 0.5},${base[1] * 0.5},${base[2] * 0.5})`; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += ph) {
    const v = 0.8 + r() * 0.4;
    g.fillStyle = `rgb(${Math.round(base[0] * v)},${Math.round(base[1] * v)},${Math.round(base[2] * v)})`;
    g.fillRect(0, y + 2, w, ph - 4);
    g.strokeStyle = 'rgba(18,10,6,0.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    g.strokeStyle = 'rgba(255,230,190,0.10)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y + 5); g.lineTo(w, y + 5); g.stroke();
    for (let k = 0; k < 7; k++) {
      const yy = y + 6 + r() * (ph - 12);
      g.strokeStyle = `rgba(30,16,8,${0.12 + r() * 0.25})`; g.lineWidth = 1 + r() * 2.2;
      g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + (r() - 0.5) * 9, w * 0.7, yy - (r() - 0.5) * 9, w, yy); g.stroke();
    }
    // plank end joints
    for (let k = 0; k < 2; k++) { const xx = r() * w; g.strokeStyle = 'rgba(18,10,6,0.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(xx, y + 2); g.lineTo(xx, y + ph - 2); g.stroke(); }
    if (o.nails !== false) for (let k = 0; k < 3; k++) { const xx = (k + 0.2 + r() * 0.6) * w / 3; g.fillStyle = 'rgba(20,14,10,0.7)'; g.beginPath(); g.arc(xx, y + ph * 0.22, 3, 0, 7); g.arc(xx + 6, y + ph * 0.78, 3, 0, 7); g.fill(); }
  }
  speck(g, w, h, (o.seed || 11) + 5, 500, 0.07);
}
export function paintWood(g, w, h, o = {}) {
  const base = o.base || [96, 58, 32], r = rng(o.seed || 21);
  g.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 180; i++) {
    const y = r() * h, a = 0.08 + r() * 0.22;
    g.strokeStyle = r() > 0.45 ? `rgba(24,12,4,${a})` : `rgba(255,214,160,${a * 0.7})`; g.lineWidth = 1 + r() * 3;
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.33, y + (r() - 0.5) * 16, w * 0.66, y - (r() - 0.5) * 16, w, y + (r() - 0.5) * 6); g.stroke();
  }
  blotch(g, w, h, 'rgba(20,8,2,A)', (o.seed || 21) + 3, 24, 110, 0.35);
  blotch(g, w, h, 'rgba(255,200,130,A)', (o.seed || 21) + 4, 14, 90, 0.18);
}
export function paintCanvasCloth(g, w, h, o = {}) {
  const c = o.tint || [214, 198, 164], r = rng(o.seed || 31);
  g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(0, 0, w, h);
  // broad shaded folds (vertical) give the tent cloth volume
  for (let i = 0; i < 22; i++) {
    const x = r() * w, wd = 20 + r() * 70;
    const gr = g.createLinearGradient(x - wd, 0, x + wd, 0);
    gr.addColorStop(0, 'rgba(60,44,26,0)'); gr.addColorStop(0.5, `rgba(60,44,26,${0.10 + r() * 0.16})`); gr.addColorStop(1, 'rgba(60,44,26,0)');
    g.fillStyle = gr; g.fillRect(x - wd, 0, wd * 2, h);
  }
  for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(80,64,44,0.07)'; g.fillRect(x, 0, 2, h); }
  for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(255,246,224,0.06)'; g.fillRect(0, y, w, 2); }
  for (let x = 64; x < w; x += 128) { g.strokeStyle = 'rgba(84,64,40,0.6)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.strokeStyle = 'rgba(255,240,210,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 6, 0); g.lineTo(x + 6, h); g.stroke(); }
  blotch(g, w, h, 'rgba(96,74,44,A)', (o.seed || 31) + 1, 22, 130, 0.32);
  blotch(g, w, h, 'rgba(255,244,214,A)', (o.seed || 31) + 2, 16, 110, 0.25);
  speck(g, w, h, (o.seed || 31) + 6, 700, 0.06);
}
export function paintPlaster(g, w, h, o = {}) {
  const c = o.tint || [74, 88, 82], r = rng(o.seed || 41);
  g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(0, 0, w, h);
  blotch(g, w, h, 'rgba(255,244,222,A)', (o.seed || 41) + 1, 26, 150, 0.13);
  blotch(g, w, h, 'rgba(16,20,22,A)', (o.seed || 41) + 2, 30, 160, 0.22);
  for (let i = 0; i < 30; i++) { const x = r() * w; g.strokeStyle = `rgba(20,24,24,${0.05 + r() * 0.08})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 30, h); g.stroke(); }
  speck(g, w, h, (o.seed || 41) + 5, 900, 0.06);
}
export function paintDamask(g, w, h, o = {}) {
  const c = o.tint || [104, 26, 34], r = rng(o.seed || 51);
  g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,196,130,0.16)'; g.lineWidth = 3;
  const step = 96;
  for (let y = -step; y < h + step; y += step) for (let x = ((Math.round(y / step) % 2) ? step / 2 : 0); x < w + step; x += step) {
    g.beginPath(); g.moveTo(x, y - 34); g.bezierCurveTo(x + 30, y - 20, x + 30, y + 20, x, y + 34); g.bezierCurveTo(x - 30, y + 20, x - 30, y - 20, x, y - 34); g.stroke();
    g.beginPath(); g.arc(x, y, 10, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(x - 26, y); g.quadraticCurveTo(x - 44, y - 14, x - 40, y - 30); g.moveTo(x + 26, y); g.quadraticCurveTo(x + 44, y - 14, x + 40, y - 30); g.stroke();
  }
  for (let i = 0; i < 16; i++) { const x = r() * w, wd = 30 + r() * 90; const gr = g.createLinearGradient(x - wd, 0, x + wd, 0); gr.addColorStop(0, 'rgba(20,4,8,0)'); gr.addColorStop(0.5, 'rgba(20,4,8,0.18)'); gr.addColorStop(1, 'rgba(20,4,8,0)'); g.fillStyle = gr; g.fillRect(x - wd, 0, wd * 2, h); }
  blotch(g, w, h, 'rgba(10,2,4,A)', (o.seed || 51) + 1, 20, 130, 0.3);
}
export function paintStone(g, w, h, o = {}) {
  const c = o.tint || [96, 92, 88], r = rng(o.seed || 61), bh = o.brickH || 64;
  g.fillStyle = `rgb(${c[0] * 0.4},${c[1] * 0.4},${c[2] * 0.4})`; g.fillRect(0, 0, w, h);
  let row = 0;
  for (let y = 0; y < h; y += bh, row++) {
    const bw = (o.brickW || 128) * (row % 2 ? 0.5 : 1);
    for (let x = -bw; x < w + bw; x += (o.brickW || 128)) {
      const xx = x + (row % 2 ? bw : 0), v = 0.78 + r() * 0.42;
      g.fillStyle = `rgb(${Math.round(c[0] * v)},${Math.round(c[1] * v)},${Math.round(c[2] * v)})`;
      g.fillRect(xx + 4, y + 4, (o.brickW || 128) - 8, bh - 8);
      g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(xx + 4, y + 4, (o.brickW || 128) - 8, 5);
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(xx + 4, y + bh - 10, (o.brickW || 128) - 8, 6);
    }
  }
  blotch(g, w, h, 'rgba(0,0,0,A)', (o.seed || 61) + 1, 30, 130, 0.3);
  blotch(g, w, h, 'rgba(120,140,110,A)', (o.seed || 61) + 2, 14, 100, 0.14);
  speck(g, w, h, (o.seed || 61) + 4, 1100, 0.08);
}
export function paintCarpet(g, w, h, o = {}) {
  const a = o.a || [92, 26, 34], b = o.b || [26, 32, 66], c = o.c || [196, 152, 82], r = rng(o.seed || 71);
  g.fillStyle = `rgb(${a[0]},${a[1]},${a[2]})`; g.fillRect(0, 0, w, h);
  g.fillStyle = `rgb(${b[0]},${b[1]},${b[2]})`; g.fillRect(26, 26, w - 52, h - 52);
  g.fillStyle = `rgb(${a[0] + 18},${a[1] + 10},${a[2] + 8})`; g.fillRect(58, 58, w - 116, h - 116);
  g.strokeStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.strokeRect(66, 66, w - 132, h - 132);
  g.lineWidth = 5; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.32, h * 0.34, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.2, h * 0.22, 0, 0, 7); g.stroke();
  for (let i = 0; i < 14; i++) { const a2 = i / 14 * Math.PI * 2; const x = w / 2 + Math.cos(a2) * w * 0.27, y = h / 2 + Math.sin(a2) * h * 0.28; for (let k = 0; k < 4; k++) { const aa = k * Math.PI / 2 + 0.6; g.beginPath(); g.ellipse(x + Math.cos(aa) * 16, y + Math.sin(aa) * 16, 20, 8, aa, 0, 7); g.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},0.85)`; g.fill(); } g.beginPath(); g.arc(x, y, 8, 0, 7); g.fillStyle = b ? `rgb(${b[0]},${b[1]},${b[2]})` : '#222'; g.fill(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(240,210,160,${0.05 + r() * 0.08})`; g.fillRect(40 + r() * (w - 80), 40 + r() * (h - 80), 2 + r() * 4, 2 + r() * 4); }
  speck(g, w, h, (o.seed || 71) + 2, 1400, 0.07);
}
export function paintFlagUS(g, w, h) {
  g.fillStyle = '#b22234'; g.fillRect(0, 0, w, h);
  const sh = h / 13;
  for (let i = 0; i < 13; i += 2) { g.fillStyle = '#f4f0e6'; g.fillRect(0, i * sh, w, sh); }
  const cw = w * 0.42, ch = sh * 7;
  g.fillStyle = '#1c2f5e'; g.fillRect(0, 0, cw, ch);
  g.fillStyle = '#fff6e0';
  for (let i = 0; i < 13; i++) {
    const a = i / 13 * Math.PI * 2 - Math.PI / 2, x = cw / 2 + Math.cos(a) * cw * 0.33, y = ch / 2 + Math.sin(a) * ch * 0.34;
    g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? 6 : 15, aa = k / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.closePath(); g.fill();
  }
  // cloth folds
  for (let i = 0; i < 9; i++) { const x = (i + 0.5) / 9 * w; const gr = g.createLinearGradient(x - 34, 0, x + 34, 0); gr.addColorStop(0, 'rgba(20,10,10,0)'); gr.addColorStop(0.5, 'rgba(20,10,10,0.26)'); gr.addColorStop(1, 'rgba(20,10,10,0)'); g.fillStyle = gr; g.fillRect(x - 34, 0, 68, h); }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,230,180,0.12)'); gr.addColorStop(1, 'rgba(10,6,20,0.28)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c9a24a'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  // swallow-tail notch at the bottom (transparent corner triangles)
  g.clearRect(0, h - 46, 56, 46); g.clearRect(w - 56, h - 46, 56, 46);
}
export function paintUnionJack(g, w, h) {
  g.fillStyle = '#1f3168'; g.fillRect(0, 0, w, h);
  const diag = (col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke(); };
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); diag('#f4f0e6', h * 0.26); diag('#c02834', h * 0.12);
  g.fillStyle = '#f4f0e6'; g.fillRect(w / 2 - w * 0.115, 0, w * 0.23, h); g.fillRect(0, h / 2 - h * 0.155, w, h * 0.31);
  g.fillStyle = '#c02834'; g.fillRect(w / 2 - w * 0.062, 0, w * 0.124, h); g.fillRect(0, h / 2 - h * 0.085, w, h * 0.17);
  g.restore();
  for (let i = 0; i < 9; i++) { const x = (i + 0.5) / 9 * w; const gr = g.createLinearGradient(x - 36, 0, x + 36, 0); gr.addColorStop(0, 'rgba(8,10,24,0)'); gr.addColorStop(0.5, 'rgba(8,10,24,0.34)'); gr.addColorStop(1, 'rgba(8,10,24,0)'); g.fillStyle = gr; g.fillRect(x - 36, 0, 72, h); }
  g.strokeStyle = '#d6b25c'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
}
export function paintPortrait(g, w, h, o = {}) {
  const kind = o.kind || 'washington';
  const bg = g.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.45, w * 0.8);
  bg.addColorStop(0, kind === 'king' ? '#6a5638' : '#5a5e48'); bg.addColorStop(1, kind === 'king' ? '#2a1e14' : '#1e241c');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  // shoulders / coat
  g.fillStyle = kind === 'king' ? '#8e2428' : '#27457a';
  g.beginPath(); g.ellipse(w * 0.5, h * 1.02, w * 0.48, h * 0.46, 0, Math.PI, 0); g.fill();
  g.fillStyle = kind === 'king' ? '#c9a24a' : '#e8dcc0';
  g.beginPath(); g.moveTo(w * 0.38, h * 0.64); g.lineTo(w * 0.5, h * 0.9); g.lineTo(w * 0.62, h * 0.64); g.closePath(); g.fill();
  g.fillStyle = kind === 'king' ? '#e7e3da' : '#e4ded2';
  g.beginPath(); g.ellipse(w * 0.5, h * 0.46, w * 0.24, h * 0.2, 0, 0, 7); g.fill(); // wig
  g.fillStyle = '#f6efdf'; g.beginPath(); g.ellipse(w * 0.5, h * 0.38, w * 0.16, h * 0.15, 0, 0, 7); g.fill(); // face
  g.fillStyle = '#2a2622'; g.beginPath(); g.arc(w * 0.44, h * 0.36, 3.4, 0, 7); g.arc(w * 0.56, h * 0.36, 3.4, 0, 7); g.fill();
  g.strokeStyle = '#6a4a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.45, h * 0.455); g.quadraticCurveTo(w * 0.5, h * 0.48, w * 0.55, h * 0.455); g.stroke();
  g.fillStyle = kind === 'king' ? '#8e2428' : '#1d2c50'; g.beginPath(); g.ellipse(w * 0.5, h * 0.2, w * 0.3, h * 0.05, 0, 0, 7); g.fill(); // hat
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,220,160,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.3)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
export function paintWindowDusk(g, w, h, o = {}) {
  const night = !!o.night;
  const gr = g.createLinearGradient(0, 0, 0, h);
  if (night) { gr.addColorStop(0, '#0b1636'); gr.addColorStop(0.5, '#1c3060'); gr.addColorStop(0.8, '#3a4878'); gr.addColorStop(1, '#5a4a5c'); }
  else { gr.addColorStop(0, '#1c2c5c'); gr.addColorStop(0.38, '#3e4c8c'); gr.addColorStop(0.62, '#b66a6a'); gr.addColorStop(0.8, '#f0a050'); gr.addColorStop(1, '#ffd27a'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(o.seed || 81);
  // stars
  if (night || !o.dusk) for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(230,240,255,${0.3 + r() * 0.7})`; const s = 1 + r() * 2.2; g.fillRect(r() * w, r() * h * 0.6, s, s); }
  // moon
  const mx = o.moonX ?? w * 0.24, my = o.moonY ?? h * 0.24;
  const mg = g.createRadialGradient(mx, my, 2, mx, my, w * 0.2); mg.addColorStop(0, 'rgba(235,242,255,0.95)'); mg.addColorStop(0.25, 'rgba(180,204,255,0.5)'); mg.addColorStop(1, 'rgba(120,150,255,0)');
  g.fillStyle = mg; g.fillRect(mx - w * 0.25, my - w * 0.25, w * 0.5, w * 0.5);
  g.fillStyle = '#eef3ff'; g.beginPath(); g.arc(mx, my, w * 0.07, 0, 7); g.fill();
  g.fillStyle = 'rgba(180,196,230,0.5)'; g.beginPath(); g.arc(mx - 8, my - 6, w * 0.016, 0, 7); g.arc(mx + 10, my + 8, w * 0.022, 0, 7); g.fill();
  // clouds
  for (let i = 0; i < 9; i++) { const x = r() * w, y = h * (0.25 + r() * 0.4), rw = w * (0.12 + r() * 0.2), rh = 10 + r() * 16; g.fillStyle = night ? 'rgba(28,44,86,0.55)' : 'rgba(60,40,70,0.35)'; g.beginPath(); g.ellipse(x, y, rw, rh, 0, 0, 7); g.fill(); g.fillStyle = night ? 'rgba(110,140,200,0.2)' : 'rgba(255,170,110,0.28)'; g.beginPath(); g.ellipse(x, y + rh * 0.5, rw * 0.8, rh * 0.4, 0, 0, 7); g.fill(); }
  // far ridge + tree line silhouettes
  const hy = h * 0.78;
  g.fillStyle = night ? '#0c1630' : '#2a2a4a';
  g.beginPath(); g.moveTo(0, h); g.lineTo(0, hy);
  for (let x = 0; x <= w; x += 22) { const bump = 24 + 34 * Math.abs(Math.sin(x * 0.017 + 1.2)) + 12 * Math.sin(x * 0.05); g.lineTo(x, hy - bump); }
  g.lineTo(w, h); g.closePath(); g.fill();
  g.fillStyle = night ? '#070d1e' : '#181830';
  for (let i = 0; i < 22; i++) { const x = r() * w, th = 30 + r() * 55, y = hy + 8 + r() * 12; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x, y - th); g.lineTo(x + 12, y); g.closePath(); g.fill(); }
  if (!night) { boundsTint(g, w, h, 'rgba(255,170,90,0.18)'); }
}
function boundsTint(g, w, h, col) { const gr = g.createLinearGradient(0, h * 0.55, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, col); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
export function paintSky(g, w, h, kind = 'dusk') {
  if (kind === 'night') {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#030716'); gr.addColorStop(0.4, '#0a1638'); gr.addColorStop(0.72, '#152a56'); gr.addColorStop(1, '#22386a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(4242);
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h * 0.72, s = 1 + r() * 2.6; g.fillStyle = `rgba(225,236,255,${0.25 + r() * 0.7})`; g.fillRect(x, y, s, s); if (r() > 0.86) { g.fillStyle = 'rgba(200,220,255,0.35)'; g.fillRect(x - 4, y + 1, 9, 1); g.fillRect(x + 1, y - 4, 1, 9); } }
    // moon with halo at upper-left
    const mx = w * 0.2, my = h * 0.2;
    const mg = g.createRadialGradient(mx, my, 10, mx, my, w * 0.2); mg.addColorStop(0, 'rgba(210,226,255,0.75)'); mg.addColorStop(0.25, 'rgba(140,175,255,0.35)'); mg.addColorStop(1, 'rgba(80,120,230,0)');
    g.fillStyle = mg; g.fillRect(mx - w * 0.22, my - w * 0.22, w * 0.44, w * 0.44);
    g.fillStyle = '#eef3ff'; g.beginPath(); g.arc(mx, my, w * 0.062, 0, 7); g.fill();
    g.fillStyle = 'rgba(176,194,228,0.55)'; g.beginPath(); g.arc(mx - w * 0.02, my - w * 0.012, w * 0.014, 0, 7); g.arc(mx + w * 0.024, my + w * 0.02, w * 0.018, 0, 7); g.arc(mx - w * 0.004, my + w * 0.03, w * 0.01, 0, 7); g.fill();
    // wisps of cloud
    for (let i = 0; i < 12; i++) { const x = r() * w, y = h * (0.42 + r() * 0.34), rw = w * (0.08 + r() * 0.14), rh = 16 + r() * 22; g.fillStyle = 'rgba(40,62,112,0.45)'; g.beginPath(); g.ellipse(x, y, rw, rh, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(140,170,230,0.16)'; g.beginPath(); g.ellipse(x, y - rh * 0.35, rw * 0.8, rh * 0.5, 0, 0, 7); g.fill(); }
  } else {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#16224e'); gr.addColorStop(0.28, '#33357a'); gr.addColorStop(0.48, '#7a4a82'); gr.addColorStop(0.64, '#d06a60'); gr.addColorStop(0.78, '#f6a24e'); gr.addColorStop(0.9, '#ffd27a'); gr.addColorStop(1, '#f2b06a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(9911);
    // setting sun low on the horizon, left of centre
    const sx = w * 0.36, sy = h * 0.8;
    const sg = g.createRadialGradient(sx, sy, 8, sx, sy, w * 0.3); sg.addColorStop(0, 'rgba(255,246,210,1)'); sg.addColorStop(0.14, 'rgba(255,214,130,0.9)'); sg.addColorStop(0.45, 'rgba(255,150,80,0.4)'); sg.addColorStop(1, 'rgba(255,120,60,0)');
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff3c8'; g.beginPath(); g.arc(sx, sy, w * 0.04, 0, 7); g.fill();
    // long dramatic clouds with warm lit undersides
    for (let i = 0; i < 26; i++) {
      const x = r() * w, y = h * (0.12 + r() * 0.58), rw = w * (0.07 + r() * 0.17), rh = 12 + r() * 26;
      const t = y / h;
      g.fillStyle = `rgba(${Math.round(38 + t * 110)},${Math.round(36 + t * 44)},${Math.round(84 - t * 10)},0.62)`;
      g.beginPath(); g.ellipse(x, y, rw, rh, 0, 0, 7); g.fill();
      g.fillStyle = `rgba(255,${Math.round(140 + r() * 60)},${Math.round(90 + r() * 40)},${0.14 + t * 0.3})`;
      g.beginPath(); g.ellipse(x + rw * 0.1, y + rh * 0.55, rw * 0.82, rh * 0.42, 0, 0, 7); g.fill();
    }
    // first stars up high
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(230,240,255,${0.25 + r() * 0.45})`; g.fillRect(r() * w, r() * h * 0.3, 1.6, 1.6); }
  }
}
export function paintForestRidge(g, w, h, o = {}) {
  // transparent canvas: 3 layered pine ridges (far -> near), darker toward the viewer
  g.clearRect(0, 0, w, h);
  const layers = o.layers || ['#2a2f5e', '#18224a', '#0c1634'];
  layers.forEach((col, li) => {
    const base = h * (0.55 + li * 0.17), amp = 46 + li * 16, r = rng((o.seed || 101) + li * 17);
    g.fillStyle = col; g.beginPath(); g.moveTo(0, h); g.lineTo(0, base);
    let x = 0;
    while (x < w) {
      const tw = 18 + r() * 26, th = amp * (0.45 + r() * 0.75);
      g.lineTo(x, base - th * 0.25); g.lineTo(x + tw * 0.5, base - th); g.lineTo(x + tw, base - th * 0.25); x += tw * (0.55 + r() * 0.35);
    }
    g.lineTo(w, base); g.lineTo(w, h); g.closePath(); g.fill();
  });
}
export function paintFarBank(g, w, h, o = {}) {
  // transparent panorama strip of the enemy camp on the far bank at dusk: trees, ridge tents, fires, sentries, flag
  g.clearRect(0, 0, w, h);
  const groundY = h * 0.72, r = rng(555);
  // dark tree line behind
  g.fillStyle = '#241c3a';
  g.beginPath(); g.moveTo(0, h); g.lineTo(0, groundY - 30);
  for (let x = 0; x <= w; x += 14) { const th = 34 + 50 * Math.abs(Math.sin(x * 0.011 + 0.7)) + 18 * Math.sin(x * 0.041); g.lineTo(x, groundY - 30 - th); }
  g.lineTo(w, h); g.closePath(); g.fill();
  // bank
  const gr = g.createLinearGradient(0, groundY - 20, 0, h); gr.addColorStop(0, '#3c2c40'); gr.addColorStop(0.5, '#241c30'); gr.addColorStop(1, '#10101e');
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, groundY - 6); g.quadraticCurveTo(w * 0.5, groundY - 26, w, groundY - 10); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
  // warm light pooling on the bank
  for (const fx of o.fires || [0.28, 0.52, 0.74]) {
    const x = w * fx, y = groundY + 8;
    const fg = g.createRadialGradient(x, y, 4, x, y, w * 0.1); fg.addColorStop(0, 'rgba(255,180,90,0.65)'); fg.addColorStop(0.4, 'rgba(255,130,60,0.25)'); fg.addColorStop(1, 'rgba(255,110,40,0)');
    g.fillStyle = fg; g.fillRect(x - w * 0.12, y - w * 0.12, w * 0.24, w * 0.24);
  }
  // tents + tiny redcoat sentries + campfires
  const drawTent = (x, y, s, lit) => {
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(x + s * 0.2, y + 4, s * 1.15, s * 0.18, 0, 0, 7); g.fill();
    g.fillStyle = lit ? '#d8b98a' : '#9c948c';
    g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y - s * 1.05); g.lineTo(x + s, y); g.closePath(); g.fill();
    g.fillStyle = lit ? '#f0d0a0' : '#b6aea4';
    g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y - s * 1.05); g.lineTo(x - s * 0.2, y); g.closePath(); g.fill();
    if (lit) { g.fillStyle = '#ffcf7a'; g.beginPath(); g.moveTo(x - s * 0.28, y); g.lineTo(x - s * 0.08, y - s * 0.62); g.lineTo(x + s * 0.12, y); g.closePath(); g.fill(); }
    g.strokeStyle = 'rgba(40,26,20,0.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - s * 1.05); g.lineTo(x, y - s * 1.2); g.stroke();
  };
  for (const [fx, s, lit] of [[0.13, 30, false], [0.22, 42, true], [0.43, 34, false], [0.61, 48, true], [0.84, 36, true], [0.92, 28, false]]) drawTent(w * fx, groundY + (fx - 0.5) * 8, s, lit);
  // flag pole with union flag
  g.strokeStyle = '#2a2228'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.7, groundY - 4); g.lineTo(w * 0.7, groundY - 84); g.stroke();
  g.fillStyle = '#1f3168'; g.fillRect(w * 0.7, groundY - 84, 34, 20); g.fillStyle = '#f4f0e6'; g.fillRect(w * 0.7 + 14, groundY - 84, 6, 20); g.fillRect(w * 0.7, groundY - 78, 34, 6); g.fillStyle = '#c02834'; g.fillRect(w * 0.7 + 15, groundY - 84, 4, 20); g.fillRect(w * 0.7, groundY - 77, 34, 4);
  // sentries: tiny redcoats in a row (left of the flag) and a cannon
  for (let i = 0; i < 7; i++) {
    const x = w * 0.58 + i * 11, y = groundY + 2 + (i % 2);
    g.fillStyle = '#a8282c'; g.fillRect(x - 4, y - 22, 8, 16); g.fillStyle = '#f2e8d2'; g.fillRect(x - 4, y - 8, 8, 5); g.fillStyle = '#1a1418'; g.fillRect(x - 3, y - 3, 2.5, 6); g.fillRect(x + 0.5, y - 3, 2.5, 6); g.fillStyle = '#f0dcc0'; g.beginPath(); g.arc(x, y - 26, 4.2, 0, 7); g.fill(); g.fillStyle = '#16141c'; g.beginPath(); g.moveTo(x - 8, y - 28); g.lineTo(x, y - 36); g.lineTo(x + 8, y - 28); g.closePath(); g.fill();
    g.strokeStyle = '#2a2020'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 7, y - 2); g.lineTo(x + 8, y - 38); g.stroke();
  }
  // campfire flames
  for (const fx of o.fires || [0.28, 0.52, 0.74]) {
    const x = w * fx, y = groundY + 8;
    g.fillStyle = '#ff9a3a'; g.beginPath(); g.moveTo(x - 8, y); g.quadraticCurveTo(x - 3, y - 20, x, y - 28); g.quadraticCurveTo(x + 4, y - 16, x + 8, y); g.closePath(); g.fill();
    g.fillStyle = '#ffe08a'; g.beginPath(); g.moveTo(x - 4, y); g.quadraticCurveTo(x - 1, y - 12, x + 1, y - 18); g.quadraticCurveTo(x + 3, y - 8, x + 4, y); g.closePath(); g.fill();
  }
}
export function paintWater(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a3f7a'); gr.addColorStop(0.35, '#26336e'); gr.addColorStop(0.75, '#162050'); gr.addColorStop(1, '#0c1438');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(1234);
  // warm reflection column of the setting sun up the middle-left
  for (let i = 0; i < 160; i++) {
    const x = w * (0.36 + (r() - 0.5) * 0.22 * (0.4 + i / 160)), y = h * (0.1 + 0.88 * r()), wd = 14 + r() * 60, hh = 2 + r() * 4;
    g.fillStyle = `rgba(255,${Math.round(150 + r() * 80)},${Math.round(90 + r() * 50)},${0.10 + r() * 0.45})`; g.fillRect(x - wd / 2, y, wd, hh);
  }
  for (let i = 0; i < 220; i++) { const y = r() * h; g.fillStyle = `rgba(20,24,64,${0.15 + r() * 0.25})`; g.fillRect(r() * w, y, 40 + r() * 120, 2 + r() * 4); g.fillStyle = `rgba(150,170,240,${0.06 + r() * 0.18})`; g.fillRect(r() * w, y, 30 + r() * 90, 1.5); }
  // glints
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,226,170,${0.25 + r() * 0.5})`; g.fillRect(r() * w, r() * h, 8 + r() * 26, 2); }
}
export function paintGrass(g, w, h, o = {}) {
  const c = o.tint || [40, 58, 44], r = rng(o.seed || 91);
  g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(0, 0, w, h);
  blotch(g, w, h, 'rgba(96,124,72,A)', (o.seed || 91) + 1, 50, 140, 0.36);
  blotch(g, w, h, 'rgba(14,22,20,A)', (o.seed || 91) + 2, 46, 150, 0.5);
  blotch(g, w, h, 'rgba(110,96,64,A)', (o.seed || 91) + 3, 26, 120, 0.3);
  for (let i = 0; i < 1600; i++) { const x = r() * w, y = r() * h, l = 5 + r() * 12, a = (r() - 0.5) * 0.8; g.strokeStyle = r() > 0.5 ? `rgba(120,150,96,${0.12 + r() * 0.22})` : `rgba(12,20,16,${0.15 + r() * 0.28})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke(); }
  speck(g, w, h, (o.seed || 91) + 5, 900, 0.07);
}
export function paintMap(g, w, h, o = {}) {
  const r = rng(o.seed || 211);
  g.fillStyle = o.paper || '#e6d2a2'; g.fillRect(0, 0, w, h);
  blotch(g, w, h, 'rgba(140,98,50,A)', (o.seed || 211) + 1, 26, 130, 0.3);
  blotch(g, w, h, 'rgba(255,244,210,A)', (o.seed || 211) + 2, 20, 120, 0.3);
  // graticule
  g.strokeStyle = 'rgba(96,70,40,0.25)'; g.lineWidth = 2;
  for (let x = 40; x < w; x += w / 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 40; y < h; y += h / 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  // rivers
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = k === 0 ? '#3a6a9a' : '#7a8a9a'; g.lineWidth = k === 0 ? 10 : 4; g.beginPath();
    let x = r() * w * 0.2, y = h * (0.25 + r() * 0.5); g.moveTo(x, y);
    for (let i = 0; i < 6; i++) { const nx = x + w * (0.12 + r() * 0.06), ny = y + (r() - 0.5) * h * 0.25; g.quadraticCurveTo(x + w * 0.07, y + (r() - 0.5) * h * 0.2, nx, ny); x = nx; y = ny; }
    g.stroke();
  }
  // hachured hills
  g.strokeStyle = 'rgba(80,58,34,0.7)'; g.lineWidth = 3;
  for (let i = 0; i < 12; i++) { const x = 60 + r() * (w - 120), y = 50 + r() * (h - 100); for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x - 26 + k * 13, y + 8); g.quadraticCurveTo(x - 20 + k * 13, y - 14, x - 8 + k * 10, y + 2); g.stroke(); } }
  // forests: little tree marks
  for (let i = 0; i < 40; i++) { const x = 40 + r() * (w - 80), y = 40 + r() * (h - 80); g.fillStyle = 'rgba(70,88,50,0.6)'; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x - 6, y + 4); g.lineTo(x + 6, y + 4); g.closePath(); g.fill(); }
  // settlements + labels
  if (o.labels !== false) {
    const towns = [['БОСТОН', 0.66, 0.36], ['НЬЮ-ЙОРК', 0.52, 0.5], ['ФИЛАДЕЛЬФИЯ', 0.44, 0.62], ['ТРЕНТОН', 0.5, 0.56]];
    g.font = FONT(Math.round(h * 0.042), 800); g.fillStyle = '#3a2a1a'; g.textAlign = 'center';
    for (const [t, fx, fy] of towns) { const x = w * fx, y = h * fy; g.fillStyle = '#7a2a20'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#3a2a1a'; g.fillText(t, x, y - 10); }
  }
  g.fillStyle = o.ink || '#7a2a20'; g.font = FONT(Math.round(h * 0.085), 900); g.fillText(o.title || 'КАРТА КОЛОНИЙ', w / 2, h * 0.13);
  g.strokeStyle = '#5a4226'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  // compass rose
  const cx = w - 70, cy = h - 70; g.strokeStyle = '#5a4226'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 26, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx, cy - 38); g.lineTo(cx, cy + 38); g.moveTo(cx - 38, cy); g.lineTo(cx + 38, cy); g.stroke();
}
export function paintList(g, w, h, o = {}) {
  g.fillStyle = o.paper || '#f4ecd6'; g.fillRect(0, 0, w, h);
  blotch(g, w, h, 'rgba(160,120,70,A)', (o.seed || 301), 10, 80, 0.22);
  g.strokeStyle = 'rgba(120,96,60,0.5)'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
  g.textAlign = 'center';
  g.fillStyle = '#8a2a22'; g.font = FONT(Math.round(w * 0.15), 900); g.fillText('СПИСОК', w / 2, h * 0.2);
  g.fillStyle = '#1b1722'; g.font = FONT(Math.round(w * 0.24), 900); g.fillText('12 000', w / 2, h * 0.44);
  g.strokeStyle = 'rgba(60,44,32,0.55)'; g.lineWidth = 4;
  for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(w * 0.14, h * 0.54 + i * h * 0.055); g.lineTo(i % 2 ? w * 0.86 : w * 0.74, h * 0.54 + i * h * 0.055); g.stroke(); }
  g.fillStyle = '#b2322a'; g.beginPath(); g.arc(w * 0.76, h * 0.86, w * 0.07, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,240,220,0.7)'; g.beginPath(); g.arc(w * 0.76, h * 0.86, w * 0.03, 0, 7); g.fill();
}
export function paintHourglassSand(g, w, h) {
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(214,170,96,0.9)';
  g.beginPath(); g.moveTo(w * 0.15, h * 0.52); g.lineTo(w * 0.85, h * 0.52); g.lineTo(w * 0.55, h * 0.86); g.lineTo(w * 0.45, h * 0.86); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(w * 0.32, h * 0.12); g.lineTo(w * 0.68, h * 0.12); g.lineTo(w * 0.52, h * 0.36); g.lineTo(w * 0.48, h * 0.36); g.closePath(); g.fill();
  g.fillRect(w * 0.49, h * 0.36, w * 0.02, h * 0.5);
}
export function paintDuskSkySmall(g, w, h) { paintWindowDusk(g, w, h, { seed: 91 }); }
export function wrapX(x, span) { return ((x % span) + span) % span - span / 2; }
