// SET — 1776 Continental camp & headquarters marquee (camp by lantern light / campNight under the moon).
// One open-front canvas marquee with the long wooden table, fake army lists, map, candle, inkwell,
// the Thirteen Stars banner, crates, muskets, a campfire, pines and the river beyond.
// Everything animated runs on ABSOLUTE time (update(sec)).
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, grp, place, box, cyl, sph, torus, cone, plane, STR, std, basic, gplane, meshPlane, blotch, speck, rr, clamp, FONT } from './setutil.js';

function paintGrass(g, w, h) {
  g.fillStyle = '#2c3a2a'; g.fillRect(0, 0, w, h);
  blotch(g, w, h, 'rgba(70,92,54,A)', 5101, 60, 130, 0.5);
  blotch(g, w, h, 'rgba(24,32,24,A)', 5102, 50, 140, 0.55);
  blotch(g, w, h, 'rgba(92,84,54,A)', 5103, 30, 110, 0.32);
  speck(g, w, h, 5104, 2600, 0.10);
}
function paintDirt(g, w, h) {
  g.fillStyle = '#5a4630'; g.fillRect(0, 0, w, h);
  blotch(g, w, h, 'rgba(110,88,58,A)', 5201, 40, 120, 0.5);
  blotch(g, w, h, 'rgba(40,30,20,A)', 5202, 40, 110, 0.5);
  const r = rng(5203);
  for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, s = 3 + r() * 10; g.fillStyle = `rgba(30,22,14,${0.15 + r() * 0.25})`; g.beginPath(); g.ellipse(x, y, s, s * 0.55, r() * 3, 0, 7); g.fill(); }
  speck(g, w, h, 5204, 1400, 0.08);
}
function paintCanvas(g, w, h) {
  g.fillStyle = '#d8c8a2'; g.fillRect(0, 0, w, h);
  // woven cloth ribs
  for (let x = 0; x < w; x += 10) { g.fillStyle = 'rgba(120,100,70,0.10)'; g.fillRect(x, 0, 3, h); }
  for (let y = 0; y < h; y += 10) { g.fillStyle = 'rgba(255,244,214,0.08)'; g.fillRect(0, y, w, 3); }
  // seams every 128 px
  for (let x = 64; x < w; x += 128) { g.strokeStyle = 'rgba(90,70,44,0.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.strokeStyle = 'rgba(255,240,210,0.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 6, 0); g.lineTo(x + 6, h); g.stroke(); }
  blotch(g, w, h, 'rgba(120,96,60,A)', 5301, 26, 140, 0.36);
  blotch(g, w, h, 'rgba(255,240,210,A)', 5302, 18, 110, 0.30);
}
function paintWood(g, w, h) {
  g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h);
  const r = rng(5401), ph = 48;
  for (let y = 0; y < h; y += ph) {
    const v = 0.78 + r() * 0.4;
    g.fillStyle = `rgb(${Math.round(94 * v)},${Math.round(60 * v)},${Math.round(34 * v)})`;
    g.fillRect(0, y + 2, w, ph - 4);
    g.strokeStyle = 'rgba(26,14,6,0.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    for (let k = 0; k < 5; k++) { const yy = y + 6 + r() * (ph - 12); g.strokeStyle = `rgba(40,22,10,${0.15 + r() * 0.22})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + (r() - 0.5) * 7, w * 0.7, yy - (r() - 0.5) * 7, w, yy); g.stroke(); }
  }
  speck(g, w, h, 5402, 700, 0.08);
}
function paintRoughWood(g, w, h) {
  g.fillStyle = '#6e4e2e'; g.fillRect(0, 0, w, h);
  const r = rng(5501);
  for (let i = 0; i < 260; i++) { const y = r() * h; g.strokeStyle = `rgba(${r() > 0.5 ? '30,18,8' : '150,116,72'},${0.12 + r() * 0.25})`; g.lineWidth = 1 + r() * 2.5; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 6); g.stroke(); }
}
function paintMap(g, w, h) {
  g.fillStyle = '#e6d4a8'; g.fillRect(0, 0, w, h);
  blotch(g, w, h, 'rgba(140,100,50,A)', 5601, 16, 120, 0.3);
  g.strokeStyle = '#5a4226'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
  // river line + hachures
  g.strokeStyle = '#3a6a8a'; g.lineWidth = 9; g.beginPath(); g.moveTo(30, 190);
  g.bezierCurveTo(140, 150, 180, 250, 300, 190); g.bezierCurveTo(360, 160, 400, 200, 480, 150); g.stroke();
  g.strokeStyle = 'rgba(60,42,24,0.7)'; g.lineWidth = 3;
  for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(90 + (i % 3) * 140, 70 + Math.floor(i / 3) * 46, 28, 14, 0.3, 0, 7); g.stroke(); }
  g.fillStyle = '#7a2a20'; g.font = FONT(30, 900); g.fillText('КАРТА', 190, 250);
  g.fillStyle = '#4a3420'; g.font = FONT(20, 800); g.fillText('р. Делавэр', 250, 135);
  g.strokeStyle = '#a8302a'; g.lineWidth = 5; g.beginPath(); g.moveTo(380, 70); g.lineTo(430, 100); g.moveTo(430, 70); g.lineTo(380, 100); g.stroke();
}
function paintSheet(g, w, h) {
  g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,96,60,0.45)'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#8a2a22'; g.font = FONT(38, 900); g.textAlign = 'center'; g.fillText('СПИСОК', w / 2, 62);
  g.fillStyle = '#1b1722'; g.font = FONT(64, 900); g.fillText('12 000', w / 2, 140);
  g.strokeStyle = 'rgba(60,44,32,0.55)'; g.lineWidth = 4;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(34, 180 + i * 26); g.lineTo(i % 2 ? w - 44 : w - 78, 180 + i * 26); g.stroke(); }
  g.fillStyle = '#b2322a'; g.beginPath(); g.arc(w - 64, 180 + 5 * 26 + 34, 18, 0, 7); g.fill();
}
function paintBanner(g, w, h) {
  g.fillStyle = '#22345e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 13; i++) {
    const a = i / 13 * Math.PI * 2;
    const x = w * 0.5 + Math.cos(a) * w * 0.26, y = h * 0.36 + Math.sin(a) * h * 0.26;
    g.fillStyle = '#fff6e0'; g.beginPath();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 15, aa = k / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(aa) * r, y + Math.sin(aa) * r); }
    g.closePath(); g.fill();
  }
  g.fillStyle = '#fff6e0'; g.font = FONT(42, 900); g.textAlign = 'center'; g.fillText('1776', w / 2, h * 0.86);
  g.strokeStyle = '#c9a24a'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
}
function paintGlow(g, w, h) {
  const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,240,190,1)'); gr.addColorStop(0.45, 'rgba(255,190,90,0.85)'); gr.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}

