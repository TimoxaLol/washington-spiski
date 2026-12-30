// SET 1 — rainy cemetery in the old future: wet earth, gravel path, glossy puddles with ripples and
// warm lamp reflections, granite headstone with sister's portrait, live flowers and a wreath, iron
// fence, layered cypresses, bare trees, a small chapel, warm street lamp, falling rain (absolute-time
// driven). No post effects: crisp MSAA, PBR textures and IBL reflections only.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, canvasMat, glowMat, grp, place, box, cyl, sph, torus, cone, plane, tube, STR, clamp, smooth, lerp, FONT, drawFitted, blotch, speck, rr, std, basic, gplane, meshPlane, portraitCanvas, blossom, leafMesh, flowerSpray, glassBottle, grassClump, V3 } from './setutil.js';

function paintEarth(g, w, h) {
  g.fillStyle = '#2a2d26'; g.fillRect(0, 0, w, h);
  blotch(g, w, h, 'rgba(14,16,12,A)', 301, 48, 120, 0.62);
  blotch(g, w, h, 'rgba(62,76,48,A)', 302, 40, 100, 0.40);
  blotch(g, w, h, 'rgba(42,36,26,A)', 303, 34, 90, 0.5);
  blotch(g, w, h, 'rgba(120,140,150,A)', 306, 10, 70, 0.10); // wet sky sheen
  speck(g, w, h, 304, 4200, 0.16);
  const r = rng(305);
  for (let i = 0; i < 520; i++) { // grass blades
    const x = r() * w, y = r() * h, l = 6 + r() * 15;
    g.strokeStyle = `rgba(${44 + r() * 44},${76 + r() * 54},${34 + r() * 24},${0.35 + r() * 0.42})`;
    g.lineWidth = 1.1 + r() * 1.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 9, y - l * 0.6, x + (r() - 0.5) * 14, y - l); g.stroke();
  }
  for (let i = 0; i < 190; i++) { // pebbles + tiny leaves
    const x = r() * w, y = r() * h, s = 1.5 + r() * 4;
    g.fillStyle = 'rgba(8,10,10,0.5)'; g.beginPath(); g.ellipse(x + 1.5, y + 2, s * 1.15, s * 0.7, r() * 3, 0, 7); g.fill();
    g.fillStyle = `rgba(${96 + r() * 70},${98 + r() * 70},${94 + r() * 66},${0.5 + r() * 0.35})`; g.beginPath(); g.ellipse(x, y, s, s * 0.66, r() * 3, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(x - s * 0.25, y - s * 0.22, s * 0.42, s * 0.24, 0, 0, 7); g.fill();
  }
}
function paintGravel(g, w, h) {
  g.fillStyle = '#3e434c'; g.fillRect(0, 0, w, h);
  blotch(g, w, h, 'rgba(18,22,30,A)', 312, 30, 120, 0.6);
  const r = rng(311);
  for (let i = 0; i < 2200; i++) {
    const x = r() * w, y = r() * h, s = 1.6 + r() * 5;
    g.fillStyle = 'rgba(8,10,14,0.55)'; g.beginPath(); g.ellipse(x + 1.5, y + 2, s * 0.95, s * 0.55, 0, 0, 7); g.fill();
    g.fillStyle = `rgba(${96 + r() * 82},${100 + r() * 82},${108 + r() * 82},${0.42 + r() * 0.42})`;
    g.beginPath(); g.ellipse(x, y, s, s * 0.68, r() * 3, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(x - s * 0.25, y - s * 0.2, s * 0.4, s * 0.2, 0, 0, 7); g.fill();
  }
  // damp dark patches where water collects
  blotch(g, w, h, 'rgba(20,28,40,A)', 313, 12, 90, 0.5);
}
function paintGranite(g, w, h) {
  g.fillStyle = '#3a404e'; g.fillRect(0, 0, w, h);
  const r = rng(321);
  for (let i = 0; i < 4200; i++) { const v = 30 + r() * 130; g.fillStyle = `rgba(${v},${v + 6},${v + 16},${0.22 + r() * 0.4})`; g.fillRect(r() * w, r() * h, 1 + r() * 3.4, 1 + r() * 3.4); }
  blotch(g, w, h, 'rgba(150,166,190,A)', 322, 20, 90, 0.2);
  blotch(g, w, h, 'rgba(8,10,16,A)', 323, 18, 80, 0.4);
  // faint pale veins and lichen
  for (let i = 0; i < 7; i++) { g.strokeStyle = 'rgba(190,200,214,0.16)'; g.lineWidth = 1.2 + r(); g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); }
  blotch(g, w, h, 'rgba(110,128,88,A)', 324, 8, 34, 0.16);
}
function paintBark(g, w, h) {
  g.fillStyle = '#221d1a'; g.fillRect(0, 0, w, h);
  const r = rng(331);
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${8 + r() * 34},${8 + r() * 24},${6 + r() * 18},${0.5 + r() * 0.45})`; g.lineWidth = 2 + r() * 6; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 32, h * 0.3, x + (r() - 0.5) * 32, h * 0.6, x + (r() - 0.5) * 22, h); g.stroke(); }
  blotch(g, w, h, 'rgba(90,100,82,A)', 332, 16, 42, 0.32);
  blotch(g, w, h, 'rgba(44,64,40,A)', 333, 12, 36, 0.28); // wet moss
}
// warm soft glow sprite painted on a canvas (for the street lamp halo)
function glowSprite(col = '#ffc878') {
  const [c, g] = cvs(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,240,205,0.95)'); gr.addColorStop(0.22, 'rgba(255,205,130,0.55)'); gr.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.MeshBasicMaterial({ map: mkTex(c, { repeat: false }), transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
}
// irregular puddle disc (radial noise on a circle so the water edge is not a perfect ellipse)
function puddleGeo(seed) {
  const geo = new THREE.CircleGeometry(1, 48);
  const rr2 = rng(seed * 37 + 5), pos = geo.attributes.position;
  const k = [0.06 + rr2() * 0.1, 0.05 + rr2() * 0.08, rr2() * 6.28];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), rad = Math.hypot(x, y);
    if (rad < 0.001) continue;
    const a = Math.atan2(y, x);
    const s = 1 + 0.16 * Math.sin(a * 3 + k[2]) + 0.11 * Math.sin(a * 5 + k[0] * 20) + 0.06 * Math.sin(a * 8 + k[1] * 31);
    pos.setXY(i, x * s, y * s);
  }
  geo.computeVertexNormals();
  return geo;
}

export function makeCemetery() {
  const g = grp();
  const r = rng(3001);

  // ---- ground: wet earth + gravel path + glossy puddles ----
  const earth = canvasMat('cem_earth', 512, 512, paintEarth, { rx: 10, ry: 10, roughness: 0.38, normalStrength: 3.6, normalScale: 1.3, roughBias: 0.42, roughContrast: 0.82, env: 0.72 });
  const ground = plane(46, 46, earth); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -4); ground.receiveShadow = true; g.add(ground);
  const gravel = canvasMat('cem_gravel', 512, 512, paintGravel, { rx: 3, ry: 7, roughness: 0.36, normalStrength: 3.8, normalScale: 1.45, roughBias: 0.4, roughContrast: 0.85, env: 0.8 });
  const path = plane(2.0, 15, gravel); path.rotation.x = -Math.PI / 2; path.position.set(0.35, 0.012, 2.4); path.receiveShadow = true; g.add(path);
  // puddles: irregular glossy water + expanding ripple rings + warm reflection of the lamp
  const puddleMat = std('#0a1019', 0.035, 0.95, { envMapIntensity: 2.4 });
  const puddleList = [
    [-0.62, 1.05, 0.86, 0.36, 1], [1.02, 0.22, 0.56, 0.27, 0], [-1.24, -0.52, 0.46, 0.21, 1],
    [0.18, 2.35, 0.7, 0.31, 1], [-0.3, 3.15, 0.52, 0.24, 1], [1.3, 1.95, 0.44, 0.2, 0],
  ];
  const reflMat = new THREE.MeshBasicMaterial({ color: '#ffbd6e', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const puddles = [];
  puddleList.forEach(([x, z, sx, sz, warm], pi) => {
    const geo = puddleGeo(pi + 1);
    const p = new THREE.Mesh(geo, puddleMat); p.rotation.x = -Math.PI / 2; p.rotation.z = pi * 1.1; p.position.set(x, 0.02, z); p.scale.set(sx, sz, 1); p.receiveShadow = true; g.add(p);
    // darker wet rim around the water so it sinks into the gravel
    const rim = new THREE.Mesh(new THREE.CircleGeometry(1, 40), std('#161b20', 0.5, 0.2, { transparent: true, opacity: 0.5 }));
    rim.rotation.x = -Math.PI / 2; rim.position.set(x, 0.016, z); rim.scale.set(sx * 1.14, sz * 1.16, 1); g.add(rim);
    if (warm) {
      const rf = new THREE.Mesh(new THREE.CircleGeometry(1, 28), reflMat); rf.rotation.x = -Math.PI / 2; rf.position.set(x - sx * 0.30, 0.023, z - sz * 0.05); rf.scale.set(sx * 0.34, sz * 0.62, 1); g.add(rf);
      const rf2 = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: '#ffe2b0', transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      rf2.rotation.x = -Math.PI / 2; rf2.position.set(x - sx * 0.24, 0.024, z); rf2.scale.set(sx * 0.12, sz * 0.42, 1); g.add(rf2);
    }
    const rings = [];
    for (let i = 0; i < 4; i++) {
      const rm = new THREE.MeshBasicMaterial({ color: '#c2d6f2', transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false });
      const rg = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 36), rm);
      rg.rotation.x = -Math.PI / 2; rg.position.set(x + (r() - 0.5) * sx * 0.3, 0.026 + i * 0.0008, z + (r() - 0.5) * sz * 0.3);
      rg.userData = { sx, sz, ph: i / 4 + r(), base: 0.34 + r() * 0.2 }; g.add(rg); rings.push(rg);
    }
    puddles.push(rings);
  });

  // ---- grave plot + headstone ----
  const stoneMat = canvasMat('cem_stone', 256, 256, paintGranite, { repeat: false, roughness: 0.46, normalStrength: 2.6, metalness: 0.05, env: 0.95 });
  const stoneDark = std('#282d38', 0.55, 0.05, { envMapIntensity: 0.8 });
  // two-step curb around the plot
  for (const [x, z, w, d] of [[0, 0.98, 1.56, 0.15], [0, -0.98, 1.56, 0.15], [-0.7, 0, 0.15, 2.1], [0.7, 0, 0.15, 2.1]]) {
    const c = box(w, 0.12, d, stoneMat); c.position.set(x, 0.06, z); c.castShadow = true; c.receiveShadow = true; g.add(c);
    const cap = box(w + 0.03, 0.035, d + 0.03, stoneMat); cap.position.set(x, 0.135, z); cap.castShadow = true; g.add(cap);
  }
  // soil mound in the plot
  const mound = sph(0.5, 22, 14, canvasMat('cem_mound', 256, 256, paintEarth, { repeat: false, roughness: 0.62, normalStrength: 3.2, env: 0.4 }));
  mound.scale.set(1.24, 0.25, 1.9); mound.position.set(0, 0.03, -0.02); mound.receiveShadow = true; g.add(mound);
  // headstone: stepped plinth + slab + arched top + oval portrait + lettering
  const head = grp();
  const plinth0 = box(1.22, 0.11, 0.5, stoneDark); plinth0.position.set(0, 0.055, 0); head.add(plinth0);
  const plinth = box(1.04, 0.16, 0.4, stoneDark); plinth.position.set(0, 0.18, 0); head.add(plinth);
  const slab = box(0.9, 1.02, 0.22, stoneMat); slab.position.set(0, 0.76, 0); head.add(slab);
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.22, 32, 1, false, 0, Math.PI), stoneMat);
  arch.rotation.set(Math.PI / 2, 0, 0); arch.position.set(0, 1.27, 0); head.add(arch);
  // face plate canvas: portrait + name + dates, with a carved inner border
  const [fc, fg] = cvs(512, 780);
  fg.fillStyle = '#383e4c'; fg.fillRect(0, 0, 512, 780);
  for (let i = 0; i < 3200; i++) { const v = 34 + r() * 120; fg.fillStyle = `rgba(${v},${v + 4},${v + 12},${0.22 + r() * 0.32})`; fg.fillRect(r() * 512, r() * 780, 2, 2); }
  fg.strokeStyle = 'rgba(200,212,230,0.22)'; fg.lineWidth = 4; fg.strokeRect(18, 18, 476, 744);
  fg.strokeStyle = 'rgba(10,12,18,0.55)'; fg.lineWidth = 4; fg.strokeRect(26, 26, 460, 728);
  const por = portraitCanvas('bride', 420, 420, '#c9b896', 'smile', { sepia: true, zoom: 1.1, dy: 6 });
  fg.save(); fg.beginPath(); fg.ellipse(256, 232, 150, 176, 0, 0, 7); fg.closePath(); fg.clip(); fg.drawImage(por, 256 - 168, 232 - 168, 336, 336); fg.restore();
  fg.strokeStyle = '#161920'; fg.lineWidth = 16; fg.beginPath(); fg.ellipse(256, 232, 150, 176, 0, 0, 7); fg.stroke();
  fg.strokeStyle = 'rgba(210,220,235,0.4)'; fg.lineWidth = 4; fg.beginPath(); fg.ellipse(256, 232, 160, 186, 0, 0, 7); fg.stroke();
  // inner shadow along the portrait ring (depth of the carving)
  fg.strokeStyle = 'rgba(0,0,0,0.45)'; fg.lineWidth = 6; fg.beginPath(); fg.ellipse(256, 238, 158, 184, 0, 0.1, Math.PI - 0.1); fg.stroke();
  fg.fillStyle = '#aeb6c6'; fg.textAlign = 'center'; fg.textBaseline = 'middle'; fg.font = FONT(76, 900);
  fg.fillText('АННА', 256, 490); fg.fillStyle = '#dde4ee'; fg.fillText('АННА', 256, 486);
  fg.fillStyle = '#8e98aa'; fg.font = FONT(40, 800); fg.fillText('2005 — 2023', 256, 570); fg.fillStyle = '#c4ccda'; fg.fillText('2005 — 2023', 256, 566);
  fg.fillStyle = '#9aa4b4'; fg.font = FONT(28, 700); fg.fillText('ЛЮБИМОЙ СЕСТРЕ', 256, 642);
  fg.strokeStyle = '#c8d0dc'; fg.lineWidth = 7; fg.beginPath(); fg.moveTo(256, 690); fg.lineTo(256, 744); fg.moveTo(232, 708); fg.lineTo(280, 708); fg.stroke();
  const face = meshPlane(0.84, 1.28, fc, { rough: 0.42, metal: 0.08 }); face.position.set(0, 0.92, 0.111); head.add(face);
  head.position.set(0, 0, -1.08); g.add(head);
  head.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // ---- flowers, bouquets and a wreath at the base (real 3D blossoms + stems + leaves) ----
  const flCols = ['#f6f0e2', '#e85a6a', '#f2c53d', '#d8dce8', '#e83e52', '#ffffff'];
  const spots = [[-0.52, -0.93], [-0.34, -0.9], [-0.16, -0.95], [0.02, -0.92], [0.2, -0.94], [0.38, -0.9], [0.55, -0.94], [-0.62, -0.82], [0.62, -0.83], [-0.42, -0.78], [0.44, -0.76], [0.0, -0.8]];
  spots.forEach(([fx, fz], i) => {
    const cols = [flCols[i % 6], flCols[(i + 2) % 6], '#f6f0e2'];
    const spray = flowerSpray({ n: 5 + (i % 3), h: 0.3 + r() * 0.12, spread: 0.1 + r() * 0.05, cols, leafCol: i % 3 ? '#3f7a3f' : '#2f6236', seed: 500 + i, size: 0.038 + r() * 0.014, petals: 6 + (i % 2) });
    spray.position.set(fx, 0.06, fz); g.add(spray);
    const gc = grassClump(7, 0.18, '#3a6a3a', 700 + i, 0.06); gc.position.set(fx + (r() - 0.5) * 0.12, 0.03, fz + 0.06 + r() * 0.08); g.add(gc);
  });
  // stone vase with a bouquet on the right of the plinth
  const vase = grp();
  const vbody = cyl(0.07, 0.045, 0.2, 14, stoneMat); vbody.position.y = 0.1; vase.add(vbody);
  const vrim = torus(0.068, 0.014, stoneMat, 8, 18); vrim.rotation.x = Math.PI / 2; vrim.position.y = 0.2; vase.add(vrim);
  const vb = flowerSpray({ n: 8, h: 0.36, spread: 0.11, cols: ['#f6f0e2', '#e85a6a', '#f2c53d'], seed: 611, size: 0.044 });
  vb.position.y = 0.19; vase.add(vb);
  vase.position.set(0.62, 0.02, -0.98); g.add(vase);
  // wreath leaning on the stone: green ring + roses + leaves
  const wr = grp();
  const wring = torus(0.2, 0.062, std('#2c5e34', 0.88), 9, 26); wring.rotation.x = 0.12; wr.add(wring);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    const lf = leafMesh(0.12, i % 2 ? '#3f7a3f' : '#2f6236'); lf.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.03); lf.rotation.set(0.3, 0, a + 0.7); wr.add(lf);
  }
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + 0.15;
    const bl = blossom(0.052 + (i % 2) * 0.012, i % 3 === 0 ? '#e83e52' : '#f8f2e4', 6, '#f2c53d', 800 + i);
    bl.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.06 + (i % 2) * 0.02); bl.rotation.set(0.15 * Math.cos(a), 0.15 * Math.sin(a), 0); wr.add(bl);
  }
  wr.position.set(-0.34, 0.44, -0.87); wr.rotation.x = 0.1; g.add(wr);

  // 3D empty bottle at the grave (appears when the hero finishes his last sip)
  const lblC = cvs(128, 128); { const lg = lblC[1]; lg.fillStyle = '#e8dcc0'; lg.fillRect(8, 8, 112, 112); lg.strokeStyle = '#7a2a22'; lg.lineWidth = 5; lg.strokeRect(12, 12, 104, 104); lg.fillStyle = '#7a2a22'; lg.font = FONT(24, 900); lg.textAlign = 'center'; lg.textBaseline = 'middle'; lg.fillText('ГОРЬКАЯ', 64, 50); lg.fillStyle = 'rgba(40,30,20,0.6)'; lg.fillRect(26, 72, 76, 5); lg.fillRect(36, 86, 56, 5); }
  const bottle = glassBottle({ r: 0.056, bodyH: 0.21, neckR: 0.022, neckH: 0.095, col: '#1f4a34', op: 0.92, capCol: '#c9a24a', label: lblC[0], rough: 0.06, metal: 0.2 });
  bottle.position.set(0.4, 0.08, -0.58); bottle.rotation.y = -0.5; bottle.visible = false; g.add(bottle);

  // ---- iron fence + stone pillars + wall + far silhouettes ----
  const iron = std('#14161e', 0.5, 0.65, { envMapIntensity: 0.9 });
  for (let x = -6.56; x <= 6.56; x += 0.32) {
    if (Math.abs(Math.abs(x) - 3.1) < 0.2) continue;
    const p = cyl(0.022, 0.022, 1.62, 6, iron); p.position.set(x, 0.84, -5.6); g.add(p);
    const tip = cone(0.05, 0.16, 6, iron); tip.position.set(x, 1.73, -5.6); g.add(tip);
    const knot = sph(0.032, 6, 5, iron); knot.position.set(x, 0.98, -5.6); g.add(knot);
  }
  for (const y of [0.34, 1.42]) { const bar = box(13.2, 0.065, 0.045, iron); bar.position.set(0, y, -5.6); g.add(bar); }
  for (const sx of [-1, 1]) {
    const pillar = box(0.5, 2.05, 0.5, stoneMat); pillar.position.set(sx * 3.1, 1.02, -5.6); pillar.castShadow = true; g.add(pillar);
    const pcap = box(0.62, 0.12, 0.62, stoneDark); pcap.position.set(sx * 3.1, 2.1, -5.6); g.add(pcap);
    const ball = sph(0.22, 16, 12, stoneMat); ball.position.set(sx * 3.1, 2.36, -5.6); g.add(ball);
    const gc = grassClump(10, 0.28, '#3a6a3a', 920 + sx, 0.1); gc.position.set(sx * 3.1, 0.0, -5.36); g.add(gc);
  }
  // stone wall behind with pilasters
  const wallM = canvasMat('cem_wall', 512, 256, paintGranite, { rx: 5, ry: 1, roughness: 0.72, normalStrength: 2.8, env: 0.4 });
  const wall = box(28, 2.2, 0.42, wallM); wall.position.set(0, 1.1, -7.3); wall.receiveShadow = true; g.add(wall);
  const wallCap = box(28.2, 0.14, 0.56, stoneDark); wallCap.position.set(0, 2.25, -7.3); g.add(wallCap);
  for (let x = -12; x <= 12; x += 4) { const pil = box(0.5, 2.3, 0.56, stoneMat); pil.position.set(x, 1.15, -7.25); g.add(pil); }
  // cypress silhouettes (stacked cones for a layered realistic silhouette)
  for (const [x, h, z] of [[-3.4, 4.8, -6.6], [-2.5, 5.6, -6.9], [-1.65, 4.3, -6.5], [2.35, 5.2, -6.7], [3.3, 4.6, -6.9], [4.4, 5.4, -7.0]]) {
    const cy = grp(); const mat = std('#13241c', 0.92);
    for (let k = 0; k < 3; k++) { const c = cone(0.5 - k * 0.1, h * (0.56 - k * 0.04), 12, mat); c.position.y = h * (0.34 + k * 0.2); cy.add(c); }
    const trunk = cyl(0.05, 0.08, 0.7, 6, std('#1a1614', 0.9)); trunk.position.y = 0.35; cy.add(trunk);
    cy.position.set(x, 0.3, z); g.add(cy);
  }
  // small chapel far behind the wall: nave + pitched roof + tower + spire + glowing windows
  const chapel = grp();
  const darkStone = std('#1b2030', 0.85);
  const nave = box(4.6, 2.6, 2.6, darkStone); nave.position.set(-5.6, 1.3, -11.2); chapel.add(nave);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.5, 4), std('#151a28', 0.8)); roof.rotation.y = Math.PI / 4; roof.position.set(-5.6, 3.35, -11.2); roof.scale.set(1.08, 1, 0.62); chapel.add(roof);
  const tower = box(1.5, 5.2, 1.5, darkStone); tower.position.set(-4.2, 2.6, -10.6); chapel.add(tower);
  const towerBand = box(1.64, 0.18, 1.64, darkStone); towerBand.position.set(-4.2, 4.3, -10.6); chapel.add(towerBand);
  const spire = cone(1.05, 2.6, 4, std('#151a28', 0.8)); spire.position.set(-4.2, 6.5, -10.6); spire.rotation.y = Math.PI / 4; chapel.add(spire);
  const crossV = box(0.1, 0.9, 0.1, basic('#2a3040')); crossV.position.set(-4.2, 8.1, -10.6); chapel.add(crossV);
  const crossH = box(0.5, 0.1, 0.1, basic('#2a3040')); crossH.position.set(-4.2, 8.3, -10.6); chapel.add(crossH);
  // warm arched windows
  for (const wx of [-6.9, -5.7, -4.5]) {
    const wgl = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.9), new THREE.MeshBasicMaterial({ color: '#ffcf88', transparent: true, opacity: 0.82, toneMapped: false }));
    wgl.position.set(wx, 1.55, -9.88); chapel.add(wgl);
    const wtop = new THREE.Mesh(new THREE.CircleGeometry(0.21, 16, 0, Math.PI), wgl.material); wtop.position.set(wx, 2.0, -9.88); chapel.add(wtop);
    const wframe = box(0.54, 1.0, 0.06, darkStone); wframe.position.set(wx, 1.55, -9.93); chapel.add(wframe);
  }
  const towerWin = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.6), new THREE.MeshBasicMaterial({ color: '#ffd490', transparent: true, opacity: 0.85, toneMapped: false }));
  towerWin.position.set(-4.2, 5.05, -9.84); chapel.add(towerWin);
  g.add(chapel);

  // ---- bare trees (procedural trunks + branches, denser twigs) ----
  const bark = canvasMat('cem_bark', 128, 256, paintBark, { repeat: true, rx: 1, ry: 2, roughness: 0.86, normalStrength: 3.2, env: 0.5 });
  const makeTree = (x, z, h, seed) => {
    const t = grp(); const tr = rng(seed);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.27, h, 10), bark); trunk.position.y = h / 2; trunk.castShadow = true; t.add(trunk);
    // root flare
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + tr(); const rt = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.5, 6), bark); rt.position.set(Math.cos(a) * 0.2, 0.14, Math.sin(a) * 0.2); rt.rotation.z = Math.cos(a) * 0.75; rt.rotation.x = -Math.sin(a) * 0.75; t.add(rt); }
    for (let i = 0; i < 11; i++) {
      const a = tr() * Math.PI * 2, len = h * (0.28 + tr() * 0.27), tilt = 0.42 + tr() * 0.58, y0 = h * (0.5 + tr() * 0.45);
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.075, len, 6), bark);
      br.position.set(Math.cos(a) * len * 0.32 * tilt, y0 + len * 0.32, Math.sin(a) * len * 0.32 * tilt);
      br.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt); br.castShadow = true; t.add(br);
      for (let k = 0; k < 2; k++) {
        const tl = len * (0.42 + tr() * 0.22), ta = a + (k ? 0.7 : -0.6) * (0.5 + tr());
        const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.03, tl, 5), bark);
        tw.position.set(Math.cos(a) * len * (0.5 + k * 0.12) * tilt + Math.cos(ta) * tl * 0.2, y0 + len * (0.52 + k * 0.14), Math.sin(a) * len * (0.5 + k * 0.12) * tilt + Math.sin(ta) * tl * 0.2);
        tw.rotation.set(Math.sin(ta) * (tilt + 0.4), 0.3, -Math.cos(ta) * (tilt + 0.4)); t.add(tw);
      }
    }
    t.position.set(x, 0, z); return t;
  };
  g.add(makeTree(-2.35, -1.7, 4.8, 71), makeTree(2.75, -2.0, 5.4, 72), makeTree(2.1, -4.4, 4.6, 73), makeTree(-3.4, -4.0, 4.2, 74));

  // ---- street lamp with warm glow (glass lantern + halo + light pool) ----
  const lamp = grp();
  const lampIron = std('#1c1e26', 0.45, 0.72, { envMapIntensity: 0.9 });
  const post = cyl(0.042, 0.07, 3.1, 12, lampIron); post.position.y = 1.55; lamp.add(post);
  const base = cyl(0.12, 0.17, 0.36, 14, lampIron); base.position.y = 0.18; lamp.add(base);
  const collar = torus(0.06, 0.02, lampIron, 8, 16); collar.rotation.x = Math.PI / 2; collar.position.y = 1.15; lamp.add(collar);
  const arm = tube([V3(0, 3.08, 0), V3(0.12, 3.36, 0), V3(0.42, 3.42, 0), V3(0.62, 3.3, 0)], 0.03, lampIron, 12); lamp.add(arm);
  const scroll = torus(0.11, 0.016, lampIron, 8, 18, Math.PI * 1.3); scroll.position.set(0.22, 3.22, 0); scroll.rotation.z = 0.9; lamp.add(scroll);
  const shade = cone(0.21, 0.17, 16, std('#22252e', 0.45, 0.65), true); shade.position.set(0.62, 3.24, 0); lamp.add(shade);
  const shadeRim = torus(0.21, 0.018, lampIron, 8, 18); shadeRim.rotation.x = Math.PI / 2; shadeRim.position.set(0.62, 3.16, 0); lamp.add(shadeRim);
  const bulb = sph(0.07, 14, 10, basic('#ffe9bc')); bulb.position.set(0.62, 3.1, 0); lamp.add(bulb);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), glowSprite()); halo.position.set(0.62, 3.12, 0.04); lamp.add(halo);
  lamp.position.set(-1.72, 0, -0.75); g.add(lamp);
  // warm pool of light on the wet ground (two stacked soft discs)
  const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(1.55, 40), new THREE.MeshBasicMaterial({ color: '#ffcf85', transparent: true, opacity: 0.11, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  glowDisc.rotation.x = -Math.PI / 2; glowDisc.position.set(-1.15, 0.028, -0.7); g.add(glowDisc);
  const glowDisc2 = new THREE.Mesh(new THREE.CircleGeometry(0.6, 32), new THREE.MeshBasicMaterial({ color: '#ffe0aa', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  glowDisc2.rotation.x = -Math.PI / 2; glowDisc2.position.set(-1.15, 0.03, -0.7); g.add(glowDisc2);

  // ---- more gravestones, a cross, an obelisk and a stone bench for depth ----
  for (const [x, z, w, h, rot] of [[-2.1, -3.5, 0.7, 1.0, 0.2], [1.85, -3.9, 0.8, 1.15, -0.3], [-0.9, -5.0, 0.75, 0.95, 0.1], [1.0, -5.2, 0.7, 1.05, -0.1], [-2.7, -5.3, 0.62, 0.9, 0.25], [2.9, -5.2, 0.72, 1.0, -0.2]]) {
    const s = box(w, h, 0.16, stoneMat); s.position.set(x, h / 2 + 0.12, z); s.rotation.y = rot; g.add(s);
    const b0 = box(w + 0.14, 0.12, 0.3, stoneDark); b0.position.set(x, 0.06, z); b0.rotation.y = rot; g.add(b0);
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.16, 20, 1, false, 0, Math.PI), stoneMat); t2.rotation.set(Math.PI / 2, 0, rot); t2.position.set(x, h + 0.12, z); g.add(t2);
  }
  // small stone cross
  const crossA = box(0.16, 1.15, 0.14, stoneMat); crossA.position.set(2.45, 0.7, -3.0); g.add(crossA);
  const crossB = box(0.58, 0.15, 0.14, stoneMat); crossB.position.set(2.45, 1.0, -3.0); g.add(crossB);
  const crossBase = box(0.42, 0.2, 0.38, stoneDark); crossBase.position.set(2.45, 0.1, -3.0); g.add(crossBase);
  // obelisk
  const ob = grp();
  const obBase = box(0.56, 0.3, 0.56, stoneDark); obBase.position.y = 0.15; ob.add(obBase);
  const obShaft = box(0.34, 1.55, 0.34, stoneMat); obShaft.position.y = 1.07; ob.add(obShaft);
  const obTip = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.34, 4), stoneMat); obTip.position.y = 2.02; obTip.rotation.y = Math.PI / 4; ob.add(obTip);
  ob.position.set(-3.5, 0, -3.2); ob.rotation.y = 0.2; g.add(ob);
  // stone bench
  const bench = grp();
  const bsSeat = box(1.25, 0.1, 0.42, stoneMat); bsSeat.position.y = 0.48; bench.add(bsSeat);
  for (const sx of [-0.48, 0.48]) { const leg = box(0.14, 0.44, 0.38, stoneMat); leg.position.set(sx, 0.22, 0); bench.add(leg); }
  const bsBack = box(1.25, 0.42, 0.09, stoneMat); bsBack.position.set(0, 0.84, -0.2); bsBack.rotation.x = -0.14; bench.add(bsBack);
  bench.position.set(2.85, 0, -3.9); bench.rotation.y = -0.5; g.add(bench);
  // grass clumps scattered at tree bases / kerbs
  for (const [gx, gz, s] of [[-2.3, -1.6, 1.2], [2.7, -1.9, 1.3], [-0.8, 1.05, 0.8], [0.85, 1.05, 0.8], [1.9, -0.6, 1.0], [-1.9, -0.3, 1.0]]) {
    const gc = grassClump(10, 0.24 * s, '#3d6e3c', 1000 + Math.round(gx * 10 + gz * 7), 0.09); gc.position.set(gx, 0, gz); g.add(gc);
  }
  // fallen leaves
  const leafCols = ['#7a4a1e', '#9a5a22', '#5a3a1a', '#a86a2a', '#8a3a24'];
  for (let i = 0; i < 78; i++) {
    const lf = plane(0.085 + r() * 0.06, 0.045 + r() * 0.03, std(leafCols[Math.floor(r() * 4)], 0.72, 0, i % 5 === 0 ? { transparent: true, opacity: 0.85 } : undefined));
    lf.rotation.set(-Math.PI / 2, 0, r() * 6.28); lf.position.set((r() - 0.5) * 5.6, 0.017 + r() * 0.008, -3.0 + r() * 6.4); g.add(lf);
  }

  // ---- rain: crisp thin streaks (LineSegments) driven by absolute time ----
  const N = 1000, RB = { x: 4.6, y: 6.2, z0: -3.2, depth: 8.4, speed: 9.4, len: 0.48 };
  const rbase = new Float32Array(N * 4); // x, y0, z, speed jitter
  for (let i = 0; i < N; i++) { rbase[i * 4] = (r() - 0.5) * 2 * RB.x; rbase[i * 4 + 1] = r() * RB.y; rbase[i * 4 + 2] = RB.z0 + r() * RB.depth; rbase[i * 4 + 3] = 0.82 + r() * 0.42; }
  const pos = new Float32Array(N * 6);
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#b9cdf0', transparent: true, opacity: 0.46, toneMapped: false, depthWrite: false }));
  rain.frustumCulled = false; g.add(rain);

  const update = (sec) => {
    // rain fall: y = wrap(y0 - sec * speed * jitter)
    for (let i = 0; i < N; i++) {
      const x = rbase[i * 4], y0 = rbase[i * 4 + 1], z = rbase[i * 4 + 2], j = rbase[i * 4 + 3];
      let y = (y0 - sec * RB.speed * j) % RB.y; if (y < 0) y += RB.y;
      const k = i * 6, len = RB.len * j;
      pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
      pos[k + 3] = x - 0.045; pos[k + 4] = Math.max(0, y - len); pos[k + 5] = z;
    }
    rainGeo.attributes.position.needsUpdate = true;
    // puddle ripples: expanding rings on absolute time
    for (let pi = 0; pi < puddles.length; pi++) for (const rg of puddles[pi]) {
      const u = (sec * 0.85 + rg.userData.ph) % 1;
      const s = (0.04 + u * 0.34) * Math.min(rg.userData.sx, rg.userData.sz) * 2.4;
      rg.scale.set(s * (rg.userData.sx / rg.userData.sz), s, 1);
      rg.material.opacity = rg.userData.base * (1 - u) * smooth(u * 6);
    }
    // bottle at the grave appears when the last sip is finished (after 10.35 s)
    bottle.visible = sec > 10.35;
  };

  return { group: g, update };
}
