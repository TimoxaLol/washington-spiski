// SET — the bluff above the river at dusk: layered sky, pine ridge, the far bank with the enemy
// camp (tents, sentries, campfires, flag), a wide reflective river with drifting glints and a
// rowboat, and on the near bluff a campaign table with the fake lists, lantern, spyglass & quill.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, std, basic, gplane, meshPlane, blotch, speck, grp, box, cyl, sph, torus, cone, plane, STR, FONT } from './diorama.js';
import { paintPlanks, paintWood, paintSky, paintForestRidge, paintFarBank, paintWater, paintGrass, paintList, paintMap, wrapX } from './diorama.js';
import { candlestick, lanternProp, candle, flicker, bottle, plate, MAT } from './props1776.js';

function paintDuskWater(g, w, h) { paintWater(g, w, h); }

export function makeRiver() {
  const g = grp(); const pipe = STR(0.03, 8);
  const TZ = 0.42, TY = 0.82;
  // ---------------- sky, ridge, far bank ----------------
  const skyC = (() => { const [c, q] = cvs(1024, 640); paintSky(q, 1024, 640, 'dusk'); return c; })();
  const sky = gplane(64, 38, skyC); sky.position.set(0, 10.5, -32); g.add(sky);
  const ridgeC = (() => { const [c, q] = cvs(1024, 384); paintForestRidge(q, 1024, 384, { layers: ['#3a356e', '#272658', '#1a1c44'], seed: 131 }); return c; })();
  const ridge = new THREE.Mesh(new THREE.PlaneGeometry(58, 11), new THREE.MeshBasicMaterial({ map: mkTex(ridgeC, { repeat: false }), transparent: true, alphaTest: 0.05, toneMapped: false, side: THREE.DoubleSide })); ridge.position.set(0, 3.9, -22); g.add(ridge);
  const bankC = (() => { const [c, q] = cvs(1024, 384); paintFarBank(q, 1024, 384, { fires: [0.25, 0.47, 0.66, 0.88] }); return c; })();
  const bank = new THREE.Mesh(new THREE.PlaneGeometry(36, 9.2), new THREE.MeshBasicMaterial({ map: mkTex(bankC, { repeat: false }), transparent: true, alphaTest: 0.04, toneMapped: false, side: THREE.DoubleSide })); bank.position.set(0, 1.55, -11.7); g.add(bank);
  // soft campfire glow sprites on the far bank (crisp radial discs, no blur)
  const glowC = (() => { const [c, q] = cvs(128, 128); const gr = q.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,214,140,0.85)'); gr.addColorStop(0.35, 'rgba(255,150,70,0.35)'); gr.addColorStop(1, 'rgba(255,120,50,0)'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return c; })();
  const fireSprites = [];
  for (const fx of [0.25, 0.47, 0.66, 0.88]) { const s = gplane(1.5, 1.5, glowC, { transparent: true }); s.material.depthWrite = false; s.position.set((fx - 0.5) * 36 * 0.98, 0.72, -11.2); g.add(s); fireSprites.push(s); }

  // ---------------- river ----------------
  const waterC = (() => { const [c, q] = cvs(1024, 512); paintDuskWater(q, 1024, 512); return c; })();
  const water = plane(60, 10.0, new THREE.MeshStandardMaterial({ map: mkTex(waterC, { repeat: false }), roughness: 0.1, metalness: 0.42, envMapIntensity: 1.45 })); water.rotation.x = -Math.PI / 2; water.position.set(0, -0.62, -6.6); g.add(water);
  // drifting glint strips (absolute time, wrapped): warm sun-path + cool sky highlights
  const glints = [];
  const gr = rng(8282);
  for (let i = 0; i < 16; i++) {
    const warm = i < 9; const w = 1.1 + gr() * 1.8, h = 0.035 + gr() * 0.05;
    const m = new THREE.MeshBasicMaterial({ color: warm ? '#ffd28a' : '#a8c2ff', transparent: true, opacity: 0.25 + gr() * 0.35, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.rotation.x = -Math.PI / 2;
    const x0 = (gr() - 0.5) * 16 + (warm ? -2.2 : 0), z = -10.2 + gr() * 7.4, v = (0.15 + gr() * 0.25) * (gr() > 0.5 ? 1 : -1);
    p.position.set(x0, -0.605, z); p.userData = { x0, v, span: 26, ph: gr() * 6.28, base: m.opacity }; g.add(p); glints.push(p);
  }
  // a small rowboat moored near the bank with a lantern on its bow
  const boat = grp();
  const hullM = std('#3a2a1e', 0.72);
  const hull = box(1.9, 0.32, 0.72, hullM); hull.position.y = 0.06; boat.add(hull);
  const bow = cone(0.36, 0.7, 8, hullM); bow.rotation.x = Math.PI / 2; bow.rotation.z = -Math.PI / 2; bow.scale.set(0.9, 1, 0.5); bow.position.set(1.2, 0.08, 0); boat.add(bow);
  for (const sz of [-1, 1]) { const gun = box(1.95, 0.07, 0.09, std('#5a4228', 0.66)); gun.position.set(0.05, 0.25, sz * 0.36); boat.add(gun); }
  for (const x of [-0.45, 0.35]) { const seat = box(0.26, 0.05, 0.68, std('#6a4c2c', 0.7)); seat.position.set(x, 0.22, 0); boat.add(seat); }
  for (const sz of [-1, 1]) { const oar = cyl(0.025, 0.025, 1.9, 6, std('#7a5c38', 0.72)); oar.rotation.z = Math.PI / 2 - 0.12; oar.rotation.y = sz * 0.18; oar.position.set(0.1, 0.34, sz * 0.3); boat.add(oar); }
  const bLan = lanternProp(0.82, 0.26, 0, { scale: 0.75 }); boat.add(bLan.grp);
  boat.position.set(2.9, -0.58, -3.6); boat.rotation.y = 0.55; g.add(boat);
  // reeds at the water's edge
  const reedM = std('#3a4a2a', 0.92);
  for (let i = 0; i < 26; i++) { const x = -5.5 + gr() * 11, z = -2.35 - gr() * 0.5; const h = 0.7 + gr() * 0.7; const rd = cone(0.03, h, 5, reedM); rd.position.set(x, h / 2 - 0.1, z); rd.rotation.z = (gr() - 0.5) * 0.25; g.add(rd); }

  // ---------------- near bluff ----------------
  const grassMat = canvasMat('w2riverGrass', 512, 512, (q, w, h) => paintGrass(q, w, h, { tint: [52, 66, 42], seed: 471 }), { roughness: 0.94, rx: 4, ry: 3, normalStrength: 1.8 });
  const bankTop = plane(44, 13.5, grassMat); bankTop.rotation.x = -Math.PI / 2; bankTop.position.set(0, 0, 4.2); g.add(bankTop);
  // cliff face at the front edge of the bluff
  const cliffMat = canvasMat('w2riverCliff', 512, 128, (q, w, h) => { q.fillStyle = '#3a3028'; q.fillRect(0, 0, w, h); const r = rng(4747); for (let i = 0; i < 80; i++) { q.fillStyle = `rgba(${r() > 0.5 ? '90,76,58' : '24,18,14'},${0.2 + r() * 0.4})`; q.beginPath(); q.ellipse(r() * w, r() * h, 8 + r() * 26, 4 + r() * 10, 0, 0, 7); q.fill(); } }, { roughness: 0.95, rx: 3, ry: 1, normalStrength: 2.0 });
  const cliff = box(44, 1.1, 0.3, cliffMat); cliff.position.set(0, -0.5, -2.55); g.add(cliff);
  // dirt path from the table to the bluff edge
  const path = meshPlane(2.4, 2.6, (() => { const [c, q] = cvs(256, 256); q.fillStyle = '#5a4a34'; q.fillRect(0, 0, 256, 256); blotch(q, 256, 256, 'rgba(120,98,64,A)', 909, 30, 70, 0.5); blotch(q, 256, 256, 'rgba(34,26,18,A)', 910, 30, 70, 0.5); speck(q, 256, 256, 911, 500, 0.1); return c; })(), { rough: 0.94 }); path.rotation.x = -Math.PI / 2; path.position.set(0.1, 0.016, -1.35); g.add(path);

  // ---------------- campaign table on the bluff ----------------
  const table = grp();
  const topMat = canvasMat('w2riverTable', 512, 256, (q, w, h) => paintWood(q, w, h, { base: [90, 56, 32], seed: 611 }), { roughness: 0.46, rx: 2, ry: 1, normalStrength: 1.5, env: 0.7 });
  const top = box(3.7, 0.1, 1.0, topMat); top.position.set(0, TY - 0.05, TZ); table.add(top);
  const apron = box(3.4, 0.2, 0.07, topMat); apron.position.set(0, TY - 0.22, TZ + 0.43); table.add(apron);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const leg = box(0.13, TY - 0.1, 0.13, topMat); leg.position.set(sx * 1.68, (TY - 0.1) / 2, TZ + sz * 0.36); table.add(leg); }
  g.add(table);
  const topY = TY + 0.004;
  // fake lists scattered at centre-left
  const listC = (() => { const [c, q] = cvs(256, 340); paintList(q, 256, 340); return c; })();
  const listMat = new THREE.MeshStandardMaterial({ map: mkTex(listC, { repeat: false }), roughness: 0.86, side: THREE.DoubleSide });
  const plainC = (() => { const [c, q] = cvs(256, 340); q.fillStyle = '#f6efd8'; q.fillRect(0, 0, 256, 340); q.strokeStyle = 'rgba(70,50,30,0.55)'; q.lineWidth = 4; for (let i = 0; i < 12; i++) { q.beginPath(); q.moveTo(24, 44 + i * 22); q.lineTo(i % 3 === 0 ? 186 : 232, 44 + i * 22); q.stroke(); } q.strokeStyle = '#8a2a22'; q.lineWidth = 5; q.strokeRect(8, 8, 240, 324); return c; })();
  const plainMat = new THREE.MeshStandardMaterial({ map: mkTex(plainC, { repeat: false }), roughness: 0.88, side: THREE.DoubleSide });
  for (const [x, z, ry, m, yy] of [[-0.05, 0.08, 0.18, plainMat, 0], [0.14, 0.02, -0.14, listMat, 0.006], [0.32, 0.1, 0.3, plainMat, 0.0], [0.24, -0.12, -0.32, listMat, 0.012], [0.1, 0.14, 0.05, plainMat, 0.018], [-0.22, -0.1, 0.42, listMat, 0.0]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.48), m); p.rotation.x = -Math.PI / 2; p.rotation.z = ry; p.position.set(x, topY + 0.01 + yy, TZ + z); p.receiveShadow = true; p.castShadow = true; g.add(p);
  }
  // folded campaign map on the right, lantern, spyglass, candlestick, inkwell & quill, wine
  const mapC = (() => { const [c, q] = cvs(512, 360); paintMap(q, 512, 360, { seed: 733, title: 'ПЕРЕПРАВА', paper: '#e6d4a8' }); return c; })();
  const mapP = meshPlane(0.86, 0.58, mapC, { rough: 0.84 }); mapP.rotation.x = -Math.PI / 2; mapP.rotation.z = -0.12; mapP.position.set(-1.15, topY, TZ - 0.02); g.add(mapP);
  const lp = lanternProp(1.28, topY, TZ - 0.06, { scale: 1.1 }); g.add(lp.grp);
  const cs = candlestick(-1.55, topY, TZ - 0.22, { h: 0.22 }); g.add(cs.grp);
  const spy = grp(); const sm = MAT.brass();
  const s1 = cyl(0.03, 0.035, 0.34, 12, sm); s1.rotation.z = Math.PI / 2; spy.add(s1); const s2 = cyl(0.024, 0.028, 0.26, 12, std('#3a2a1c', 0.4, 0.2)); s2.rotation.z = Math.PI / 2; s2.position.x = 0.28; spy.add(s2); const s3 = cyl(0.032, 0.032, 0.05, 12, sm); s3.rotation.z = Math.PI / 2; s3.position.x = 0.42; spy.add(s3);
  spy.position.set(0.92, topY + 0.036, TZ - 0.26); spy.rotation.y = 0.28; g.add(spy);
  const ink = cyl(0.05, 0.06, 0.07, 12, std('#16161e', 0.2, 0.3, { envMapIntensity: 1.3 })); ink.position.set(-0.78, topY + 0.035, TZ + 0.28); g.add(ink);
  const qv = grp(); const qs = cyl(0.007, 0.011, 0.4, 6, std('#e8e0cc', 0.8)); qs.position.y = 0.2; qv.add(qs); const qf = sph(0.085, 10, 8, std('#f4efe2', 0.82)); qf.scale.set(0.38, 1.9, 0.1); qf.position.set(0.015, 0.38, 0); qv.add(qf); qv.position.set(-0.75, topY + 0.07, TZ + 0.28); qv.rotation.z = -0.35; g.add(qv);
  g.add(bottle(1.58, topY, TZ + 0.2, { scale: 1.0, color: 'green' }));

  // ---------------- foreground trees, rocks, bushes (frame the vista; kept at the sides) ----------------
  const bark = canvasMat('w2riverBark', 256, 256, (q, w, h) => { q.fillStyle = '#3a2c20'; q.fillRect(0, 0, w, h); const r = rng(5511); for (let i = 0; i < 90; i++) { q.strokeStyle = `rgba(${r() > 0.5 ? '20,14,10' : '90,74,56'},${0.15 + r() * 0.3})`; q.lineWidth = 2 + r() * 5; const x = r() * w; q.beginPath(); q.moveTo(x, 0); q.lineTo(x + (r() - 0.5) * 30, h); q.stroke(); } }, { roughness: 0.92, rx: 1, ry: 2, normalStrength: 2.0 });
  const treeAt = (x, z, s, flip) => {
    const t = grp(); const tr = cyl(0.24 * s, 0.38 * s, 3.4 * s, 9, bark); tr.position.y = 1.7 * s; tr.rotation.z = flip * 0.06; t.add(tr);
    for (let i = 0; i < 3; i++) { const br = cyl(0.08 * s, 0.14 * s, 2.0 * s, 7, bark); br.position.set(flip * (0.5 + i * 0.3) * s, (3.2 + i * 0.3) * s, (i - 1) * 0.2 * s); br.rotation.z = -flip * (0.8 + i * 0.2); t.add(br); }
    const leafM = std('#2c4a3a', 0.94), leafM2 = std('#3a5c44', 0.94), leafM3 = std('#55704a', 0.94);
    for (const [dx, dy, dz, r, m] of [[0, 4.6, 0, 1.55, leafM], [flip * 1.3, 4.1, 0.2, 1.15, leafM2], [-flip * 0.5, 4.2, 0.4, 1.0, leafM3], [flip * 0.7, 5.3, -0.2, 1.05, leafM2], [0.1, 5.7, 0.1, 0.95, leafM3], [-flip * 1.1, 4.9, -0.3, 0.95, leafM]]) { const b = sph(r * s, 12, 9, m); b.position.set(dx * s, dy * s, dz * s); b.scale.y = 0.82; t.add(b); }
    t.position.set(x, 0, z); g.add(t);
  };
  treeAt(-4.6, -1.9, 0.95, 1); treeAt(4.85, -2.1, 1.0, -1);
  // rocks and grass tufts at the bluff edge & sides
  const rockM = std('#585a5e', 0.94);
  for (const [x, z, s] of [[-3.3, -2.05, 0.42], [-2.6, -2.25, 0.28], [3.4, -2.1, 0.36], [2.7, -2.3, 0.24], [-4.0, 1.2, 0.5], [4.2, 0.9, 0.44], [-4.3, -4.6, 0.7]]) { const rk = sph(s, 9, 7, rockM); rk.position.set(x, s * 0.35 - 0.05, z); rk.scale.set(1.3, 0.7, 1.0); rk.rotation.y = x * 1.3; g.add(rk); }
  const tuftM = std('#3e5a34', 0.94), tuftM2 = std('#54703c', 0.94);
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1; const x = side * (2.2 + gr() * 3.0), z = -2.2 + gr() * 5.4; const h = 0.25 + gr() * 0.3; for (let k = 0; k < 3; k++) { const bl = cone(0.05, h, 5, k % 2 ? tuftM : tuftM2); bl.position.set(x + (k - 1) * 0.08, h / 2, z + (gr() - 0.5) * 0.1); bl.rotation.z = (k - 1) * 0.3; bl.rotation.x = (gr() - 0.5) * 0.4; g.add(bl); } }
  // low bushes behind the table (left and right, clear of the actors)
  for (const [x, z, s] of [[-2.6, -1.3, 0.8], [-3.1, -0.9, 0.6], [2.7, -1.4, 0.75], [3.15, -0.8, 0.6]]) { const b = sph(s, 11, 8, std('#2e4a36', 0.94)); b.position.set(x, s * 0.55, z); b.scale.y = 0.8; g.add(b); }

  const flames = [cs.flame];
  const update = (sec) => {
    flicker(flames, sec, 0.14);
    for (const gl of glints) { const u = gl.userData; gl.position.x = wrapX(u.x0 + sec * u.v, u.span); gl.material.opacity = Math.max(0.05, u.base * (0.72 + 0.28 * Math.sin(sec * 1.6 + u.ph))); }
    boat.position.y = -0.58 + 0.035 * Math.sin(sec * 1.25);
    boat.rotation.z = 0.025 * Math.sin(sec * 1.05 + 0.6);
    bLan.core.scale.setScalar(0.92 + 0.1 * Math.sin(sec * 5.9)); bLan.glow.material.opacity = 0.22 + 0.05 * Math.sin(sec * 4.7);
    fireSprites.forEach((s, i) => { s.scale.setScalar(0.9 + 0.12 * Math.sin(sec * (5.1 + i * 1.3) + i * 1.7)); });
    lp.core.scale.setScalar(0.94 + 0.08 * Math.sin(sec * 6.7) + 0.04 * Math.sin(sec * 11.3)); lp.glow.material.opacity = 0.22 + 0.05 * Math.sin(sec * 5.3);
  };
  update(0);
  return { group: g, update };
}
