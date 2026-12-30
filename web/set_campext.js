// SET — the Continental camp at night (exterior diorama): huge moon & stars, layered pine ridges,
// a big glowing commander's tent in the middle, distant ridge tents with lantern light, a campfire
// with a tripod pot and rising sparks, painted sentries, stacked muskets, barrels, a supply wagon.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, std, basic, gplane, meshPlane, blotch, speck, grp, box, cyl, sph, torus, cone, plane, STR, FONT } from './diorama.js';
import { paintSky, paintForestRidge, paintGrass, paintCanvasCloth, paintPlanks, paintWood, wrapX } from './diorama.js';
import { ridgeTent, pineTree, pineCutout, barrel, crate, musket, lanternProp, candle, flicker, MAT } from './props1776.js';

function paintGlowRadial(col) {
  const [c, q] = cvs(128, 128); const gr = q.createRadialGradient(64, 64, 2, 64, 64, 64);
  if (col === 'fire') { gr.addColorStop(0, 'rgba(255,224,150,0.95)'); gr.addColorStop(0.3, 'rgba(255,150,64,0.55)'); gr.addColorStop(0.7, 'rgba(255,100,40,0.2)'); gr.addColorStop(1, 'rgba(255,90,30,0)'); }
  else { gr.addColorStop(0, 'rgba(255,226,160,0.95)'); gr.addColorStop(0.35, 'rgba(255,170,80,0.5)'); gr.addColorStop(1, 'rgba(255,130,50,0)'); }
  q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return c;
}
function paintSentry(g, w, h) {
  g.clearRect(0, 0, w, h);
  const cx = w * 0.5;
  // legs & boots
  g.fillStyle = '#1a1620'; g.fillRect(cx - 26, h * 0.62, 22, h * 0.34); g.fillRect(cx + 6, h * 0.62, 22, h * 0.34);
  g.fillStyle = '#e0d4bc'; g.fillRect(cx - 26, h * 0.62, 22, h * 0.1); g.fillRect(cx + 6, h * 0.62, 22, h * 0.1);
  // red coat with warm rim on the left, cold shadow on the right
  g.fillStyle = '#7e2228'; g.beginPath(); g.moveTo(cx - 48, h * 0.3); g.lineTo(cx + 48, h * 0.3); g.lineTo(cx + 54, h * 0.68); g.lineTo(cx - 54, h * 0.68); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,160,90,0.45)'; g.fillRect(cx - 48, h * 0.3, 16, h * 0.38);
  g.fillStyle = 'rgba(10,14,34,0.5)'; g.fillRect(cx + 26, h * 0.3, 28, h * 0.38);
  g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(cx - 16, h * 0.3); g.lineTo(cx + 16, h * 0.3); g.lineTo(cx, h * 0.48); g.closePath(); g.fill();
  g.fillStyle = '#d8b25c'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(cx + (i % 2 ? 14 : -14), h * 0.36 + i * 22, 4.5, 0, 7); g.fill(); }
  // arms + musket
  g.fillStyle = '#6e1e24'; g.fillRect(cx + 34, h * 0.32, 22, h * 0.28); g.fillStyle = '#e8dcc0'; g.fillRect(cx + 34, h * 0.58, 22, h * 0.06);
  g.strokeStyle = '#1c1618'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + 62, h * 0.2); g.lineTo(cx + 66, h * 0.92); g.stroke();
  g.strokeStyle = '#c8ccd8'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 62, h * 0.2); g.lineTo(cx + 63, h * 0.06); g.stroke();
  // head + tricorn
  g.fillStyle = '#e8d2b4'; g.beginPath(); g.arc(cx, h * 0.24, 22, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,180,110,0.4)'; g.beginPath(); g.arc(cx - 8, h * 0.24, 14, 0, 7); g.fill();
  g.fillStyle = '#16141c'; g.beginPath(); g.moveTo(cx - 48, h * 0.2); g.quadraticCurveTo(cx - 20, h * 0.12, cx, h * 0.1); g.quadraticCurveTo(cx + 20, h * 0.12, cx + 48, h * 0.2); g.quadraticCurveTo(cx, h * 0.26, cx - 48, h * 0.2); g.fill();
  g.beginPath(); g.moveTo(cx - 30, h * 0.2); g.lineTo(cx, h * 0.05); g.lineTo(cx + 30, h * 0.2); g.closePath(); g.fill();
  g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(cx - 14, h * 0.17, 5, 0, 7); g.fill();
}

