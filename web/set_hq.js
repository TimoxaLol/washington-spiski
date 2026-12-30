// SET — Washington's headquarters (1776): a rich, full room (timber floor, wainscot, dusk window,
// Thirteen Stars flag, wall map, shelves of books, globe, campaign chest, long carved table with
// candles, fake lists, hourglass, inkwell, spyglass, chandelier). Camera may roam the whole room.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, std, basic, gplane, meshPlane, blotch, speck, grp, box, cyl, sph, torus, cone, plane, STR, FONT } from './diorama.js';
import { paintPlanks, paintWood, paintCanvasCloth, paintPlaster, paintCarpet, paintFlagUS, paintPortrait, paintWindowDusk, paintMap, paintList, paintStone } from './diorama.js';
import { candlestick, candelabra, lanternProp, bookStack, hourglass, chair, candle, flicker, musket, MAT } from './props1776.js';

function paintGreenWall(g, w, h) { paintPlaster(g, w, h, { tint: [58, 76, 74], seed: 411 }); }
function paintPanels(g, w, h) {
  g.fillStyle = '#4a2e1a'; g.fillRect(0, 0, w, h);
  const r = rng(777), cols = 4, cw = w / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * cw + 14, y = 16, ww = cw - 28, hh = h - 32;
    g.fillStyle = `rgb(${Math.round(92 + r() * 18)},${Math.round(58 + r() * 12)},${Math.round(32 + r() * 8)})`; g.fillRect(x, y, ww, hh);
    g.strokeStyle = 'rgba(24,12,4,0.85)'; g.lineWidth = 7; g.strokeRect(x, y, ww, hh);
    g.strokeStyle = 'rgba(214,168,96,0.45)'; g.lineWidth = 3; g.strokeRect(x + 12, y + 12, ww - 24, hh - 24);
    for (let k = 0; k < 5; k++) { const yy = y + 20 + r() * (hh - 40); g.strokeStyle = `rgba(30,16,6,${0.14 + r() * 0.2})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 10, yy); g.bezierCurveTo(x + ww * 0.3, yy + 8, x + ww * 0.7, yy - 8, x + ww - 10, yy); g.stroke(); }
  }
}
function paintWindowLight(g, w, h) { paintWindowDusk(g, w, h, { seed: 33, night: false, moonX: w * 0.7, moonY: h * 0.2 }); }
function paintCurtain(g, w, h) {
  g.fillStyle = '#7a1e26'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) {
    const x = (i + 0.5) / 7 * w; const gr = g.createLinearGradient(x - w / 14, 0, x + w / 14, 0);
    gr.addColorStop(0, 'rgba(20,4,8,0.5)'); gr.addColorStop(0.45, 'rgba(210,90,86,0.28)'); gr.addColorStop(0.7, 'rgba(40,6,10,0.35)'); gr.addColorStop(1, 'rgba(20,4,8,0.5)');
    g.fillStyle = gr; g.fillRect(i * w / 7, 0, w / 7, h);
  }
  g.fillStyle = '#c9a24a'; g.fillRect(0, h - 26, w, 26); for (let x = 6; x < w; x += 16) { g.fillStyle = '#8a6a24'; g.fillRect(x, h - 12, 8, 28); }
}
function paintGlobe(g, w, h) {
  g.fillStyle = '#20456a'; g.fillRect(0, 0, w, h);
  const r = rng(9001);
  for (let i = 0; i < 16; i++) { const x = r() * w, y = 40 + r() * (h - 90); g.fillStyle = r() > 0.35 ? '#5c8a4a' : '#b89a54'; g.beginPath(); g.ellipse(x, y, 26 + r() * 48, 18 + r() * 36, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(240,220,170,0.3)'; g.lineWidth = 2; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
}
function paintHourglassPanel(g, w, h) {
  g.fillStyle = '#e8d8b0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a4a24'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#7a2a20'; g.font = FONT(40, 900); g.textAlign = 'center'; g.fillText('ВРЕМЯ', w / 2, 66);
  g.fillStyle = '#2a2018'; for (let i = 0; i < 5; i++) { g.fillRect(20, 100 + i * 28, w - 40 - (i % 2) * 30, 6); }
}

export function makeHQ() {
  const g = grp(); const pipe = STR(0.03, 8);
  // ---------------- shell ----------------
  const floorMat = canvasMat('w2hqFloor', 512, 512, (q, w, h) => paintPlanks(q, w, h, { base: [96, 62, 36], rows: 7, seed: 101 }), { roughness: 0.46, rx: 4, ry: 4, normalStrength: 1.9, env: 0.75 });
  const floor = plane(11.2, 10.2, floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0); g.add(floor);
  const rugC = (() => { const [c, q] = cvs(512, 360); paintCarpet(q, 512, 360, { a: [88, 28, 34], b: [24, 30, 60], c: [198, 156, 86], seed: 71 }); return c; })();
  const rug = meshPlane(5.6, 3.6, rugC, { rough: 0.96 }); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.014, -0.9); g.add(rug);

  const wallMat = canvasMat('w2hqWall', 512, 512, paintGreenWall, { roughness: 0.9, normalStrength: 1.1, rx: 2, ry: 1 });
  const panelMat = canvasMat('w2hqPanel', 512, 256, paintPanels, { roughness: 0.55, normalStrength: 1.6, rx: 3, ry: 1 });
  const beamMat = canvasMat('w2hqBeam', 512, 128, (q, w, h) => paintWood(q, w, h, { base: [58, 36, 20], seed: 57 }), { roughness: 0.7, rx: 2, ry: 1 });
  const ZB = -4.6, ZF = 4.4, XL = -5.2, XR = 5.2, CH = 3.75;
  // back wall
  const back = box(10.9, CH - 1.15, 0.14, wallMat); back.position.set(0, 1.15 + (CH - 1.15) / 2, ZB); g.add(back);
  const wains = box(10.9, 1.16, 0.16, panelMat); wains.position.set(0, 0.58, ZB + 0.02); g.add(wains);
  const dado = box(10.95, 0.1, 0.22, beamMat); dado.position.set(0, 1.19, ZB + 0.04); g.add(dado);
  const cornice = box(10.95, 0.22, 0.3, beamMat); cornice.position.set(0, CH - 0.1, ZB + 0.08); g.add(cornice);
  // side walls (facing inward)
  for (const sx of [-1, 1]) {
    const up = box(0.14, CH - 1.15, ZF - ZB, wallMat); up.position.set(sx * (XR + 0.07), 1.15 + (CH - 1.15) / 2, (ZF + ZB) / 2); g.add(up);
    const lo = box(0.16, 1.16, ZF - ZB, panelMat); lo.position.set(sx * (XR + 0.02), 0.58, (ZF + ZB) / 2); g.add(lo);
    const dd = box(0.22, 0.1, ZF - ZB, beamMat); dd.position.set(sx * (XR - 0.02), 1.19, (ZF + ZB) / 2); g.add(dd);
    const cc = box(0.3, 0.22, ZF - ZB, beamMat); cc.position.set(sx * (XR - 0.08), CH - 0.1, (ZF + ZB) / 2); g.add(cc);
    // pilasters on back wall corners
    const pil = box(0.26, CH, 0.26, beamMat); pil.position.set(sx * (XR - 0.05), CH / 2, ZB + 0.12); g.add(pil);
  }
  // ceiling + beams
  const ceil = box(11.2, 0.12, 9.6, canvasMat('w2hqCeil', 256, 256, (q, w, h) => paintWood(q, w, h, { base: [52, 34, 20], seed: 61 }), { roughness: 0.8, rx: 3, ry: 3 })); ceil.position.set(0, CH + 0.04, -0.1); g.add(ceil);
  for (const zz of [-4.0, -2.3, -0.6, 1.1, 2.8]) { const b = box(10.8, 0.26, 0.22, beamMat); b.position.set(0, CH - 0.12, zz); g.add(b); }
  for (const xx of [-2.6, 2.6]) { const b = box(0.2, 0.22, 9.2, beamMat); b.position.set(xx, CH - 0.3, -0.1); g.add(b); }

  // ---------------- window (back-right) with dusk view, frame, mullions, curtains ----------------
  const WX = 2.95, WY = 2.28, WW = 1.72, WH = 2.12;
  const win = gplane(WW, WH, (() => { const [c, q] = cvs(384, 512); paintWindowLight(q, 384, 512); return c; })());
  win.position.set(WX, WY, ZB + 0.085); g.add(win);
  const frameM = beamMat;
  for (const [dx, dy, w, h] of [[0, WH / 2 + 0.07, WW + 0.3, 0.14], [0, -WH / 2 - 0.07, WW + 0.3, 0.14], [-WW / 2 - 0.07, 0, 0.14, WH], [WW / 2 + 0.07, 0, 0.14, WH], [0, 0, 0.06, WH], [0, 0.45, WW, 0.055], [0, -0.35, WW, 0.055], [-WW * 0.25, 0, 0.05, WH], [WW * 0.25, 0, 0.05, WH]]) {
    const f = box(w, h, 0.1, frameM); f.position.set(WX + dx, WY + dy, ZB + 0.13); g.add(f);
  }
  const sill = box(WW + 0.5, 0.09, 0.32, frameM); sill.position.set(WX, WY - WH / 2 - 0.15, ZB + 0.22); g.add(sill);
  const curtC = (() => { const [c, q] = cvs(128, 512); paintCurtain(q, 128, 512); return c; })();
  for (const sx of [-1, 1]) { const cur = meshPlane(0.52, 2.6, curtC, { rough: 0.88, side: THREE.DoubleSide }); cur.position.set(WX + sx * (WW / 2 + 0.3), WY + 0.02, ZB + 0.4); cur.rotation.y = -sx * 0.12; g.add(cur); }
  const pel = box(WW + 1.0, 0.3, 0.12, std('#7a1e26', 0.88)); pel.position.set(WX, WY + WH / 2 + 0.34, ZB + 0.4); g.add(pel);
  const rod = cyl(0.03, 0.03, WW + 1.3, 8, MAT.brass()); rod.rotation.z = Math.PI / 2; rod.position.set(WX, WY + WH / 2 + 0.22, ZB + 0.42); g.add(rod);
  for (const sx of [-1, 1]) { const fin = sph(0.06, 10, 8, MAT.brass()); fin.position.set(WX + sx * (WW / 2 + 0.68), WY + WH / 2 + 0.22, ZB + 0.42); g.add(fin); }

  // ---------------- Thirteen Stars flag (back-left) on a pole ----------------
  const flagC = (() => { const [c, q] = cvs(560, 400); paintFlagUS(q, 560, 400); return c; })();
  const flagMat = new THREE.MeshStandardMaterial({ map: mkTex(flagC, { repeat: false }), roughness: 0.86, side: THREE.DoubleSide, transparent: true, alphaTest: 0.3 });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 1.54), flagMat); flag.position.set(-1.45, 2.34, ZB + 0.14); flag.rotation.z = 0.012; flag.castShadow = true; g.add(flag);
  const fpole = cyl(0.035, 0.035, 2.6, 8, beamMat); fpole.rotation.z = Math.PI / 2; fpole.position.set(-1.45, 3.17, ZB + 0.14); g.add(fpole);
  for (const sx of [-1, 1]) { const fin = sph(0.075, 10, 8, MAT.brass()); fin.position.set(-1.45 + sx * 1.33, 3.17, ZB + 0.14); g.add(fin); }
  // crossed sabers under the flag
  for (const sx of [-1, 1]) { const sab = box(0.05, 1.0, 0.02, std('#c8ccd8', 0.24, 0.92)); sab.position.set(-1.45, 1.98, ZB + 0.15); sab.rotation.z = sx * 0.72; g.add(sab); const hilt = sph(0.07, 8, 6, MAT.brass()); hilt.position.set(-1.45 - sx * 0.34, 1.72, ZB + 0.17); g.add(hilt); }

  // ---------------- wall map (centre) & portrait (left) ----------------
  const bigMapC = (() => { const [c, q] = cvs(768, 512); paintMap(q, 768, 512, { seed: 903, title: 'ТЕАТР ВОЙНЫ · 1776', labels: true, paper: '#dfc898' }); return c; })();
  const bmap = meshPlane(1.75, 1.15, bigMapC, { rough: 0.84 }); bmap.position.set(0.72, 2.32, ZB + 0.1); g.add(bmap);
  for (const [dx, dy, w, h] of [[0, 0.62, 1.95, 0.1], [0, -0.62, 1.95, 0.1], [-0.93, 0, 0.1, 1.28], [0.93, 0, 0.1, 1.28]]) { const f = box(w, h, 0.09, beamMat); f.position.set(0.72 + dx, 2.32 + dy, ZB + 0.13); g.add(f); }
  const portC = (() => { const [c, q] = cvs(256, 320); paintPortrait(q, 256, 320, { kind: 'washington' }); return c; })();
  const port = meshPlane(1.05, 1.32, portC, { rough: 0.6 }); port.position.set(-3.72, 2.3, ZB + 0.1); g.add(port);
  const gilt = std('#c9a24a', 0.34, 0.85);
  for (const [dx, dy, w, h] of [[0, 0.7, 1.28, 0.12], [0, -0.7, 1.28, 0.12], [-0.58, 0, 0.12, 1.52], [0.58, 0, 0.12, 1.52]]) { const f = box(w, h, 0.12, gilt); f.position.set(-3.72 + dx, 2.3 + dy, ZB + 0.14); g.add(f); }
  const plaque = box(0.62, 0.16, 0.05, gilt); plaque.position.set(-3.72, 1.42, ZB + 0.14); g.add(plaque);

  // ---------------- bookshelf on the LEFT wall ----------------
  const shelf = grp(); const shWood = canvasMat('w2hqShelf', 256, 256, (q, w, h) => paintWood(q, w, h, { base: [70, 44, 24], seed: 117 }), { roughness: 0.62 });
  const shX = XL + 0.24;
  for (const zz of [-3.4, -0.6]) { const side = box(0.46, 2.55, 0.08, shWood); side.position.set(shX + 0.48, 1.3, zz); shelf.add(side); }
  for (const yy of [0.08, 0.68, 1.28, 1.88, 2.5]) { const bd = box(0.46, 0.07, 2.88, shWood); bd.position.set(shX + 0.48, yy, -2.0); shelf.add(bd); }
  const backP = box(0.04, 2.5, 2.8, shWood); backP.position.set(shX, 1.3, -2.0); shelf.add(backP);
  const rb = rng(2244), bookCols = ['#6a2626', '#22405c', '#33583a', '#7c5a24', '#4c2c58', '#8c3a28', '#2c3a5a', '#56522e', '#8a6a3a'];
  for (let s = 0; s < 4; s++) {
    let z = -3.32; const baseY = [0.12, 0.72, 1.32, 1.92][s];
    while (z < -0.82) {
      const th = 0.045 + rb() * 0.06, bh = 0.34 + rb() * 0.2, bd = 0.26 + rb() * 0.08;
      const b = box(0.3, bh, th, std(bookCols[Math.floor(rb() * bookCols.length)], 0.74)); b.position.set(shX + 0.46 + (rb() - 0.5) * 0.05, baseY + bh / 2, z + th / 2); shelf.add(b);
      const band = box(0.31, 0.035, th + 0.006, std('#c9a24a', 0.4, 0.7)); band.position.set(b.position.x, baseY + bh * 0.78, z + th / 2); shelf.add(band);
      z += th + 0.008;
    }
  }
  g.add(shelf);

  // ---------------- right wall: coat rack, saber, framed orders, small window mirror ----------------
  const rack = box(0.1, 0.16, 2.4, beamMat); rack.position.set(XR - 0.12, 2.05, -1.6); g.add(rack);
  const coatM = std('#2f4f86', 0.86);
  const coat = grp();
  const bodyC = box(0.22, 1.25, 0.62, coatM, 0.02); bodyC.position.y = -0.62; coat.add(bodyC);
  for (const sz of [-1, 1]) { const sl = box(0.17, 1.0, 0.2, coatM); sl.position.set(0, -0.48, sz * 0.4); sl.rotation.x = sz * 0.16; coat.add(sl); const cuff = box(0.19, 0.12, 0.22, std('#e8dcc0', 0.8)); cuff.position.set(0, -0.94, sz * 0.47); cuff.rotation.x = sz * 0.16; coat.add(cuff); }
  const collar = box(0.24, 0.16, 0.5, std('#22396a', 0.86)); collar.position.y = 0.03; coat.add(collar);
  for (let i = 0; i < 4; i++) { const bt = sph(0.028, 6, 5, MAT.brass()); bt.position.set(-0.12, -0.22 - i * 0.24, 0); coat.add(bt); }
  coat.position.set(XR - 0.2, 2.0, -1.1); g.add(coat);
  const tri = grp(); const tb = cyl(0.34, 0.34, 0.02, 16, std('#1b1b24', 0.8)); tb.scale.set(1, 1, 0.72); tri.add(tb); const tbr = box(0.7, 0.07, 0.34, std('#1b1b24', 0.8)); tbr.position.y = 0.02; tri.add(tbr); const tc = sph(0.06, 8, 6, std('#e8dcc0', 0.8)); tc.position.y = 0.05; tri.add(tc);
  tri.position.set(XR - 0.2, 2.08, -1.72); tri.rotation.z = 0.2; tri.rotation.y = Math.PI / 2; g.add(tri);
  for (let i = 0; i < 2; i++) { const mu = musket(XR - 0.28, 0.06, 0.6 + i * 0.24, { rz: -0.07 - i * 0.03, ry: 0 }); g.add(mu); }
  const ordFrame = (() => { const [c, q] = cvs(256, 340); paintHourglassPanel(q, 256, 340); return c; })();
  const board = meshPlane(0.9, 1.2, ordFrame, { rough: 0.86 }); board.rotation.y = -Math.PI / 2; board.position.set(XR - 0.1, 2.0, 1.1); g.add(board);
  for (const [dy, dz, w, h] of [[0.66, 0, 0.1, 1.42], [-0.66, 0, 0.1, 1.42], [0, 0.54, 0.12, 1.12], [0, -0.54, 0.12, 1.12]]) { const f = box(0.09, w, h, beamMat); f.position.set(XR - 0.13, 2.0 + dy, 1.1 + dz); g.add(f); }

  // ---------------- long carved table ----------------
  const table = grp(); const TZ = -1.5, TY = 0.82;
  const topMat = canvasMat('w2hqTable', 512, 256, (q, w, h) => paintWood(q, w, h, { base: [92, 52, 28], seed: 141 }), { roughness: 0.34, rx: 2, ry: 1, normalStrength: 1.4, env: 0.95 });
  const top = box(6.5, 0.11, 1.16, topMat); top.position.set(0, TY - 0.055, TZ); table.add(top);
  const edge = box(6.56, 0.05, 1.22, std('#3c2212', 0.4, 0.05, { envMapIntensity: 0.8 })); edge.position.set(0, TY - 0.115, TZ); table.add(edge);
  const apron = box(6.1, 0.24, 0.07, topMat); apron.position.set(0, TY - 0.24, TZ + 0.5); table.add(apron);
  for (const dx of [-1.9, -0.65, 0.65, 1.9]) { const inl = box(0.95, 0.13, 0.03, std('#b98a52', 0.45, 0.1)); inl.position.set(dx, TY - 0.24, TZ + 0.54); table.add(inl); const kn = box(0.12, 0.12, 0.04, MAT.brass()); kn.position.set(dx, TY - 0.24, TZ + 0.555); table.add(kn); }
  for (const sx of [-1, 1]) {
    const leg = grp();
    const upper = box(0.17, 0.3, 0.17, topMat); upper.position.y = TY - 0.29; leg.add(upper);
    const bulb = sph(0.125, 12, 10, topMat); bulb.position.y = TY - 0.5; bulb.scale.y = 0.9; leg.add(bulb);
    const lower = box(0.13, 0.3, 0.13, topMat); lower.position.y = TY - 0.7; leg.add(lower);
    const foot = cyl(0.11, 0.14, 0.06, 10, topMat); foot.position.y = 0.03; leg.add(foot);
    leg.position.set(sx * 2.95, 0, TZ); table.add(leg);
    // decorative stretcher along the back legs
  }
  g.add(table);

  // ---------------- table-top still life ----------------
  const topY = TY + 0.006;
  // unfurled campaign map
  const mapC = (() => { const [c, q] = cvs(640, 430); paintMap(q, 640, 430, { seed: 711, title: 'КАРТА КОЛОНИЙ', paper: '#e9d8ac' }); return c; })();
  const mapP = meshPlane(1.5, 1.0, mapC, { rough: 0.82 }); mapP.rotation.x = -Math.PI / 2; mapP.rotation.z = 0.1; mapP.position.set(-1.85, topY, TZ - 0.02); g.add(mapP);
  // rolled maps at the left end
  for (let i = 0; i < 3; i++) { const roll = cyl(0.045, 0.045, 0.72, 10, std('#e2d2aa', 0.86)); roll.rotation.z = Math.PI / 2; roll.rotation.y = 0.12 * i; roll.position.set(-2.75, topY + 0.05 + i * 0.085, TZ - 0.16 + i * 0.03); g.add(roll); const tie = torus(0.05, 0.012, std('#8a2a22', 0.8), 6, 12); tie.rotation.y = Math.PI / 2; tie.position.copy(roll.position); g.add(tie); }
  // the fake lists: a fan of sheets + neat stack
  const listC = (() => { const [c, q] = cvs(256, 340); paintList(q, 256, 340); return c; })();
  const listMat = new THREE.MeshStandardMaterial({ map: mkTex(listC, { repeat: false }), roughness: 0.86, side: THREE.DoubleSide });
  const plainC = (() => { const [c, q] = cvs(256, 340); q.fillStyle = '#f6efd8'; q.fillRect(0, 0, 256, 340); q.strokeStyle = 'rgba(70,50,30,0.55)'; q.lineWidth = 4; for (let i = 0; i < 11; i++) { q.beginPath(); q.moveTo(26, 46 + i * 24); q.lineTo(i % 3 === 0 ? 190 : 228, 46 + i * 24); q.stroke(); } q.strokeStyle = '#8a2a22'; q.lineWidth = 5; q.strokeRect(8, 8, 240, 324); return c; })();
  const plainMat = new THREE.MeshStandardMaterial({ map: mkTex(plainC, { repeat: false }), roughness: 0.88, side: THREE.DoubleSide });
  const lists = grp();
  for (const [x, z, ry, m, yy] of [[0.18, 0.02, 0.2, plainMat, 0.0], [0.36, -0.04, -0.12, listMat, 0.006], [0.52, 0.06, 0.3, plainMat, 0.0], [0.46, -0.14, -0.3, listMat, 0.012], [0.3, 0.02, 0.04, plainMat, 0.02]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.48), m); p.rotation.x = -Math.PI / 2; p.rotation.z = ry; p.position.set(x, topY + 0.01 + yy, TZ + z); p.receiveShadow = true; p.castShadow = true; lists.add(p);
  }
  // a scroll with red ribbon
  const scroll = cyl(0.035, 0.035, 0.5, 10, std('#f0e4c4', 0.86)); scroll.rotation.z = Math.PI / 2; scroll.rotation.y = -0.35; scroll.position.set(-0.62, topY + 0.036, TZ + 0.22); lists.add(scroll);
  const ribbon = torus(0.04, 0.012, std('#9a2428', 0.8), 6, 12); ribbon.rotation.y = Math.PI / 2; ribbon.position.set(-0.5, topY + 0.04, TZ + 0.17); lists.add(ribbon);
  g.add(lists);
  // inkwell + quill
  const ink = grp();
  const inkB = cyl(0.05, 0.062, 0.075, 14, std('#16161e', 0.18, 0.3, { envMapIntensity: 1.3 })); inkB.position.y = 0.038; ink.add(inkB);
  const inkR = torus(0.05, 0.01, MAT.brass(), 6, 14); inkR.rotation.x = Math.PI / 2; inkR.position.y = 0.078; ink.add(inkR);
  const qv = grp(); const shaft = cyl(0.007, 0.011, 0.42, 6, std('#e8e0cc', 0.8)); shaft.position.y = 0.21; qv.add(shaft);
  const feather = sph(0.085, 10, 8, std('#f4efe2', 0.82)); feather.scale.set(0.38, 1.9, 0.1); feather.position.set(0.015, 0.4, 0); qv.add(feather);
  qv.position.set(0.03, 0.05, 0); qv.rotation.z = -0.42; qv.rotation.x = 0.2; ink.add(qv);
  ink.position.set(-0.86, topY, TZ - 0.18); g.add(ink);
  // candelabra (3-arm) left of centre + single candlestick right
  const cd1 = candelabra(-0.25, topY, TZ - 0.28, 3, { h: 0.22 }); g.add(cd1.grp);
  const cs1 = candlestick(1.32, topY, TZ - 0.24, { h: 0.24 }); g.add(cs1.grp);
  const cs2 = candlestick(-2.3, topY, TZ - 0.3, { h: 0.18 }); g.add(cs2.grp);
  // brass lantern at the right
  const lp = lanternProp(2.55, topY, TZ - 0.1, { scale: 1.05 }); g.add(lp.grp);
  // hourglass near Washington's spot (won time)
  const hg = hourglass(1.62, topY, TZ + 0.12, 1.15); g.add(hg);
  // spyglass
  const spy = grp(); const sm = MAT.brass();
  const s1 = cyl(0.032, 0.036, 0.34, 12, sm); s1.rotation.z = Math.PI / 2; s1.position.x = -0.02; spy.add(s1);
  const s2 = cyl(0.024, 0.028, 0.26, 12, std('#3a2a1c', 0.4, 0.2)); s2.rotation.z = Math.PI / 2; s2.position.x = 0.27; spy.add(s2);
  const s3 = cyl(0.03, 0.03, 0.05, 12, sm); s3.rotation.z = Math.PI / 2; s3.position.x = 0.41; spy.add(s3);
  const s4 = cyl(0.037, 0.037, 0.045, 12, sm); s4.rotation.z = Math.PI / 2; s4.position.x = -0.2; spy.add(s4);
  spy.position.set(0.95, topY + 0.038, TZ - 0.3); spy.rotation.y = 0.35; g.add(spy);
  // books + sealed letters + wax seal + ink pot
  g.add(bookStack(-2.55, topY, TZ + 0.18, 3, { seed: 12 }));
  for (const [x, z, ry] of [[1.95, 0.02, 0.3], [2.08, -0.06, -0.2]]) { const env = box(0.26, 0.025, 0.17, std('#eadcbc', 0.86)); env.position.set(x, topY + 0.013, TZ + z); env.rotation.y = ry; g.add(env); const seal = cyl(0.035, 0.035, 0.012, 10, std('#a8282a', 0.4)); seal.position.set(x, topY + 0.032, TZ + z); g.add(seal); }
  // plate of fruit + goblet (dinner interrupted)
  g.add((() => { const p = grp(); const m = std('#c8ccd4', 0.25, 0.4, { envMapIntensity: 1.4 }); const base = cyl(0.05, 0.06, 0.02, 12, m); base.position.y = 0.01; p.add(base); const stem = cyl(0.014, 0.02, 0.1, 10, m); stem.position.y = 0.07; p.add(stem); const cup = cyl(0.06, 0.03, 0.11, 12, m); cup.position.y = 0.17; p.add(cup); p.position.set(-1.02, topY, TZ + 0.26); return p; })());

  // ---------------- chandelier over the table ----------------
  const chand = grp(); const ring = torus(0.56, 0.028, MAT.iron(), 8, 28); ring.rotation.x = Math.PI / 2; chand.add(ring);
  const ring2 = torus(0.3, 0.02, MAT.iron(), 8, 20); ring2.rotation.x = Math.PI / 2; ring2.position.y = 0.16; chand.add(ring2);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; chand.add(pipe([Math.cos(a) * 0.56, 0, Math.sin(a) * 0.56], [Math.cos(a + 1.2) * 0.3, 0.16, Math.sin(a + 1.2) * 0.3], MAT.iron(), 0.012)); }
  const chain = cyl(0.018, 0.018, 1.3, 6, MAT.iron()); chain.position.y = 0.66; chand.add(chain);
  const hub = sph(0.07, 10, 8, MAT.iron()); hub.position.y = 0.18; chand.add(hub);
  const chFl = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const x = Math.cos(a) * 0.56, z = Math.sin(a) * 0.56; const cup = cyl(0.055, 0.03, 0.04, 10, MAT.brass()); cup.position.set(x, 0.045, z); chand.add(cup); const c = candle(x, 0.06, z, 0.16, 0.026, { flame: '#ffb040' }); chand.add(c.grp); chFl.push(c.flame); }
  chand.position.set(0, 2.86, TZ - 0.1); g.add(chand);

  // ---------------- furniture: chairs, globe, chest, crates, bench ----------------
  g.add(chair(-3.15, -2.55, 1.25, { cushion: '#7a2028' }));
  g.add(chair(3.1, -2.6, -1.2, { cushion: '#7a2028' }));
  g.add(chair(-3.25, 1.5, 0.6, { cushion: '#7a2028' }));
  // globe on stand (back-left corner)
  const globe = grp(); const gsphere = sph(0.44, 24, 18, canvasMat('w2hqGlobe', 512, 256, paintGlobe, { roughness: 0.42, env: 0.9 })); gsphere.position.y = 1.16; globe.add(gsphere);
  const gm = cyl(0.05, 0.07, 0.72, 10, std('#6a4424', 0.55)); gm.position.y = 0.36; globe.add(gm);
  const gbase = cyl(0.26, 0.32, 0.06, 16, std('#6a4424', 0.55)); gbase.position.y = 0.03; globe.add(gbase);
  const gband = torus(0.47, 0.028, MAT.brass(), 8, 28); gband.rotation.x = Math.PI / 2; gband.position.y = 1.16; globe.add(gband);
  const garc = torus(0.5, 0.022, MAT.brass(), 8, 28, Math.PI); garc.rotation.z = Math.PI / 2; garc.rotation.y = 0.4; garc.position.y = 1.16; globe.add(garc);
  globe.position.set(-4.15, 0, -3.95); g.add(globe);
  // campaign chest (back-right corner, under window)
  const chest = grp(); const chMat = std('#5a3a22', 0.56);
  const cb = box(1.3, 0.6, 0.68, chMat, 0.02); cb.position.y = 0.3; chest.add(cb);
  const clid = box(1.34, 0.16, 0.72, chMat, 0.02); clid.position.y = 0.68; chest.add(clid);
  for (const dx of [-0.42, 0.42]) { const strap = box(0.09, 0.82, 0.74, MAT.brass()); strap.position.set(dx, 0.4, 0); chest.add(strap); }
  const lock = box(0.16, 0.18, 0.05, MAT.brass()); lock.position.set(0, 0.62, 0.37); chest.add(lock);
  chest.position.set(4.25, 0, -3.92); g.add(chest);
  // crates and a drum in the front corners (for wide and side shots)
  const crate = (x, z, s, ry) => { const c = box(s, s, s, std('#6a4a2c', 0.84), 0.02); c.position.set(x, s / 2, z); c.rotation.y = ry; g.add(c); for (const yy of [0.14, 0.86]) { const bd = box(s + 0.03, 0.07, s + 0.03, std('#2e1e12', 0.7)); bd.position.set(x, yy * s, z); bd.rotation.y = ry; g.add(bd); } };
  crate(-4.3, 1.35, 0.8, 0.2);
  const cr2 = box(0.58, 0.58, 0.58, std('#6a4a2c', 0.84), 0.02); cr2.position.set(-4.32, 0.8 + 0.29, 1.32); cr2.rotation.y = 0.45; g.add(cr2);
  crate(4.35, 1.5, 0.82, -0.25);
  const drum = grp(); const db = cyl(0.34, 0.34, 0.42, 18, std('#7a2424', 0.6)); db.position.y = 0.21; drum.add(db); for (const yy of [0.04, 0.38]) { const h = torus(0.345, 0.02, MAT.brass(), 6, 22); h.rotation.x = Math.PI / 2; h.position.y = yy; drum.add(h); } const dtop = cyl(0.33, 0.33, 0.02, 18, std('#e8dcc0', 0.75)); dtop.position.y = 0.425; drum.add(dtop); drum.position.set(3.3, 0, 1.1); drum.rotation.y = 0.4; g.add(drum);
  // small side drumsticks
  for (let i = 0; i < 2; i++) { const st = cyl(0.012, 0.014, 0.42, 6, std('#d8c090', 0.7)); st.position.set(3.36 - i * 0.18, 0.46, 1.03 + i * 0.12); st.rotation.z = 1.2 + i * 0.3; st.rotation.y = 0.5; g.add(st); }

  const flames = [...cd1.flames, cs1.flame, cs2.flame, ...chFl];
  const update = (sec) => {
    flicker(flames, sec, 0.14);
    const k = 0.92 + 0.08 * Math.sin(sec * 7.3 + 0.5) + 0.04 * Math.sin(sec * 13.1);
    lp.core.scale.setScalar(k); lp.glow.material.opacity = 0.22 + 0.05 * Math.sin(sec * 6.1);
  };
  update(0);
  return { group: g, update };
}
