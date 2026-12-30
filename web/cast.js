// «2196» 2D doodle cast (billboard cards, 900×1000) — Ricks-Clips style with a 3D clay/toon look:
// big round white head with thick ink outline (NO ears, no nose) shaded like a lit sphere, large
// round white eyes with big black pupils, capsule body with volume shading, SHORT articulated arms
// (shoulder → elbow → wrist inside a jacket sleeve + cuff, mitten hand with thumb) and short
// trouser legs with cuffs + rounded boots. Bold ink contour on every part (the "line art" trick).
// Mouth rules (user requirements): the mouth opens ONLY while the character really speaks
// (o.talk driven by the voiced word timings) or on a genuine open-mouth emotion (shock, fear, laugh,
// yell) AND it always stays inside the face contour (clamped to the head circle, anchored at a fixed
// centre so it never slides down past the chin). All other expressions keep the mouth closed.
import { clamp, lerp, FONT } from './base.js';

const INK = '#15121c', WHITE = '#fffdf7';
export const CAST = {
  // ---- «Четыре года» cast ----
  // adult: the protagonist in the old (bad) future — long charcoal coat, tired eyes
  adult:     { skin: '#fffdf7', cap: '#2a2220', jacket: '#3c4354', jacket2: '#2b3140', shirt: '#1b2230', apron: '#3c4354', mark: null, gloves: null, pants: '#2a2e3c', boots: '#1f1814', noApron: true, hair: 'short', hairCol: '#3a2c22', coat: true, stubble: true },
  // child: the hero at four — blue sweater, short brown trousers, messy hair
  child:     { skin: '#fffdf7', cap: '#6a4428', jacket: '#3a78c8', jacket2: '#2a5fa6', shirt: '#f4ead4', apron: '#3a78c8', mark: null, gloves: null, pants: '#5a4a3a', boots: '#2f6a9a', noApron: true, hair: 'messy', hairCol: '#6a4428', child: true, shorts: true },
  mother:    { skin: '#fffdf7', cap: '#7a3a2a', jacket: '#b8473f', jacket2: '#92332e', shirt: '#f0e2c8', apron: '#b8473f', mark: null, gloves: null, pants: '#6a3a3a', boots: '#3a2620', noApron: true, hair: 'bun', hairCol: '#7a3a2a', cardigan: true, skirt: '#7a4a52' },
  sister:    { skin: '#fffdf7', cap: '#d99a3a', jacket: '#e8a23c', jacket2: '#c47f26', shirt: '#fff3df', apron: '#e8a23c', mark: null, gloves: null, pants: '#d9894a', boots: '#b85a4a', noApron: true, hair: 'pigtails', hairCol: '#c98a3a', dress: true, child: true },
  bride:     { skin: '#fffdf7', cap: '#e8dcc0', jacket: '#f6f1e6', jacket2: '#ded4c2', shirt: '#ffffff', apron: '#f6f1e6', mark: null, gloves: null, pants: '#f4efe4', boots: '#e8e0d2', noApron: true, hair: 'bun', hairCol: '#c98a3a', dress: true, bride: true, veil: true },
  grandpa:   { skin: '#fffdf7', cap: '#6a5e52', jacket: '#7a6248', jacket2: '#5c4936', shirt: '#e6dcc6', apron: '#7a6248', mark: null, gloves: null, pants: '#4a4038', boots: '#3a2a20', noApron: true, hair: 'bald', hairCol: '#cfcac2', cardigan: true, mustache: true, older: true },
  doctor:    { skin: '#fffdf7', cap: '#5a5e6a', jacket: '#f2f2ee', jacket2: '#d8dce0', shirt: '#7fa8d0', apron: '#f2f2ee', mark: null, gloves: null, pants: '#2c3a56', boots: '#22252e', noApron: true, hair: 'short', hairCol: '#5a5e6a', labcoat: true, glasses: true, tie: '#3a5f9a' },
  groom:     { skin: '#fffdf7', cap: '#2a2a30', jacket: '#26324a', jacket2: '#1c2538', shirt: '#ffffff', apron: '#26324a', mark: null, gloves: null, pants: '#232b3c', boots: '#1a1612', noApron: true, hair: 'short', hairCol: '#3a2c22', suit: true, tie: '#c9a23a' },
  medic:     { skin: '#fffdf7', cap: '#e8e4d8', jacket: '#e8e4d8', jacket2: '#c8c4b8', shirt: '#d84a3a', apron: '#e8e4d8', mark: null, gloves: '#e8e4d8', pants: '#2a5fa6', boots: '#22252e', noApron: true, hair: 'short', hairCol: '#5a4636', medic: true },
  relative:  { skin: '#fffdf7', cap: '#3a3a44', jacket: '#6a4a6a', jacket2: '#523650', shirt: '#e8dcc8', apron: '#6a4a6a', mark: null, gloves: null, pants: '#3a3444', boots: '#241c1c', noApron: true, hair: 'bun', hairCol: '#4a3a3a', dress: true, skirt: '#5a3f5c' },
  relative2: { skin: '#fffdf7', cap: '#3a2a24', jacket: '#4a6a58', jacket2: '#385244', shirt: '#f0e8dc', apron: '#4a6a58', mark: null, gloves: null, pants: '#3a3a3a', boots: '#241c1c', noApron: true, hair: 'short', hairCol: '#3a2a24', suit: true, tie: '#8a3a3a' },
  // ---- «Списки Вашингтона» cast (1776) ----
  washington:{ skin: '#fffdf7', cap: '#2f4a7a', jacket: '#31538c', jacket2: '#223a66', shirt: '#f2e8d2', apron: '#31538c', mark: null, gloves: null, pants: '#2a3248', boots: '#1c1814', noApron: true, hair: 'short', hairCol: '#e4ded2', coat: true, tricorn: true, hatCol: '#1d1b24', older: true },
  spy:       { skin: '#fffdf7', cap: '#2a2634', jacket: '#3a3446', jacket2: '#272232', shirt: '#b9b0a0', apron: '#3a3446', mark: null, gloves: null, pants: '#241f2a', boots: '#17131a', noApron: true, hair: 'short', hairCol: '#2c2420', coat: true, stubble: true, tricorn: true, hatCol: '#17151c' },
  officer1:  { skin: '#fffdf7', cap: '#31538c', jacket: '#31538c', jacket2: '#223a66', shirt: '#f2e8d2', apron: '#31538c', mark: null, gloves: null, pants: '#d8c8a8', boots: '#1c1814', noApron: true, hair: 'short', hairCol: '#6a4a2c', coat: true, tricorn: true, hatCol: '#1d1b24' },
  officer2:  { skin: '#fffdf7', cap: '#31538c', jacket: '#31538c', jacket2: '#223a66', shirt: '#f2e8d2', apron: '#31538c', mark: null, gloves: null, pants: '#d8c8a8', boots: '#1c1814', noApron: true, hair: 'short', hairCol: '#8a8074', coat: true, tricorn: true, hatCol: '#1d1b24', older: true },
  officer3:  { skin: '#fffdf7', cap: '#31538c', jacket: '#31538c', jacket2: '#223a66', shirt: '#f2e8d2', apron: '#31538c', mark: null, gloves: null, pants: '#d8c8a8', boots: '#1c1814', noApron: true, hair: 'short', hairCol: '#3a2a20', coat: true, tricorn: true, hatCol: '#1d1b24' },
  general:   { skin: '#fffdf7', cap: '#a8322c', jacket: '#b23a32', jacket2: '#7e231f', shirt: '#f2e8d2', apron: '#b23a32', mark: null, gloves: null, pants: '#e2d6bc', boots: '#1a1412', noApron: true, hair: 'short', hairCol: '#d8d2c6', coat: true, tricorn: true, hatCol: '#1d1b24', older: true },
  aide:      { skin: '#fffdf7', cap: '#31538c', jacket: '#3a5c98', jacket2: '#28447a', shirt: '#f2e8d2', apron: '#3a5c98', mark: null, gloves: null, pants: '#2a3248', boots: '#1c1814', noApron: true, hair: 'short', hairCol: '#6a4a2c', coat: true },
};

// Expression presets. `open` = genuine open-mouth emotion (mouth opens without speech).
// brow: raise (+ up), tilt: inner-end down (+) / up (-), eye: lid opening, pupil: pupil scale,
// smile: -1 frown .. +1 smile (closed), squint: lower-lid raise, browAsym: one brow higher,
// sweat: temple drop, blush: cheeks, mouth/openW/openH: open-mouth emotion shape.
export const EXPR = {
  neutral:  { brow: 0.10, tilt: 0.00, eye: 1.00, pupil: 1.00, smile: 0.15, mouth: 0 },
  talkCalm: { brow: 0.12, tilt: 0.10, eye: 0.96, pupil: 1.00, smile: 0.08, mouth: 0 },
  wary:     { brow: -0.25, tilt: 0.60, eye: 0.92, pupil: 0.94, smile: -0.18, mouth: 0, squint: 0.28, lookY: 0.05 },
  suspicious:{ brow: -0.45, tilt: 0.95, eye: 0.86, pupil: 0.84, smile: -0.30, mouth: 0, squint: 0.45, browAsym: 0.35 },
  doubt:    { brow: 0.22, tilt: 0.55, eye: 0.96, pupil: 0.92, smile: -0.42, mouth: 0, browAsym: 0.85, lookY: -0.1 },
  think:    { brow: 0.18, tilt: 0.35, eye: 0.90, pupil: 0.88, smile: -0.05, mouth: 0, browAsym: 0.7, lookY: -0.35 },
  shock:    { brow: 1.00, tilt: -0.25, eye: 1.24, pupil: 0.64, smile: 0, mouth: 0.66, open: true, openW: 0.84, openH: 1.00, openArc: 0, sweat: 0.35 },
  scared:   { brow: 0.85, tilt: -0.65, eye: 1.26, pupil: 0.60, smile: -0.4, mouth: 0.46, open: true, openW: 0.86, openH: 0.80, openArc: -0.5, sweat: 0.9, shake: 1 },
  angry:    { brow: -0.30, tilt: -1.00, eye: 0.94, pupil: 0.92, smile: -0.55, mouth: 0, squint: 0.35, blush: 0.35 },
  yell:     { brow: -0.35, tilt: -1.00, eye: 1.04, pupil: 0.98, smile: -0.3, mouth: 0.62, open: true, openW: 1.10, openH: 0.95, openArc: -0.15, teeth: 1 },
  laugh:    { brow: 0.55, tilt: -0.15, eye: 0.80, pupil: 1.00, smile: 1.00, mouth: 0.50, open: true, openW: 1.25, openH: 0.86, openArc: 1, teeth: 1, squint: 0.35 },
  grin:     { brow: 0.45, tilt: 0.05, eye: 1.00, pupil: 1.00, smile: 1.00, mouth: 0.34, open: true, openW: 1.30, openH: 0.60, openArc: 1, teeth: 1.25 },
  smirk:    { brow: 0.35, tilt: 0.25, eye: 0.94, pupil: 1.00, smile: 0.85, mouth: 0, browAsym: 0.75, smirk: 0.8 },
  smile:    { brow: 0.40, tilt: -0.05, eye: 1.02, pupil: 1.00, smile: 0.90, mouth: 0, blush: 0.25 },
  sad:      { brow: 0.10, tilt: 0.95, eye: 0.90, pupil: 0.98, smile: -0.85, mouth: 0, lookY: 0.25 },
  tired:    { brow: -0.20, tilt: 0.45, eye: 0.66, pupil: 0.94, smile: -0.28, mouth: 0, squint: 0.2 },
  cold:     { brow: -0.18, tilt: 0.28, eye: 0.84, pupil: 0.86, smile: -0.12, mouth: 0, squint: 0.42 },
  uneasy:   { brow: 0.42, tilt: 0.70, eye: 1.04, pupil: 0.80, smile: -0.35, mouth: 0, lookY: -0.05, sweat: 0.45 },
  determined:{ brow: -0.15, tilt: -0.55, eye: 0.98, pupil: 0.98, smile: -0.10, mouth: 0, squint: 0.22 },
  cry:      { brow: 0.50, tilt: 0.95, eye: 0.70, pupil: 1.00, smile: -0.92, mouth: 0.28, open: true, openW: 0.72, openH: 0.44, openArc: -1, tears: 1, blush: 0.45 },
  warm:     { brow: 0.32, tilt: -0.25, eye: 0.92, pupil: 1.00, smile: 0.82, mouth: 0, blush: 0.35 },
  proud:    { brow: 0.25, tilt: -0.10, eye: 0.96, pupil: 1.00, smile: 0.72, mouth: 0, blush: 0.2 },
  dismiss:  { brow: 0.38, tilt: 0.30, eye: 0.82, pupil: 0.96, smile: 0.35, mouth: 0, smirk: 0.4, browAsym: 0.5 },
  weak:     { brow: 0.34, tilt: 0.80, eye: 0.58, pupil: 0.95, smile: -0.38, mouth: 0, lookY: 0.15, blush: 0.3 },
};

