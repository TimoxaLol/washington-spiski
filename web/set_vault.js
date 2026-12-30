// SET — the candlelit cellar with an enormous empty iron safe (the "empty safe / million" parable).
// Stone vault walls, flagstone floor, a blue-lit stone stair behind an iron gate, torches,
// ox-blood wooden chest, barrels, crates, chains — and the huge open safe with its dial & wheel.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, std, basic, gplane, meshPlane, blotch, speck, grp, box, cyl, sph, torus, cone, plane, STR, FONT } from './diorama.js';
import { paintPlanks, paintWood, paintStone, paintCarpet } from './diorama.js';
import { barrel, crate, candle, flicker, sconce, MAT } from './props1776.js';

function paintFontBackdrop(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0e2a5a'); gr.addColorStop(0.45, '#2a5aa0'); gr.addColorStop(0.8, '#4a7ac0'); gr.addColorStop(1, '#1a2e58');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // moon glow at the top of the stair
  const mg = g.createRadialGradient(w * 0.5, h * 0.18, 4, w * 0.5, h * 0.2, w * 0.6); mg.addColorStop(0, 'rgba(210,230,255,0.95)'); mg.addColorStop(0.4, 'rgba(120,170,255,0.4)'); mg.addColorStop(1, 'rgba(40,80,180,0)'); g.fillStyle = mg; g.fillRect(0, 0, w, h);
  // gate bars
  g.fillStyle = '#0c1424'; for (let x = 16; x < w; x += 34) g.fillRect(x, 0, 9, h); g.fillRect(0, h * 0.3, w, 10); g.fillRect(0, h * 0.72, w, 10);
  for (let y = 20; y < h * 0.3; y += 33) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.strokeStyle = '#0c1424'; g.lineWidth = 5; g.stroke(); }
}
function paintCobweb(g, w, h) {
  g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(214,222,236,0.5)'; g.lineWidth = 2;
  for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w, Math.sin(a) * h); g.stroke(); }
  for (const r of [0.25, 0.48, 0.72, 0.94]) { g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; const x = Math.cos(a) * w * r, y = Math.sin(a) * h * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
}
function paintScratches(g, w, h) { paintStone(g, w, h, { tint: [92, 90, 92], brickW: 150, brickH: 78, seed: 1201 }); }
function paintFlagstones(g, w, h) { paintStone(g, w, h, { tint: [84, 82, 84], brickW: 128, brickH: 128, seed: 1301 }); }

