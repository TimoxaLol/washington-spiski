// «Четыре года» IBL: small procedural equirect environments converted once with PMREMGenerator.
// They give metal / glass / wet surfaces believable coloured reflections (rainy street lamp at the
// cemetery, warm daylight living room, lamp-lit evening, clinic fluorescents, wedding golden hour,
// time-tunnel cyan core) without any post-processing.
import * as THREE from './lib/three.module.js';
import { cvs, rng } from './base.js';

function radial(g, x, y, r, stops) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  for (const [p, c] of stops) gr.addColorStop(p, c);
  g.fillStyle = gr;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}

function paint(which, g, w, h) {
  const H = h;
  const vgrad = (stops) => { const gr = g.createLinearGradient(0, 0, 0, H); for (const [p, c] of stops) gr.addColorStop(p, c); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
  const R = rng(9001 + which.length * 37);
  if (which === 'cemetery') {
    vgrad([[0, '#0c1220'], [0.28, '#1c2436'], [0.46, '#2e3648'], [0.5, '#1a1e2a'], [0.62, '#12141c'], [1, '#0a0c12']]);
    radial(g, w * 0.24, h * 0.34, w * 0.2, [[0, 'rgba(255,196,110,0.95)'], [0.3, 'rgba(255,150,60,0.45)'], [1, 'rgba(255,120,40,0)']]);
    radial(g, w * 0.5, h * 0.2, w * 0.3, [[0, 'rgba(150,170,210,0.28)'], [1, 'rgba(80,100,140,0)']]);
    radial(g, w * 0.78, h * 0.36, w * 0.14, [[0, 'rgba(90,150,255,0.35)'], [1, 'rgba(60,100,200,0)']]);
    g.fillStyle = 'rgba(200,215,240,0.35)'; g.fillRect(w * 0.2, h * 0.32, w * 0.03, h * 0.06);
  } else if (which === 'home') {
    vgrad([[0, '#ffe9c8'], [0.26, '#f6d2a8'], [0.46, '#d8b48c'], [0.52, '#a98864'], [0.7, '#6a5238'], [1, '#3a2c1e']]);
    radial(g, w * 0.26, h * 0.32, w * 0.26, [[0, 'rgba(255,244,214,0.98)'], [0.4, 'rgba(255,224,170,0.6)'], [1, 'rgba(255,200,140,0)']]);
    radial(g, w * 0.74, h * 0.38, w * 0.2, [[0, 'rgba(255,192,120,0.65)'], [1, 'rgba(255,160,90,0)']]);
    g.fillStyle = 'rgba(255,240,214,0.55)'; g.fillRect(w * 0.2, h * 0.08, w * 0.16, h * 0.28);
  } else if (which === 'homeNight') {
    vgrad([[0, '#1c2230'], [0.28, '#222a3a'], [0.46, '#2a2c38'], [0.52, '#1a1a22'], [0.72, '#221a16'], [1, '#0e0c0a']]);
    radial(g, w * 0.7, h * 0.4, w * 0.2, [[0, 'rgba(255,186,100,0.95)'], [0.35, 'rgba(255,150,70,0.45)'], [1, 'rgba(255,130,50,0)']]);
    radial(g, w * 0.24, h * 0.28, w * 0.16, [[0, 'rgba(150,190,255,0.6)'], [1, 'rgba(90,130,220,0)']]);
    radial(g, w * 0.52, h * 0.42, w * 0.12, [[0, 'rgba(120,200,255,0.5)'], [1, 'rgba(70,140,220,0)']]); // TV glow
    g.fillStyle = 'rgba(255,220,170,0.5)'; g.fillRect(w * 0.66, h * 0.06, w * 0.08, h * 0.08);
  } else if (which === 'clinic') {
    vgrad([[0, '#d8f0ee'], [0.3, '#c2e2e0'], [0.46, '#9cc4c4'], [0.52, '#7a9a9c'], [0.72, '#4a6468'], [1, '#263a3e']]);
    g.fillStyle = 'rgba(240,255,255,0.92)'; g.fillRect(w * 0.3, h * 0.07, w * 0.2, h * 0.035); g.fillRect(w * 0.64, h * 0.09, w * 0.16, h * 0.035);
    radial(g, w * 0.4, h * 0.12, w * 0.3, [[0, 'rgba(230,255,250,0.6)'], [1, 'rgba(200,240,236,0)']]);
    radial(g, w * 0.86, h * 0.34, w * 0.2, [[0, 'rgba(255,238,200,0.6)'], [1, 'rgba(255,220,160,0)']]);
  } else if (which === 'wedding') {
    vgrad([[0, '#3a2440'], [0.22, '#6a3452'], [0.38, '#b8555a'], [0.46, '#f0a262'], [0.52, '#ffcf8a'], [0.64, '#6a4630'], [0.82, '#2c1c14'], [1, '#140c0a']]);
    radial(g, w * 0.5, h * 0.44, w * 0.16, [[0, 'rgba(255,246,214,1)'], [0.3, 'rgba(255,214,140,0.7)'], [1, 'rgba(255,170,90,0)']]);
    radial(g, w * 0.14, h * 0.34, w * 0.22, [[0, 'rgba(255,120,160,0.5)'], [1, 'rgba(220,80,120,0)']]);
    radial(g, w * 0.86, h * 0.3, w * 0.22, [[0, 'rgba(255,220,150,0.6)'], [1, 'rgba(255,180,100,0)']]);
    const cols = ['rgba(255,226,150,0.95)', 'rgba(255,196,120,0.9)', 'rgba(255,240,210,0.9)', 'rgba(255,160,170,0.85)'];
    for (let i = 0; i < 22; i++) { const x = (i + 0.5) / 22 * w, y = h * (0.12 + 0.1 * Math.abs(Math.sin(i * 1.7))); g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(x, y, 3 + R() * 4, 0, 7); g.fill(); radial(g, x, y, 16 + R() * 12, [[0, 'rgba(255,220,150,0.5)'], [1, 'rgba(255,200,120,0)']]); }
  } else if (which === 'camp') {
    // warm lantern-lit marquee under a cool evening sky
    vgrad([[0, '#1a2440'], [0.26, '#2a3454'], [0.44, '#5a4a52'], [0.5, '#3a3038'], [0.64, '#2a2018'], [1, '#120c08']]);
    radial(g, w * 0.5, h * 0.36, w * 0.28, [[0, 'rgba(255,206,130,0.95)'], [0.4, 'rgba(255,170,90,0.55)'], [1, 'rgba(255,140,60,0)']]);
    radial(g, w * 0.2, h * 0.34, w * 0.14, [[0, 'rgba(255,170,90,0.75)'], [1, 'rgba(255,130,50,0)']]);
    radial(g, w * 0.8, h * 0.3, w * 0.16, [[0, 'rgba(150,180,255,0.4)'], [1, 'rgba(90,120,220,0)']]);
    g.fillStyle = 'rgba(255,236,196,0.55)'; g.fillRect(w * 0.62, h * 0.08, w * 0.08, h * 0.1); g.fillRect(w * 0.3, h * 0.1, w * 0.06, h * 0.08);
  } else if (which === 'campNight') {
    // deep blue moonlight, one warm ember pool from the fire
    vgrad([[0, '#0c1428'], [0.28, '#16223c'], [0.46, '#22304c'], [0.52, '#16202e'], [0.68, '#12161e'], [1, '#080a10']]);
    radial(g, w * 0.28, h * 0.26, w * 0.24, [[0, 'rgba(190,214,255,0.85)'], [0.4, 'rgba(130,165,240,0.4)'], [1, 'rgba(80,110,200,0)']]);
    radial(g, w * 0.8, h * 0.42, w * 0.16, [[0, 'rgba(255,150,70,0.85)'], [0.45, 'rgba(255,120,50,0.4)'], [1, 'rgba(255,100,40,0)']]);
    radial(g, w * 0.62, h * 0.36, w * 0.07, [[0, 'rgba(255,196,110,0.6)'], [1, 'rgba(255,160,70,0)']]);
    g.fillStyle = 'rgba(210,228,255,0.6)'; g.fillRect(w * 0.72, h * 0.1, w * 0.1, h * 0.06);
  } else { // tunnel
    vgrad([[0, '#050818'], [0.25, '#101a44'], [0.45, '#2a2a7a'], [0.5, '#5a3ab8'], [0.56, '#201a56'], [0.75, '#0a0c26'], [1, '#04050e']]);
    radial(g, w * 0.5, h * 0.5, w * 0.22, [[0, 'rgba(255,240,210,1)'], [0.25, 'rgba(120,220,255,0.7)'], [0.6, 'rgba(90,120,255,0.25)'], [1, 'rgba(60,80,220,0)']]);
    for (let i = 0; i < 5; i++) { const x = R() * w, y = h * (0.28 + R() * 0.44); radial(g, x, y, w * 0.08, [[0, 'rgba(255,200,110,0.7)'], [1, 'rgba(255,160,60,0)']]); }
    g.fillStyle = 'rgba(140,230,255,0.5)'; for (let i = 0; i < 8; i++) g.fillRect(R() * w, h * 0.3 + R() * h * 0.4, 2 + R() * 14, 2);
  }
}

export const ENV_NAMES = ['cemetery', 'home', 'homeNight', 'clinic', 'wedding', 'tunnel', 'camp', 'campNight'];

export function buildEnvs(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const out = {};
  for (const name of ENV_NAMES) {
    const [c, g] = cvs(256, 128);
    paint(name, g, 256, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    out[name] = pmrem.fromEquirectangular(tex).texture;
    tex.dispose();
  }
  pmrem.dispose();
  return out;
}

// Give every standard material a sane reflection weight once: metal & glossy surfaces take the
// IBL strongly, matte surfaces only a little, so the direct-light look of the film is preserved.
export function tuneEnvIntensity(root) {
  const seen = new Set();
  root.traverse((o) => {
    if (!o.material) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m || seen.has(m) || !m.isMeshStandardMaterial) continue;
      seen.add(m);
      if (m.userData.envTuned) continue;
      m.userData.envTuned = true;
      const metal = m.metalness || 0, rough = m.roughness ?? 1, cur = m.envMapIntensity || 0;
      // glass, wet stone, polished metal and varnished wood keep (or get) strong IBL reflections;
      // matte plaster, cloth and paper only get a quiet fill so the direct-lit look stays crisp.
      if (metal >= 0.4) m.envMapIntensity = Math.max(cur, 0.95);
      else if (rough <= 0.16) m.envMapIntensity = Math.max(cur, 1.5);
      else if (rough <= 0.30) m.envMapIntensity = Math.max(cur, 0.9);
      else if (rough <= 0.45) m.envMapIntensity = Math.max(cur, 0.4);
      else m.envMapIntensity = Math.min(cur || 0.06, 0.07);
    }
  });
}