// ------------------------------------------------------------------ colour + shape helpers
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (k >= 0) { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  else { const t = 1 + k; r *= t; g *= t; b *= t; }
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function ink(g, w) { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; }

// convex hull of two circles = tapered capsule (limb segment / finger / thumb)
function capsule(g, A, B, rA, rB) {
  const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 0.001;
  const ang = Math.atan2(dy, dx);
  const k = clamp((rA - rB) / d, -1, 1), ph = Math.acos(k);
  g.beginPath();
  g.arc(A[0], A[1], rA, ang + ph, ang - ph + Math.PI * 2, false);
  g.arc(B[0], B[1], rB, ang - ph, ang + ph, false);
  g.closePath();
}

// volume-shaded limb segment: ink silhouette → lit gradient fill → highlight strip → core shadow
function seg(g, A, B, rA, rB, col, inkW = 10) {
  g.fillStyle = INK; capsule(g, A, B, rA + inkW, rB + inkW); g.fill();
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
  let nx = -dy / L, ny = dx / L;
  if (nx * -0.55 + ny * -0.835 < 0) { nx = -nx; ny = -ny; } // normal points to the light (upper-left)
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, r = (rA + rB) / 2;
  const gr = g.createLinearGradient(mx + nx * r, my + ny * r, mx - nx * r, my - ny * r);
  gr.addColorStop(0, shade(col, 0.40)); gr.addColorStop(0.40, col); gr.addColorStop(0.82, shade(col, -0.26)); gr.addColorStop(1, shade(col, -0.42));
  g.fillStyle = gr; capsule(g, A, B, rA, rB); g.fill();
  g.save(); capsule(g, A, B, rA, rB); g.clip();
  // soft highlight strip on the lit side
  g.strokeStyle = 'rgba(255,255,255,0.30)'; g.lineWidth = Math.max(5, r * 0.36); g.lineCap = 'round';
  g.beginPath(); g.moveTo(A[0] + nx * r * 0.52 + dx * 0.16, A[1] + ny * r * 0.52 + dy * 0.16); g.lineTo(B[0] + nx * r * 0.52 - dx * 0.16, B[1] + ny * r * 0.52 - dy * 0.16); g.stroke();
  // core shadow strip on the far side
  g.strokeStyle = 'rgba(0,0,0,0.20)'; g.lineWidth = Math.max(6, r * 0.40);
  g.beginPath(); g.moveTo(A[0] - nx * r * 0.58, A[1] - ny * r * 0.58); g.lineTo(B[0] - nx * r * 0.58, B[1] - ny * r * 0.58); g.stroke();
  g.restore();
}

// 2-bone IK: shoulder S, hand centre H → elbow E, wrist W, clamped hand centre
function ikArm(S, H, a, b, handOff, eb) {
  let dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1;
  const maxHand = a + b + handOff - 2;
  let hx = H[0], hy = H[1];
  if (d > maxHand) { hx = S[0] + (dx / d) * maxHand; hy = S[1] + (dy / d) * maxHand; }
  d = Math.hypot(hx - S[0], hy - S[1]) || 1;
  const ux = (hx - S[0]) / d, uy = (hy - S[1]) / d;
  const W = [hx - ux * handOff, hy - uy * handOff];
  const dw = Math.hypot(W[0] - S[0], W[1] - S[1]) || 1;
  const wx = (W[0] - S[0]) / dw, wy = (W[1] - S[1]) / dw;
  const dd = Math.min(dw, a + b - 1);
  const along = (a * a - b * b + dd * dd) / (2 * dd);
  const hh = Math.sqrt(Math.max(0, a * a - along * along));
  const px = S[0] + wx * along, py = S[1] + wy * along;
  const nx = -wy, ny = wx;
  const c1 = [px + nx * hh, py + ny * hh], c2 = [px - nx * hh, py - ny * hh];
  const raised = hy < S[1] - 24 || eb === 'up';
  // elbow bias: 'out' = elbow sticks out to the side (shrug), 'low' = elbow drops (open palms),
  // 'up' = raised arm (elbow out & low), default = outward + slightly down
  const score = eb === 'out' ? (c) => Math.abs(c[0] - 450) * 1.6 + c[1] * 1.0
    : eb === 'low' ? (c) => Math.abs(c[0] - 450) * 0.5 + c[1] * 1.6
    : raised ? (c) => Math.abs(c[0] - 450) - c[1] * 1.0
    : (c) => Math.abs(c[0] - 450) + c[1] * 1.2;
  const E = score(c1) >= score(c2) ? c1 : c2;
  return { E, W, H: [hx, hy] };
}

// hand anchor positions per pose (canvas 900×1000; y down). Shoulders at y = 470, reach ≤ 202 px:
// arms are SHORT — hand anchors never pull them into long noodles.
const SHOULDER_R = [598, 472], SHOULDER_L = [302, 472];
const ELBOW = { open: 'low', palm: 'low', shrug: 'out', up: 'up', point: 'out', pointL: 'out' };
export const POSE = {
  hang:  { R: [612, 652], L: [288, 652] },
  hold:  { R: [546, 606], L: [354, 606] },
  holdL: { R: [580, 648], L: [330, 572] },
  holdR: { R: [614, 524], L: [328, 648] },
  point: { R: [716, 482], L: [314, 650] },
  pointL:{ R: [586, 650], L: [184, 482] },
  open:  { R: [700, 556], L: [200, 556] },
  up:    { R: [656, 336], L: [300, 652] },
  table: { R: [560, 668], L: [340, 668] },
  give:  { R: [536, 590], L: [364, 590] },
  chest: { R: [486, 562], L: [356, 610] },
  pocket:{ R: [608, 662], L: [292, 662] },
  lean:  { R: [630, 654], L: [300, 654] },
  shrug: { R: [676, 540], L: [224, 540] },
  palm:  { R: [706, 492], L: [194, 492] },
  side:  { R: [668, 618], L: [316, 648] },
  // drinking from the bottle: right hand lifts the neck to the mouth, bottle tips (rot -0.80),
  // the head tilts back a little and lifts (h, dy); optional channels default to rot -0.16, h/dy 0.
  sip:   { R: [560, 428], L: [322, 642], rot: -0.80, h: -0.15, dy: -6 },
  // cradling the child: the mother's own hands sit hidden under the baby; the visible supporting
  // hands (one on the back, one at the feet) are drawn by drawCast as an overlay on the cradle card
  cradle:{ R: [520, 610], L: [400, 600], h: 0.03 },
  cradleR:{ R: [512, 604], L: [410, 598], h: 0.05 },
};

// mitten hand with a thumb (draw in the forearm frame: +x points away from the elbow)
function drawMitten(g, x, y, ang, col, thumbSide) {
  g.save(); g.translate(x, y); g.rotate(ang);
  // thumb behind the palm
  g.save(); g.rotate(thumbSide * 0.80);
  g.fillStyle = INK; capsule(g, [2, 0], [23, 0], 15, 13.5); g.fill();
  const tg = g.createLinearGradient(0, -13, 0, 13); tg.addColorStop(0, shade(col, 0.34)); tg.addColorStop(0.5, col); tg.addColorStop(1, shade(col, -0.32));
  g.fillStyle = tg; capsule(g, [3, 0], [22, 0], 10.4, 9.2); g.fill();
  g.restore();
  // palm
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 32, 29.5, 0, 0, 7); g.fill();
  const pg = g.createRadialGradient(-8, -9, 2, 0, 0, 36);
  pg.addColorStop(0, shade(col, 0.46)); pg.addColorStop(0.48, col); pg.addColorStop(1, shade(col, -0.36));
  g.fillStyle = pg; g.beginPath(); g.ellipse(0, 0, 25, 22.5, 0, 0, 7); g.fill();
  // finger grooves + gloss
  g.strokeStyle = 'rgba(21,18,28,0.42)'; g.lineWidth = 4.4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(9, -8); g.lineTo(20, -7); g.stroke();
  g.beginPath(); g.moveTo(10, 2); g.lineTo(21, 2); g.stroke();
  g.beginPath(); g.moveTo(8, 11); g.lineTo(17, 11); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.34)'; g.beginPath(); g.ellipse(-9, -10, 9, 4.6, -0.5, 0, 7); g.fill();
  g.restore();
}

