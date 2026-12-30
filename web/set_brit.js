// SET — British command HQ (1776): crimson damask walls, a great Union Jack draped behind the
// campaign table, King George's portrait in a gilt frame, a tall moonlit window, candelabra,
// decanter, a huge map with red-coated markers, regimental banners and dark parquet.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, std, basic, gplane, meshPlane, blotch, speck, grp, box, cyl, sph, torus, cone, plane, STR, FONT } from './diorama.js';
import { paintPlanks, paintWood, paintDamask, paintCarpet, paintUnionJack, paintPortrait, paintWindowDusk, paintMap, paintList } from './diorama.js';
import { candelabra, candlestick, bottle, plate, barrel, crate, candle, flicker, chair, sconce, MAT } from './props1776.js';

function paintDarkPanel(g, w, h) {
  g.fillStyle = '#2e1c12'; g.fillRect(0, 0, w, h);
  const r = rng(811), cols = 4, cw = w / cols;
  for (let i = 0; i < cols; i++) { const x = i * cw + 14, y = 16, ww = cw - 28, hh = h - 32; g.fillStyle = `rgb(${Math.round(64 + r() * 14)},${Math.round(40 + r() * 10)},${Math.round(24 + r() * 8)})`; g.fillRect(x, y, ww, hh); g.strokeStyle = 'rgba(12,6,2,0.9)'; g.lineWidth = 7; g.strokeRect(x, y, ww, hh); g.strokeStyle = 'rgba(206,160,86,0.5)'; g.lineWidth = 3; g.strokeRect(x + 10, y + 10, ww - 20, hh - 20); }
}
function paintNightWindow(g, w, h) { paintWindowDusk(g, w, h, { seed: 133, night: true, moonX: w * 0.3, moonY: h * 0.26 }); }
function paintRegBanner(g, w, h, o = {}) {
  g.fillStyle = o.bg || '#7a1e26'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d6b25c'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
  // crown
  const cx = w / 2, cy = h * 0.34; g.fillStyle = '#d6b25c';
  g.beginPath(); g.moveTo(cx - 70, cy + 34); g.lineTo(cx - 86, cy - 26); g.lineTo(cx - 40, cy + 4); g.lineTo(cx, cy - 50); g.lineTo(cx + 40, cy + 4); g.lineTo(cx + 86, cy - 26); g.lineTo(cx + 70, cy + 34); g.closePath(); g.fill();
  g.fillRect(cx - 74, cy + 34, 148, 16); g.fillStyle = '#b2322a'; g.beginPath(); g.arc(cx, cy - 8, 9, 0, 7); g.fill();
  g.fillStyle = '#f2e2b8'; g.font = FONT(46, 900); g.textAlign = 'center'; g.fillText(o.text || 'G · R', cx, h * 0.66);
  for (let i = 0; i < 6; i++) { const x = (i + 0.5) / 6 * w; const gr = g.createLinearGradient(x - w / 12, 0, x + w / 12, 0); gr.addColorStop(0, 'rgba(10,2,4,0.5)'); gr.addColorStop(0.5, 'rgba(220,100,90,0.22)'); gr.addColorStop(1, 'rgba(10,2,4,0.5)'); g.fillStyle = gr; g.fillRect(i * w / 6, 0, w / 6, h); }
  // swallow-tail notch
  g.clearRect(0, h - 90, 70, 90); g.clearRect(w - 70, h - 90, 70, 90);
}

