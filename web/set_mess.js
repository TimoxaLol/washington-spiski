// SET — the officers' mess at night: a timber-framed tavern hall with a roaring stone fireplace on
// the left, plank ceiling with hanging lantern, a window onto the moonlit camp on the right,
// heavy oak table crowded with mugs, bottles, roast chicken, cards and the fake list, barrels & kegs.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, std, basic, gplane, meshPlane, blotch, speck, grp, box, cyl, sph, torus, cone, plane, STR, FONT } from './diorama.js';
import { paintPlanks, paintWood, paintPlaster, paintStone, paintCanvasCloth, paintList, paintWindowDusk } from './diorama.js';
import { candlestick, candelabra, lanternProp, mug, bottle, plate, barrel, crate, candle, flicker, chair, MAT } from './props1776.js';

function paintMessWall(g, w, h) {
  paintPlaster(g, w, h, { tint: [150, 124, 92], seed: 511 });
  blotch(g, w, h, 'rgba(60,36,16,A)', 512, 24, 160, 0.3);
  // dark timber frame: verticals, diagonal braces, top beam
  g.fillStyle = '#2e1c10';
  for (const x of [0, w * 0.34, w * 0.68]) g.fillRect(x - 14, 0, 28, h);
  g.fillRect(0, 0, w, 34); g.fillRect(0, h * 0.52, w, 22);
  g.strokeStyle = '#2e1c10'; g.lineWidth = 24; g.beginPath(); g.moveTo(0, h * 0.52); g.lineTo(w * 0.34, 40); g.moveTo(w, h * 0.52); g.lineTo(w * 0.68, 40); g.moveTo(w * 0.68, h * 0.52); g.lineTo(w, 40); g.stroke();
  speck(g, w, h, 516, 900, 0.05);
}
function paintMessWindow(g, w, h) {
  paintWindowDusk(g, w, h, { seed: 55, night: true, moonX: w * 0.7, moonY: h * 0.22 });
  // tents + campfires on the dark ground
  const r = rng(8811);
  for (const [fx, s, lit] of [[0.2, 34, true], [0.45, 26, false], [0.62, 40, true]]) {
    const x = w * fx, y = h * 0.86;
    g.fillStyle = lit ? '#c8aa7c' : '#8a8880'; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y - s * 1.1); g.lineTo(x + s, y); g.closePath(); g.fill();
    if (lit) { g.fillStyle = '#ffcf7a'; g.beginPath(); g.moveTo(x - s * 0.3, y); g.lineTo(x - s * 0.05, y - s * 0.6); g.lineTo(x + s * 0.15, y); g.closePath(); g.fill(); }
  }
  for (const fx of [0.33, 0.82]) { const x = w * fx, y = h * 0.88; const fg = g.createRadialGradient(x, y, 2, x, y, w * 0.12); fg.addColorStop(0, 'rgba(255,190,100,0.9)'); fg.addColorStop(0.4, 'rgba(255,130,60,0.35)'); fg.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = fg; g.fillRect(x - w * 0.14, y - w * 0.14, w * 0.28, w * 0.28); g.fillStyle = '#ffb24a'; g.beginPath(); g.moveTo(x - 7, y); g.quadraticCurveTo(x - 2, y - 16, x + 1, y - 24); g.quadraticCurveTo(x + 4, y - 12, x + 7, y); g.closePath(); g.fill(); }
}
function paintBricks(g, w, h) { paintStone(g, w, h, { tint: [118, 86, 72], brickW: 96, brickH: 44, seed: 661 }); }
function paintBarrelTop(g, w, h) { paintPlanks(g, w, h, { base: [82, 54, 32], rows: 5, seed: 711, nails: false }); }
function paintMessFloor(g, w, h) { paintPlanks(g, w, h, { base: [84, 62, 44], rows: 6, seed: 171 }); }