export function makeCampExt() {
  const g = grp(); const pipe = STR(0.03, 8); const r = rng(6611);
  // ---------------- sky + forest ridges ----------------
  const skyC = (() => { const [c, q] = cvs(1024, 640); paintSky(q, 1024, 640, 'night'); return c; })();
  const sky = gplane(68, 42, skyC); sky.position.set(0, 11.5, -30); g.add(sky);
  const ridgeC = (() => { const [c, q] = cvs(1024, 384); paintForestRidge(q, 1024, 384, { layers: ['#1c2a5a', '#111d44', '#0a1432'], seed: 177 }); return c; })();
  const ridge = new THREE.Mesh(new THREE.PlaneGeometry(60, 13), new THREE.MeshBasicMaterial({ map: mkTex(ridgeC, { repeat: false }), transparent: true, alphaTest: 0.05, toneMapped: false, side: THREE.DoubleSide })); ridge.position.set(0, 4.6, -19.5); g.add(ridge);
  // a moonlit river peeking through the far trees
  const riverC = (() => { const [c, q] = cvs(512, 64); const gr = q.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#33457e'); gr.addColorStop(0.5, '#1c2c60'); gr.addColorStop(1, '#0e1838'); q.fillStyle = gr; q.fillRect(0, 0, 512, 64); const rr = rng(31); for (let i = 0; i < 70; i++) { q.fillStyle = `rgba(170,196,255,${0.15 + rr() * 0.4})`; q.fillRect(rr() * 512, rr() * 64, 10 + rr() * 40, 2); } for (let i = 0; i < 30; i++) { q.fillStyle = `rgba(255,220,160,${0.2 + rr() * 0.35})`; q.fillRect(rr() * 512, rr() * 64, 8 + rr() * 24, 2); } return c; })();
  const river = gplane(30, 2.6, riverC); river.position.set(1.5, 0.5, -14.8); g.add(river);

  // ---------------- ground & path ----------------
  const grassMat = canvasMat('w2campGrass', 512, 512, (q, w, h) => paintGrass(q, w, h, { tint: [34, 50, 44], seed: 811 }), { roughness: 0.95, rx: 4, ry: 4, normalStrength: 2.0 });
  const ground = plane(46, 46, grassMat); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -3); g.add(ground);
  const pathC = (() => { const [c, q] = cvs(256, 512); q.fillStyle = '#4a4034'; q.fillRect(0, 0, 256, 512); blotch(q, 256, 512, 'rgba(104,90,66,A)', 812, 36, 80, 0.5); blotch(q, 256, 512, 'rgba(22,20,18,A)', 813, 36, 80, 0.5); speck(q, 256, 512, 814, 700, 0.1); return c; })();
  const path = meshPlane(2.6, 7.5, pathC, { rough: 0.95 }); path.rotation.x = -Math.PI / 2; path.position.set(0.25, 0.015, -0.4); g.add(path);

  // ---------------- big commander's tent (A-frame ridge tent, centre-left, behind the actor) ----------------
  const TENT = { x: -0.25, z: -5.6, w: 1.45, len: 3.0, h: 2.55 };
  const tentMat = canvasMat('w2campCanvas', 512, 512, (q, w, h) => paintCanvasCloth(q, w, h, { tint: [186, 174, 148], seed: 861 }), { roughness: 0.92, normalStrength: 1.5, rx: 2, ry: 1 });
  const tentSideMat = new THREE.MeshStandardMaterial({ map: tentMat.map, roughness: 0.92, side: THREE.DoubleSide });
  const redCloth = std('#7c2228', 0.86), woodM = std('#3c2c1e', 0.8);
  const bigTent = grp(); const tw = TENT.w, tl = TENT.len, th = TENT.h;
  const slopeL = Math.hypot(tw, th), ang = Math.atan2(th, tw);
  for (const sx of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(slopeL, tl), tentSideMat); pl.position.set(sx * tw / 2, th / 2, 0); pl.rotation.z = sx * (Math.PI / 2 - ang); pl.castShadow = true; pl.receiveShadow = true; bigTent.add(pl); }
  const tri = new THREE.Shape(); tri.moveTo(-tw, 0); tri.lineTo(tw, 0); tri.lineTo(0, th); tri.closePath();
  const backT = new THREE.Mesh(new THREE.ShapeGeometry(tri), tentSideMat); backT.position.z = -tl / 2; bigTent.add(backT);
  const frontT = new THREE.Mesh(new THREE.ShapeGeometry(tri), tentSideMat); frontT.position.z = tl / 2 + 0.005; bigTent.add(frontT);
  // ridge pole resting on two upright poles + guy ropes with pegs
  const ridgePole = cyl(0.045, 0.05, tl + 0.7, 8, woodM); ridgePole.rotation.x = Math.PI / 2; ridgePole.position.set(0, th + 0.07, 0); bigTent.add(ridgePole);
  for (const sz of [-1, 1]) {
    const up = cyl(0.05, 0.06, th + 0.08, 8, woodM); up.position.set(0, (th + 0.08) / 2, sz * (tl / 2 + 0.12)); bigTent.add(up);
    const knob = sph(0.065, 8, 6, woodM); knob.position.set(0, th + 0.16, sz * (tl / 2 + 0.12)); bigTent.add(knob);
    for (const sx of [-1, 1]) {
      bigTent.add(pipe([sx * tw, 0.24, sz * tl / 2], [sx * (tw + 0.95), 0.03, sz * (tl / 2 + 0.85)], std('#b09a74', 0.9), 0.014));
      const peg = cyl(0.025, 0.03, 0.2, 6, woodM); peg.position.set(sx * (tw + 0.95), 0.08, sz * (tl / 2 + 0.85)); peg.rotation.x = sx * 0.35; bigTent.add(peg);
    }
  }
  // triangular doorway (dark interior with warm lantern glow, desk & candle) — mapped onto the gable triangle
  const doorC = (() => { const [c, q] = cvs(256, 384); q.fillStyle = '#1a120e'; q.fillRect(0, 0, 256, 384); const gr = q.createRadialGradient(140, 250, 6, 132, 232, 210); gr.addColorStop(0, 'rgba(255,214,130,1)'); gr.addColorStop(0.32, 'rgba(255,150,60,0.85)'); gr.addColorStop(0.72, 'rgba(110,44,14,0.5)'); gr.addColorStop(1, 'rgba(20,10,6,0)'); q.fillStyle = gr; q.fillRect(0, 0, 256, 384);
    // desk silhouette + candle + papers on it
    q.fillStyle = '#150d0a'; q.fillRect(30, 300, 196, 18); q.fillRect(48, 318, 16, 66); q.fillRect(192, 318, 16, 66);
    q.fillStyle = '#f0e0b8'; q.beginPath(); q.moveTo(86, 298); q.lineTo(134, 290); q.lineTo(148, 298); q.lineTo(100, 304); q.closePath(); q.fill();
    q.fillStyle = '#ffd98a'; q.beginPath(); q.ellipse(164, 274, 7, 16, 0, 0, 7); q.fill(); q.fillStyle = '#fff6d8'; q.beginPath(); q.ellipse(164, 276, 3, 9, 0, 0, 7); q.fill();
    // hanging lantern from ridge
    q.strokeStyle = '#150d0a'; q.lineWidth = 3; q.beginPath(); q.moveTo(92, 0); q.lineTo(92, 88); q.stroke(); q.fillStyle = '#1a1210'; q.fillRect(80, 88, 24, 8); q.fillStyle = '#ffcf7a'; q.beginPath(); q.ellipse(92, 108, 9, 13, 0, 0, 7); q.fill(); q.fillStyle = '#1a1210'; q.fillRect(78, 116, 28, 6);
    return c; })();
  const dW = 0.54, dH = 1.72;
  const dShape = new THREE.Shape(); dShape.moveTo(-dW, 0); dShape.lineTo(dW, 0); dShape.lineTo(0, dH); dShape.closePath();
  const dGeo = new THREE.ShapeGeometry(dShape); const dPos = dGeo.attributes.position, dUv = dGeo.attributes.uv;
  for (let i = 0; i < dPos.count; i++) dUv.setXY(i, (dPos.getX(i) + dW) / (2 * dW), dPos.getY(i) / dH);
  dUv.needsUpdate = true;
  const door = new THREE.Mesh(dGeo, new THREE.MeshBasicMaterial({ map: mkTex(doorC, { repeat: false }), toneMapped: false }));
  door.position.set(0, 0.02, tl / 2 + 0.03); bigTent.add(door);
  // red trim flush along the gable slopes and doorway edges (no floating beam)
  const dl = Math.hypot(dW, dH), da = Math.atan2(dH, dW);
  for (const sx of [-1, 1]) {
    const gt = box(slopeL + 0.05, 0.075, 0.035, redCloth); gt.position.set(sx * tw / 2, th / 2 + 0.01, tl / 2 + 0.045); gt.rotation.z = -sx * ang; bigTent.add(gt);
    const dt = box(dl + 0.04, 0.055, 0.03, redCloth); dt.position.set(sx * dW / 2, 0.02 + dH / 2, tl / 2 + 0.055); dt.rotation.z = -sx * da; bigTent.add(dt);
  }
  // small banner pole right of the tent (clear of the actors), flag hangs toward the tent
  const bpx = tw + 0.42, bpz = tl / 2 + 0.16;
  const bpole = cyl(0.03, 0.035, 2.35, 8, woodM); bpole.position.set(bpx, 1.175, bpz); bigTent.add(bpole);
  const bfin = sph(0.045, 8, 6, MAT.brass()); bfin.position.set(bpx, 2.37, bpz); bigTent.add(bfin);
  const bC = (() => { const [c, q] = cvs(192, 128); q.fillStyle = '#22345e'; q.fillRect(0, 0, 192, 128); q.fillStyle = '#fff6e0'; for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2, x = 96 + Math.cos(a) * 38, y = 66 + Math.sin(a) * 38; q.beginPath(); q.arc(x, y, 5, 0, 7); q.fill(); } q.strokeStyle = '#c9a24a'; q.lineWidth = 6; q.strokeRect(4, 4, 184, 120); return c; })();
  const bn = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.52), new THREE.MeshStandardMaterial({ map: mkTex(bC, { repeat: false }), roughness: 0.86, side: THREE.DoubleSide }));
  bn.geometry.translate(-0.39, 0, 0); bn.position.set(bpx - 0.02, 1.94, bpz); bn.rotation.y = -0.25; bigTent.add(bn);
  bigTent.position.set(TENT.x, 0, TENT.z); g.add(bigTent);
  // warm lantern glow sprite at the doorway
  const glowWarm = gplane(2.0, 2.0, paintGlowRadial('warm'), { transparent: true }); glowWarm.material.depthWrite = false; glowWarm.position.set(TENT.x, 1.15, TENT.z + tl / 2 + 0.14); g.add(glowWarm);

  // ---------------- distant tents, pines, sentries ----------------
  g.add(ridgeTent(-5.1, -6.8, { w: 1.55, len: 2.5, h: 2.1, tint: [176, 164, 140], glow: true, ry: 0.35 }));
  g.add(ridgeTent(5.15, -7.2, { w: 1.65, len: 2.6, h: 2.25, tint: [164, 154, 134], glow: true, ry: -0.4 }));
  g.add(ridgeTent(-2.9, -8.9, { w: 1.4, len: 2.3, h: 1.95, tint: [150, 144, 132], glow: false, ry: 0.12 }));
  g.add(ridgeTent(3.1, -9.4, { w: 1.5, len: 2.4, h: 2.05, tint: [168, 156, 134], glow: true, ry: -0.15 }));
  g.add(ridgeTent(-7.6, -10.2, { w: 1.5, len: 2.4, h: 2.0, tint: [140, 138, 132], glow: true, ry: 0.5 }));
  // 3D pines (sides & mid) + layered pine cut-outs (far)
  for (const [x, z, s] of [[-6.7, -4.6, 1.25], [-8.2, -7.8, 1.55], [6.9, -4.2, 1.3], [8.3, -6.0, 1.5], [-3.9, -11.0, 1.5], [4.6, -11.3, 1.6], [0.6, -12.2, 1.45], [-9.5, -3.2, 1.4], [9.8, -9.0, 1.6]]) g.add(pineTree(x, z, s, { col: '#162e34', col2: '#1e3c40' }));
  for (const [x, z, w, h, col, sd] of [[-12.5, -13.5, 6.0, 12, '#0c1830', 3], [-8.0, -14.2, 5.2, 11, '#0a1430', 5], [9.0, -13.8, 5.8, 12, '#0c1830', 7], [13.2, -12.9, 5.4, 11, '#0a1430', 9], [-2.0, -15.0, 5.0, 10, '#0a1430', 11], [3.6, -15.2, 5.2, 10.5, '#0b1532', 13]]) g.add(pineCutout(x, 0, z, w, h, col, sd));
  // painted sentries near the campfire / far tents
  const sentryM = (() => { const [c, q] = cvs(200, 360); paintSentry(q, 200, 360); return new THREE.MeshBasicMaterial({ map: mkTex(c, { repeat: false }), transparent: true, alphaTest: 0.3, toneMapped: false, side: THREE.DoubleSide }); })();
  const sentry = (x, z, w, h, ry, flip) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w * (flip ? -1 : 1), h), sentryM); p.position.set(x, h / 2, z); p.rotation.y = ry; g.add(p); };
  sentry(4.55, -5.6, 0.95, 1.75, -0.35, false); sentry(1.55, -7.6, 0.9, 1.7, 0.25, true); sentry(-4.2, -5.2, 0.9, 1.72, 0.5, false);

  // ---------------- campfire with tripod pot & rising sparks ----------------
  const fire = grp(); const FX = 3.15, FZ = -3.75;
  const stoneM = std('#565860', 0.94);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const st = sph(0.13 + r() * 0.05, 9, 7, stoneM); st.position.set(Math.cos(a) * 0.46, 0.07, Math.sin(a) * 0.46); st.scale.y = 0.7; fire.add(st); }
  for (let i = 0; i < 4; i++) { const lg = cyl(0.06, 0.08, 0.8, 8, std('#2e2018', 0.9)); lg.rotation.z = Math.PI / 2 - 0.35; lg.rotation.y = i * 0.8 + 0.3; lg.position.set(Math.cos(i * 0.8 + 0.3) * 0.14, 0.17, Math.sin(i * 0.8 + 0.3) * 0.14); fire.add(lg); }
  const ember = sph(0.2, 12, 8, basic('#ff8a3a')); ember.position.y = 0.12; ember.scale.y = 0.5; fire.add(ember);
  const flames = grp();
  const fc1 = cone(0.2, 0.66, 8, basic('#ff7a22')); fc1.position.y = 0.33; flames.add(fc1);
  const fc2 = cone(0.13, 0.52, 8, basic('#ffa634')); fc2.position.set(0.04, 0.42, 0.02); flames.add(fc2);
  const fc3 = cone(0.075, 0.34, 7, basic('#ffd66a')); fc3.position.set(-0.02, 0.32, 0.03); flames.add(fc3);
  const fc4 = cone(0.04, 0.2, 6, basic('#fff4cc')); fc4.position.set(0.01, 0.24, 0.04); flames.add(fc4);
  flames.position.y = 0.12; fire.add(flames);
  // tripod + cauldron
  const potM = std('#1c1e24', 0.5, 0.55);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.4; fire.add(pipe([Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], [0, 1.5, 0], std('#3a2c20', 0.85), 0.028)); }
  const caul = sph(0.24, 14, 10, potM); caul.position.y = 0.85; caul.scale.y = 0.82; fire.add(caul);
  const rim = torus(0.21, 0.025, potM, 6, 18); rim.rotation.x = Math.PI / 2; rim.position.y = 1.04; fire.add(rim);
  const hanger = cyl(0.012, 0.012, 0.45, 5, MAT.iron()); hanger.position.y = 1.28; fire.add(hanger);
  fire.position.set(FX, 0, FZ); g.add(fire);
  const fireGlow = gplane(3.6, 3.6, paintGlowRadial('fire'), { transparent: true }); fireGlow.material.depthWrite = false; fireGlow.position.set(FX, 0.5, FZ + 0.1); g.add(fireGlow);
  // rising sparks: absolute-time wrapped particles
  const sparkM = [basic('#ffd27a'), basic('#ff9a3a'), basic('#fff0c0')];
  const sparks = [];
  for (let i = 0; i < 16; i++) { const sp = sph(0.018 + r() * 0.012, 5, 4, sparkM[i % 3]); g.add(sp); sparks.push({ m: sp, ph: r(), sp: 0.35 + r() * 0.3, rad: 0.12 + r() * 0.26, wob: 1.5 + r() * 2.5, x0: (r() - 0.5) * 0.3 }); }
  const secondFire = gplane(2.4, 2.4, paintGlowRadial('fire'), { transparent: true }); secondFire.material.depthWrite = false; secondFire.position.set(-5.1, 0.55, -5.3); g.add(secondFire);
  const ember2 = cone(0.16, 0.45, 7, basic('#ffa634')); ember2.position.set(-5.1, 0.24, -5.35); g.add(ember2);

  // ---------------- props: stacked muskets, barrels, crates, wagon, rocks, bushes ----------------
  // stacked muskets in a leaning rack beside the tent (clear of the canvas slope)
  const rack = grp(); const rkM = std('#3c2c1e', 0.8);
  for (const dx of [-0.16, 0.16]) { const p = cyl(0.025, 0.03, 1.05, 6, rkM); p.position.set(dx, 0.52, 0.14); rack.add(p); }
  const rbar = box(0.46, 0.05, 0.05, rkM); rbar.position.set(0, 0.98, 0.14); rack.add(rbar);
  for (let i = 0; i < 4; i++) { const m = grp(); const st = box(0.055, 1.2, 0.055, std('#5a3a20', 0.72)); st.position.y = 0.6; m.add(st); const b = cyl(0.016, 0.016, 0.5, 6, MAT.iron()); b.position.y = 1.45; m.add(b); const bay = cone(0.014, 0.2, 6, std('#c8ccd4', 0.3, 0.9)); bay.position.y = 1.8; m.add(bay); m.position.set(-0.15 + i * 0.1, 0.02, 0.05 - (i % 2) * 0.05); m.rotation.z = 0.1 + i * 0.03; rack.add(m); }
  rack.position.set(2.05, 0, -4.55); g.add(rack);
  g.add(barrel(-2.6, 0, -3.4, { scale: 0.95, color: '#5a3e26' })); g.add(barrel(-3.25, 0, -3.25, { scale: 0.82, color: '#5a3e26' })); g.add(crate(4.25, 0, -2.6, 0.8, { ry: -0.25, color: '#5a3e26' })); g.add(crate(4.35, 0.8, -2.55, 0.56, { ry: 0.3, color: '#5a3e26' }));
  g.add(crate(-2.15, 0, -2.55, 0.62, { ry: 0.2, color: '#5a3e26' }));
  // drum near the fire
  const drum = grp(); const db = cyl(0.3, 0.3, 0.38, 16, std('#6e2424', 0.6)); db.position.y = 0.19; drum.add(db); for (const yy of [0.03, 0.35]) { const h = torus(0.305, 0.02, MAT.brass(), 6, 20); h.rotation.x = Math.PI / 2; h.position.y = yy; drum.add(h); } const dt = cyl(0.29, 0.29, 0.02, 16, std('#e0d4b8', 0.78)); dt.position.y = 0.385; drum.add(dt); drum.position.set(2.05, 0, -3.1); g.add(drum);
  // supply wagon silhouette far-left
  const wagon = grp(); const wM = std('#2e2620', 0.86);
  const bed = box(2.6, 0.16, 1.3, wM); bed.position.y = 0.95; wagon.add(bed);
  for (const sx of [-1, 1]) { const side = box(2.6, 0.55, 0.08, wM); side.position.set(0, 1.28, sx * 0.64); wagon.add(side); } const front = box(0.08, 0.55, 1.3, wM); front.position.set(1.3, 1.28, 0); wagon.add(front);
  const cover = cyl(0.78, 0.78, 2.5, 12, std('#8a8070', 0.9), false); cover.rotation.z = Math.PI / 2; cover.position.y = 1.52; cover.scale.set(1, 1, 0.75); wagon.add(cover);
  for (const sx of [-0.85, 0.85]) for (const sz of [-1, 1]) { const wh = torus(0.52, 0.06, wM, 8, 20); wh.position.set(sx, 0.52, sz * 0.72); wagon.add(wh); for (let k = 0; k < 4; k++) { const sp = box(0.08, 0.96, 0.06, wM); sp.position.set(sx, 0.52, sz * 0.72); sp.rotation.z = k * Math.PI / 4; wagon.add(sp); } }
  wagon.position.set(-7.4, 0, -5.2); wagon.rotation.y = 0.5; g.add(wagon);
  // foreground rocks, bushes, grass tufts (sides only)
  const rockM = std('#4c5058', 0.94);
  for (const [x, z, s] of [[-2.7, -0.4, 0.42], [-3.3, 0.2, 0.3], [2.9, -0.2, 0.36], [3.5, 0.5, 0.28], [-4.2, 1.5, 0.55], [4.3, 1.7, 0.5]]) { const rk = sph(s, 9, 7, rockM); rk.position.set(x, s * 0.35, z); rk.scale.set(1.3, 0.7, 1); rk.rotation.y = x * 1.7; g.add(rk); }
  const bushM = std('#1c342e', 0.95), bushM2 = std('#264238', 0.95);
  for (const [x, z, s] of [[-3.2, 0.7, 0.65], [-2.85, 0.45, 0.45], [3.4, 0.9, 0.7], [3.0, 0.6, 0.48], [-4.6, -0.6, 0.8], [4.8, -0.8, 0.85]]) { const b = sph(s, 11, 8, r() > 0.5 ? bushM : bushM2); b.position.set(x, s * 0.55, z); b.scale.y = 0.8; g.add(b); }
  const tuftM = std('#263e32', 0.95), tuftM2 = std('#324f3c', 0.95);
  for (let i = 0; i < 34; i++) { const side = i % 2 ? 1 : -1; const x = side * (2.4 + r() * 3.8), z = -1.8 + r() * 5.6; const h = 0.12 + r() * 0.12; for (let k = 0; k < 3; k++) { const bl = cone(0.02, h, 5, k % 2 ? tuftM : tuftM2); bl.position.set(x + (k - 1) * 0.05, h / 2, z + (r() - 0.5) * 0.1); bl.rotation.z = (k - 1) * 0.35; g.add(bl); } }
  // a dark framing pine branch top-left & top-right (foreground depth)
  for (const [x, z, s, fl] of [[-4.5, 1.2, 1.25, 1], [4.6, 1.0, 1.2, -1]]) { const tr = cyl(0.16 * s, 0.24 * s, 4.6 * s, 8, std('#2a2018', 0.92)); tr.position.set(x, 2.3 * s, z); tr.rotation.z = fl * 0.05; g.add(tr); for (const [dx, dy, dz, rr] of [[fl * 0.2, 4.9, 0, 1.5], [fl * 1.3, 4.4, 0.2, 1.15], [-fl * 0.7, 4.7, 0.3, 1.2]]) { const b = sph(rr * s, 12, 9, std('#16282c', 0.95)); b.position.set(x + dx * s, dy * s, z + dz * s); b.scale.y = 0.82; g.add(b); } }

  const update = (sec) => {
    // campfire: absolute-time flicker of flame cones & ember
    flames.children.forEach((f, i) => { const k = 1 + 0.2 * Math.sin(sec * (9.4 + i * 1.8) + i * 1.4) + 0.1 * Math.sin(sec * (14.6 + i * 0.7) + i); f.scale.set(1 + (k - 1) * 0.5, k, 1); f.rotation.z = 0.13 * Math.sin(sec * (7.1 + i) + i * 0.9); });
    flames.rotation.y = sec * 1.4;
    ember.material.color.setRGB(1, 0.48 + 0.08 * Math.sin(sec * 8.9), 0.2);
    ember2.scale.y = 1 + 0.22 * Math.sin(sec * 10.3 + 1.1) + 0.1 * Math.sin(sec * 6.1);
    fireGlow.scale.setScalar(0.94 + 0.08 * Math.sin(sec * 6.7) + 0.04 * Math.sin(sec * 11.1)); fireGlow.material.opacity = 0.86 + 0.1 * Math.sin(sec * 5.9);
    glowWarm.material.opacity = 0.88 + 0.08 * Math.sin(sec * 4.7 + 0.8);
    // sparks rise on absolute time: phase = fract(sec * speed + offset)
    for (const s of sparks) { const u = (sec * s.sp + s.ph) % 1; s.m.position.set(FX + s.x0 + Math.sin(sec * s.wob + s.ph * 9) * s.rad * (0.4 + u), 0.5 + u * 2.3, FZ + 0.15 + Math.cos(sec * s.wob * 0.8 + s.ph * 5) * s.rad * 0.6); const k = Math.max(0.001, (1 - u) * (0.6 + 0.4 * Math.sin(sec * 13 + s.ph * 20))); s.m.scale.setScalar(k); }
  };
  update(0);
  return { group: g, update };
}
