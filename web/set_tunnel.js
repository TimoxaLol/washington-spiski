// SET 5 — the time tunnel (between 2026 and 2010): a deep violet corridor of giant clock rings
// with turning hands, flying tear-off calendar pages (2010 / 1996 / 2026), radial light streaks
// and a warm white core far at the end. Everything moves by ABSOLUTE time (positions are
// computed as wrap(z0 + sec * v)), so any frame renders identically on any machine.
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, glowMat, basic, grp, cyl, sph, torus, box, FONT, clamp, V3 } from './setutil.js';

const Z_NEAR = 4.2, Z_FAR = -16.0, SPAN = Z_NEAR - Z_FAR;
const wrap = (z) => Z_FAR + (((z - Z_FAR) % SPAN) + SPAN) % SPAN;

function pageTexture(label, sub, hue) {
  const [c, g] = cvs(256, 320);
  g.fillStyle = '#f6f0e0'; g.fillRect(0, 0, 256, 320);
  g.fillStyle = hue; g.fillRect(0, 0, 256, 118);
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(0, 118, 256, 6);
  // red Tear-off strip + rings
  g.fillStyle = '#c8343a'; g.fillRect(0, 0, 256, 22);
  g.fillStyle = '#f6f0e0'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(24 + i * 35, 22, 7, 0, 7); g.fill(); }
  g.fillStyle = '#fff6e0'; g.font = FONT(54, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sub, 128, 72);
  g.fillStyle = '#1e1a26'; g.font = FONT(104, 900); g.fillText(label, 128, 196);
  g.fillStyle = '#6a5a4a'; g.font = FONT(24, 800); g.fillText('ВРЕМЯ ИДЁТ', 128, 276);
  g.strokeStyle = 'rgba(60,40,30,0.5)'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 312);
  return c;
}

function clockFaceCanvas() {
  const [c, g] = cvs(256, 256);
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(14,18,52,0.72)'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  g.strokeStyle = '#7ad8ff'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(255,222,150,0.9)'; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke();
  g.fillStyle = '#eaf4ff';
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.translate(128 + Math.sin(a) * 86, 128 - Math.cos(a) * 86); g.rotate(a); g.fillRect(-4, -14, 8, 28); g.restore(); }
  g.fillStyle = 'rgba(160,230,255,0.85)'; g.font = FONT(18, 800); g.textAlign = 'center'; g.fillText('2026', 128, 62); g.fillText('2010', 128, 208);
  return c;
}