export function makeBrit() {
  const g = grp(); const pipe = STR(0.03, 8);
  const XL = -5.2, XR = 5.2, ZB = -4.6, ZF = 4.2, CH = 3.8;
  const floorMat = canvasMat('w2britFloor', 512, 512, (q, w, h) => paintPlanks(q, w, h, { base: [62, 40, 26], rows: 9, seed: 411 }), { roughness: 0.36, rx: 4, ry: 4, normalStrength: 1.6, env: 0.9 });
  const floor = plane(11, 9.6, floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -0.2); g.add(floor);
  const rugC = (() => { const [c, q] = cvs(640, 420); paintCarpet(q, 640, 420, { a: [78, 24, 36], b: [22, 24, 62], c: [206, 164, 88], seed: 173 }); return c; })();
  const rug = meshPlane(6.0, 3.9, rugC, { rough: 0.95 }); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.014, -0.8); g.add(rug);

  const wallMat = canvasMat('w2britDamask', 512, 512, (q, w, h) => paintDamask(q, w, h, { tint: [92, 22, 32], seed: 511 }), { roughness: 0.9, normalStrength: 1.3, rx: 2, ry: 1 });
  const panelMat = canvasMat('w2britPanel', 512, 256, paintDarkPanel, { roughness: 0.5, normalStrength: 1.6, rx: 3, ry: 1 });
  const beamMat = canvasMat('w2britBeam', 512, 128, (q, w, h) => paintWood(q, w, h, { base: [48, 28, 16], seed: 419 }), { roughness: 0.66, rx: 2, ry: 1 });
  const goldTrim = std('#c9a24a', 0.34, 0.85);
  // walls
  const back = box(10.9, CH - 1.15, 0.14, wallMat); back.position.set(0, 1.15 + (CH - 1.15) / 2, ZB); g.add(back);
  const wains = box(10.9, 1.16, 0.16, panelMat); wains.position.set(0, 0.58, ZB + 0.02); g.add(wains);
  const dado = box(10.95, 0.1, 0.24, goldTrim); dado.position.set(0, 1.2, ZB + 0.05); g.add(dado);
  const cornice = box(10.95, 0.24, 0.32, beamMat); cornice.position.set(0, CH - 0.1, ZB + 0.08); g.add(cornice);
  for (const sx of [-1, 1]) {
    const up = box(0.14, CH - 1.15, ZF - ZB, wallMat); up.position.set(sx * (XR + 0.07), 1.15 + (CH - 1.15) / 2, (ZF + ZB) / 2); g.add(up);
    const lo = box(0.16, 1.16, ZF - ZB, panelMat); lo.position.set(sx * (XR + 0.02), 0.58, (ZF + ZB) / 2); g.add(lo);
    const dd = box(0.24, 0.1, ZF - ZB, goldTrim); dd.position.set(sx * (XR - 0.02), 1.2, (ZF + ZB) / 2); g.add(dd);
    const cc = box(0.32, 0.24, ZF - ZB, beamMat); cc.position.set(sx * (XR - 0.08), CH - 0.1, (ZF + ZB) / 2); g.add(cc);
    // fluted pilasters on the back wall
    const pil = box(0.3, CH - 0.3, 0.22, beamMat); pil.position.set(sx * 2.1, (CH - 0.1) / 2, ZB + 0.16); g.add(pil);
    const cap = box(0.44, 0.16, 0.3, goldTrim); cap.position.set(sx * 2.1, 2.86, ZB + 0.18); g.add(cap);
    const baseP = box(0.44, 0.22, 0.3, goldTrim); baseP.position.set(sx * 2.1, 1.33, ZB + 0.18); g.add(baseP);
  }
  const ceil = box(11.1, 0.12, 9.4, canvasMat('w2britCeil', 256, 256, (q, w, h) => paintWood(q, w, h, { base: [44, 28, 18], seed: 461 }), { roughness: 0.8, rx: 3, ry: 3 })); ceil.position.set(0, CH + 0.04, -0.1); g.add(ceil);
  for (const zz of [-4.0, -2.2, -0.4, 1.4, 3.2]) { const b = box(10.9, 0.26, 0.22, beamMat); b.position.set(0, CH - 0.12, zz); g.add(b); }

  // ---------------- great Union Jack draped centre + swags ----------------
  const ujC = (() => { const [c, q] = cvs(720, 480); paintUnionJack(q, 720, 480); return c; })();
  const uj = meshPlane(3.15, 2.1, ujC, { rough: 0.86, side: THREE.DoubleSide }); uj.position.set(-0.05, 2.42, ZB + 0.2); g.add(uj);
  const rod = cyl(0.045, 0.045, 3.7, 10, beamMat); rod.rotation.z = Math.PI / 2; rod.position.set(-0.05, 3.52, ZB + 0.22); g.add(rod);
  for (const sx of [-1, 1]) { const fin = sph(0.09, 10, 8, goldTrim); fin.position.set(-0.05 + sx * 1.88, 3.52, ZB + 0.22); g.add(fin); const tass = cone(0.07, 0.34, 8, std('#d6b25c', 0.7)); tass.position.set(-0.05 + sx * 1.88, 3.3, ZB + 0.24); tass.rotation.x = Math.PI; g.add(tass); }
  // swag ropes with tassels at the corners
  for (const sx of [-1, 1]) { const sw = torus(0.34, 0.04, std('#c9a24a', 0.5, 0.4), 8, 18, Math.PI); sw.position.set(-0.05 + sx * 1.95, 3.08, ZB + 0.26); sw.rotation.z = sx * 0.4; g.add(sw); const ts = cone(0.085, 0.42, 8, std('#d6b25c', 0.7)); ts.position.set(-0.05 + sx * 2.08, 2.72, ZB + 0.28); g.add(ts); }

  // ---------------- tall arched window (right) ----------------
  const WX = 3.45, WY = 2.3, WW = 1.42, WH = 2.4;
  const win = gplane(WW, WH, (() => { const [c, q] = cvs(320, 512); paintNightWindow(q, 320, 512); return c; })()); win.position.set(WX, WY, ZB + 0.085); g.add(win);
  // arch top (half-disc) on top
  const archC = (() => { const [c, q] = cvs(320, 160); paintNightWindow(q, 320, 160); return c; })();
  const arch = new THREE.Mesh(new THREE.CircleGeometry(WW / 2, 28, 0, Math.PI), basic('#0c1630')); arch.position.set(WX, WY + WH / 2, ZB + 0.09); g.add(arch);
  const archGlass = gplane(WW, WW / 2, archC); archGlass.position.set(WX, WY + WH / 2 + WW / 4, ZB + 0.092); g.add(archGlass);
  for (const [dx, dy, w, h] of [[-WW / 2 - 0.08, 0, 0.16, WH], [WW / 2 + 0.08, 0, 0.16, WH], [0, -WH / 2 - 0.08, WW + 0.32, 0.16], [0, 0, 0.06, WH], [-WW * 0.25, 0, 0.045, WH], [WW * 0.25, 0, 0.045, WH], [0, 0.42, WW, 0.055], [0, -0.42, WW, 0.055], [0, WH / 2, WW + 0.2, 0.1]]) { const f = box(w, h, 0.12, beamMat); f.position.set(WX + dx, WY + dy, ZB + 0.13); g.add(f); }
  const sill = box(WW + 0.5, 0.1, 0.34, beamMat); sill.position.set(WX, WY - WH / 2 - 0.16, ZB + 0.22); g.add(sill);
  // heavy crimson drapes + pelmet
  const drapC = (() => { const [c, q] = cvs(160, 512); paintDamask(q, 160, 512, { tint: [104, 22, 30], seed: 611 }); const gr = q.createLinearGradient(0, 0, 160, 0); for (let i = 0; i < 6; i++) { const x = (i + 0.5) / 6 * 160; const g2 = q.createLinearGradient(x - 14, 0, x + 14, 0); g2.addColorStop(0, 'rgba(14,2,6,0.55)'); g2.addColorStop(0.45, 'rgba(220,100,90,0.25)'); g2.addColorStop(1, 'rgba(14,2,6,0.55)'); q.fillStyle = g2; q.fillRect(i * 160 / 6, 0, 160 / 6, 512); } return c; })();
  for (const sx of [-1, 1]) { const dr = meshPlane(0.6, WH + 0.7, drapC, { rough: 0.9, side: THREE.DoubleSide }); dr.position.set(WX + sx * (WW / 2 + 0.42), WY + 0.1, ZB + 0.38); dr.rotation.y = -sx * 0.18; g.add(dr); const tie = torus(0.16, 0.035, goldTrim, 6, 14); tie.position.set(WX + sx * (WW / 2 + 0.36), WY - 0.3, ZB + 0.4); tie.rotation.x = Math.PI / 2; tie.rotation.z = sx * 0.3; tie.scale.set(1, 0.5, 1.6); g.add(tie); }
  const pel = box(WW + 1.5, 0.4, 0.14, std('#6a1622', 0.88)); pel.position.set(WX, WY + WH / 2 + 0.42, ZB + 0.4); g.add(pel);
  for (let i = 0; i < 12; i++) { const ts = cone(0.055, 0.26, 7, std('#d6b25c', 0.7)); ts.position.set(WX - (WW / 2 + 0.62) + i * ((WW + 1.24) / 11), WY + WH / 2 + 0.12, ZB + 0.42); ts.rotation.x = Math.PI; g.add(ts); }

  // ---------------- King's portrait (left) ----------------
  const portC = (() => { const [c, q] = cvs(256, 320); paintPortrait(q, 256, 320, { kind: 'king' }); return c; })();
  const port = meshPlane(1.25, 1.58, portC, { rough: 0.58 }); port.position.set(-3.55, 2.42, ZB + 0.1); g.add(port);
  for (const [dx, dy, w, h] of [[0, 0.86, 1.66, 0.16], [0, -0.86, 1.66, 0.16], [-0.75, 0, 0.16, 1.88], [0.75, 0, 0.16, 1.88]]) { const f = box(w, h, 0.14, goldTrim); f.position.set(-3.55 + dx, 2.42 + dy, ZB + 0.15); g.add(f); }
  for (const [dx, dy] of [[-0.7, 0.8], [0.7, 0.8], [-0.7, -0.8], [0.7, -0.8]]) { const orn = sph(0.11, 10, 8, goldTrim); orn.position.set(-3.55 + dx, 2.42 + dy, ZB + 0.17); orn.scale.z = 0.5; g.add(orn); }
  const plq = box(0.7, 0.16, 0.05, goldTrim); plq.position.set(-3.55, 1.36, ZB + 0.15); g.add(plq);

  // ---------------- side banners on poles (corner accents) ----------------
  const bC = (() => { const [c, q] = cvs(256, 512); paintRegBanner(q, 256, 512, { bg: '#7a1e26', text: 'G · R' }); return c; })();
  const bMat = new THREE.MeshStandardMaterial({ map: mkTex(bC, { repeat: false }), roughness: 0.86, side: THREE.DoubleSide, transparent: true, alphaTest: 0.3 });
  for (const sx of [-1, 1]) {
    const pole = cyl(0.04, 0.04, CH - 0.4, 8, beamMat); pole.position.set(sx * (XR - 0.5), (CH - 0.4) / 2, ZB + 0.34); g.add(pole);
    const fin = sph(0.1, 10, 8, goldTrim); fin.position.set(sx * (XR - 0.5), CH - 0.36, ZB + 0.34); g.add(fin);
    const bn = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.7), bMat); bn.position.set(sx * (XR - 0.5) - sx * 0.46, 2.55, ZB + 0.36); g.add(bn);
  }

  // ---------------- right wall: crossed swords & red coat on stand, left wall: maps/bookshelf ----------------
  const mann = grp(); const coatM = std('#a8282e', 0.82);
  const bodyC = box(1.3, 1.15, 0.3, coatM, 0.03); bodyC.position.y = 1.45; mann.add(bodyC);
  for (const sx of [-1, 1]) { const sl = box(0.26, 1.05, 0.26, coatM); sl.position.set(sx * 0.85, 1.36, 0); sl.rotation.z = sx * -0.18; mann.add(sl); const cuff = box(0.28, 0.14, 0.28, std('#e8dcc0', 0.8)); cuff.position.set(sx * 1.0, 0.9, 0); cuff.rotation.z = sx * -0.18; mann.add(cuff); }
  const lap1 = box(0.2, 1.0, 0.32, std('#e8dcc0', 0.84)); lap1.position.set(0, 1.5, 0); mann.add(lap1);
  for (let i = 0; i < 5; i++) { const bt = sph(0.05, 8, 6, goldTrim); bt.position.set(i % 2 ? 0.28 : -0.28, 1.9 - i * 0.2, 0.17); mann.add(bt); }
  const ep = box(0.36, 0.1, 0.34, goldTrim); ep.position.set(-0.85, 1.86, 0); ep.rotation.z = 0.18; mann.add(ep);
  const ep2 = ep.clone(); ep2.position.x = 0.85; ep2.rotation.z = -0.18; mann.add(ep2);
  const stand = cyl(0.05, 0.07, 0.8, 8, beamMat); stand.position.y = 0.42; mann.add(stand); const sbase = cyl(0.34, 0.4, 0.06, 14, beamMat); sbase.position.y = 0.03; mann.add(sbase);
  mann.position.set(XR - 0.9, 0, -3.2); mann.rotation.y = -Math.PI / 2 + 0.25; g.add(mann);
  const bookshelf = grp();
  const bshMat = beamMat;
  for (const zz of [-2.7, -0.2]) { const sd = box(0.36, 2.2, 0.08, bshMat); sd.position.set(XL + 0.36, 1.12, zz); bookshelf.add(sd); }
  for (const yy of [0.08, 0.62, 1.16, 1.7, 2.2]) { const bd = box(0.36, 0.06, 2.56, bshMat); bd.position.set(XL + 0.36, yy, -1.45); bookshelf.add(bd); }
  const backb = box(0.04, 2.2, 2.5, bshMat); backb.position.set(XL + 0.18, 1.12, -1.45); bookshelf.add(backb);
  const rb = rng(7711), bc = ['#5a1e22', '#1e3050', '#2e4a30', '#6a4a1e', '#3c2248', '#7a2e22'];
  for (let s = 0; s < 3; s++) { let z = -2.66; const by = [0.12, 0.66, 1.2][s]; while (z < -0.28) { const th = 0.05 + rb() * 0.06, bh = 0.3 + rb() * 0.18; const b = box(0.24, bh, th, std(bc[Math.floor(rb() * bc.length)], 0.72)); b.position.set(XL + 0.36, by + bh / 2, z + th / 2); bookshelf.add(b); const bd = box(0.25, 0.03, th + 0.005, goldTrim); bd.position.set(b.position.x, by + bh * 0.8, z + th / 2); bookshelf.add(bd); z += th + 0.008; } }
  g.add(bookshelf);

  // ---------------- campaign table ----------------
  const table = grp(); const TZ = -1.5, TY = 0.82;
  const topMat = canvasMat('w2britTable', 512, 256, (q, w, h) => paintWood(q, w, h, { base: [66, 38, 22], seed: 541 }), { roughness: 0.3, rx: 2, ry: 1, normalStrength: 1.3, env: 1.0 });
  const top = box(6.4, 0.12, 1.22, topMat); top.position.set(0, TY - 0.06, TZ); table.add(top);
  const edge = box(6.46, 0.055, 1.28, goldTrim); edge.position.set(0, TY - 0.125, TZ); table.add(edge);
  const apron = box(6.0, 0.26, 0.08, topMat); apron.position.set(0, TY - 0.26, TZ + 0.52); table.add(apron);
  for (const dx of [-2.0, 0, 2.0]) { const medal = sph(0.075, 10, 8, goldTrim); medal.position.set(dx, TY - 0.26, TZ + 0.57); medal.scale.z = 0.5; table.add(medal); }
  for (const sx of [-1, 1]) {
    const upper = box(0.2, 0.3, 0.2, topMat); upper.position.set(sx * 2.9, TY - 0.29, TZ); table.add(upper);
    const bulb = sph(0.15, 12, 10, topMat); bulb.position.set(sx * 2.9, TY - 0.5, TZ); bulb.scale.y = 0.9; table.add(bulb);
    const lower = box(0.15, 0.3, 0.15, topMat); lower.position.set(sx * 2.9, TY - 0.7, TZ); table.add(lower);
    const foot = cyl(0.13, 0.16, 0.06, 10, topMat); foot.position.set(sx * 2.9, 0.03, TZ); table.add(foot);
  }
  g.add(table);
  const topY = TY + 0.006;
  // big campaign map with red-coated markers
  const mapC = (() => { const [c, q] = cvs(760, 500); paintMap(q, 760, 500, { seed: 955, title: 'СЕВЕРНЫЕ КОЛОНИИ', paper: '#e4d0a0', ink: '#8a1e1e' }); return c; })();
  const mapP = meshPlane(2.15, 1.16, mapC, { rough: 0.82 }); mapP.rotation.x = -Math.PI / 2; mapP.rotation.z = 0.04; mapP.position.set(-0.15, topY, TZ - 0.02); g.add(mapP);
  const mk = grp();
  for (const [x, z, col] of [[-0.55, 0.12, '#b22a2a'], [-0.35, 0.04, '#b22a2a'], [-0.15, 0.16, '#b22a2a'], [0.05, -0.04, '#b22a2a'], [0.25, 0.1, '#b22a2a'], [-0.42, 0.24, '#2a4a8a'], [0.12, 0.26, '#2a4a8a']]) { const b = cyl(0.032, 0.042, 0.11, 8, std(col, 0.6)); b.position.set(x, topY + 0.06, TZ + z); mk.add(b); const hd = sph(0.036, 8, 6, std('#f0dcc0', 0.7)); hd.position.set(x, topY + 0.13, TZ + z); mk.add(hd); }
  g.add(mk);
  // 5-arm candelabra, candlestick, decanter + goblets, fruit plate, books, letters, spyglass, list
  const cd = candelabra(1.2, topY, TZ - 0.28, 5, { h: 0.2 }); g.add(cd.grp);
  const cs = candlestick(-1.85, topY, TZ + 0.26, { h: 0.22 }); g.add(cs.grp);
  g.add(candelabra(-2.75, topY, TZ - 0.22, 1, { h: 0.18 }).grp);
  g.add(bottle(1.95, topY, TZ + 0.06, { scale: 1.15, color: 'clear', clear: true, label: '#d8c088' }));
  for (const [x, z] of [[1.68, 0.24], [2.22, 0.24]]) { const gl = cyl(0.05, 0.028, 0.12, 12, std('#cfe2e8', 0.06, 0.1, { envMapIntensity: 1.6, transparent: true, opacity: 0.45 })); gl.position.set(x, topY + 0.06, TZ + z); g.add(gl); const st = cyl(0.012, 0.02, 0.08, 8, std('#cfe2e8', 0.06, 0.1, { envMapIntensity: 1.6, transparent: true, opacity: 0.45 })); st.position.set(x, topY + 0.02, TZ + z); g.add(st); const base2 = cyl(0.042, 0.048, 0.012, 12, std('#cfe2e8', 0.06, 0.1, { envMapIntensity: 1.6, transparent: true, opacity: 0.45 })); base2.position.set(x, topY + 0.006, TZ + z); g.add(base2); }
  g.add(plate(2.62, topY, TZ - 0.14, { food: 'fruit', scale: 0.95 }));
  const listC = (() => { const [c, q] = cvs(256, 340); paintList(q, 256, 340); return c; })();
  const listP = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.48), new THREE.MeshStandardMaterial({ map: mkTex(listC, { repeat: false }), roughness: 0.86, side: THREE.DoubleSide })); listP.rotation.x = -Math.PI / 2; listP.rotation.z = 0.22; listP.position.set(0.55, topY + 0.012, TZ + 0.3); g.add(listP);
  // rolled dispatch + quill + inkwell
  const roll = cyl(0.035, 0.035, 0.42, 10, std('#f0e4c4', 0.86)); roll.rotation.z = Math.PI / 2; roll.rotation.y = 0.4; roll.position.set(-1.35, topY + 0.04, TZ - 0.34); g.add(roll);
  const ink = cyl(0.05, 0.06, 0.07, 12, std('#15151d', 0.2, 0.3, { envMapIntensity: 1.3 })); ink.position.set(0.92, topY + 0.035, TZ + 0.36); g.add(ink);
  const qv = grp(); const qs = cyl(0.007, 0.011, 0.4, 6, std('#e8e0cc', 0.8)); qs.position.y = 0.2; qv.add(qs); const qf = sph(0.085, 10, 8, std('#f4efe2', 0.82)); qf.scale.set(0.38, 1.9, 0.1); qf.position.set(0.015, 0.38, 0); qv.add(qf); qv.position.set(0.95, topY + 0.07, TZ + 0.36); qv.rotation.z = -0.35; g.add(qv);

  // chairs (left & right ends), small side table with globe? chest & crates
  g.add(chair(-3.2, -2.55, 1.25, { cushion: '#7a1e26' })); g.add(chair(3.2, -2.55, -1.25, { cushion: '#7a1e26' }));
  g.add(crate(-4.35, 0, 1.25, 0.8, { ry: 0.2, color: '#5a3a22' })); g.add(barrel(4.3, 0, 1.3, { scale: 0.95, color: '#5e3e24' })); g.add(crate(4.35, 0.0, 0.55, 0.62, { ry: -0.3, color: '#5a3a22' }));
  // drum + colors in the back-right corner
  const drum = grp(); const db = cyl(0.33, 0.33, 0.42, 18, std('#7a5a2a', 0.55)); db.position.y = 0.21; drum.add(db); for (const yy of [0.04, 0.38]) { const h = torus(0.335, 0.022, goldTrim, 6, 22); h.rotation.x = Math.PI / 2; h.position.y = yy; drum.add(h); } const dtop = cyl(0.32, 0.32, 0.02, 18, std('#e8dcc0', 0.75)); dtop.position.y = 0.425; drum.add(dtop); drum.position.set(4.15, 0, -4.05); g.add(drum);

  // chandelier (dark iron with candles) above table
  const chand = grp(); const ring = torus(0.6, 0.03, MAT.iron(), 8, 28); ring.rotation.x = Math.PI / 2; chand.add(ring);
  const chain = cyl(0.018, 0.018, 1.2, 6, MAT.iron()); chain.position.y = 0.6; chand.add(chain);
  const chFl = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const x = Math.cos(a) * 0.6, z = Math.sin(a) * 0.6; const cup = cyl(0.055, 0.03, 0.04, 10, goldTrim); cup.position.set(x, 0.045, z); chand.add(cup); const c = candle(x, 0.06, z, 0.17, 0.026, { flame: '#ffb040' }); chand.add(c.grp); chFl.push(c.flame); }
  chand.position.set(-0.2, 2.95, TZ - 0.1); g.add(chand);

  const flames = [...cd.flames, cs.flame, ...chFl, ...(cs.flame ? [cs.flame] : [])];
  const update = (sec) => { flicker(flames, sec, 0.14); chand.rotation.y = 0.02 * Math.sin(sec * 0.5); };
  update(0);
  return { group: g, update };
}