export function makeVault() {
  const g = grp(); const pipe = STR(0.03, 8);
  const XL = -5.3, XR = 5.3, ZB = -4.5, ZF = 4.2, CH = 3.9;
  const floorMat = canvasMat('w2vaultFloor', 512, 512, paintFlagstones, { roughness: 0.7, rx: 4, ry: 4, normalStrength: 2.2, env: 0.55 });
  const floor = plane(11.2, 9.4, floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -0.2); g.add(floor);
  // damp puddle sheen strips (glossy planes, very low)
  for (const [x, z, w, d] of [[-2.2, -1.6, 1.6, 0.8], [0.6, 1.1, 1.9, 0.6], [3.4, -0.2, 1.2, 0.9]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std('#26324a', 0.06, 0.2, { envMapIntensity: 1.5, transparent: true, opacity: 0.42 })); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.012, z); g.add(p); }

  const wallMat = canvasMat('w2vaultWall', 512, 512, paintScratches, { roughness: 0.94, rx: 2, ry: 1, normalStrength: 2.4 });
  const back = box(11.0, CH, 0.3, wallMat); back.position.set(0, CH / 2, ZB - 0.05); g.add(back);
  for (const sx of [-1, 1]) { const side = box(0.3, CH, ZF - ZB, wallMat); side.position.set(sx * (XR + 0.05), CH / 2, (ZF + ZB) / 2); g.add(side); }
  // ceiling: barrel-vault ribs (three iron/stone arches) + dark slab
  const ceil = box(11.2, 0.14, 9.4, std('#16161c', 0.9)); ceil.position.set(0, CH + 0.02, -0.2); g.add(ceil);
  const ribMat = canvasMat('w2vaultRib', 256, 128, (q, w, h) => paintStone(q, w, h, { tint: [104, 100, 96], brickW: 84, brickH: 42, seed: 1411 }), { roughness: 0.92, normalStrength: 2.0 });
  for (const zz of [-3.6, -1.7, 0.2, 2.1]) {
    const arch = torus(5.3, 0.24, ribMat, 8, 30, Math.PI); arch.position.set(0, 1.5, zz); arch.scale.set(1, 0.46, 1); g.add(arch);
  }
  for (const xx of [-3.8, -1.9, 0, 1.9, 3.8]) { const b = box(0.26, 0.3, 9.0, std('#3a2a1e', 0.86)); b.position.set(xx, CH - 0.22, -0.2); g.add(b); }

  // ---------------- blue-lit stair + iron gate (back-left) ----------------
  const stair = grp();
  for (let i = 0; i < 7; i++) {
    const st = box(1.9, 0.24, 0.42, canvasMat('w2vaultStep', 256, 128, (q, w, h) => paintStone(q, w, h, { tint: [96, 92, 90], brickW: 90, brickH: 50, seed: 1511 }), { roughness: 0.9, normalStrength: 1.8 })); st.position.set(-3.95, 0.12 + i * 0.24, -1.75 - i * 0.38); stair.add(st);
  }
  // stair side wall (low parapet)
  const par = box(0.22, 1.4, 2.8, wallMat); par.position.set(-2.85, 1.3, -2.9); par.rotation.x = 0.55; stair.add(par);
  // iron handrail
  for (let i = 0; i < 5; i++) { const x = -3.02, zz = -1.9 - i * 0.5; const post = cyl(0.025, 0.025, 1.0, 6, MAT.iron()); post.position.set(x, 0.9 + i * 0.33, zz); stair.add(post); }
  stair.add(pipe([-3.02, 1.42, -1.9], [-3.02, 3.38, -4.0], MAT.iron(), 0.035));
  // glowing gate opening at the top of the stair (cold moonlight pouring in)
  const gate = gplane(1.9, 2.6, (() => { const [c, q] = cvs(256, 340); paintFontBackdrop(q, 256, 340); return c; })()); gate.position.set(-3.95, 2.75, ZB + 0.13); stair.add(gate);
  // iron gate frame
  for (const [dx, dy, w, h] of [[0, 1.38, 2.2, 0.18], [-1.0, 0, 0.18, 2.8], [1.0, 0, 0.18, 2.8]]) { const f = box(w, h, 0.16, MAT.iron()); f.position.set(-3.95 + dx, 2.75 + dy, ZB + 0.18); stair.add(f); }
  g.add(stair);

  // ---------------- torches / sconces on the back wall ----------------
  const sc1 = sconce(-1.15, 1.95, ZB + 0.22); g.add(sc1.grp);
  const sc2 = sconce(4.05, 1.95, ZB + 0.22); g.add(sc2.grp);
  // wall chains
  for (const [x, y, len] of [[-0.4, 3.2, 1.2], [0.25, 3.0, 0.8], [2.9, 3.4, 1.0]]) { const ch = cyl(0.022, 0.022, len, 6, MAT.iron()); ch.position.set(x, y - len / 2, ZB + 0.35); g.add(ch); const hk = torus(0.07, 0.02, MAT.iron(), 6, 12, Math.PI * 1.4); hk.position.set(x, y - len - 0.04, ZB + 0.35); hk.rotation.y = 0.5; g.add(hk); }

  // ---------------- THE SAFE ----------------
  const SX = 2.25, SZ = -3.15, SW = 2.15, SH = 2.45, SD = 1.5; // centre x, centre z, width, height, depth
  const steel = canvasMat('w2vaultSteel', 256, 256, (q, w, h) => { q.fillStyle = '#3a3f48'; q.fillRect(0, 0, w, h); blotch(q, w, h, 'rgba(10,12,18,A)', 1601, 26, 90, 0.5); blotch(q, w, h, 'rgba(140,150,168,A)', 1602, 18, 70, 0.28); speck(q, w, h, 1603, 500, 0.1); }, { roughness: 0.42, metalness: 0.78, normalStrength: 1.4, env: 1.25 });
  const steelDark = std('#2c3138', 0.48, 0.8, { envMapIntensity: 1.2 });
  const steelTrim = std('#4a505c', 0.34, 0.86, { envMapIntensity: 1.4 });
  const safe = grp();
  const zFront = SZ + SD / 2, zBack = SZ - SD / 2, y0 = 0.08, y1 = y0 + SH, w2 = SW / 2;
  // plinth
  const plinth = box(SW + 0.3, 0.1, SD + 0.26, steelDark); plinth.position.set(SX, 0.05, SZ); safe.add(plinth);
  // outer shell: back, sides, top, bottom
  const backP = box(SW, SH, 0.14, steel); backP.position.set(SX, y0 + SH / 2, zBack + 0.07); safe.add(backP);
  for (const sx of [-1, 1]) { const sd = box(0.14, SH, SD, steel); sd.position.set(SX + sx * (w2 - 0.07), y0 + SH / 2, SZ); safe.add(sd); }
  const topP = box(SW, 0.14, SD, steel); topP.position.set(SX, y1 - 0.07, SZ); safe.add(topP);
  const botP = box(SW, 0.14, SD, steel); botP.position.set(SX, y0 + 0.09, SZ); safe.add(botP);
  // interior back: slightly lighter plate so the empty inside reads clearly
  const innerBack = box(SW - 0.3, SH - 0.3, 0.04, std('#20242c', 0.62, 0.55)); innerBack.position.set(SX, y0 + SH / 2 + 0.03, zBack + 0.16); safe.add(innerBack);
  // empty shelves inside
  for (const yy of [0.78, 1.42]) { const sh = box(SW - 0.34, 0.055, SD - 0.36, steelTrim); sh.position.set(SX, yy, SZ - 0.06); safe.add(sh); }
  const innerFloor = box(SW - 0.34, 0.04, SD - 0.3, steelTrim); innerFloor.position.set(SX, y0 + 0.17, SZ - 0.02); safe.add(innerFloor);
  // side rivet columns inside walls
  for (const yy of [0.55, 1.1, 1.75, 2.2]) for (const sx of [-1, 1]) { const rv = sph(0.028, 8, 6, steelTrim); rv.position.set(SX + sx * (w2 - 0.17), yy, zFront - 0.14); safe.add(rv); }
  // cobweb inside the top-left corner
  const cobC = (() => { const [c, q] = cvs(256, 256); paintCobweb(q, 256, 256); return c; })();
  const cob = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: mkTex(cobC, { repeat: false }), transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); cob.position.set(SX - w2 + 0.62, y1 - 0.56, zFront - 0.42); safe.add(cob);
  // a single dust sheet on the middle shelf (the only thing left inside)
  const dust = box(0.34, 0.025, 0.24, std('#cfc8b8', 0.95)); dust.position.set(SX + 0.22, 1.465, SZ - 0.06); dust.rotation.y = 0.3; safe.add(dust);
  // FRONT FRAME with rivets around the opening
  const fThick = 0.27, ow = SW - fThick * 2, oh = SH - fThick * 2;
  for (const sx of [-1, 1]) { const bar = box(fThick, SH, 0.24, steel); bar.position.set(SX + sx * (w2 - fThick / 2), y0 + SH / 2, zFront - 0.08); safe.add(bar); }
  for (const sy of [-1, 1]) { const bar = box(SW, fThick, 0.26, steel); bar.position.set(SX, y0 + SH / 2 + sy * (SH / 2 - fThick / 2), zFront - 0.06); safe.add(bar); }
  // decorative top cornice & hinges
  const corn = box(SW + 0.24, 0.16, SD + 0.2, steelTrim); corn.position.set(SX, y1 + 0.08, SZ); safe.add(corn);
  const corn2 = box(SW + 0.12, 0.08, SD + 0.1, steelDark); corn2.position.set(SX, y1 + 0.2, SZ); safe.add(corn2);
  for (const yy of [0.7, 1.9]) { const hg = box(0.14, 0.34, 0.2, steelTrim); hg.position.set(SX + w2 + 0.02, yy, zFront - 0.1); safe.add(hg); }
  // rivets along frame (front)
  const rvPos = [];
  for (let i = 0; i < 9; i++) { const t = i / 8; rvPos.push([SX - w2 + 0.13, y0 + 0.14 + t * (SH - 0.28)]); rvPos.push([SX + w2 - 0.13, y0 + 0.14 + t * (SH - 0.28)]); }
  for (let i = 1; i < 7; i++) { const t = i / 7; rvPos.push([SX - w2 + 0.3 + t * (SW - 0.6), y0 + 0.14]); rvPos.push([SX - w2 + 0.3 + t * (SW - 0.6), y1 - 0.14]); }
  for (const [x, y] of rvPos) { for (const ss of [-1, 1]) { const rv = sph(0.036, 8, 6, steelTrim); rv.position.set(x, y, zFront + 0.045 + (ss > 0 ? 0.012 : 0)); rv.scale.z = 0.55; safe.add(rv); } }
  // small brass plate above the opening
  const plateB = box(0.5, 0.14, 0.04, std('#b8862c', 0.32, 0.88)); plateB.position.set(SX, y1 - 0.14, zFront + 0.07); safe.add(plateB);

  // THE DOOR: hinged at the right edge of the frame, swung wide open toward the right-front.
  // hingeG sits on the hinge line; the leaf (disc centred at x=-DR) hangs to the left when closed.
  const DR = 1.06;
  const hingeG = grp(); hingeG.position.set(SX + w2 + 0.02, y0 + SH / 2, zFront - 0.02); hingeG.rotation.y = 2.05;
  const door = grp(); door.position.x = -DR; hingeG.add(door);
  const dSlab = cyl(DR, DR, 0.18, 40, steel); dSlab.rotation.x = Math.PI / 2; door.add(dSlab);
  const dRim = torus(DR - 0.04, 0.075, steelTrim, 10, 44); dRim.position.z = 0.1; door.add(dRim);
  const dRim2 = torus(DR - 0.04, 0.06, steelDark, 8, 40); dRim2.position.z = -0.1; door.add(dRim2);
  // steps rings on the door face
  for (const rr of [0.86, 0.62]) { const ring = torus(rr, 0.018, steelDark, 6, 36); ring.position.z = 0.1; door.add(ring); }
  // rivets on the rim
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const rv = sph(0.034, 8, 6, steelDark); rv.position.set(Math.cos(a) * (DR - 0.075), Math.sin(a) * (DR - 0.075), 0.16); rv.scale.z = 0.6; door.add(rv); }
  // dial
  const dialB = cyl(0.17, 0.17, 0.07, 24, steelTrim); dialB.rotation.x = Math.PI / 2; dialB.position.z = 0.13; door.add(dialB);
  const dialF = cyl(0.125, 0.125, 0.04, 24, std('#b8862c', 0.28, 0.9)); dialF.rotation.x = Math.PI / 2; dialF.position.z = 0.18; door.add(dialF);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const tick = box(0.018, 0.04, 0.02, std('#1a1614', 0.5)); tick.position.set(Math.cos(a) * 0.095, Math.sin(a) * 0.095, 0.2); tick.rotation.z = a + Math.PI / 2; door.add(tick); }
  const knob = cyl(0.03, 0.036, 0.09, 12, std('#b8862c', 0.28, 0.9)); knob.rotation.x = Math.PI / 2; knob.position.z = 0.24; door.add(knob);
  // 5-spoke wheel handle
  const wheel = grp();
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const sp = box(0.84, 0.06, 0.06, steelTrim); sp.rotation.z = a; wheel.add(sp); }
  const whub = cyl(0.13, 0.13, 0.11, 16, steelTrim); whub.rotation.x = Math.PI / 2; wheel.add(whub);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const sk = sph(0.07, 10, 8, steelDark); sk.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.02); wheel.add(sk); }
  wheel.position.set(0, 0, 0.34); door.add(wheel);
  // big locking bolts on the left edge of the door (now the free edge)
  for (const yy of [-0.7, -0.24, 0.24, 0.7]) { const bolt = cyl(0.06, 0.07, 0.28, 12, steelDark); bolt.rotation.z = Math.PI / 2; bolt.position.set(-DR + 0.02, yy, 0); door.add(bolt); }
  // inner face of the door (visible when open): thickness ring + bolt-work
  const dInner = cyl(DR - 0.08, DR - 0.08, 0.03, 36, std('#262a32', 0.5, 0.7)); dInner.rotation.x = Math.PI / 2; dInner.position.z = -0.1; door.add(dInner);
  for (let i = 0; i < 4; i++) { const bar = box(DR * 1.5, 0.09, 0.05, steelTrim); bar.position.set(0, -0.5 + i * 0.33, -0.13); door.add(bar); }
  // hinge barrel on the hinge edge (right edge of the closed door)
  const hng = cyl(0.11, 0.11, SH - 0.5, 14, steelTrim); hng.position.set(DR, 0, 0); door.add(hng);
  safe.add(hingeG);
  // faint warm bounce from the inside of the open door
  g.add(safe);
  // two copper coins on the cellar floor (all that's left)
  for (const [x, z, ry] of [[0.15, -1.68, 0.3], [0.32, -1.52, 1.1]]) { const coin = cyl(0.055, 0.055, 0.012, 16, std('#c8882c', 0.3, 0.9, { envMapIntensity: 1.4 })); coin.position.set(x, 0.012, z); coin.rotation.y = ry; g.add(coin); }

  // ---------------- ox-blood chest (left of safe), barrels, crates, sack ----------------
  const chest = grp(); const chM = canvasMat('w2vaultChest', 256, 256, (q, w, h) => paintWood(q, w, h, { base: [86, 40, 28], seed: 1721 }), { roughness: 0.52, env: 0.6 });
  const cb = box(1.25, 0.56, 0.66, chM, 0.02); cb.position.y = 0.3; chest.add(cb);
  const lid = box(1.29, 0.14, 0.7, chM, 0.02); lid.position.set(0, 0.66, -0.2); lid.rotation.x = -0.7; chest.add(lid);
  for (const dx of [-0.4, 0.4]) { const st = box(0.08, 0.6, 0.7, MAT.brass()); st.position.set(dx, 0.31, 0); chest.add(st); }
  const lk = box(0.16, 0.18, 0.05, MAT.brass()); lk.position.set(0, 0.5, 0.35); chest.add(lk);
  chest.position.set(-1.72, 0, -3.25); chest.rotation.y = 0.22; g.add(chest);
  g.add(barrel(-4.55, 0, -0.6, { scale: 1.0 })); g.add(barrel(-4.3, 0, 0.3, { scale: 0.86 })); g.add(barrel(-4.35, 0.82, 0.12, { scale: 0.72 }));
  g.add(barrel(4.32, 0, -4.0, { scale: 1.0 })); g.add(barrel(4.72, 0, -3.05, { scale: 0.84 })); g.add(crate(4.42, 0, 1.25, 0.82, { ry: -0.2, color: '#4e3a24' })); g.add(crate(4.5, 0.82, 1.2, 0.6, { ry: 0.3, color: '#4e3a24' }));
  g.add(crate(-4.42, 0, 1.55, 0.86, { ry: 0.3, color: '#4e3a24' }));
  // burlap sack leaning by the crates
  const sack = sph(0.34, 14, 10, std('#9a8258', 0.95)); sack.scale.set(0.9, 1.15, 0.7); sack.position.set(3.42, 0.36, 1.42); g.add(sack); const sackTop = cyl(0.1, 0.16, 0.22, 10, std('#9a8258', 0.95)); sackTop.position.set(3.42, 0.76, 1.42); g.add(sackTop);
  // hanging chain + hook lantern center-left ceiling
  const lpChain = cyl(0.018, 0.018, 0.85, 6, MAT.iron()); lpChain.position.set(-2.25, 3.2, -1.1); g.add(lpChain);
  const lpBody = cyl(0.1, 0.12, 0.3, 10, std('#ffb45a', 0.6, 0, { emissive: '#ff9a3a', emissiveIntensity: 1.4 })); lpBody.position.set(-2.25, 2.68, -1.1); g.add(lpBody);
  const lpCap = cone(0.16, 0.14, 10, MAT.iron()); lpCap.position.set(-2.25, 2.9, -1.1); g.add(lpCap);
  // an old wooden ladder leaning on the right wall
  const ladder = grp(); const ldM = std('#5a3e26', 0.8);
  for (const dx of [-0.24, 0.24]) { const rail = box(0.06, 3.2, 0.07, ldM); rail.position.set(dx, 1.6, 0); ladder.add(rail); }
  for (let i = 0; i < 8; i++) { const rung = cyl(0.026, 0.026, 0.5, 6, ldM); rung.rotation.z = Math.PI / 2; rung.position.set(0, 0.35 + i * 0.36, 0); ladder.add(rung); }
  ladder.position.set(XR - 0.32, 0, 0.9); ladder.rotation.z = 0.16; ladder.rotation.y = -Math.PI / 2; g.add(ladder);

  const flames = [...sc1.flames, ...sc2.flames];
  const update = (sec) => {
    flicker(flames, sec, 0.15);
    // torch light pools breathe via emissive body + gentle lantern swing? (no point-light animation in scene.js; flames carry it)
    wheel.rotation.z = 0.03 * Math.sin(sec * 0.6);
    lpBody.material.emissiveIntensity = 1.25 + 0.25 * Math.sin(sec * 6.3) + 0.1 * Math.sin(sec * 11.1);
  };
  update(0);
  return { group: g, update };
}