export function makeCamp() {
  const g = grp();
  const r = rng(7002);
  const pipe = STR(0.03, 8);

  // ---- ground, trampled dirt in front of the marquee ----
  const grass = meshPlane(54, 54, (() => { const [c, q] = cvs(1024, 1024); paintGrass(q, 1024, 1024); return c; })(), { rough: 0.95 });
  grass.rotation.x = -Math.PI / 2; g.add(grass);
  const dirt = meshPlane(7.4, 3.2, (() => { const [c, q] = cvs(512, 256); paintDirt(q, 512, 256); return c; })(), { rough: 0.92 });
  dirt.rotation.x = -Math.PI / 2; dirt.position.set(0, 0.012, -1.6); g.add(dirt);

  const mCanvas = canvasMat('campCanvas', 512, 512, paintCanvas, { rough: 0.9, normalStrength: 1.4, rx: 2, ry: 1 });
  const mCanvas2 = canvasMat('campCanvas2', 512, 512, paintCanvas, { rough: 0.9, normalStrength: 1.4, rx: 1, ry: 1 });
  const mWood = canvasMat('campWood', 512, 256, paintWood, { rough: 0.55, rx: 2, ry: 1 });
  const mRough = canvasMat('campRough', 256, 256, paintRoughWood, { rough: 0.85, rx: 1, ry: 1 });
  const mPole = std('#4a3420', 0.7, 0.0);
  const mIron = std('#2a2c30', 0.45, 0.8);

  // ---- the marquee tent: back wall, side walls, two roof slopes, front poles, tied-back flaps ----
  const TW = 6.9, TD = 4.3, Z0 = -4.95, Z1 = Z0 + TD; // interior span z Z0..Z1
  const back = box(TW, 3.0, 0.08, mCanvas2); back.position.set(0, 1.5, Z0); g.add(back);
  for (const sx of [-1, 1]) {
    const wall = box(0.08, 2.85, TD, mCanvas); wall.position.set(sx * TW / 2, 1.42, Z0 + TD / 2); g.add(wall);
  }
  const ridgeY = 3.95, eaveY = 2.62, half = TW / 2 + 0.25;
  const slopeL = Math.hypot(half, ridgeY - eaveY), ang = Math.atan2(ridgeY - eaveY, half);
  for (const sx of [-1, 1]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(slopeL + 0.1, 0.08, TD + 0.5), new THREE.MeshStandardMaterial({ map: mCanvas2.map, roughness: 0.9, side: THREE.DoubleSide, normalMap: mCanvas2.normalMap, normalScale: mCanvas2.normalScale }));
    roof.position.set(sx * half / 2, (ridgeY + eaveY) / 2 + 0.04, Z0 + TD / 2 + 0.1);
    roof.rotation.z = -sx * ang; roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
  }
  // ridge pole + corner / front poles
  const ridge = cyl(0.07, 0.07, TD + 1.0, 10, mPole); ridge.rotation.x = Math.PI / 2; ridge.position.set(0, ridgeY + 0.08, Z0 + TD / 2 + 0.25); g.add(ridge);
  for (const sx of [-1, 1]) {
    for (const zz of [Z0, Z1 + 0.35]) {
      const hh = zz > Z0 ? eaveY + 0.06 : ridgeY - 0.15;
      const pole = cyl(0.075, 0.09, hh, 10, mPole); pole.position.set(sx * (TW / 2 + 0.12), hh / 2, zz); g.add(pole);
    }
    // guy ropes to pegs
    g.add(pipe([sx * (TW / 2 + 0.1), eaveY, Z1 + 0.35], [sx * (TW / 2 + 1.25), 0.06, Z1 + 0.9], std('#b8a37a', 0.9), 0.016));
    g.add(pipe([sx * (TW / 2 + 0.1), ridgeY - 0.3, Z0], [sx * (TW / 2 + 1.4), 0.06, Z0 - 0.5], std('#b8a37a', 0.9), 0.016));
    // tied-back front flap
    const flap = box(1.15, 2.35, 0.07, mCanvas); flap.position.set(sx * (TW / 2 - 0.62), 1.45, Z1 + 0.12); flap.rotation.y = sx * -0.42; flap.rotation.z = sx * 0.05; g.add(flap);
    const tie = torus(0.34, 0.035, std('#8a2a22', 0.8), 8, 18, Math.PI * 1.4); tie.position.set(sx * (TW / 2 - 0.15), 1.35, Z1 + 0.3); tie.rotation.y = Math.PI / 2; g.add(tie);
  }
  // scalloped red-trimmed valance across the entrance
  const valMat = new THREE.MeshStandardMaterial({ map: mCanvas2.map, roughness: 0.9, side: THREE.DoubleSide });
  const val = new THREE.Mesh(new THREE.PlaneGeometry(TW + 0.35, 0.5), valMat); val.position.set(0, eaveY + 0.02, Z1 + 0.42); val.castShadow = true; g.add(val);
  const trim = box(TW + 0.35, 0.09, 0.03, std('#8a2a22', 0.75)); trim.position.set(0, eaveY - 0.24, Z1 + 0.45); g.add(trim);
  // the Thirteen Stars banner on the back wall
  const banner = gplane(2.3, 1.55, (() => { const [c, q] = cvs(512, 348); paintBanner(q, 512, 348); return c; })());
  banner.position.set(0, 2.0, Z0 + 0.055); g.add(banner);

  // ---- long wooden table with the fake lists, map, candle, inkwell and lantern ----
  const table = grp();
  const top = box(4.4, 0.1, 0.92, mWood); top.position.set(0, 0.80, 0); table.add(top);
  const apron = box(4.15, 0.18, 0.06, mWood); apron.position.set(0, 0.68, 0.42); table.add(apron);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = box(0.14, 0.78, 0.14, mWood); leg.position.set(sx * 2.02, 0.39, sz * 0.34); table.add(leg);
  }
  // red runner cloth
  const runner = box(1.5, 0.014, 0.96, std('#7c2228', 0.86)); runner.position.set(0.35, 0.856, 0); table.add(runner);
  const gold = std('#d8b25c', 0.4, 0.6);
  for (const sx of [-1, 1]) { const e = box(0.05, 0.017, 0.97, gold); e.position.set(0.35 + sx * 0.72, 0.857, 0); table.add(e); }
  // parchment sheets (the fake lists) fanned on the runner
  const sheetC = (() => { const [c, q] = cvs(256, 340); paintSheet(q, 256, 340); return c; })();
  const sheetMat = new THREE.MeshStandardMaterial({ map: mkTex(sheetC, { repeat: false }), roughness: 0.86, side: THREE.DoubleSide });
  for (const [x, z, ry, s] of [[-0.05, -0.02, 0.18, 1], [0.24, 0.06, -0.12, 1], [0.52, -0.04, 0.08, 0.96], [-0.055, 0.0, 0.2, 0.98]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.36 * s, 0.48 * s), sheetMat);
    p.rotation.x = -Math.PI / 2; p.rotation.z = ry; p.position.set(0.35 + x, 0.868 + (x === -0.055 ? 0.004 : 0), z); p.receiveShadow = true; table.add(p);
  }
  // the map unfurled on the left
  const mapC = (() => { const [c, q] = cvs(512, 348); paintMap(q, 512, 348); return c; })();
  const mapP = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.62), new THREE.MeshStandardMaterial({ map: mkTex(mapC, { repeat: false }), roughness: 0.82, side: THREE.DoubleSide }));
  mapP.rotation.x = -Math.PI / 2; mapP.rotation.z = 0.07; mapP.position.set(-1.12, 0.852, -0.04); mapP.receiveShadow = true; table.add(mapP);
  // brass candlestick + candle + flame
  const stick = cyl(0.045, 0.085, 0.03, 14, std('#b8862c', 0.32, 0.85)); stick.position.set(-1.78, 0.865, -0.18); table.add(stick);
  const stem = cyl(0.022, 0.03, 0.14, 10, std('#b8862c', 0.32, 0.85)); stem.position.set(-1.78, 0.95, -0.18); table.add(stem);
  const cup = cyl(0.05, 0.035, 0.035, 12, std('#b8862c', 0.32, 0.85)); cup.position.set(-1.78, 1.03, -0.18); table.add(cup);
  const candle = cyl(0.028, 0.03, 0.2, 10, std('#f4ead2', 0.6)); candle.position.set(-1.78, 1.14, -0.18); table.add(candle);
  const flameMat = basic('#ffdc86');
  const flame = grp(); const f1 = cone(0.03, 0.11, 8, flameMat); f1.position.y = 0.055; flame.add(f1);
  const f2 = cone(0.016, 0.06, 6, basic('#fff6d8')); f2.position.y = 0.04; flame.add(f2);
  flame.position.set(-1.78, 1.245, -0.18); table.add(flame);
  // inkwell + quill
  const ink = cyl(0.05, 0.062, 0.075, 12, std('#1a1a26', 0.25, 0.3)); ink.position.set(-1.42, 0.89, -0.3); table.add(ink);
  const quill = box(0.045, 0.34, 0.012, std('#f6f0e0', 0.75)); quill.position.set(-1.36, 1.07, -0.3); quill.rotation.z = -0.38; quill.rotation.y = 0.3; table.add(quill);
  // lantern at the right end of the table
  const lant = grp();
  const lBase = cyl(0.085, 0.095, 0.04, 12, std('#2a2c30', 0.45, 0.8)); lBase.position.y = 0.02; lant.add(lBase);
  const lTop = cone(0.1, 0.08, 12, std('#2a2c30', 0.45, 0.8)); lTop.position.y = 0.27; lant.add(lTop);
  const lGlow = gplane(0.16, 0.2, (() => { const [c, q] = cvs(96, 120); paintGlow(q, 96, 120); return c; })());
  lant.add(lGlow);
  const ring = torus(0.03, 0.008, mIron, 6, 12); ring.position.y = 0.34; lant.add(ring);
  for (let i = 0; i < 4; i++) { const post = box(0.012, 0.2, 0.012, mIron); post.position.set(Math.cos(i * Math.PI / 2) * 0.072, 0.13, Math.sin(i * Math.PI / 2) * 0.072); lant.add(post); }
  lant.position.set(1.72, 0.85, -0.2); table.add(lant);
  table.position.set(0, 0, -1.15); g.add(table);

  // ---- crates, barrel, musket rack, background ridge tents ----
  const crate = (x, y, z, s, ry) => { const c = box(s, s, s, mRough, 0.02); c.position.set(x, y + s / 2, z); c.rotation.y = ry; g.add(c); const band = box(s + 0.02, 0.07, s + 0.02, std('#3a2a1a', 0.7)); band.position.set(x, y + s * 0.78, z); band.rotation.y = ry; g.add(band); };
  crate(-4.05, 0, -1.45, 0.78, 0.18); crate(-4.85, 0, -1.75, 0.7, -0.12); crate(-4.2, 0.78, -1.5, 0.62, 0.32);
  // barrel
  const barrel = grp();
  const bb = cyl(0.3, 0.34, 0.78, 16, mRough); bb.position.y = 0.39; barrel.add(bb);
  for (const yy of [0.14, 0.39, 0.64]) { const hp = torus(0.33, 0.02, mIron, 6, 20); hp.rotation.x = Math.PI / 2; hp.position.y = yy; barrel.add(hp); }
  barrel.position.set(3.55, 0, -1.25); g.add(barrel);
  // stacked muskets against the right tent wall
  for (let i = 0; i < 4; i++) {
    const m = grp();
    const stock = box(0.05, 1.25, 0.055, mRough); stock.position.y = 0.62; m.add(stock);
    const barrelM = cyl(0.014, 0.014, 0.45, 6, mIron); barrelM.position.y = 1.43; m.add(barrelM);
    const bay = cone(0.012, 0.16, 6, std('#c8ccd4', 0.3, 0.9)); bay.position.y = 1.72; m.add(bay);
    m.position.set(2.55 + i * 0.13, 0.02, Z1 - 0.15 + (i % 2) * 0.07); m.rotation.z = 0.1 + i * 0.025; g.add(m);
  }
  // distant ridge tents
  for (const [tx, tz, ts, ry] of [[-6.4, -6.6, 1, 0.4], [6.8, -7.2, 1.1, -0.5], [-2.8, -9.2, 0.85, 0.1]]) {
    const t = grp();
    for (const sx of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.7), new THREE.MeshStandardMaterial({ map: mCanvas2.map, roughness: 0.9, side: THREE.DoubleSide })); pl.position.set(sx * 0.62, 0.58, 0); pl.rotation.z = sx * -0.86; pl.rotation.y = Math.PI / 2; pl.castShadow = true; t.add(pl); }
    t.scale.setScalar(ts); t.position.set(tx, 0, tz); t.rotation.y = ry; g.add(t);
  }

  // ---- the campfire (absolute-time flicker in update) ----
  const fire = grp();
  const stoneM = std('#5a5a60', 0.9);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const st = sph(0.11 + r() * 0.04, 10, 8, stoneM); st.position.set(Math.cos(a) * 0.42, 0.07, Math.sin(a) * 0.42); st.scale.y = 0.7; fire.add(st); }
  for (let i = 0; i < 4; i++) { const lg = cyl(0.055, 0.07, 0.72, 8, mPole); lg.rotation.z = Math.PI / 2 - 0.35; lg.rotation.y = i * 0.8 + 0.3; lg.position.set(Math.cos(i * 0.8 + 0.3) * 0.13, 0.16, Math.sin(i * 0.8 + 0.3) * 0.13); fire.add(lg); }
  const ember = sph(0.17, 12, 8, basic('#ff8a3a')); ember.position.y = 0.1; ember.scale.y = 0.5; fire.add(ember);
  const fl = grp();
  const fc1 = cone(0.16, 0.52, 8, basic('#ff9a3a')); fc1.position.y = 0.26; fl.add(fc1);
  const fc2 = cone(0.1, 0.4, 8, basic('#ffc84a')); fc2.position.set(0.03, 0.32, 0.02); fl.add(fc2);
  const fc3 = cone(0.055, 0.26, 6, basic('#fff2c0')); fc3.position.set(-0.02, 0.24, 0.03); fl.add(fc3);
  fl.position.y = 0.12; fire.add(fl);
  // tripod pot
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; fire.add(pipe([Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], [0, 1.25, 0], mPole, 0.025)); }
  const pot = cyl(0.16, 0.13, 0.2, 12, std('#1c1c20', 0.5, 0.6)); pot.position.y = 0.72; fire.add(pot);
  fire.position.set(-2.75, 0, 0.25); g.add(fire);

  // ---- pines around the clearing ----
  const pine = (x, z, s) => {
    const t = grp();
    const tr = cyl(0.11, 0.16, 1.1, 8, std('#3a2a1c', 0.9)); tr.position.y = 0.55; t.add(tr);
    const gm = std('#1e3a2c', 0.92), gm2 = std('#264636', 0.92);
    for (let i = 0; i < 4; i++) { const c = cone(1.15 - i * 0.22, 1.25, 9, i % 2 ? gm : gm2); c.position.y = 1.35 + i * 0.72; t.add(c); }
    t.scale.setScalar(s); t.position.set(x, 0, z); t.rotation.y = r() * 3; g.add(t);
  };
  for (const [x, z, s] of [[-5.3, -3.4, 1.25], [-6.9, -5.2, 1.5], [5.5, -3.6, 1.2], [7.2, -5.6, 1.5], [-4.6, -8.2, 1.3], [4.2, -8.6, 1.35], [-7.6, -1.4, 1.3], [8.2, -2.2, 1.35], [0.6, -10.6, 1.2], [-2.2, -11.4, 1.4], [2.8, -11.0, 1.3]]) pine(x, z, s);

  // ---- the river beyond the camp (glossy moonlit water) ----
  const riverMat = std('#2a4c78', 0.1, 0.25, { envMapIntensity: 1.4 });
  const river = plane(26, 5.2, riverMat); river.rotation.x = -Math.PI / 2; river.position.set(0, 0.015, -10.6); g.add(river);
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.1), new THREE.MeshBasicMaterial({ color: '#bcd8ff', transparent: true, opacity: 0.42, toneMapped: false }));
  glint.rotation.x = -Math.PI / 2; glint.position.set(1.6, 0.03, -9.4); g.add(glint);
  const glint2 = glint.clone(); glint2.scale.set(0.55, 1, 1); glint2.position.set(1.2, 0.03, -11.2); glint2.material = glint.material.clone(); glint2.material.opacity = 0.3; g.add(glint2);
  const farBank = box(30, 0.8, 1.2, std('#141c20', 0.95)); farBank.position.set(0, 0.35, -13.4); g.add(farBank);

  const update = (sec) => {
    // campfire flame: absolute-time flicker (scale + tiny sway), ember pulse
    const k1 = 1 + 0.16 * Math.sin(sec * 9.1) + 0.09 * Math.sin(sec * 14.3 + 1.1);
    fl.scale.set(k1, 1 + 0.22 * Math.sin(sec * 11.7 + 0.4) + 0.1 * Math.sin(sec * 6.3), k1);
    fl.rotation.z = 0.12 * Math.sin(sec * 7.3);
    fl.rotation.y = sec * 1.6;
    ember.material.color.setRGB(1, 0.5 + 0.06 * Math.sin(sec * 8.7), 0.2);
    // candle flame sways gently
    flame.scale.set(1, 1 + 0.1 * Math.sin(sec * 12.3), 1 + 0.1 * Math.sin(sec * 12.3 + 0.6));
    flame.position.x = -1.78 + 0.004 * Math.sin(sec * 8.1);
    // glints drift on the water (absolute time)
    glint.position.x = 1.6 + 0.5 * Math.sin(sec * 0.7);
    glint2.position.x = 1.2 + 0.4 * Math.sin(sec * 0.55 + 2);
  };
  update(0);
  return { group: g, update };
}