export function makeTunnel() {
  const g = grp();
  const r = rng(7001);

  // ---- giant clock rings receding down the corridor ----
  const faceC = clockFaceCanvas();
  const faceTex = new THREE.CanvasTexture(faceC); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 8;
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const ringMat = std2('#3a3a9a');
  const ringMat2 = std2('#8a5ad8');
  const goldB = basic('#ffd27a'), cyanB = basic('#86e6ff');
  const rings = [];
  const ringZ = [-1.2, -2.6, -4.0, -5.4, -6.8, -8.2, -9.6, -11.0, -12.4, -13.6, -14.8];
  ringZ.forEach((z, i) => {
    const rg = new THREE.Group();
    const rad = 1.45 + (i % 3) * 0.28;
    const tor = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.085, 10, 56), i % 2 ? ringMat : ringMat2); rg.add(tor);
    const tor3 = new THREE.Mesh(new THREE.TorusGeometry(rad + 0.06, 0.022, 8, 56), i % 2 ? cyanB : goldB); rg.add(tor3);
    const tor2 = new THREE.Mesh(new THREE.TorusGeometry(rad * 0.74, 0.03, 8, 44), i % 2 ? goldB : cyanB); rg.add(tor2);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; const tick = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.055), k % 3 === 0 ? goldB : cyanB); tick.position.set(Math.cos(a) * (rad - 0.2), Math.sin(a) * (rad - 0.2), 0); tick.rotation.z = a - Math.PI / 2; rg.add(tick); }
    // clock face plate behind the hands
    const face = new THREE.Mesh(new THREE.CircleGeometry(rad * 0.72, 40), faceMat); face.position.z = -0.25; rg.add(face);
    // hands pivots
    const hP = new THREE.Group(); const hm = new THREE.Mesh(new THREE.BoxGeometry(0.07, rad * 0.42, 0.04), goldB); hm.position.y = rad * 0.19; hP.add(hm); hP.position.z = -0.15; rg.add(hP);
    const mP = new THREE.Group(); const mm = new THREE.Mesh(new THREE.BoxGeometry(0.05, rad * 0.62, 0.04), cyanB); mm.position.y = rad * 0.29; mP.add(mm); mP.position.z = -0.1; rg.add(mP);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 14), goldB); hub.rotation.x = Math.PI / 2; hub.position.z = -0.08; rg.add(hub);
    rg.position.set((i % 2 ? 1 : -1) * (0.08 + (i % 3) * 0.05), (i % 3 - 1) * 0.06, z);
    rg.rotation.z = (i % 4) * 0.22 - 0.3;
    g.add(rg);
    rings.push({ rg, hP, mP, baseRot: rg.rotation.z, i });
  });

  // ---- far warm core + halo discs ----
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 18), basic('#fff6dc')); core.position.set(0, 0, -15.6); g.add(core);
  const halo1 = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshBasicMaterial({ color: '#b8e8ff', transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); halo1.position.set(0, 0, -15.2); g.add(halo1);
  const halo2 = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshBasicMaterial({ color: '#6a5cff', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); halo2.position.set(0, 0, -15.4); g.add(halo2);

  // ---- flying tear-off calendar pages (absolute-time wrap toward the camera) ----
  const pageDefs = [
    [pageTexture('2010', 'ИЮЛЬ', '#2a8a5a'), 9.5, -0.9],
    [pageTexture('1996', 'МАЙ', '#2a5aa8'), 8.0, 0.8],
    [pageTexture('2026', 'ДЕКАБРЬ', '#8a3a9a'), 7.0, -0.4],
  ];
  const pageMats = pageDefs.map(([c], k) => new THREE.MeshBasicMaterial({ map: mkTex(c, { repeat: false }), transparent: true, opacity: 0.94, side: THREE.DoubleSide, toneMapped: false }));
  const pages = [];
  const NP = 66;
  for (let i = 0; i < NP; i++) {
    const kind = i % 3;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.52), pageMats[kind]);
    const a = r() * Math.PI * 2, rad = 0.75 + r() * 2.5;
    pages.push({ m: p, x0: Math.cos(a) * rad, y0: Math.sin(a) * rad * 0.8, z0: Z_FAR + r() * SPAN, v: 2.2 + r() * 3.6, rx: (r() - 0.5) * 3.2, ry: (r() - 0.5) * 3.4, rz: (r() - 0.5) * 2.2, ph: r() * 6.28, ang: a, rad });
    g.add(p);
  }

  // ---- radial speed streaks (LineSegments, additive, absolute-time wrap) ----
  const NS = 120;
  const sBase = new Float32Array(NS * 4);
  for (let i = 0; i < NS; i++) { sBase[i * 4] = r() * Math.PI * 2; sBase[i * 4 + 1] = 0.5 + r() * 3.2; sBase[i * 4 + 2] = Z_FAR + r() * SPAN; sBase[i * 4 + 3] = 9 + r() * 16; }
  const sPos = new Float32Array(NS * 6);
  const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const streaks = new THREE.LineSegments(sGeo, new THREE.LineBasicMaterial({ color: '#a8e4ff', transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  streaks.frustumCulled = false; g.add(streaks);

  // ---- corridor floor & ceiling luminous lines for depth (static, fade into distance) ----
  for (const s of [-1, 1]) for (const off of [0.55, 1.05, 1.55]) {
    const x = s * off + (off > 1 ? s * 0.6 : 0), y = -1.55 - (off > 1 ? 0.3 : 0);
    for (const yy of [y, -y - 0.2]) { const ln = box(0.035, 0.035, 20, basic(off < 0.8 ? '#9a7aff' : '#5fa8e8')); ln.position.set(x, yy, -5.8); ln.material.transparent = true; ln.material.opacity = off < 0.8 ? 0.62 : 0.34; g.add(ln); }
  }
  // ---- drifting sparkles ----
  const NSP = 90;
  const sparkMat = basic('#ffe9b0');
  for (let i = 0; i < NSP; i++) { const s = sph(0.025 + r() * 0.03, 6, 4, i % 3 ? sparkMat : cyanB); s.userData = { a: r() * 6.28, rad: 0.5 + r() * 3.0, z0: Z_FAR + r() * SPAN, v: 3 + r() * 4 }; g.add(s); }

  const update = (sec) => {
    // clock rings: spin + hands turn, driven purely by sec
    for (const { rg, hP, mP, baseRot, i } of rings) {
      rg.rotation.z = baseRot + Math.sin(sec * 0.5 + i * 1.3) * 0.12 + i * 0.04;
      hP.rotation.z = -sec * (0.55 + i * 0.07) - i * 0.8;
      mP.rotation.z = -sec * (3.4 + i * 0.35);
    }
    // pages fly toward camera: z = wrap(z0 + sec * v); spiral slowly around the axis
    for (const p of pages) {
      const z = wrap(p.z0 + sec * p.v);
      const spread = 0.55 + 0.45 * clamp((Z_NEAR - z) / 10, 0, 1.6);
      const a = p.ang + sec * 0.25;
      p.m.position.set(p.x0 * spread, p.y0 * spread, z);
      p.m.rotation.set(sec * p.rx + p.ph, sec * p.ry, sec * p.rz + p.ph);
    }
    // streaks
    for (let i = 0; i < NS; i++) {
      const a = sBase[i * 4], rad = sBase[i * 4 + 1], z = wrap(sBase[i * 4 + 2] + sec * sBase[i * 4 + 3]);
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad, len = 0.35 + rad * 0.12, k = i * 6;
      sPos[k] = x; sPos[k + 1] = y; sPos[k + 2] = z; sPos[k + 3] = x; sPos[k + 4] = y; sPos[k + 5] = z - len;
    }
    sGeo.attributes.position.needsUpdate = true;
    // sparkles drift slowly along the corridor
    let si = 0;
    for (const ch of g.children) {
      if (!ch.userData || ch.userData.v === undefined) continue;
      const u = ch.userData; const z = wrap(u.z0 + sec * u.v); const a = u.a + sec * 0.2;
      ch.position.set(Math.cos(a) * u.rad, Math.sin(a) * u.rad * 0.85, z);
      si++;
    }
    halo1.material.opacity = 0.28 + 0.06 * Math.sin(sec * 2.0);
    halo2.material.opacity = 0.19 + 0.05 * Math.sin(sec * 1.3 + 1);
  };
  update(0);
  return { group: g, update };
}

function std2(col) {
  return new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.55, emissive: col, emissiveIntensity: 0.35 });
}