export function makeMess() {
  const g = grp(); const pipe = STR(0.028, 8);
  const XL = -5.0, XR = 5.0, ZB = -4.5, ZF = 4.0, CH = 3.35;
  // floor + ceiling
  const floor = plane(10.4, 9.2, canvasMat('w2messFloor', 512, 512, paintMessFloor, { roughness: 0.72, rx: 3, ry: 3, normalStrength: 2.0, env: 0.4 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -0.25); g.add(floor);
  const ceil = box(10.4, 0.12, 9.2, canvasMat('w2messCeil', 256, 256, (q, w, h) => paintWood(q, w, h, { base: [54, 38, 24], seed: 77 }), { roughness: 0.82, rx: 3, ry: 3 })); ceil.position.set(0, CH + 0.04, -0.25); g.add(ceil);
  const beamMat = canvasMat('w2messBeam', 512, 128, (q, w, h) => paintWood(q, w, h, { base: [62, 40, 22], seed: 87 }), { roughness: 0.72, rx: 2, ry: 1 });
  for (const zz of [-4.1, -2.4, -0.7, 1.0, 2.7]) { const b = box(10.3, 0.28, 0.24, beamMat); b.position.set(0, CH - 0.14, zz); g.add(b); }
  for (const xx of [-3.2, 0, 3.2]) { const b = box(0.22, 0.22, 8.9, beamMat); b.position.set(xx, CH - 0.36, -0.25); g.add(b); }

  // walls
  const wallMat = canvasMat('w2messWall', 512, 512, paintMessWall, { roughness: 0.92, normalStrength: 1.2, rx: 2, ry: 2 });
  const wainMat = canvasMat('w2messWain', 512, 256, (q, w, h) => { paintPlanks(q, w, h, { base: [78, 48, 28], rows: 4, seed: 67, nails: false }); q.strokeStyle = 'rgba(20,10,4,0.8)'; q.lineWidth = 6; for (let x = 0; x < w; x += w / 6) q.strokeRect(x + 6, 6, w / 6 - 12, h - 12); }, { roughness: 0.68, rx: 2, ry: 1 });
  const back = box(10.2, CH - 1.15, 0.14, wallMat); back.position.set(0, 1.15 + (CH - 1.15) / 2, ZB); g.add(back);
  const wains = box(10.2, 1.16, 0.16, wainMat); wains.position.set(0, 0.58, ZB + 0.02); g.add(wains);
  const dado = box(10.25, 0.1, 0.24, beamMat); dado.position.set(0, 1.2, ZB + 0.05); g.add(dado);
  for (const sx of [-1, 1]) {
    const up = box(0.14, CH - 1.15, ZF - ZB, wallMat); up.position.set(sx * (XR + 0.07), 1.15 + (CH - 1.15) / 2, (ZF + ZB) / 2); g.add(up);
    const lo = box(0.16, 1.16, ZF - ZB, wainMat); lo.position.set(sx * (XR + 0.02), 0.58, (ZF + ZB) / 2); g.add(lo);
    const dd = box(0.24, 0.1, ZF - ZB, beamMat); dd.position.set(sx * (XR - 0.02), 1.2, (ZF + ZB) / 2); g.add(dd);
  }

  // ---------------- stone fireplace (back-left) ----------------
  const FX = -2.25;
  const brickMat = canvasMat('w2messBrick', 512, 512, paintBricks, { roughness: 0.94, rx: 1, ry: 2, normalStrength: 2.2 });
  const breast = box(2.1, CH, 0.5, brickMat); breast.position.set(FX, CH / 2, ZB + 0.26); g.add(breast);
  // tapered shoulder + chimney
  const shoulder = box(1.55, 1.1, 0.46, brickMat); shoulder.position.set(FX, 2.35, ZB + 0.24); g.add(shoulder);
  // firebox opening (dark recess with glowing back)
  const openW = 1.18, openH = 1.05;
  const recess = box(openW, openH, 0.1, basic('#140b08')); recess.position.set(FX, 0.6, ZB + 0.5); g.add(recess);
  const hbC = (() => { const [c, q] = cvs(256, 256); const gr = q.createRadialGradient(128, 190, 10, 128, 170, 150); gr.addColorStop(0, 'rgba(255,226,150,1)'); gr.addColorStop(0.35, 'rgba(255,140,50,0.9)'); gr.addColorStop(0.7, 'rgba(140,40,12,0.6)'); gr.addColorStop(1, 'rgba(20,8,4,0)'); q.fillStyle = '#120a08'; q.fillRect(0, 0, 256, 256); q.fillStyle = gr; q.fillRect(0, 0, 256, 256); return c; })();
  const hearthGlow = gplane(openW * 0.96, openH * 0.94, hbC); hearthGlow.position.set(FX, 0.58, ZB + 0.44); g.add(hearthGlow);
  // stone arch frame around opening
  for (const [dx, dy, w, h] of [[-openW / 2 - 0.09, 0.6, 0.18, 1.2], [openW / 2 + 0.09, 0.6, 0.18, 1.2], [0, openH + 0.14, openW + 0.4, 0.22]]) { const st = box(w, h, 0.3, canvasMat('w2messStoneTrim', 256, 256, (q, ww, hh) => paintStone(q, ww, hh, { tint: [120, 112, 102], brickW: 70, brickH: 52, seed: 811 }), { roughness: 0.92, normalStrength: 2.0 })); st.position.set(FX + dx, dy, ZB + 0.56); g.add(st); }
  // mantel beam + stone hearth slab
  const mantel = box(2.4, 0.18, 0.5, beamMat); mantel.position.set(FX, 1.44, ZB + 0.62); g.add(mantel);
  const hearth = box(2.3, 0.12, 1.0, brickMat); hearth.position.set(FX, 0.06, ZB + 0.95); g.add(hearth);
  // logs + flames (absolute-time flicker in update)
  const logM = std('#3a2618', 0.86);
  for (let i = 0; i < 4; i++) { const lg = cyl(0.07, 0.085, 0.95, 8, logM); lg.rotation.z = Math.PI / 2 - 0.22 + i * 0.12; lg.rotation.y = -0.6 + i * 0.42; lg.position.set(FX + (i - 1.5) * 0.06, 0.2 + (i % 2) * 0.07, ZB + 0.86 + (i % 2) * 0.08); g.add(lg); }
  const fire = grp();
  const fcols = ['#ff7a22', '#ff9a2e', '#ffc24a', '#ffe89a'];
  for (let i = 0; i < 4; i++) { const f = cone(0.26 - i * 0.045, 0.9 - i * 0.14, 8, basic(fcols[i])); f.position.set((i - 1.5) * 0.12, 0.42 - i * 0.5 * 0.0, (i % 2) * 0.08); f.position.y = f.geometry.parameters.height / 2 + 0.14; fire.add(f); }
  fire.position.set(FX, 0.12, ZB + 0.82); g.add(fire);
  // embers
  const ember = sph(0.2, 12, 8, basic('#ff7a2a')); ember.scale.y = 0.4; ember.position.set(FX, 0.2, ZB + 0.9); g.add(ember);
  // mantel still life: candlesticks, tankards, plate, small keg
  g.add(candlestick(FX - 0.92, 1.53, ZB + 0.7, { h: 0.2 }).grp);
  const mantFlame = candlestick(FX + 0.94, 1.53, ZB + 0.7, { h: 0.24 }); g.add(mantFlame.grp);
  g.add((() => { const m = mug(FX - 0.5, 1.53, ZB + 0.74, { metal: true }); m.rotation.y = 0.3; return m; })());
  g.add((() => { const m = mug(FX + 0.42, 1.53, ZB + 0.74, { color: '#7a4a2a' }); m.rotation.y = -0.4; return m; })());
  g.add(plate(FX - 0.03, 1.53, ZB + 0.74, { scale: 0.75, food: 'bread' }));
  // fire tools leaning
  for (let i = 0; i < 2; i++) { const rod = cyl(0.016, 0.016, 1.1, 6, MAT.iron()); rod.position.set(FX + 1.05 + i * 0.1, 0.6, ZB + 0.72); rod.rotation.z = 0.12 - i * 0.05; g.add(rod); }
  // wall plaque above mantel (crossed swords + tankard shelf)
  const plaque = box(0.95, 0.28, 0.07, beamMat); plaque.position.set(FX, 2.45, ZB + 0.57); g.add(plaque);
  for (const sx of [-1, 1]) { const sw = box(0.045, 0.72, 0.02, std('#c4cad6', 0.28, 0.9)); sw.position.set(FX + sx * 0.16, 2.55, ZB + 0.62); sw.rotation.z = sx * 0.62; g.add(sw); const hl = sph(0.05, 8, 6, MAT.brass()); hl.position.set(FX - sx * 0.12, 2.28, ZB + 0.64); g.add(hl); }

  // ---------------- mullioned window (back-right) with night camp ----------------
  const WX = 2.5, WY = 2.2, WW = 1.55, WH = 1.55;
  const win = gplane(WW, WH, (() => { const [c, q] = cvs(384, 384); paintMessWindow(q, 384, 384); return c; })()); win.position.set(WX, WY, ZB + 0.085); g.add(win);
  for (const [dx, dy, w, h] of [[0, WH / 2 + 0.08, WW + 0.32, 0.16], [0, -WH / 2 - 0.08, WW + 0.32, 0.16], [-WW / 2 - 0.08, 0, 0.16, WH], [WW / 2 + 0.08, 0, 0.16, WH], [0, 0, 0.06, WH], [0, 0, WW, 0.06], [-WW * 0.25, 0, 0.05, WH], [WW * 0.25, 0, 0.05, WH]]) { const f = box(w, h, 0.12, beamMat); f.position.set(WX + dx, WY + dy, ZB + 0.13); g.add(f); }
  const sill = box(WW + 0.45, 0.09, 0.3, beamMat); sill.position.set(WX, WY - WH / 2 - 0.17, ZB + 0.22); g.add(sill);
  // shutters
  for (const sx of [-1, 1]) { const sh = box(0.44, WH + 0.1, 0.07, canvasMat('w2messShutter', 128, 256, (q, w, h) => paintPlanks(q, w, h, { base: [72, 48, 28], rows: 5, seed: 191, nails: false }), { roughness: 0.74 })); sh.position.set(WX + sx * (WW / 2 + 0.38), WY, ZB + 0.2); sh.rotation.y = -sx * 0.32; g.add(sh); const hg = box(0.03, 0.03, 0.03, MAT.iron()); hg.position.set(WX + sx * (WW / 2 + 0.2), WY, ZB + 0.24); g.add(hg); }

  // ---------------- right wall: bar shelves with bottles & tankards ----------------
  const barX = XR - 0.22;
  for (const yy of [1.35, 1.85, 2.35, 2.85]) { const sh = box(0.36, 0.06, 2.6, beamMat); sh.position.set(barX, yy, -1.6); g.add(sh); }
  const rr = rng(3131); const bcols = ['#2e5a36', '#5a341c', '#3a6a44', '#4a2a18', '#2a4e30', '#7a4a22'];
  for (let s = 0; s < 4; s++) {
    let z = -2.82; const by = [1.38, 1.88, 2.38, 2.88][s];
    while (z < -0.4) {
      if (rr() > 0.3) { const sc = 0.8 + rr() * 0.3; const b = grp(); const m = std(bcols[Math.floor(rr() * bcols.length)], 0.12, 0.2, { envMapIntensity: 1.2 }); const body = cyl(0.05 * sc, 0.056 * sc, 0.24 * sc, 10, m); body.position.y = 0.12 * sc; b.add(body); const nk = cyl(0.018 * sc, 0.028 * sc, 0.11 * sc, 8, m); nk.position.y = 0.29 * sc; b.add(nk); const crk = cyl(0.017 * sc, 0.02 * sc, 0.035 * sc, 6, std('#b89464', 0.9)); crk.position.y = 0.36 * sc; b.add(crk); if (rr() > 0.5) { const lb = box(0.06 * sc, 0.07 * sc, 0.004, std('#e8dcc0', 0.9)); lb.position.set(0, 0.13 * sc, 0.055 * sc); b.add(lb); } b.position.set(barX, by, z + 0.06); g.add(b); z += 0.2; }
      else { const m = mug(barX + 0.02, by, z + 0.08, { metal: true, r: 0.05, h: 0.13 }); m.rotation.y = Math.PI / 2; g.add(m); z += 0.24; }
    }
  }
  // bar counter below
  const counter = box(0.6, 0.1, 3.0, canvasMat('w2messBarTop', 256, 256, (q, w, h) => paintWood(q, w, h, { base: [84, 52, 28], seed: 207 }), { roughness: 0.42, env: 0.6 })); counter.position.set(barX - 0.1, 1.02, -1.55); g.add(counter);
  for (const zz of [-2.9, -1.55, -0.2]) { const leg = box(0.5, 1.0, 0.12, beamMat); leg.position.set(barX - 0.1, 0.5, zz); g.add(leg); }
  for (const zz of [-2.6, -1.9, -1.2, -0.5]) { const st = box(0.52, 0.42, 0.06, wainMat); st.position.set(barX - 0.1, 0.55, zz); g.add(st); }
  // kegs on the counter
  for (let i = 0; i < 2; i++) { const kg = barrel(barX - 0.15, 1.07, -0.75 - i * 0.5, { scale: 0.5 }); g.add(kg); }

  // ---------------- left wall: dartboard, coats, hanging tankards, bench ----------------
  const dart = grp(); const db = cyl(0.36, 0.36, 0.05, 20, std('#2e2014', 0.8)); db.rotation.z = Math.PI / 2; dart.add(db);
  for (let i = 0; i < 10; i++) { const seg = box(0.03, 0.32, 0.08, std(i % 2 ? '#e8dcc0' : '#1c1a18', 0.82)); seg.position.set(0.032, 0, 0); seg.rotation.x = i / 10 * Math.PI * 2; seg.geometry.translate(0, 0, 0.16); dart.add(seg); }
  const bull = cyl(0.05, 0.05, 0.06, 12, std('#b2322a', 0.7)); bull.rotation.z = Math.PI / 2; bull.position.x = 0.03; dart.add(bull);
  dart.position.set(XL + 0.12, 2.05, -1.2); g.add(dart);
  for (let i = 0; i < 3; i++) { const hk = box(0.08, 0.08, 0.5, beamMat); hk.position.set(XL + 0.12, 2.05, 0.2 + i * 0.6); g.add(hk); const m = mug(XL + 0.22, 1.55 + (i % 2) * 0.08, 0.2 + i * 0.6, { metal: true }); m.rotation.y = Math.PI / 2; g.add(m); }
  const bench = box(0.5, 0.07, 2.4, beamMat); bench.position.set(XL + 0.62, 0.48, -1.3); g.add(bench); for (const zz of [-2.3, -0.3]) { const lg = box(0.42, 0.46, 0.08, beamMat); lg.position.set(XL + 0.62, 0.23, zz); g.add(lg); }

  // ---------------- heavy oak table ----------------
  const TZ = -1.45, TY = 0.82; const oak = canvasMat('w2messOak', 512, 256, (q, w, h) => paintWood(q, w, h, { base: [78, 48, 26], seed: 311 }), { roughness: 0.5, rx: 2, ry: 1, normalStrength: 1.6, env: 0.55 });
  const top = box(5.9, 0.14, 1.22, oak); top.position.set(0, TY - 0.07, TZ); g.add(top);
  const apron = box(5.5, 0.22, 0.08, oak); apron.position.set(0, TY - 0.25, TZ + 0.53); g.add(apron);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const leg = box(0.2, TY - 0.12, 0.2, oak); leg.position.set(sx * 2.62, (TY - 0.12) / 2, TZ + sz * 0.46); g.add(leg); }
  const trestle = box(4.9, 0.1, 0.12, oak); trestle.position.set(0, 0.22, TZ); g.add(trestle);
  const topY = TY + 0.004;
  // table clutter: mugs, bottles, plates, chicken, cards, dice, candle, list
  const items = grp();
  [['-2.35', -0.18, 0], ['-1.72', 0.2, 1], ['-0.9', 0.24, 2], ['0.42', 0.26, 3], ['1.15', 0.12, 4], ['1.95', 0.24, 5], ['2.5', -0.12, 6]].forEach(([x, z, k]) => { const m = mug(parseFloat(x), topY, TZ + parseFloat(z), { metal: k % 2 === 0, color: k % 3 ? '#6a4a2c' : '#7a5a3a', r: 0.062, h: 0.15 }); m.rotation.y = -0.5 + k * 0.5; items.add(m); });
  items.add(bottle(-2.65, topY, TZ - 0.05, { scale: 1.0, color: 'green' }));
  items.add(bottle(-0.52, topY, TZ + 0.26, { scale: 1.1, color: 'brown', label: '#d8c088' }));
  items.add(bottle(1.62, topY, TZ + 0.28, { scale: 0.95, color: 'green', label: '#e0d4b0' }));
  items.add(bottle(2.72, topY, TZ - 0.26, { scale: 1.0, color: 'clear', clear: true, cork: true }));
  items.add(plate(-1.3, topY, TZ + 0.02, { food: 'chicken', scale: 1.15 }));
  items.add(plate(0.92, topY, TZ + 0.02, { food: 'bread', scale: 1.0 }));
  items.add(plate(2.15, topY, TZ - 0.1, { food: 'fruit', scale: 0.9 }));
  // scattered playing cards
  const cardC = (() => { const [c, q] = cvs(96, 136); q.fillStyle = '#f6f0e0'; q.fillRect(0, 0, 96, 136); q.strokeStyle = '#b2322a'; q.lineWidth = 5; q.strokeRect(6, 6, 84, 124); q.fillStyle = '#b2322a'; q.font = FONT(52, 900); q.textAlign = 'center'; q.fillText('A', 48, 84); q.fillText('♥', 48, 50); return c; })();
  const cardMat = new THREE.MeshStandardMaterial({ map: mkTex(cardC, { repeat: false }), roughness: 0.8, side: THREE.DoubleSide });
  for (const [x, z, ry] of [[-0.25, 0.22, 0.4], [-0.08, 0.3, -0.3], [0.08, 0.2, 1.1], [-0.18, 0.34, 2.2], [0.2, 0.33, -0.7]]) { const cd = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.185), cardMat); cd.rotation.x = -Math.PI / 2; cd.rotation.z = ry; cd.position.set(x, topY + 0.012, TZ + z); items.add(cd); }
  for (let i = 0; i < 2; i++) { const die = box(0.05, 0.05, 0.05, std('#f2ead8', 0.6)); die.position.set(-0.02 + i * 0.09, topY + 0.03, TZ + 0.44 - i * 0.05); die.rotation.y = 0.4 + i * 0.7; items.add(die); }
  // the fake list, slightly crumpled near officer2
  const listC = (() => { const [c, q] = cvs(256, 340); paintList(q, 256, 340); return c; })();
  const listP = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.48), new THREE.MeshStandardMaterial({ map: mkTex(listC, { repeat: false }), roughness: 0.86, side: THREE.DoubleSide })); listP.rotation.x = -Math.PI / 2; listP.rotation.z = -0.25; listP.position.set(-0.02, topY + 0.016, TZ - 0.16); items.add(listP);
  const plateC = candelabra(-2.95, topY, TZ - 0.2, 3, { h: 0.18 }); items.add(plateC.grp);
  const cs = candlestick(2.42, topY, TZ + 0.08, { h: 0.2 }); items.add(cs.grp);
  g.add(items);
  // stools around the table ends
  g.add(chair(-3.15, -1.85, 1.4)); g.add(chair(3.25, -1.7, -1.3));
  const st1 = cyl(0.2, 0.22, 0.06, 14, oak); st1.position.set(-2.9, 0.5, 0.25); g.add(st1); for (let i = 0; i < 3; i++) { const l = cyl(0.03, 0.035, 0.5, 6, oak); l.position.set(-2.9 + Math.cos(i * 2.1) * 0.14, 0.25, 0.25 + Math.sin(i * 2.1) * 0.14); g.add(l); }

  // ---------------- hanging lantern over the table ----------------
  const LZ = -1.25;
  const chain = cyl(0.02, 0.02, 0.62, 6, MAT.iron()); chain.position.set(0.35, CH - 0.3, LZ); g.add(chain);
  const hl = lanternProp(0.35, 2.2, LZ, { scale: 1.55 }); hl.grp.rotation.x = 0; g.add(hl.grp);
  // ceiling hook
  const hook = torus(0.05, 0.015, MAT.iron(), 6, 12); hook.position.set(0.35, CH - 0.66, LZ); g.add(hook);

  // ---------------- barrels, kegs, crates, hanging goods ----------------
  g.add(barrel(-4.25, 0, -3.85, { scale: 1.05 })); g.add(barrel(-3.55, 0, -3.95, { scale: 0.95 })); g.add(barrel(-4.05, 0, 1.9, { scale: 1.0 })); g.add(barrel(4.25, 0, -3.9, { scale: 1.05 })); g.add(barrel(4.45, 0, 1.65, { scale: 0.95 })); g.add(barrel(3.72, 0, 1.8, { scale: 0.82 }));
  g.add(crate(-4.0, 0, 0.8, 0.75, { ry: 0.2 })); g.add(crate(4.2, 0, 0.62, 0.8, { ry: -0.2 }));
  // onion/herb strings hanging from beams
  for (const [x, z, n] of [[-1.1, -2.4, 5], [2.2, -2.4, 4], [-3.4, -0.7, 4]]) {
    const s = cyl(0.008, 0.008, 0.45, 5, std('#b8a070', 0.9)); s.position.set(x, CH - 0.62, z); g.add(s);
    for (let i = 0; i < n; i++) { const o = sph(0.075, 8, 6, std(i % 2 ? '#c89a4a' : '#a8642c', 0.8)); o.position.set(x + Math.sin(i * 2.2) * 0.05, CH - 0.86 - i * 0.095, z + Math.cos(i * 1.7) * 0.05); o.scale.y = 1.15; g.add(o); }
  }
  // far bench along the back wall between fireplace and window
  const fbench = box(1.4, 0.07, 0.42, beamMat); fbench.position.set(0.25, 0.48, ZB + 0.55); g.add(fbench); for (const dx of [-0.55, 0.55]) { const lg = box(0.1, 0.46, 0.36, beamMat); lg.position.set(0.25 + dx, 0.23, ZB + 0.55); g.add(lg); }

  const fireFl = [...mantFlame.flame ? [mantFlame.flame] : []];
  // mantel left candlestick flame captured separately below
  const update = (sec) => {
    // fire flicker: absolute-time scaling of each flame cone + ember pulse
    fire.children.forEach((f, i) => { const k = 1 + 0.2 * Math.sin(sec * (8.4 + i * 1.9) + i * 1.7) + 0.1 * Math.sin(sec * (13.7 + i) + i); f.scale.set(1 + (k - 1) * 0.5, k, 1); f.rotation.z = 0.12 * Math.sin(sec * (6.3 + i) + i); });
    fire.scale.y = 1 + 0.06 * Math.sin(sec * 9.1);
    ember.material.color.setRGB(1, 0.46 + 0.08 * Math.sin(sec * 8.3), 0.18);
    flicker([cs.flame, ...plateC.flames, ...(mantFlame.flame ? [mantFlame.flame] : [])], sec, 0.15);
    hl.core.scale.setScalar(0.94 + 0.08 * Math.sin(sec * 6.7) + 0.04 * Math.sin(sec * 11.3)); hl.glow.material.opacity = 0.22 + 0.05 * Math.sin(sec * 5.3);
  };
  update(0);
  return { group: g, update };
}