// adult supporting hand (mother's white mitten with a red cardigan cuff) used by the cradle
// overlay: palm centre (x,y), fingers point along ang; drawn in the current canvas frame
function cradleHand(g, x, y, ang, s = 1) {
  const SK = '#fffdf7', CUFF = '#92332e';
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  g.lineJoin = 'round'; g.lineCap = 'round';
  // forearm cuff coming from below/behind the baby
  g.fillStyle = INK; rr(g, -88, -40, 56, 80, 16); g.fill();
  const cg = g.createLinearGradient(0, -34, 0, 34); cg.addColorStop(0, shade(CUFF, 0.34)); cg.addColorStop(0.5, CUFF); cg.addColorStop(1, shade(CUFF, -0.36));
  g.fillStyle = cg; rr(g, -81, -32, 43, 64, 12); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-69, -23); g.lineTo(-69, 23); g.stroke();
  // four fingers curled over the child's back / feet
  for (let i = 0; i < 4; i++) {
    const fy = -27 + i * 18, fxx = 72 - Math.abs(i - 1.5) * 7;
    g.fillStyle = INK; capsule(g, [22, fy], [fxx, fy * 1.06], 15.5, 14); g.fill();
    const fg = g.createLinearGradient(0, fy - 10, 0, fy + 10); fg.addColorStop(0, shade(SK, 0.02)); fg.addColorStop(0.6, SK); fg.addColorStop(1, '#d6c4b2');
    g.fillStyle = fg; capsule(g, [24, fy], [fxx - 3, fy * 1.06], 10, 8.8); g.fill();
  }
  // thumb on the near side
  g.fillStyle = INK; capsule(g, [4, 34], [36, 62], 15, 13); g.fill();
  g.fillStyle = SK; capsule(g, [6, 35], [33, 57], 9.6, 8.2); g.fill();
  // palm over the finger roots
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 50, 44, 0, 0, 7); g.fill();
  const pg = g.createLinearGradient(-28, -32, 28, 32); pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.55, SK); pg.addColorStop(1, '#d8c6b4');
  g.fillStyle = pg; g.beginPath(); g.ellipse(0, 0, 42, 36, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(21,18,28,0.34)'; g.lineWidth = 4;
  for (const ky of [-18, 0, 18]) { g.beginPath(); g.moveTo(24, ky); g.lineTo(35, ky); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(-12, -12, 13, 7, -0.5, 0, 7); g.fill();
  g.restore();
}

// one full arm: shoulder ball → upper sleeve → elbow → forearm → cuff band → mitten
function drawArm(g, S, H, C, side, opt = {}) {
  const a = 88, b = 88, handOff = 24;
  const { E, W, H: Hc } = ikArm(S, H, a, b, handOff, opt.eb);
  const sleeve = opt.sleeve || C.jacket, cuff = C.jacket2;
  const col = C.gloves ? C.gloves : C.skin;
  // upper arm + forearm
  seg(g, S, E, 31, 27, sleeve, 10);
  seg(g, E, W, 27, 24, sleeve, 10);
  // cloth tailoring (clipped to the sleeve): elbow wear patch + elbow crease folds, outer seam
  // with stitch dashes, and a fine twill weave so the sleeves read as fabric, not plastic tubes
  g.save(); capsule(g, S, E, 31, 27); g.clip();
  const ep = g.createRadialGradient(E[0] - 6, E[1] - 6, 2, E[0], E[1], 30);
  ep.addColorStop(0, 'rgba(255,255,255,0.16)'); ep.addColorStop(0.55, 'rgba(255,255,255,0.04)'); ep.addColorStop(1, 'rgba(0,0,0,0.14)');
  g.fillStyle = ep; g.beginPath(); g.ellipse(E[0], E[1], 30, 27, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(21,18,28,0.26)'; g.lineWidth = 4;
  for (let i = 0; i < 9; i++) { const t = i / 9; g.beginPath(); g.moveTo(S[0] + (E[0] - S[0]) * t - 20, S[1] + (E[1] - S[1]) * t - 16); g.lineTo(S[0] + (E[0] - S[0]) * t + 24, S[1] + (E[1] - S[1]) * t + 20); g.stroke(); }
  const sdx = E[0] - S[0], sdy = E[1] - S[1], sl = Math.hypot(sdx, sdy) || 1;
  const snx = -sdy / sl, sny = sdx / sl;
  const sside = (snx * 0.55 + sny * 0.83) > 0 ? 1 : -1; // seam on the shadow side
  g.strokeStyle = 'rgba(21,18,28,0.34)'; g.lineWidth = 4; g.setLineDash([8, 7]);
  g.beginPath(); g.moveTo(S[0] + snx * 19 * sside, S[1] + sny * 19 * sside); g.lineTo(E[0] + snx * 17 * sside, E[1] + sny * 17 * sside); g.stroke(); g.setLineDash([]);
  g.restore();
  g.save(); capsule(g, E, W, 27, 24); g.clip();
  for (const t of [0.18, 0.42, 0.66]) { g.strokeStyle = 'rgba(21,18,28,0.20)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(E[0] + (W[0] - E[0]) * t - 16 * sny, E[1] + (W[1] - E[1]) * t + 16 * snx); g.quadraticCurveTo(E[0] + (W[0] - E[0]) * (t + 0.06), E[1] + (W[1] - E[1]) * (t + 0.06), E[0] + (W[0] - E[0]) * (t + 0.04) + 16 * sny, E[1] + (W[1] - E[1]) * (t + 0.04) - 16 * snx); g.stroke(); }
  g.strokeStyle = 'rgba(21,18,28,0.30)'; g.lineWidth = 4; g.setLineDash([8, 7]);
  g.beginPath(); g.moveTo(E[0] + snx * 16 * sside, E[1] + sny * 16 * sside); g.lineTo(W[0] + snx * 14 * sside, W[1] + sny * 14 * sside); g.stroke(); g.setLineDash([]);
  g.restore();
  // inner elbow crease (short ink line on the body side of the elbow)
  const ex = E[0], ey = E[1];
  const bx = E[0] - (W[0] - E[0]) * 0.30 + (E[0] - S[0]) * 0.10, by = E[1] - (W[1] - E[1]) * 0.30 + (E[1] - S[1]) * 0.10;
  g.strokeStyle = 'rgba(21,18,28,0.55)'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(ex + (bx - ex) * 0.2, ey + (by - ey) * 0.2); g.lineTo(ex + (bx - ex), ey + (by - ey)); g.stroke();
  // cuff band across the wrist
  const ang = Math.atan2(W[1] - E[1], W[0] - E[0]);
  g.save(); g.translate(W[0] - Math.cos(ang) * 4, W[1] - Math.sin(ang) * 4); g.rotate(ang);
  g.fillStyle = INK; rr(g, -14, -35, 28, 70, 12); g.fill();
  const cg = g.createLinearGradient(0, -30, 0, 30); cg.addColorStop(0, shade(cuff, 0.40)); cg.addColorStop(0.5, cuff); cg.addColorStop(1, shade(cuff, -0.34));
  g.fillStyle = cg; rr(g, -8.5, -29, 17, 58, 8); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-3, -22); g.lineTo(-3, 22); g.stroke();
  g.strokeStyle = 'rgba(21,18,28,0.42)'; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(5, -25); g.lineTo(5, 25); g.stroke(); g.setLineDash([]);
  g.restore();
  // mitten hand
  drawMitten(g, Hc[0], Hc[1], ang, col, side === 'R' ? 1 : -1);
  return Hc;
}

// short trouser leg + cuff + rounded boot (ground at y = 974)
function drawLeg(g, cx, s, C) {
  const pants = C.pants || '#2c2f3c', boot = C.boots || '#2a1d14';
  // trouser leg (starts hidden under the coat hem)
  seg(g, [cx - s * 2, 800], [cx + s * 3, 906], 39, 34, pants, 11);
  // knee wear patch (soft lighter oval) + side seam stitching
  g.save(); capsule(g, [cx - s * 2, 800], [cx + s * 3, 906], 39, 34); g.clip();
  const kw = g.createRadialGradient(cx - 8, 842, 2, cx - 4, 848, 36); kw.addColorStop(0, 'rgba(255,255,255,0.16)'); kw.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = kw; g.beginPath(); g.ellipse(cx - 4, 848, 34, 26, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.20)'; g.lineWidth = 3.4;
  for (const yy of [822, 846, 870]) { g.beginPath(); g.moveTo(cx - 30 + s * 3, yy); g.quadraticCurveTo(cx + s * 2, yy + 9, cx + 30 + s * 3, yy); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 3; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(cx - 26, 806); g.lineTo(cx - 24 + s * 5, 900); g.stroke(); g.setLineDash([]);
  g.restore();
  // trouser crease
  g.strokeStyle = 'rgba(0,0,0,0.26)'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx + s * 2, 830); g.lineTo(cx + s * 6, 896); g.stroke();
  // cuff band
  g.save(); g.translate(cx + s * 4, 904);
  g.fillStyle = INK; rr(g, -42, -14, 84, 32, 11); g.fill();
  const cg = g.createLinearGradient(-38, 0, 38, 0); cg.addColorStop(0, shade(pants, 0.32)); cg.addColorStop(0.5, pants); cg.addColorStop(1, shade(pants, -0.32));
  g.fillStyle = cg; rr(g, -36, -9, 72, 22, 8); g.fill();
  g.restore();
  // boot: chunky rounded silhouette with toe toward the outside, sole, toe cap, laces
  const bw = 52, top = 914, bot = 972, ox = s * 10;
  const bootPath = (grow = 0) => {
    const x0 = cx - bw - grow + ox * 0.3, x1 = cx + bw + grow + ox, y0 = top - grow, y1 = bot + grow;
    g.beginPath();
    g.moveTo(x0 + 14, y0 + 22);
    g.quadraticCurveTo(x0 + 16, y0, x0 + 42, y0);
    g.lineTo(x1 - 40, y0);
    g.quadraticCurveTo(x1 - 10, y0 + 2, x1 - 4, y0 + 24);
    g.lineTo(x1, y1 - 16);
    g.quadraticCurveTo(x1, y1, x1 - 18, y1);
    g.lineTo(x0 + 16, y1);
    g.quadraticCurveTo(x0, y1, x0, y1 - 18);
    g.closePath();
  };
  g.save();
  g.fillStyle = INK; bootPath(11); g.fill();
  bootPath(0); g.save(); g.clip();
  const bgd = g.createLinearGradient(x0d(cx, bw), top, x1d(cx, bw, ox), bot);
  bgd.addColorStop(0, shade(boot, 0.42)); bgd.addColorStop(0.45, shade(boot, 0.10)); bgd.addColorStop(1, shade(boot, -0.25));
  g.fillStyle = bgd; g.fillRect(cx - bw - 30, top - 10, bw * 2 + 70, bot - top + 30);
  // sole
  g.fillStyle = shade(boot, -0.55); g.fillRect(cx - bw - 20, bot - 15, bw * 2 + 80, 24);
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(cx - bw - 20, bot - 17, bw * 2 + 80, 4);
  // toe cap seam
  g.strokeStyle = 'rgba(21,18,28,0.55)'; g.lineWidth = 5;
  const tx = cx + ox * 0.75;
  g.beginPath(); g.moveTo(tx, top + 18); g.quadraticCurveTo(tx + s * 14, bot - 24, tx - s * 4, bot - 14); g.stroke();
  // gloss
  g.fillStyle = 'rgba(255,255,255,0.26)'; g.beginPath(); g.ellipse(cx - 18 + ox * 0.4, top + 18, 16, 6, -0.25, 0, 7); g.fill();
  // scuffs + dust kicked up on the toe and heel
  let ds = (cx * 13 + 7) | 0; const dr = () => ((ds = (ds * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${150 + dr() * 60},${130 + dr() * 50},${100 + dr() * 40},${0.10 + dr() * 0.16})`; const dxp = cx + (dr() - 0.5) * bw * 1.7 + ox * 0.6, dyp = bot - 6 - dr() * 22; g.beginPath(); g.ellipse(dxp, dyp, 3 + dr() * 7, 1.4 + dr() * 2.4, dr() * 1.2, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(225,215,200,0.30)'; g.lineWidth = 3.4; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const x0 = cx - 30 + dr() * 40, y0 = top + 26 + dr() * 22; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 10 + dr() * 12, y0 + 5); g.stroke(); }
  g.restore();
  // laces
  g.strokeStyle = 'rgba(255,253,247,0.55)'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(cx - 22 + i * 14, top + 2); g.lineTo(cx - 12 + i * 14, top + 12); g.stroke(); }
  g.restore();
}
function x0d(cx, bw) { return cx - bw; }

// Seated legs (sit layout): thighs pushed forward over the cushion front, foreshortened and a
// touch wider so the knees/boots read as coming toward the viewer instead of hanging straight down.
function drawSeatLeg(g, cx, s, C) {
  g.save(); g.translate(cx + s * 10, 842); g.scale(1.14, 0.72); g.translate(-cx, -800);
  drawLeg(g, cx, s, C);
  g.restore();
}
function x1d(cx, bw, ox) { return cx + bw + ox; }

// ----- 2D props drawn at the hand anchor -----
function propPistolSmall(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 4); g.scale(s, s); g.rotate(-0.12);
  g.fillStyle = '#20232e'; g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round';
  rr(g, -78, -34, 156, 34, 8); g.fill(); g.stroke();
  g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(26, -2); g.lineTo(72, -2); g.lineTo(86, 60); g.lineTo(44, 60); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#c3c8cf'; g.lineWidth = 9; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(30 + i * 10, 10 + i * 15); g.lineTo(78 + i * 7, 14 + i * 15); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(-14, -2); g.quadraticCurveTo(-22, 30, 10, 30); g.lineTo(28, 30); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-68, -26); g.lineTo(60, -26); g.stroke();
  g.restore();
}
function propBundle(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 10); g.scale(s, s);
  g.fillStyle = '#5a4a38'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-96, -58); g.lineTo(88, -74); g.lineTo(104, 44); g.lineTo(-84, 66); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(30,20,10,0.55)'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(-40, -60); g.quadraticCurveTo(-10, -4, -24, 58); g.stroke();
  g.beginPath(); g.moveTo(40, -66); g.quadraticCurveTo(20, -10, 48, 54); g.stroke();
  g.strokeStyle = 'rgba(214,186,140,0.5)'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-10, -40); g.quadraticCurveTo(20, 0, 6, 40); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 8; g.beginPath(); g.moveTo(-84, -48); g.lineTo(80, -62); g.stroke();
  g.strokeStyle = '#efe6d2'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(-92, -6); g.lineTo(98, -14); g.stroke();
  g.beginPath(); g.moveTo(-6, -62); g.lineTo(10, 58); g.stroke();
  g.fillStyle = '#efe6d2'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(2, -10, 20, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(20,12,4,0.7)'; g.beginPath(); g.ellipse(-30, 30, 22, 12, 0.4, 0, 7); g.fill();
  g.restore();
}
function propEnvelope(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 6); g.scale(s, s); g.rotate(0.05);
  g.fillStyle = '#c8a06a'; g.strokeStyle = INK; g.lineWidth = 11; g.lineJoin = 'round';
  rr(g, -92, -120, 184, 240, 8); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(70,45,20,0.8)'; g.lineWidth = 7; g.beginPath(); g.moveTo(-88, -116); g.lineTo(0, -36); g.lineTo(88, -116); g.stroke();
  g.fillStyle = '#1b1722'; rr(g, -66, -24, 112, 26, 6); g.fill();
  g.beginPath(); g.moveTo(26, -2); g.lineTo(64, -2); g.lineTo(78, 74); g.lineTo(40, 74); g.closePath(); g.fill();
  g.strokeStyle = '#c3c8cf'; g.lineWidth = 8; g.beginPath(); g.moveTo(32, 16); g.lineTo(68, 16); g.moveTo(38, 40); g.lineTo(74, 40); g.stroke();
  g.fillStyle = 'rgba(160,28,28,0.85)'; rr(g, -74, 36, 92, 40, 6); g.fill();
  g.fillStyle = '#fff3df'; g.font = FONT(20, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ПИСТОЛЕТ', -28, 57);
  g.restore();
}
function propList(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 4); g.scale(s, s); g.rotate(-0.04);
  g.fillStyle = '#e7e0cc'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
  rr(g, -78, -108, 156, 216, 6); g.fill(); g.stroke();
  g.fillStyle = '#17121c'; g.font = FONT(19, 900); g.textAlign = 'center'; g.fillText('СПИСОК ИМЁН', 0, -80);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i === 3 ? '#c2232b' : 'rgba(25,20,28,0.55)';
    rr(g, -60, -62 + i * 26, 120, 15, 4); g.fill();
    if (i === 3) { g.fillStyle = '#fff'; g.font = FONT(11, 900); g.fillText('4. ЛАРЁК 24 — МОЁ', 0, -50); }
  }
  g.fillStyle = '#c2232b'; rr(g, -60, 72, 120, 26, 5); g.fill();
  g.fillStyle = '#fff'; g.font = FONT(15, 900); g.fillText('ЗАВТРА ↓', 0, 87);
  g.restore();
}
function propCables(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1]); g.scale(s, s);
  const cols = ['#c9342c', '#2a6fd6', '#e8b62a', '#2f9e57', '#b86a3c'];
  for (let i = 0; i < 5; i++) { g.strokeStyle = INK; g.lineWidth = 24; g.beginPath(); g.moveTo(-70, -20 + i * 8); g.bezierCurveTo(-20, -80 - i * 6, 30, 60 + i * 4, 90, -20 + i * 10); g.stroke(); g.strokeStyle = cols[i]; g.lineWidth = 13; g.beginPath(); g.moveTo(-70, -20 + i * 8); g.bezierCurveTo(-20, -80 - i * 6, 30, 60 + i * 4, 90, -20 + i * 10); g.stroke(); }
  g.fillStyle = '#b86a3c'; g.strokeStyle = INK; g.lineWidth = 7; for (const [x, y] of [[-72, -20], [92, -18]]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.stroke(); }
  g.restore();
}
function propBoard(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 2); g.scale(s, s); g.rotate(0.14);
  g.fillStyle = '#1d6b3f'; g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'round'; rr(g, -70, -50, 140, 100, 8); g.fill(); g.stroke();
  g.fillStyle = '#15161c'; for (const [x, y, w, h] of [[-44, -28, 44, 34], [14, -30, 30, 22], [-10, 12, 54, 24]]) { g.fillRect(x, y, w, h); }
  g.fillStyle = '#e8b62a'; for (let i = 0; i < 8; i++) { g.fillRect(-62 + i * 17, -48, 6, 10); g.fillRect(-62 + i * 17, 38, 6, 10); }
  g.strokeStyle = '#e8b62a'; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, -16); g.lineTo(-20, 0); g.lineTo(-6, -22); g.stroke();
  g.restore();
}
function propTablet(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 2); g.scale(s, s); g.rotate(-0.10);
  g.fillStyle = '#161c28'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round'; rr(g, -64, -86, 128, 172, 12); g.fill(); g.stroke();
  g.fillStyle = '#06131f'; rr(g, -52, -72, 104, 132, 5); g.fill();
  const cols = ['#4ff0ff', '#7dff8a', '#ffd86b', '#ff7ab8', '#b79bff'];
  for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 5]; g.globalAlpha = 0.9; g.fillRect(-44 + (i % 3) * 12, -62 + i * 14, 30 + (i * 13) % 46, 6); }
  g.globalAlpha = 1; g.fillStyle = '#5ff2ff'; g.beginPath(); g.arc(0, 78, 7, 0, 7); g.fill();
  g.restore();
}
function propHolo(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 30); g.scale(s, s);
  g.strokeStyle = 'rgba(255,226,122,0.9)'; g.lineWidth = 6; g.setLineDash([12, 9]);
  g.fillStyle = 'rgba(255,200,80,0.22)'; g.beginPath(); g.ellipse(0, -40, 110, 74, 0, 0, 7); g.fill(); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#fff3c4'; g.font = FONT(34, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('КТО ТЫ?', 0, -48);
  g.fillStyle = '#ffe27a'; g.font = FONT(22, 900); g.fillText('РЕШЕНО', 0, -12);
  g.restore();
}
function propBottle(g, H, s = 1, o = {}) {
  g.save(); g.translate(H[0], H[1] - 6); g.scale(s, s); g.rotate(o.propRot ?? -0.16);
  g.fillStyle = '#173a2a'; g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-26, -56); g.lineTo(-26, -92); g.quadraticCurveTo(-26, -108, -10, -112); g.lineTo(-10, -134); g.lineTo(10, -134); g.lineTo(10, -112); g.quadraticCurveTo(26, -108, 26, -92); g.lineTo(26, -56); g.lineTo(30, -34); g.lineTo(30, 86); g.quadraticCurveTo(30, 102, 14, 102); g.lineTo(-14, 102); g.quadraticCurveTo(-30, 102, -30, 86); g.lineTo(-30, -34); g.closePath(); g.fill();
  const bg = g.createLinearGradient(-28, 0, 28, 0); bg.addColorStop(0, 'rgba(255,255,255,0.34)'); bg.addColorStop(0.35, 'rgba(255,255,255,0.08)'); bg.addColorStop(0.7, 'rgba(0,0,0,0.18)'); bg.addColorStop(1, 'rgba(0,0,0,0.38)');
  g.fillStyle = bg; g.fill();
  g.strokeStyle = INK; g.lineWidth = 9; g.stroke();
  // paper label + cap
  g.fillStyle = '#e8dcc0'; g.strokeStyle = INK; g.lineWidth = 5; rr(g, -25, -22, 50, 64, 5); g.fill(); g.stroke();
  g.fillStyle = '#7a2a22'; g.font = FONT(12, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ГОРЬКАЯ', 0, -2); g.fillStyle = 'rgba(40,30,20,0.65)'; g.fillRect(-17, 12, 34, 3); g.fillRect(-13, 22, 26, 3);
  g.fillStyle = '#c9a24a'; g.strokeStyle = INK; g.lineWidth = 7; rr(g, -15, -146, 30, 16, 4); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.42)'; g.beginPath(); g.moveTo(-19, -50); g.lineTo(-19, 78); g.lineTo(-12, 84); g.lineTo(-12, -52); g.closePath(); g.fill();
  g.restore();
}
function propGlass(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 8); g.scale(s, s);
  g.fillStyle = 'rgba(210,235,245,0.55)'; g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-26, -46); g.lineTo(26, -46); g.lineTo(17, 10); g.lineTo(8, 20); g.lineTo(8, 48); g.lineTo(24, 58); g.lineTo(-24, 58); g.lineTo(-8, 48); g.lineTo(-8, 20); g.lineTo(-17, 10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.moveTo(-16, -38); g.lineTo(-11, 2); g.lineTo(-5, -4); g.lineTo(-9, -38); g.closePath(); g.fill();
  g.restore();
}
function propPack(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 10); g.scale(s, s); g.rotate(-0.08);
  g.fillStyle = '#f0e8d6'; g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'round'; rr(g, -42, -66, 84, 124, 9); g.fill(); g.stroke();
  g.fillStyle = '#c9342c'; rr(g, -42, -34, 84, 42, 0); g.fill();
  g.strokeStyle = 'rgba(21,18,28,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-42, -34); g.lineTo(42, -34); g.moveTo(-42, 8); g.lineTo(42, 8); g.stroke();
  g.fillStyle = '#1b1722'; g.font = FONT(17, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('СИГАРЕТЫ', 0, -8);
  g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(-42, -66); g.lineTo(-30, -78); g.lineTo(12, -78); g.lineTo(0, -66); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d6a84a'; g.fillRect(-18, -70, 36, 4);
  g.restore();
}
function propCigarette(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 8); g.scale(s, s); g.rotate(-0.45);
  g.strokeStyle = INK; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(84, 0); g.stroke();
  g.strokeStyle = '#f6f1e6'; g.lineWidth = 10; g.beginPath(); g.moveTo(4, 0); g.lineTo(60, 0); g.stroke();
  g.strokeStyle = '#d98a3a'; g.lineWidth = 10; g.beginPath(); g.moveTo(62, 0); g.lineTo(80, 0); g.stroke();
  g.fillStyle = 'rgba(255,120,40,0.9)'; g.beginPath(); g.arc(84, 0, 5, 0, 7); g.fill();
  g.restore();
}
function propFlower(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 6); g.scale(s, s); g.rotate(0.14);
  g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.moveTo(0, 60); g.lineTo(0, -74); g.stroke();
  g.strokeStyle = '#3f7a3a'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 60); g.lineTo(0, -72); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.fillStyle = i % 2 ? '#f2c53d' : '#e8b62a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(Math.cos(a) * 26, -86 + Math.sin(a) * 26, 23, 13, a, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#5a3a1c'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(0, -86, 17, 0, 7); g.fill(); g.stroke();
  g.restore();
}
function propPhoto(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1] - 8); g.scale(s, s); g.rotate(0.05);
  g.fillStyle = '#4a3424'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round'; rr(g, -94, -120, 188, 230, 8); g.fill(); g.stroke();
  g.fillStyle = '#f2ead8'; rr(g, -78, -104, 156, 190, 4); g.fill();
  g.fillStyle = '#8a4a52'; rr(g, -68, -94, 136, 130, 3); g.fill();
  g.fillStyle = 'rgba(255,240,210,0.85)'; g.beginPath(); g.arc(-22, -40, 17, 0, 7); g.fill(); g.beginPath(); g.arc(24, -34, 14, 0, 7); g.fill(); g.beginPath(); g.arc(52, -24, 10, 0, 7); g.fill();
  g.fillStyle = '#3a78c8'; rr(g, -40, -22, 36, 38, 8); g.fill(); g.fillStyle = '#e8a23c'; rr(g, 8, -20, 32, 34, 8); g.fill();
  g.fillStyle = 'rgba(30,24,20,0.8)'; g.font = FONT(15, 900); g.textAlign = 'center'; g.fillText('2010', 0, 66);
  g.restore();
}
function propBalloon(g, H, s = 1) {
  g.save(); g.translate(H[0], H[1]); g.scale(s, s);
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -40); g.quadraticCurveTo(10, 20, 2, 64); g.stroke();
  g.fillStyle = '#e85a6a'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.ellipse(0, -86, 42, 52, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-15, -104, 9, 14, -0.4, 0, 7); g.fill();
  g.fillStyle = '#e85a6a'; g.beginPath(); g.moveTo(-7, -36); g.lineTo(7, -36); g.lineTo(0, -24); g.closePath(); g.fill();
  g.restore();
}
function propArmyList(g, H, s = 1, o = {}) {
  g.save(); g.translate(H[0], H[1] - 10); g.scale(s, s); g.rotate(o.propRot ?? -0.10);
  // paper sheet
  g.fillStyle = '#f4ecd8'; g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'round';
  rr(g, -58, -78, 116, 156, 7); g.fill(); g.stroke();
  g.fillStyle = '#e2d6bc'; g.beginPath(); g.moveTo(36, -78); g.lineTo(58, -56); g.lineTo(36, -56); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#8a2a22'; g.font = FONT(19, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('СПИСОК', 0, -54);
  g.fillStyle = '#1b1722'; g.font = FONT(30, 900); g.fillText('12 000', 0, -18);
  g.strokeStyle = 'rgba(60,44,32,0.55)'; g.lineWidth = 4;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-40, 10 + i * 15); g.lineTo(i % 2 ? 42 : 34, 10 + i * 15); g.stroke(); }
  // red wax seal
  g.fillStyle = '#b2322a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(34, 56, 14, 0, 7); g.fill(); g.stroke();
  g.restore();
}
const PROPS = { bottle: propBottle, glass: propGlass, pack: propPack, cigarette: propCigarette, flower: propFlower, photo: propPhoto, balloon: propBalloon, list: propArmyList };

// ----- mouth shapes (always clamped inside the face circle) -----
// Local head frame: centre (450,216), radius 108. The mouth centre is fixed at (450,283) in the
// mid-lower face: opening grows up/down from that anchor, never slides toward the chin, and the
// radii are capped so even the ink edge stays >= 14 px inside the head contour.
const MOUTH_Y = 283, MOUTH_MAX_RX = 54, MOUTH_MAX_RY = 20;

function drawOpenMouth(g, cx, cy, rx, ry, teeth, arc) {
  // Natural rounded opening: gentle arch on top, deeper bowl below; arc>0 (grin / laugh) lets the
  // mouth bowl out and drops the corners a touch, arc<0 (fear / yell) pulls it into a tall oval.
  // Stroke width shrinks with the opening so near-closed syllables read as a thin lip line instead
  // of a black blob, and the teeth row stays a smooth rounded strip at the top of the opening.
  const up = Math.max(1.2, ry * (0.90 - 0.08 * Math.max(0, arc)));
  const dn = Math.max(1.4, ry * (1.02 + 0.10 * Math.max(0, arc)));
  const corner = arc * Math.min(6, ry * 0.36);
  const path = () => {
    g.beginPath();
    g.moveTo(cx - rx, cy + corner);
    g.bezierCurveTo(cx - rx * 0.86, cy + corner - up * 1.08, cx - rx * 0.44, cy - up, cx, cy - up);
    g.bezierCurveTo(cx + rx * 0.44, cy - up, cx + rx * 0.86, cy + corner - up * 1.08, cx + rx, cy + corner);
    g.bezierCurveTo(cx + rx * 0.82, cy + corner + dn * 0.92, cx + rx * 0.38, cy + dn, cx, cy + dn);
    g.bezierCurveTo(cx - rx * 0.38, cy + dn, cx - rx * 0.82, cy + corner + dn * 0.92, cx - rx, cy + corner);
    g.closePath();
  };
  g.save();
  path(); g.fillStyle = '#34111b'; g.fill();
  g.save(); path(); g.clip();
  const ig = g.createLinearGradient(0, cy - up, 0, cy + dn);
  ig.addColorStop(0, 'rgba(0,0,0,0.42)'); ig.addColorStop(0.55, 'rgba(60,10,20,0.10)'); ig.addColorStop(1, 'rgba(255,130,100,0.20)');
  g.fillStyle = ig; g.fillRect(cx - rx - 6, cy - up - 8, rx * 2 + 12, up + dn + 16);
  // tongue only when the jaw is open enough to show it
  if (dn > 7) {
    const tg = g.createRadialGradient(cx - rx * 0.12, cy + dn * 0.72, 1, cx, cy + dn * 0.84, rx * 0.78);
    tg.addColorStop(0, '#e2888c'); tg.addColorStop(0.62, '#c85762'); tg.addColorStop(1, '#8f323e');
    g.fillStyle = tg; g.beginPath(); g.ellipse(cx, cy + dn * 0.96, rx * 0.58, dn * 0.44, 0, 0, 7); g.fill();
  }
  // upper teeth: rounded white strip under the top lip, with fine separations only on wide mouths
  const th = ry * 0.44 * clamp(teeth, 0, 1.25);
  if (teeth > 0.05 && th > 1.4) {
    const top = cy - up - 2, hgt = Math.min(up * 0.68, th + 2.2), bot = top + hgt;
    g.fillStyle = '#fffdf7';
    g.beginPath();
    g.moveTo(cx - rx * 1.06, top); g.lineTo(cx + rx * 1.06, top);
    g.lineTo(cx + rx * 1.06, bot - Math.min(4, hgt * 0.30));
    g.quadraticCurveTo(cx, bot + Math.min(3.2, hgt * 0.30), cx - rx * 1.06, bot - Math.min(4, hgt * 0.30));
    g.closePath(); g.fill();
    if (rx > 24 && hgt > 5) {
      g.strokeStyle = 'rgba(21,18,28,0.36)'; g.lineWidth = Math.max(1.5, rx * 0.042);
      const n = Math.max(3, Math.round(rx / 10));
      for (let i = 1; i < n; i++) { const x = cx - rx + (i * 2 * rx) / n; g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot - 1.5); g.stroke(); }
    }
    g.strokeStyle = 'rgba(21,18,28,0.34)'; g.lineWidth = Math.max(1.6, rx * 0.05);
    g.beginPath(); g.moveTo(cx - rx, bot - 1); g.quadraticCurveTo(cx, bot + 2.2, cx + rx, bot - 1); g.stroke();
  }
  g.restore();
  path(); g.strokeStyle = INK; g.lineWidth = clamp(4.4 + ry * 0.44, 4.4, 11); g.lineJoin = 'round'; g.stroke();
  g.restore();
}

// ----- torso silhouette (capsule coat) -----
const BODY = { top: 388, bot: 840, hw: 157 };
function bodyPath(g, grow = 0) {
  const t = BODY.top - grow, b = BODY.bot + grow, w = BODY.hw + grow, cx = 450;
  g.beginPath();
  g.moveTo(cx - w + 20, b);
  g.bezierCurveTo(cx - w - 8, b - 56, cx - w - 10, t + 128, cx - w + 8, t + 50);
  g.quadraticCurveTo(cx - w + 24, t, cx, t);
  g.quadraticCurveTo(cx + w - 24, t, cx + w - 8, t + 50);
  g.bezierCurveTo(cx + w + 10, t + 128, cx + w + 8, b - 56, cx + w - 20, b);
  g.quadraticCurveTo(cx + w - 34, b + 28, cx, b + 28);
  g.quadraticCurveTo(cx - w + 34, b + 28, cx - w + 20, b);
  g.closePath();
}
function gfill(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) gr.addColorStop(p, c);
  return gr;
}

// ----- main card renderer -----
export function drawCast(g, who, o = {}, f = 0) {
  const C = CAST[who] || CAST.stranger;
  const E = o.exprObj || EXPR[o.expr || 'neutral'] || EXPR.neutral;
  g.clearRect(0, 0, 900, 1000);
  g.save();
  g.lineJoin = 'round'; g.lineCap = 'round';
  const breathe = Math.sin(f / 17 + (who.charCodeAt(0) % 5)) * 0.006;
  const shake = E.shake ? Math.sin(f * 1.35) * 0.014 : 0;
  const lean = clamp(o.lean || 0, -0.3, 0.3) + shake;
  const tilt = clamp(o.tilt || 0, -0.3, 0.3) + Math.sin(f / 29 + who.length) * 0.01;
  const cradle = o.layout === 'cradle', sit = o.layout === 'sit';
  const bob = cradle ? 0 : Math.sin(f / 21 + who.length) * 3 + (E.drop || 0) * (o.expr === 'scared' ? 14 : 0) + (E.shake ? Math.sin(f * 1.7) * 2.2 : 0);
  // cradle layout: the whole child is drawn lying across the arms — head on the left, feet on the
  // right — by rotating the normal card frame 90° inside the 900×1000 canvas (pivot kept centred
  // so the head and the boots both stay inside the card, gentle rock driven by frame time).
  if (cradle) {
    g.save();
    g.translate(450, 556); g.scale(0.93, 0.93);
    g.rotate(-Math.PI / 2 + (o.rock || 0) + Math.sin(f / 38 + who.length) * 0.012);
    g.translate(-450, -556);
  }
  g.translate(450, 980 + bob); g.rotate(lean * 0.35 + tilt * 0.4); g.scale(1 + breathe, 1 - breathe * 0.6); g.translate(-450, -980);

  const poseName = o.pose || 'hang';
  const pose = POSE[poseName] || POSE.hang;
  const eb = ELBOW[poseName];
  const R = (o.poseR || pose.R).slice(), L = (o.poseL || pose.L).slice();
  const holdProp = o.prop && PROPS[o.prop];

  // ---- short trouser legs + cuffs + chunky boots (seated actors push thighs forward) ----
  if (sit) { drawSeatLeg(g, 450 - 64, -1, C); drawSeatLeg(g, 450 + 64, 1, C); }
  else { drawLeg(g, 450 - 62, -1, C); drawLeg(g, 450 + 62, 1, C); }

  // ---- raised arms go behind the torso/head ----
  const raisedR = R[1] < 440, raisedL = L[1] < 440;
  let HRp = R, HLp = L;
  if (raisedR) HRp = drawArm(g, SHOULDER_R, R, C, 'R', { eb });
  if (raisedL) HLp = drawArm(g, SHOULDER_L, L, C, 'L', { eb });

  // ---- neck ----
  seg(g, [450, 350], [450, 406], 37, 39, C.skin, 9);

  // ---- torso: capsule coat with volume shading (lit upper-left, shadow right + hem) ----
  g.fillStyle = INK; bodyPath(g, 7); g.fill();
  bodyPath(g, 0); g.fillStyle = C.jacket; g.fill();
  g.save(); bodyPath(g, 0); g.clip();
  g.fillStyle = gfill(g, 290, 430, 632, 800, [[0, shade(C.jacket, 0.28)], [0.40, C.jacket], [0.80, shade(C.jacket, -0.26)], [1, shade(C.jacket, -0.44)]]);
  g.fillRect(240, 370, 420, 530);
  const bhl = g.createRadialGradient(360, 468, 6, 360, 468, 200);
  bhl.addColorStop(0, 'rgba(255,255,255,0.24)'); bhl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = bhl; g.fillRect(240, 370, 420, 300);
  g.fillStyle = gfill(g, 0, 730, 0, 880, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.32)']]);
  g.fillRect(240, 720, 420, 170);
  // side panels + fold shading
  g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(276, 376, 78, 510); g.fillRect(546, 376, 78, 510);
  g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(282, 376, 16, 510);
  // inner shirt (V-neck) with its own volume shading
  g.beginPath(); g.moveTo(386, 382); g.lineTo(514, 382); g.lineTo(450, 548); g.closePath();
  g.fillStyle = gfill(g, 400, 390, 500, 540, [[0, shade(C.shirt, 0.22)], [0.5, C.shirt], [1, shade(C.shirt, -0.30)]]); g.fill();
  // fold seams
  g.strokeStyle = 'rgba(0,0,0,0.30)'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(358, 392); g.quadraticCurveTo(344, 620, 352, 876); g.stroke();
  g.beginPath(); g.moveTo(542, 392); g.quadraticCurveTo(556, 620, 548, 876); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(368, 400); g.quadraticCurveTo(354, 620, 362, 870); g.stroke();
  // woven cloth: fine diagonal twill hatch (two interleaved passes), side wear, hem stitching
  for (let k = 0; k < 44; k++) {
    const x = 286 + k * 7.6;
    g.strokeStyle = 'rgba(255,255,255,0.050)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, 384); g.lineTo(x + 24, 872); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.085)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x + 11, 384); g.lineTo(x + 35, 872); g.stroke();
  }
  // brushed wear where sleeves rub the coat sides
  for (const s of [-1, 1]) { const wg = g.createRadialGradient(450 + s * 140, 610, 4, 450 + s * 140, 610, 90); wg.addColorStop(0, 'rgba(255,255,255,0.10)'); wg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = wg; g.fillRect(450 + s * 140 - 90, 520, 180, 180); }
  // hem double-stitch (dashed) following the bottom curve
  g.strokeStyle = 'rgba(255,255,255,0.20)'; g.lineWidth = 3; g.setLineDash([9, 7]);
  g.beginPath(); g.moveTo(300, 818); g.quadraticCurveTo(450, 852, 600, 818); g.stroke(); g.setLineDash([]);
  // V-neck edge + collar wings
  ink(g, 7); g.beginPath(); g.moveTo(386, 382); g.lineTo(450, 548); g.lineTo(514, 382); g.stroke();
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(450 + s * 6, 386); g.lineTo(450 + s * 64, 380); g.lineTo(450 + s * 42, 450); g.closePath();
    g.fillStyle = s < 0 ? shade(C.jacket2, 0.18) : shade(C.jacket2, -0.08); g.fill(); ink(g, 7); g.stroke();
  }
  // lapels
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(450 + s * 62, 384); g.lineTo(450 + s * 12, 510); g.lineTo(450 + s * 44, 532); g.lineTo(450 + s * 82, 402); g.closePath();
    g.fillStyle = s < 0 ? shade(C.jacket2, 0.22) : shade(C.jacket2, -0.12); g.fill(); ink(g, 7); g.stroke();
  }
  // buttons on the coat front
  for (const y of [556, 634, 712]) { g.fillStyle = '#e0b45a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(582, y, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(580, y - 3, 2.6, 0, 7); g.fill(); }

  // ----- apron (seller / scrapper / worker / accountant) -----
  if (!C.noApron && who !== 'stranger' && who !== 'boss') {
    for (const s of [-1, 1]) {
      g.strokeStyle = INK; g.lineWidth = 27; g.beginPath(); g.moveTo(450 + s * 68, 532); g.lineTo(450 + s * 50, 394); g.stroke();
      g.strokeStyle = s < 0 ? shade(C.apron, 0.24) : shade(C.apron, -0.08); g.lineWidth = 15; g.beginPath(); g.moveTo(450 + s * 68, 532); g.lineTo(450 + s * 50, 394); g.stroke();
    }
    const apronPath = () => { g.beginPath(); g.moveTo(360, 520); g.lineTo(540, 520); g.lineTo(566, 900); g.lineTo(334, 900); g.closePath(); };
    apronPath(); g.fillStyle = gfill(g, 340, 560, 560, 800, [[0, shade(C.apron, 0.32)], [0.42, C.apron], [0.85, shade(C.apron, -0.24)], [1, shade(C.apron, -0.40)]]); g.fill();
    g.save(); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(382, 524, 16, 380);
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(524, 524, 44, 380);
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 4; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(356, 542); g.lineTo(544, 542); g.stroke(); g.setLineDash([]);
    // hem double-stitch, stitched patch, and a few work stains (deterministic per character)
    g.strokeStyle = 'rgba(255,255,255,0.20)'; g.lineWidth = 3; g.setLineDash([8, 6]);
    g.beginPath(); g.moveTo(342, 884); g.lineTo(558, 884); g.stroke(); g.setLineDash([]);
    const ap = who === 'worker' ? [430, 610] : who === 'accountant' ? [512, 800] : [380, 640];
    g.save(); g.translate(ap[0], ap[1]); g.rotate(who === 'accountant' ? -0.08 : 0.06);
    g.fillStyle = 'rgba(255,255,255,0.10)'; rr(g, -30, -24, 60, 48, 6); g.fill();
    g.strokeStyle = 'rgba(21,18,28,0.42)'; g.lineWidth = 3.4; g.setLineDash([6, 5]); rr(g, -30, -24, 60, 48, 6); g.stroke(); g.setLineDash([]); g.restore();
    let stn = (who.length * 977 + 31) | 0; const sr = () => ((stn = (stn * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 7; i++) { const sx = 352 + sr() * 196, sy = 556 + sr() * 300, rr2 = 8 + sr() * 20; const sg2 = g.createRadialGradient(sx, sy, 0, sx, sy, rr2); sg2.addColorStop(0, `rgba(20,12,8,${0.14 + sr() * 0.10})`); sg2.addColorStop(1, 'rgba(20,12,8,0)'); g.fillStyle = sg2; g.beginPath(); g.ellipse(sx, sy, rr2, rr2 * (0.5 + sr() * 0.4), sr() * 3, 0, 7); g.fill(); }
    // weave hatch on the apron too
    for (let k = 0; k < 26; k++) { const x = 336 + k * 8.6; g.strokeStyle = 'rgba(255,255,255,0.045)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 524); g.lineTo(x + 18, 900); g.stroke(); }
    g.restore();
    apronPath(); ink(g, 11); g.stroke();
    for (const s of [-1, 1]) { g.fillStyle = '#d9c07a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(450 + s * 82, 533, 8, 0, 7); g.fill(); g.stroke(); }
    // pocket + tools
    rr(g, 388, 704, 124, 92, 12); g.fillStyle = 'rgba(0,0,0,0.28)'; g.fill(); ink(g, 7); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 4; g.beginPath(); g.moveTo(396, 714); g.lineTo(504, 714); g.stroke();
    if (who === 'seller') {
      g.fillStyle = '#e8b62a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(426, 704, 28, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#2a2c36'; g.beginPath(); g.arc(426, 704, 12, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = '#c9342c'; g.strokeStyle = INK; g.lineWidth = 5; rr(g, 470, 664, 12, 60, 4); g.fill(); g.stroke();
    } else if (who === 'worker') {
      g.fillStyle = '#aab4c4'; g.strokeStyle = INK; g.lineWidth = 6; g.save(); g.translate(450, 680); g.rotate(0.2); rr(g, -12, -58, 24, 70, 8); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -58, 24, 0.5, Math.PI * 2 - 0.5); g.stroke(); g.restore();
    } else if (who === 'accountant') {
      g.fillStyle = '#f0e6d0'; g.strokeStyle = INK; g.lineWidth = 5; g.save(); g.translate(438, 696); g.rotate(-0.18); rr(g, -18, -34, 36, 58, 5); g.fill(); g.stroke(); g.restore();
    }
  }
  if (who === 'stranger') {
    // steel-grey coat: zipper, storm flap, snaps, high collar
    ink(g, 8); g.beginPath(); g.moveTo(450, 540); g.lineTo(450, 890); g.stroke();
    g.strokeStyle = '#c9ced8'; g.lineWidth = 6; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(430, 556); g.lineTo(430, 880); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(0,0,0,0.20)'; g.beginPath(); g.moveTo(462, 552); g.lineTo(560, 552); g.lineTo(560, 868); g.lineTo(462, 884); g.closePath(); g.fill();
    ink(g, 6); g.beginPath(); g.moveTo(462, 552); g.lineTo(560, 552); g.stroke();
    for (const y of [592, 670, 748, 826]) { g.fillStyle = '#d5dae4'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(516, y, 8, 0, 7); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(316, 420); g.quadraticCurveTo(450, 520, 584, 420); g.quadraticCurveTo(560, 482, 450, 508); g.quadraticCurveTo(340, 482, 316, 420); g.closePath();
    g.fillStyle = gfill(g, 340, 430, 570, 500, [[0, shade(C.hood, 0.28)], [0.5, C.hood], [1, shade(C.hood, -0.30)]]); g.fill(); ink(g, 10); g.stroke();
  }
  if (who === 'boss') {
    // golden coat: centre seam, fur collar, gold chain + medallion, gold buttons
    ink(g, 8); g.beginPath(); g.moveTo(450, 548); g.lineTo(450, 890); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(462, 560); g.lineTo(462, 878); g.stroke();
    for (const y of [592, 674, 756, 838]) { g.fillStyle = '#ffe27a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(506, y, 12, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(503, y - 3, 3.4, 0, 7); g.fill(); }
    for (const s of [-1, 1]) {
      g.beginPath(); g.ellipse(450 + s * 66, 438, 50, 27, s * 0.42, 0, 7);
      g.fillStyle = gfill(g, 450 + s * 66 - 48, 416, 450 + s * 66 + 48, 474, [[0, '#fff3cf'], [0.5, '#e7c27a'], [1, '#a97c2a']]); g.fill(); ink(g, 10); g.stroke();
      g.strokeStyle = 'rgba(90,56,10,0.45)'; g.lineWidth = 5;
      for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(450 + s * (70 + i * 22) - 8, 436 + i * 6); g.quadraticCurveTo(450 + s * (70 + i * 22), 452 + i * 6, 450 + s * (70 + i * 22) + 10, 440 + i * 6); g.stroke(); }
    }
    g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.moveTo(356, 446); g.quadraticCurveTo(450, 584, 544, 446); g.stroke();
    g.strokeStyle = '#ffe27a'; g.lineWidth = 8; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(356, 446); g.quadraticCurveTo(450, 584, 544, 446); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#ffe27a'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(450, 592, 24, 18, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(444, 587, 7, 3.4, -0.4, 0, 7); g.fill();
  }
  g.restore();
  ink(g, 12); bodyPath(g, 0); g.stroke();

  // ---- custom «Четыре года» outfits (all drawn over the capsule body, crisp ink contour) ----
  // coat: double-breasted front, belt, storm collar, lapel pins
  if (C.coat) {
    g.save();
    ink(g, 9); g.beginPath(); g.moveTo(450, 548); g.lineTo(450, 886); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 5; g.beginPath(); g.moveTo(464, 560); g.lineTo(464, 878); g.stroke();
    for (const y of [596, 664, 732, 800]) for (const s of [-1, 1]) { g.fillStyle = '#d8b25c'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(450 + s * 44, y, 10, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(450 + s * 44 - 3, y - 3, 3, 0, 7); g.fill(); }
    // belt + buckle
    g.fillStyle = '#1b1a20'; g.fillRect(302, 664, 296, 28); ink(g, 7); g.strokeRect(302, 664, 296, 28);
    g.fillStyle = '#d8b25c'; g.strokeStyle = INK; g.lineWidth = 6; rr(g, 420, 656, 60, 44, 8); g.fill(); g.stroke(); g.fillStyle = '#2a2630'; rr(g, 436, 668, 28, 20, 4); g.fill();
    // storm collar + wide lapels
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(450 + s * 8, 386); g.lineTo(450 + s * 88, 372); g.lineTo(450 + s * 112, 442); g.lineTo(450 + s * 40, 500); g.closePath();
      g.fillStyle = s < 0 ? shade(C.jacket2, 0.26) : shade(C.jacket2, -0.10); g.fill(); ink(g, 9); g.stroke();
    }
    // shoulder epaulettes
    for (const s of [-1, 1]) { g.fillStyle = shade(C.jacket2, 0.18); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(450 + s * 122 - 42, 398, 84, 20, 9); g.fill(); g.stroke(); g.fillStyle = '#d8b25c'; g.beginPath(); g.arc(450 + s * 146, 408, 6, 0, 7); g.fill(); }
    g.restore();
  }
  // cardigan: knit ribbing, buttons, two patch pockets, collar
  if (C.cardigan) {
    g.save();
    g.strokeStyle = 'rgba(0,0,0,0.24)'; g.lineWidth = 4;
    for (let x = 318; x <= 582; x += 18) { g.beginPath(); g.moveTo(x, 430); g.lineTo(x + 2, 856); g.stroke(); }
    ink(g, 8); g.beginPath(); g.moveTo(450, 470); g.lineTo(450, 886); g.stroke();
    for (const y of [566, 642, 718, 794]) { g.fillStyle = '#e8dcc4'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(474, y, 12, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(60,40,20,0.55)'; g.beginPath(); g.arc(474, y, 4, 0, 7); g.fill(); }
    for (const s of [-1, 1]) { const px = 450 + s * 72; g.fillStyle = shade(C.jacket, -0.14); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(px - 40, 704, 80, 78, 10); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.20)'; g.lineWidth = 4; g.beginPath(); g.moveTo(px - 32, 716); g.lineTo(px + 32, 716); g.stroke(); }
    // shirt collar
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(450 + s * 6, 390); g.lineTo(450 + s * 58, 386); g.lineTo(450 + s * 30, 448); g.closePath(); g.fillStyle = shade(C.shirt, s < 0 ? 0.14 : -0.10); g.fill(); ink(g, 8); g.stroke(); }
    g.restore();
  }
  // dress / skirt for mother, sister, bride, relatives
  if (C.skirt || C.dress || C.bride) {
    g.save();
    const col = C.bride ? C.jacket : (C.skirt || C.jacket);
    const top = 640, bot = C.bride ? 944 : 924, hw = C.bride ? 242 : 206;
    const skirt = () => { g.beginPath(); g.moveTo(326, top); g.lineTo(574, top); g.quadraticCurveTo(450 + hw, 800, 450 + hw - 8, bot); g.quadraticCurveTo(450, bot + 30, 450 - hw + 8, bot); g.quadraticCurveTo(450 - hw, 800, 326, top); g.closePath(); };
    g.fillStyle = INK; const og = g.lineWidth; g.lineWidth = 12; g.strokeStyle = INK; // ink outline under fill
    // ink silhouette (expanded by drawing thick stroke then fill)
    g.save(); g.translate(450, 0); g.scale(1.035, 1.012); g.translate(-450, 0); skirt(); g.fillStyle = INK; g.fill(); g.restore();
    skirt(); g.fillStyle = gfill(g, 270, 650, 640, 940, [[0, shade(col, 0.30)], [0.42, col], [0.8, shade(col, -0.24)], [1, shade(col, -0.42)]]); g.fill();
    g.save(); skirt(); g.clip();
    // fabric folds + sheen
    for (let i = 0; i < 7; i++) { const x = 330 + i * 40; g.strokeStyle = i % 2 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.13)'; g.lineWidth = i % 2 ? 12 : 7; g.beginPath(); g.moveTo(x, top); g.quadraticCurveTo(x + (i - 3) * 16, 790, x + (i - 3) * 34, bot + 20); g.stroke(); }
    if (C.dress && !C.bride) { g.fillStyle = 'rgba(255,255,255,0.26)'; g.fillRect(310, 742, 280, 26); g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(310, 768, 280, 8); for (let i = 0; i < 5; i++) { g.fillStyle = '#fff7e6'; g.beginPath(); g.arc(344 + i * 52, 754, 8, 0, 7); g.fill(); } }
    if (C.bride) {
      // lace tiers on the wedding dress
      for (const yy of [770, 846, 910]) { g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 9; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(250, yy); g.quadraticCurveTo(450, yy + 34, 650, yy); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(190,170,140,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(250, yy + 12); g.quadraticCurveTo(450, yy + 46, 650, yy + 12); g.stroke(); }
    }
    g.restore();
    // waist band
    g.fillStyle = C.bride ? '#e6d6a8' : shade(col, -0.30); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(322, top - 10, 256, 26, 12); g.fill(); g.stroke();
    if (C.bride) { g.fillStyle = '#e8c45a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(450, top + 3, 15, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(445, top - 2, 4, 0, 7); g.fill(); }
    g.restore();
  }
  // suit: lapels, tie, pocket square, waistcoat buttons
  if (C.suit || C.medic) {
    g.save();
    if (C.suit) {
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(450 + s * 8, 388); g.lineTo(450 + s * 76, 382); g.lineTo(450 + s * 54, 500); g.lineTo(450 + s * 12, 560); g.closePath(); g.fillStyle = s < 0 ? shade(C.jacket2, 0.26) : shade(C.jacket2, -0.08); g.fill(); ink(g, 8); g.stroke(); }
      g.fillStyle = C.tie || '#8a3a3a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(434, 462); g.lineTo(466, 462); g.lineTo(476, 560); g.lineTo(450, 604); g.lineTo(424, 560); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = shade(C.tie || '#8a3a3a', 0.3); g.beginPath(); g.moveTo(430, 436); g.lineTo(470, 436); g.lineTo(462, 468); g.lineTo(438, 468); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(520, 470); g.lineTo(566, 470); g.lineTo(562, 498); g.closePath(); g.fill();
      for (const y of [620, 686, 752]) { g.fillStyle = '#d8b25c'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(486, y, 9, 0, 7); g.fill(); g.stroke(); }
    } else if (C.medic) {
      g.fillStyle = '#e84a3a'; g.fillRect(310, 704, 280, 26); ink(g, 7); g.strokeRect(310, 704, 280, 26);
      g.fillStyle = '#e8e4d8'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(510, 600, 26, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e84a3a'; g.fillRect(498, 586, 24, 28); g.fillRect(486, 598, 48, 4); // wait: cross made of two bars
      g.fillStyle = '#e84a3a'; g.fillRect(496, 586, 12, 28); g.fillRect(488, 594, 28, 12);
    }
    g.restore();
  }
  // lab coat: open coat panels, lapels, chest pocket with pen, stethoscope
  if (C.labcoat) {
    g.save();
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(450 + s * 8, 390); g.lineTo(450 + s * 82, 380); g.lineTo(450 + s * 96, 880); g.lineTo(450 + s * 10, 896); g.closePath();
      g.fillStyle = s < 0 ? shade(C.jacket, 0.10) : shade(C.jacket, -0.12); g.fill(); ink(g, 8); g.stroke();
      g.beginPath(); g.moveTo(450 + s * 10, 390); g.lineTo(450 + s * 70, 384); g.lineTo(450 + s * 34, 496); g.closePath(); g.fillStyle = shade(C.jacket2, s < 0 ? 0.26 : -0.08); g.fill(); ink(g, 7); g.stroke();
    }
    g.fillStyle = C.shirt; g.fillRect(406, 390, 88, 210); ink(g, 7); g.strokeRect(406, 390, 88, 210);
    g.fillStyle = C.tie; g.beginPath(); g.moveTo(436, 460); g.lineTo(464, 460); g.lineTo(472, 548); g.lineTo(450, 586); g.lineTo(428, 548); g.closePath(); g.fill(); ink(g, 6); g.stroke();
    // stethoscope draped around the neck
    g.strokeStyle = INK; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(384, 394); g.quadraticCurveTo(368, 520, 430, 610); g.stroke();
    g.beginPath(); g.moveTo(516, 394); g.quadraticCurveTo(530, 500, 476, 560); g.stroke();
    g.strokeStyle = '#2c8a9a'; g.lineWidth = 7; g.beginPath(); g.moveTo(384, 394); g.quadraticCurveTo(368, 520, 430, 610); g.stroke(); g.beginPath(); g.moveTo(516, 394); g.quadraticCurveTo(530, 500, 476, 560); g.stroke();
    g.fillStyle = '#c9d2da'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(444, 632, 22, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#9aa8b4'; g.beginPath(); g.arc(444, 632, 12, 0, 7); g.fill();
    // chest pocket + pens
    g.fillStyle = shade(C.jacket2, 0.12); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(524, 708, 70, 66, 8); g.fill(); g.stroke();
    g.fillStyle = '#d84a3a'; g.fillRect(534, 688, 9, 38); g.fillStyle = '#3a6ac8'; g.fillRect(550, 692, 9, 34); g.fillStyle = '#e8b62a'; g.fillRect(566, 694, 9, 32);
    g.restore();
  }
  // child: shorts hem, sweater pattern, collar
  if (C.child) {
    g.save();
    // sweater hem band
    g.fillStyle = shade(C.jacket, -0.30); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(292, 826, 316, 34, 12); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.24)'; g.lineWidth = 4; for (let x = 306; x < 600; x += 18) { g.beginPath(); g.moveTo(x, 832); g.lineTo(x, 854); g.stroke(); }
    if (who === 'child') {
      // little paper boat / star on the sweater
      g.fillStyle = '#ffe27a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(450, 574); g.lineTo(486, 600); g.lineTo(470, 600); g.lineTo(498, 632); g.lineTo(402, 632); g.lineTo(430, 600); g.lineTo(414, 600); g.closePath(); g.fill(); g.stroke();
    }
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(450 + s * 8, 388); g.lineTo(450 + s * 58, 384); g.lineTo(450 + s * 30, 446); g.closePath(); g.fillStyle = shade(C.shirt, s < 0 ? 0.16 : -0.10); g.fill(); ink(g, 8); g.stroke(); }
    // shorts cuffs over the legs
    for (const s of [-1, 1]) { g.fillStyle = INK; rr(g, 450 + s * 62 - 48, 862, 96, 46, 16); g.fill(); g.fillStyle = shade(C.pants, s < 0 ? 0.14 : -0.12); rr(g, 450 + s * 62 - 40, 868, 80, 32, 12); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 4; g.beginPath(); g.moveTo(450 + s * 62 - 30, 878); g.lineTo(450 + s * 62 + 30, 878); g.stroke(); }
    g.restore();
  }

  // ---- layer badge (glowing mark on the chest, all except the Stranger) ----
  if (C.mark) {
    const bx = 450, by = 606;
    g.save();
    const gr = g.createRadialGradient(bx, by, 4, bx, by, 60); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.45, C.mark + 'aa'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(bx, by, 60, 0, 7); g.fill();
    g.fillStyle = '#1b1720'; g.strokeStyle = C.mark; g.lineWidth = 8; g.beginPath(); g.arc(bx, by, 35, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, 35, -2.5, -1.2); g.stroke();
    g.fillStyle = C.mark; g.font = FONT(42, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(C.markText, bx, by + 2);
    g.restore();
  } else if (who === 'stranger') {
    g.save(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 5; g.setLineDash([9, 10]); g.beginPath(); g.arc(450, 606, 32, 0, 7); g.stroke(); g.restore();
  }

  // ---- hanging arms (in front of the torso, behind the head) ----
  if (!raisedR) HRp = drawArm(g, SHOULDER_R, R, C, 'R', { eb });
  if (!raisedL) HLp = drawArm(g, SHOULDER_L, L, C, 'L', { eb });

  // ---- head (local frame: centre 450,216 radius 108 → scaled to HR = 124 at global y = 232) ----
  const HYc = 236 + (o.headDy || 0), HR = 128, HS = HR / 108;
  g.save(); g.translate(450, HYc); g.rotate(tilt * 0.9 + (o.headTilt || 0)); g.scale(HS, HS); g.translate(-450, -216);
  const HX = 450, HY = 216, HRr = 108;
  // hood behind the head for the stranger (with volume shading)
  if (who === 'stranger') {
    g.fillStyle = INK; g.beginPath(); g.ellipse(HX, HY - 6, HRr + 46, HRr + 50, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(HX, HY - 6, HRr + 36, HRr + 40, 0, 0, 7);
    g.fillStyle = gfill(g, HX - 120, HY - 130, HX + 130, HY + 130, [[0, shade(C.hood, 0.34)], [0.45, C.hood], [1, shade(C.hood, -0.40)]]); g.fill();
    g.beginPath(); g.ellipse(HX, HY - 4, HRr + 10, HRr + 13, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,0.30)'; g.fill();
  }
  // face sphere: lit from the upper-left with a warm terminator at the lower-right
  g.beginPath(); g.arc(HX, HY, HRr + 7, 0, 7); g.fillStyle = INK; g.fill();
  g.beginPath(); g.arc(HX, HY, HRr, 0, 7);
  const fg = g.createRadialGradient(HX - 46, HY - 48, 8, HX - 10, HY - 6, HRr * 1.5);
  fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.42, '#fffaf0'); fg.addColorStop(0.76, '#f1e2d0'); fg.addColorStop(1, '#cfb6a6');
  g.fillStyle = fg; g.fill();
  // rim light arc (upper-left) + bounce arc (lower-right), clipped to the face
  g.save(); g.beginPath(); g.arc(HX, HY, HRr - 7, 0, 7); g.clip();
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(HX, HY, HRr - 12, Math.PI * 1.06, Math.PI * 1.42); g.stroke();
  g.strokeStyle = 'rgba(214,170,190,0.45)'; g.lineWidth = 8; g.beginPath(); g.arc(HX + 8, HY + 10, HRr - 16, Math.PI * 0.30, Math.PI * 0.66); g.stroke();
  if (E.blush) {
    g.fillStyle = `rgba(255,120,110,${0.30 * E.blush})`;
    g.beginPath(); g.ellipse(HX - 66, HY + 56, 26, 16, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(HX + 66, HY + 56, 26, 16, 0, 0, 7); g.fill();
  } else {
    g.fillStyle = 'rgba(255,170,120,0.13)'; g.beginPath(); g.arc(HX + 62, HY + 60, 50, 0, 7); g.fill(); g.beginPath(); g.arc(HX - 62, HY + 60, 50, 0, 7); g.fill();
  }
  g.restore();

  // eyes: large round white eyes with black outline and big black pupils
  const lookX = clamp(o.look || 0, -1, 1), lookY = clamp(E.lookY || 0, -1, 1);
  const ER = 37, EY = HY + 6, EXO = 49;
  const lid = (E.eye ?? 1) * (o.blink ? 0.08 : 1);
  const jitter = E.shake ? [(Math.sin(f * 2.3) * 3) * E.shake, (Math.cos(f * 2.9) * 2) * E.shake] : [0, 0];
  for (const s of [-1, 1]) {
    const ex = HX + s * EXO, ey = EY;
    if (o.blink || lid < 0.2) {
      g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'round';
      g.beginPath(); g.moveTo(ex - ER + 4, ey + 2); g.quadraticCurveTo(ex, ey + 14, ex + ER - 4, ey + 2); g.stroke();
      continue;
    }
    const rx = ER * (0.86 + 0.14 * lid), ry = ER * lid;
    // soft socket shadow under the eye
    g.fillStyle = 'rgba(90,60,80,0.10)'; g.beginPath(); g.ellipse(ex, ey + 5, rx + 5, ry + 5, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 11;
    g.beginPath(); g.ellipse(ex, ey, rx, ry, 0, 0, 7); g.fill(); g.stroke();
    // pupil
    g.save(); g.beginPath(); g.ellipse(ex, ey, rx - 5, ry - 5, 0, 0, 7); g.clip();
    const pr = 21.5 * (E.pupil ?? 1);
    const px = ex + lookX * 15 + jitter[0], py = ey + lookY * 11 + jitter[1];
    g.fillStyle = INK; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * 0.34, py - pr * 0.36, pr * 0.30, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(px + pr * 0.30, py + pr * 0.34, pr * 0.13, 0, 7); g.fill();
    // upper-lid shadow inside the eye
    g.fillStyle = 'rgba(40,30,50,0.10)'; g.fillRect(ex - rx - 4, ey - ry - 2, rx * 2 + 8, ry * 0.55);
    // squint: lower lid rises
    if (E.squint) {
      const cov = clamp(E.squint, 0, 1) * ry * 1.05;
      g.fillStyle = '#f6ebdd'; g.fillRect(ex - rx - 4, ey + ry - cov, rx * 2 + 8, cov + 8);
      g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(ex - rx + 2, ey + ry - cov); g.lineTo(ex + rx - 2, ey + ry - cov); g.stroke();
    }
    g.restore();
  }
  // visor (boss) — smart glasses with a transparent slit
  if (C.visor) {
    g.save(); g.globalAlpha = 0.92;
    g.fillStyle = 'rgba(40,20,60,0.55)'; g.strokeStyle = '#ffe27a'; g.lineWidth = 7; g.beginPath(); g.roundRect(HX - 96, EY - 26, 192, 50, 16); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,230,150,0.9)'; g.beginPath(); g.roundRect(HX - 80, EY - 16, 56, 10, 5); g.fill();
    g.restore();
  }
  // brows: thick expressive strokes
  g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = 'round';
  const br = (E.brow ?? 0), tl = (E.tilt ?? 0), asym = E.browAsym || 0;
  const bBaseY = HY - 30 - br * 12;
  for (const s of [-1, 1]) {
    const inner = [HX + s * 20, 0], outer = [HX + s * 78, 0];
    const raiseS = (s === 1 ? 1 + asym * 0.9 : 1 - asym * 0.35);
    const y0 = bBaseY - (br * 5) * raiseS + tl * 10 * s * -1;
    const y1 = bBaseY - (br * 5) * raiseS - tl * 6 * s * -1;
    g.beginPath(); g.moveTo(inner[0], y0); g.quadraticCurveTo(HX + s * 48, (y0 + y1) / 2 - 6, outer[0], y1); g.stroke();
  }
  // temple sweat drop
  if (E.sweat) {
    const dx = HX + HRr * 0.70, dy = HY - HRr * 0.36 + Math.sin(f * 0.22 + 1) * 4;
    g.save(); g.translate(dx, dy); g.rotate(0.35);
    g.fillStyle = '#8fdcff'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(17, 2, 0, 17); g.quadraticCurveTo(-17, 2, 0, -24); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(-5, 2, 4, 6, 0.3, 0, 7); g.fill();
    g.restore();
  }
  // tears: only during genuine crying (cry expression), sliding down from the lower lids
  if (E.tears) {
    for (const s of [-1, 1]) {
      const tx = HX + s * 44, ty = EY + 36 + ((f * 0.9 + (s > 0 ? 14 : 0)) % 26);
      g.fillStyle = '#8fdcff'; g.strokeStyle = INK; g.lineWidth = 5;
      g.beginPath(); g.moveTo(tx, ty - 15); g.quadraticCurveTo(tx + 11, ty + 4, tx, ty + 12); g.quadraticCurveTo(tx - 11, ty + 4, tx, ty - 15); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(tx - 3, ty + 2, 2.6, 4, 0.3, 0, 7); g.fill();
    }
  }
  // mouth — fixed anchor, clamped radii (always inside the face contour)
  const MX = HX, MY = MOUTH_Y;
  const talk = clamp(o.talk || 0, 0, 1), talkW = o.talkW === undefined ? 0.55 : clamp(o.talkW, 0, 1);
  if (talk > 0.035) {
    // syllable articulation: round vowels (о/у) → narrow tall opening, wide vowels (и/э/а) → spread
    const rx = Math.min(MOUTH_MAX_RX, lerp(18, 50, talkW) * (0.86 + 0.14 * talk));
    const ry = Math.min(MOUTH_MAX_RY, 3.2 + 16.8 * talk * (0.88 + 0.12 * (1 - talkW)));
    const teeth = clamp(o.talkTeeth === undefined ? 0.55 : o.talkTeeth, 0, 1);
    drawOpenMouth(g, MX, MY, rx, ry, teeth, lerp(0.02, 0.12, talkW));
  } else if (E.open) {
    const rx = Math.min(MOUTH_MAX_RX, 26 * (E.openW ?? 1));
    const ry = Math.min(MOUTH_MAX_RY, 20 * (E.openH ?? 1) * (0.9 + 0.1 * clamp(E.mouth ?? 0.5, 0, 1)));
    drawOpenMouth(g, MX, MY, rx, ry, E.teeth || 0, E.openArc || 0);
  } else {
    const sm = (E.smile ?? 0.1);
    const hw = 28 + Math.abs(sm) * 6;
    g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round'; g.lineJoin = 'round';
    if (E.smirk) {
      g.beginPath(); g.moveTo(MX - hw, MY + 4); g.quadraticCurveTo(MX - 4, MY + 10, MX + hw, MY - 9); g.stroke();
      g.lineWidth = 7; g.beginPath(); g.moveTo(MX + hw - 2, MY - 9); g.lineTo(MX + hw + 8, MY - 17); g.stroke();
    } else {
      g.beginPath(); g.moveTo(MX - hw, MY - 2 - sm * 5); g.quadraticCurveTo(MX, MY + sm * 15, MX + hw, MY - 2 - sm * 5); g.stroke();
    }
  }
  // headwear
  if (who === 'seller') { // flat cap
    g.fillStyle = INK; g.beginPath(); g.moveTo(HX - 118, HY - 40); g.quadraticCurveTo(HX - 104, HY - 150, HX + 12, HY - 138); g.quadraticCurveTo(HX + 102, HY - 130, HX + 116, HY - 42); g.closePath(); g.fill();
    g.fillStyle = C.cap; g.beginPath(); g.moveTo(HX - 110, HY - 46); g.quadraticCurveTo(HX - 96, HY - 142, HX + 12, HY - 130); g.quadraticCurveTo(HX + 96, HY - 124, HX + 108, HY - 48); g.closePath(); g.fill();
    g.save(); g.clip(); const cg = gfill(g, HX - 100, HY - 140, HX + 100, HY - 50, [[0, shade(C.cap, 0.32)], [0.5, C.cap], [1, shade(C.cap, -0.35)]]); g.fillStyle = cg; g.fillRect(HX - 120, HY - 150, 240, 120); g.restore();
    g.strokeStyle = INK; g.lineWidth = 14; g.lineJoin = 'round'; g.beginPath(); g.moveTo(HX - 110, HY - 46); g.quadraticCurveTo(HX - 96, HY - 142, HX + 12, HY - 130); g.quadraticCurveTo(HX + 96, HY - 124, HX + 108, HY - 48); g.stroke();
    // brim
    g.fillStyle = shade(C.cap, -0.2); g.strokeStyle = INK; g.lineWidth = 13;
    g.beginPath(); g.moveTo(HX - 108, HY - 50); g.quadraticCurveTo(HX - 156, HY - 36, HX - 164, HY - 18); g.quadraticCurveTo(HX - 96, HY - 40, HX - 20, HY - 46); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c9342c'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(HX + 4, HY - 130, 10, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 5; g.beginPath(); g.moveTo(HX - 62, HY - 100); g.quadraticCurveTo(HX - 4, HY - 116, HX + 54, HY - 100); g.stroke();
  } else if (who === 'scrapper') { // hard hat + headlamp
    g.fillStyle = INK; g.beginPath(); g.arc(HX, HY - 30, 120, Math.PI, 0); g.closePath(); g.fill(); rr(g, HX - 132, HY - 54, 264, 34, 12); g.fill();
    g.beginPath(); g.arc(HX, HY - 30, 112, Math.PI, 0); g.closePath(); g.fillStyle = gfill(g, HX - 110, HY - 140, HX + 110, HY - 30, [[0, shade(C.cap, 0.36)], [0.5, C.cap], [1, shade(C.cap, -0.32)]]); g.fill();
    g.fillStyle = shade(C.cap, -0.1); rr(g, HX - 124, HY - 44, 248, 22, 10); g.fill();
    g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.arc(HX, HY - 30, 112, Math.PI, 0); g.closePath(); g.stroke(); rr(g, HX - 124, HY - 44, 248, 22, 10); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 6; g.beginPath(); g.arc(HX, HY - 30, 98, Math.PI * 1.12, Math.PI * 1.38); g.stroke();
    // ridge
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 6; g.beginPath(); g.moveTo(HX, HY - 140); g.lineTo(HX, HY - 48); g.stroke();
    // lamp
    g.fillStyle = '#2e3442'; g.strokeStyle = INK; g.lineWidth = 10; rr(g, HX - 34, HY - 124, 68, 34, 12); g.fill(); g.stroke();
    const gr = g.createRadialGradient(HX, HY - 106, 2, HX, HY - 106, 40); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.4, 'rgba(255,240,160,0.8)'); gr.addColorStop(1, 'rgba(255,230,120,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(HX, HY - 106, 40, 0, 7); g.fill();
    g.strokeStyle = 'rgba(20,16,28,0.32)'; g.lineWidth = 6; g.beginPath(); g.moveTo(HX - 82, HY + 14); g.lineTo(HX - 64, HY + 26); g.stroke(); g.beginPath(); g.moveTo(HX + 78, HY + 44); g.lineTo(HX + 62, HY + 54); g.stroke();
  } else if (who === 'worker') { // hard hat teal + goggles on the brim
    g.fillStyle = INK; g.beginPath(); g.arc(HX, HY - 32, 118, Math.PI, 0); g.closePath(); g.fill(); rr(g, HX - 134, HY - 58, 268, 34, 12); g.fill();
    g.beginPath(); g.arc(HX, HY - 32, 110, Math.PI, 0); g.closePath(); g.fillStyle = gfill(g, HX - 108, HY - 142, HX + 108, HY - 32, [[0, shade(C.cap, 0.38)], [0.5, C.cap], [1, shade(C.cap, -0.32)]]); g.fill();
    g.fillStyle = shade(C.cap, -0.1); rr(g, HX - 126, HY - 48, 252, 22, 10); g.fill();
    g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.arc(HX, HY - 32, 110, Math.PI, 0); g.closePath(); g.stroke(); rr(g, HX - 126, HY - 48, 252, 22, 10); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 6; g.beginPath(); g.arc(HX, HY - 32, 96, Math.PI * 1.12, Math.PI * 1.38); g.stroke();
    g.fillStyle = '#e6e2d8'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(HX - 74, HY - 100, 64, 34, 14); g.fill(); g.stroke(); g.beginPath(); g.roundRect(HX + 10, HY - 100, 64, 34, 14); g.fill(); g.stroke();
    g.fillStyle = '#2a6fd6'; g.beginPath(); g.roundRect(HX - 64, HY - 93, 44, 20, 8); g.fill(); g.beginPath(); g.roundRect(HX + 20, HY - 93, 44, 20, 8); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.roundRect(HX - 58, HY - 90, 14, 5, 3); g.fill(); g.beginPath(); g.roundRect(HX + 26, HY - 90, 14, 5, 3); g.fill();
  } else if (who === 'boss') { // slick hair + tiny gold crown
    g.fillStyle = INK; g.beginPath(); g.moveTo(HX - 112, HY - 36); g.quadraticCurveTo(HX - 94, HY - 140, HX + 10, HY - 126); g.quadraticCurveTo(HX + 96, HY - 118, HX + 112, HY - 38); g.quadraticCurveTo(HX, HY - 80, HX - 112, HY - 36); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(HX - 104, HY - 42); g.quadraticCurveTo(HX - 86, HY - 132, HX + 10, HY - 118); g.quadraticCurveTo(HX + 90, HY - 112, HX + 104, HY - 44); g.quadraticCurveTo(HX, HY - 80, HX - 104, HY - 42); g.closePath();
    g.fillStyle = gfill(g, HX - 100, HY - 130, HX + 100, HY - 50, [[0, shade(C.cap, 0.45)], [0.45, C.cap], [1, shade(C.cap, -0.3)]]); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 6; g.beginPath(); g.moveTo(HX - 76, HY - 82); g.quadraticCurveTo(HX - 40, HY - 108, HX + 10, HY - 102); g.stroke();
    g.fillStyle = '#ffe27a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(HX - 34, HY - 122); g.lineTo(HX - 26, HY - 154); g.lineTo(HX - 6, HY - 132); g.lineTo(HX + 12, HY - 160); g.lineTo(HX + 30, HY - 130); g.lineTo(HX + 50, HY - 150); g.lineTo(HX + 52, HY - 116); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.65)'; g.beginPath(); g.arc(HX + 9, HY - 142, 4, 0, 7); g.fill();
  } else if (who === 'accountant') { // Служба учёта peaked cap + red band + gold badge
    g.fillStyle = INK; g.beginPath(); g.moveTo(HX - 120, HY - 48); g.quadraticCurveTo(HX - 104, HY - 154, HX + 8, HY - 142); g.quadraticCurveTo(HX + 106, HY - 134, HX + 120, HY - 48); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(HX - 112, HY - 52); g.quadraticCurveTo(HX - 96, HY - 146, HX + 8, HY - 134); g.quadraticCurveTo(HX + 98, HY - 126, HX + 112, HY - 52); g.closePath();
    g.fillStyle = gfill(g, HX - 110, HY - 140, HX + 110, HY - 50, [[0, shade(C.cap, 0.34)], [0.5, C.cap], [1, shade(C.cap, -0.34)]]); g.fill();
    // band + visor
    g.fillStyle = '#1d1a22'; g.strokeStyle = INK; g.lineWidth = 12;
    g.beginPath(); g.moveTo(HX - 118, HY - 52); g.quadraticCurveTo(HX - 20, HY - 22, HX + 122, HY - 52); g.quadraticCurveTo(HX + 40, HY - 72, HX - 118, HY - 52); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#8f1d28'; g.lineWidth = 12; g.lineJoin = 'round'; g.beginPath(); g.moveTo(HX - 110, HY - 52); g.quadraticCurveTo(HX - 96, HY - 146, HX + 8, HY - 134); g.quadraticCurveTo(HX + 98, HY - 126, HX + 112, HY - 52); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 5; g.beginPath(); g.moveTo(HX - 70, HY - 116); g.quadraticCurveTo(HX - 24, HY - 142, HX + 24, HY - 134); g.stroke();
    g.fillStyle = '#ffd45c'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(HX, HY - 106, 15, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(HX - 4, HY - 110, 4, 0, 7); g.fill();
  }
  // ---- custom hair / glasses / moustache / veil for the «Четыре года» cast ----
  if (C.hair) {
    const hc = C.hairCol || '#3a2c22';
    g.save();
    if (C.veil) {
      // translucent lace veil draped behind the bun and over the shoulders
      g.fillStyle = 'rgba(255,252,246,0.58)'; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(352, 150); g.quadraticCurveTo(300, 300, 250, 470); g.quadraticCurveTo(330, 500, 368, 450); g.quadraticCurveTo(352, 300, 400, 140); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(548, 150); g.quadraticCurveTo(600, 300, 650, 470); g.quadraticCurveTo(570, 500, 532, 450); g.quadraticCurveTo(548, 300, 500, 140); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.86)'; for (let i = 0; i < 14; i++) { const yy = 190 + i * 20, lx = 352 - i * 6.2, rx = 548 + i * 6.2; g.beginPath(); g.arc(lx, yy, 5.5, 0, 7); g.fill(); g.beginPath(); g.arc(rx, yy, 5.5, 0, 7); g.fill(); }
    }
    if (C.hair === 'bald') {
      // grey side tufts + moustache
      for (const s of [-1, 1]) { g.fillStyle = hc; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.ellipse(450 + s * 102, 196, 26, 46, s * 0.16, 0, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 5; g.beginPath(); g.arc(450 + s * 100, 194, 16, -1.2, 0.6); g.stroke(); }
      if (C.mustache) {
        for (const s of [-1, 1]) {
          g.fillStyle = hc; g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(450 + s * 4, 254); g.quadraticCurveTo(450 + s * 44, 246, 450 + s * 74, 278); g.quadraticCurveTo(450 + s * 44, 292, 450 + s * 18, 276); g.quadraticCurveTo(450 + s * 8, 272, 450 + s * 4, 270); g.closePath(); g.fill(); g.stroke();
          g.strokeStyle = 'rgba(255,255,255,0.42)'; g.lineWidth = 4; g.beginPath(); g.moveTo(450 + s * 18, 258); g.quadraticCurveTo(450 + s * 42, 256, 450 + s * 58, 270); g.stroke();
        }
      }
    } else {
      // hair cap: soft sculpted silhouette, lit highlight and combed strands
      const cap = () => { g.beginPath(); g.moveTo(338, 198); g.bezierCurveTo(332, 112, 392, 86, 450, 86); g.bezierCurveTo(512, 86, 570, 112, 562, 198); g.bezierCurveTo(544, 166, 512, 152, 480, 160); g.quadraticCurveTo(450, 138, 420, 160); g.bezierCurveTo(388, 152, 356, 166, 338, 198); g.closePath(); };
      g.fillStyle = INK; g.save(); g.translate(450, 150); g.scale(1.045, 1.055); g.translate(-450, -150); cap(); g.fill(); g.restore();
      cap(); g.fillStyle = gfill(g, 360, 90, 550, 190, [[0, shade(hc, 0.34)], [0.45, hc], [1, shade(hc, -0.32)]]); g.fill();
      g.save(); cap(); g.clip();
      g.strokeStyle = 'rgba(255,255,255,0.30)'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(374, 132); g.quadraticCurveTo(420, 100, 478, 104); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(368 + i * 30, 108 + (i % 2) * 7); g.quadraticCurveTo(380 + i * 30, 132, 374 + i * 30, 160); g.stroke(); }
      g.restore();
      if (C.hair === 'messy') {
        // playful tufts + cowlick
        for (const [x, y, dx, dy] of [[372, 112, -30, -26], [428, 92, -12, -38], [492, 94, 18, -34], [540, 122, 34, -22]]) {
          g.fillStyle = hc; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(x - 22, y + 20); g.quadraticCurveTo(x + dx * 0.3, y + dy, x + dx, y + dy); g.quadraticCurveTo(x + dx * 0.4, y + 10, x + 24, y + 24); g.closePath(); g.fill(); g.stroke();
        }
      }
      if (C.hair === 'bun') {
        // bun on top (above the head contour)
        g.fillStyle = INK; g.beginPath(); g.ellipse(450, 84, 46, 40, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(450, 84, 38, 32, 0, 0, 7); g.fillStyle = gfill(g, 420, 56, 480, 112, [[0, shade(hc, 0.38)], [0.5, hc], [1, shade(hc, -0.34)]]); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 6; g.beginPath(); g.arc(450, 84, 24, Math.PI * 1.05, Math.PI * 1.5); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 4; g.beginPath(); g.arc(450, 84, 12, 0.4, 2.4); g.stroke();
        // hair band
        g.fillStyle = C.bride ? '#f2ead8' : shade(hc, 0.2); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(450, 106, 50, 13, 0, 0, 7); g.fill(); g.stroke();
        if (C.bride) { g.fillStyle = '#fff6c8'; g.strokeStyle = INK; g.lineWidth = 4; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(450 + i * 20, 96 - Math.abs(i) * -2, 8, 0, 7); g.fill(); g.stroke(); } }
      }
      if (C.hair === 'pigtails') {
        // two little side ponytails with ribbon bows
        for (const s of [-1, 1]) {
          g.fillStyle = INK; g.beginPath(); g.ellipse(450 + s * 132, 196, 44, 56, s * 0.35, 0, 7); g.fill();
          g.beginPath(); g.ellipse(450 + s * 132, 196, 36, 48, s * 0.35, 0, 7); g.fillStyle = gfill(g, 450 + s * 132 - 30, 160, 450 + s * 132 + 30, 244, [[0, shade(hc, 0.34)], [0.5, hc], [1, shade(hc, -0.32)]]); g.fill();
          g.strokeStyle = 'rgba(255,255,255,0.32)'; g.lineWidth = 5; g.beginPath(); g.arc(450 + s * 132, 196, 20, -2.2, -0.4); g.stroke();
          // ribbon
          g.fillStyle = '#e85a7a'; g.strokeStyle = INK; g.lineWidth = 7;
          g.beginPath(); g.moveTo(450 + s * 104, 158); g.lineTo(450 + s * 80, 136); g.lineTo(450 + s * 78, 168); g.closePath(); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(450 + s * 104, 158); g.lineTo(450 + s * 124, 130); g.lineTo(450 + s * 130, 164); g.closePath(); g.fill(); g.stroke();
          g.beginPath(); g.arc(450 + s * 105, 158, 10, 0, 7); g.fill(); g.stroke();
        }
      }
    }
    if (C.glasses) {
      g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round';
      for (const s of [-1, 1]) {
        g.fillStyle = 'rgba(200,235,255,0.22)'; g.beginPath(); g.roundRect(450 + s * 49 - 39, 222 - 32, 78, 64, 16); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 4; g.beginPath(); g.moveTo(450 + s * 49 - 22, 208); g.lineTo(450 + s * 49 - 6, 198); g.stroke(); g.strokeStyle = INK; g.lineWidth = 8;
        g.beginPath(); g.moveTo(450 + s * 49 + s * 39, 214); g.lineTo(450 + s * 102, 208); g.stroke();
      }
      g.beginPath(); g.moveTo(450 - 12, 214); g.quadraticCurveTo(450, 204, 450 + 12, 214); g.stroke();
    }
    if (C.stubble) {
      let sd = 4242; const sr = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < 54; i++) { const a = 0.25 + sr() * 2.6, rr2 = 84 + sr() * 14; g.fillStyle = `rgba(40,30,26,${0.16 + sr() * 0.16})`; g.beginPath(); g.arc(450 + Math.cos(a) * rr2, 250 + Math.sin(a) * rr2 * 0.72, 1.7 + sr() * 1.2, 0, 7); g.fill(); }
    }
    g.restore();
  }
  g.restore();

  // ---- tricorn hat (1776 officers / Washington / the spy) ----
  if (C.tricorn) {
    const hc = C.hatCol || '#1d1b24';
    g.save();
    g.lineJoin = 'round';
    const hat = () => { g.beginPath(); g.moveTo(300, 152); g.quadraticCurveTo(356, 52, 450, 46); g.quadraticCurveTo(544, 52, 600, 152); g.quadraticCurveTo(532, 190, 450, 174); g.quadraticCurveTo(368, 190, 300, 152); g.closePath(); };
    g.fillStyle = INK; g.save(); g.translate(450, 130); g.scale(1.035, 1.05); g.translate(-450, -130); hat(); g.fill(); g.restore();
    hat(); g.fillStyle = gfill(g, 330, 60, 570, 180, [[0, shade(hc, 0.38)], [0.45, hc], [1, shade(hc, -0.25)]]); g.fill();
    g.save(); hat(); g.clip();
    g.strokeStyle = 'rgba(255,255,255,0.20)'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(356, 126); g.quadraticCurveTo(392, 74, 448, 66); g.stroke();
    g.restore();
    // gold trim along the turned-up brim + cockade
    g.strokeStyle = '#e6bc5c'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(318, 152); g.quadraticCurveTo(372, 180, 450, 164); g.quadraticCurveTo(528, 180, 582, 152); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(318, 146); g.quadraticCurveTo(372, 174, 450, 158); g.quadraticCurveTo(528, 174, 582, 146); g.stroke();
    g.fillStyle = '#f4ecd8'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(450, 108, 17, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#c9342c'; g.beginPath(); g.arc(450, 108, 7, 0, 7); g.fill();
    g.restore();
  }
  // ---- prop in hands (drawn at the actual hand centre) ----
  if (holdProp) {
    const side = o.propSide || 'R';
    const H = side === 'R' ? HRp : HLp;
    const sc = (o.propScale || 1.0) * (o.propK === undefined ? 1 : o.propK);
    PROPS[o.prop](g, H, sc, o);
  }
  // cradle: the mother's supporting hands on top of the baby — one on the back (under the
  // torso, fingers curling up over the sweater), one at the feet (cupping the boots)
  if (cradle) {
    cradleHand(g, 258, 652, 0, 0.95);
    cradleHand(g, 450, 932, -Math.PI / 2, 0.70);
  }
  if (cradle) g.restore();
  g.restore();
  return { R: [HRp[0], HRp[1]], L: [HLp[0], HLp[1]] };
}
