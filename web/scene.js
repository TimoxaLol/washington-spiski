// «Четыре года» — 2D doodle cast in detailed 3D sets, 1080×1920 @ 60 fps.
// Crisp render: MSAA only, no grain / SSAO / DOF / bloom / haze / FXAA and no canvas filters.
// One fixed framing per plan (slow continuous dolly inside a plan, cuts only on cuts).
// Sound: voice + SFX (no music).
import * as THREE from './lib/three.module.js';
import { cvs, mkTex, rng, clamp, smooth, lerp, FONT, drawFitted, wrapFitted, fitText } from './base.js';
import { makeSets } from './sets.js';
import { drawCast, POSE, EXPR } from './cast.js';
import { talkShape } from './lipsync.js';
import { buildEnvs, tuneEnvIntensity } from './env.js';
import { CAPS } from './captions.js';
import { WORDS } from './words.js';
import { makeRig } from './cinema.js';
import { SHOTS, FPS, TOTAL, TALK_LINES } from './shots.js';

const blinkAt = (f, seed) => ((f + seed * 97) % 211) < 6;
const W = 1080, H = 1920;
const QA = new URLSearchParams(location.search).has('qa');
const GW = QA ? 540 : W, GH = QA ? 960 : H;
const glCanvas = document.getElementById('gl');
glCanvas.width = GW; glCanvas.height = GH;
const outCanvas = document.getElementById('c');
const outG = outCanvas.getContext('2d');

const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(GW, GH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.14;

const scene = new THREE.Scene();
scene.fog = null;
const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 500);

// ---- lights: one shadow-casting key + hemisphere + rim fill + 3 practicals (per-set presets) ----
const hemi = new THREE.HemisphereLight('#cfe2f4', '#6a5a7a', 0.7); scene.add(hemi);
const key = new THREE.DirectionalLight('#ffe2b8', 2.4);
key.castShadow = true;
key.shadow.mapSize.set(QA ? 1024 : 2048, QA ? 1024 : 2048);
key.shadow.camera.near = 0.5; key.shadow.camera.far = 60;
key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02; key.shadow.radius = 1.2;
scene.add(key, key.target);
const rimL = new THREE.DirectionalLight('#9a7cff', 1.0); scene.add(rimL, rimL.target);
const pA = new THREE.PointLight('#ffb35a', 0, 12, 1.7); scene.add(pA);
const pB = new THREE.PointLight('#ff8a4a', 0, 14, 1.7); scene.add(pB);
const pC = new THREE.PointLight('#5ff2ff', 0, 16, 1.7); scene.add(pC);

// ---- build the world once ----
const sets = makeSets();
for (const s of Object.values(sets)) if (!s.group.parent) scene.add(s.group);
function showOnly(name) {
  const target = sets[name] && sets[name].group;
  for (const s of Object.values(sets)) s.group.visible = (s.group === target);
}
// PMREM image-based lighting per set (built once): metal, glass and wet surfaces pick up the
// set's practical lights as coloured reflections; matte materials only get a quiet fill.
const ENVS = buildEnvs(renderer);
for (const s of Object.values(sets)) tuneEnvIntensity(s.group);

// ---- gradient backgrounds (crisp painterly skies, no textures fetching) ----
function gradBg(stops, radial = false) {
  const [c, g] = cvs(radial ? 128 : 64, 256);
  const gr = radial ? g.createRadialGradient(64, 128, 2, 64, 128, 150) : g.createLinearGradient(0, 0, 0, 256);
  for (const [p, col] of stops) gr.addColorStop(p, col);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  return mkTex(c, { repeat: false });
}
const BG = {
  hq: gradBg([[0, '#1c2a2c'], [0.5, '#141c1c'], [1, '#070808']]),
  hqNight: gradBg([[0, '#0a1424'], [0.5, '#0c1018'], [1, '#040508']]),
  mess: gradBg([[0, '#2a1c14'], [0.5, '#1a100c'], [1, '#080504']]),
  brit: gradBg([[0, '#2a0e14'], [0.5, '#180a0e'], [1, '#070406']]),
  vault: gradBg([[0, '#0c1626'], [0.5, '#0a0e18'], [1, '#030408']]),
  river: gradBg([[0, '#2a2a66'], [0.3, '#8a4a6a'], [0.55, '#e8804a'], [0.8, '#ffc070'], [1, '#1a1c3a']]),
  campExt: gradBg([[0, '#060c20'], [0.5, '#0c1630'], [1, '#04060e']]),
};
// Which PMREM environment each set borrows for metal / glass / wet reflections.
const ENV_FOR = { hq: 'camp', hqNight: 'homeNight', mess: 'camp', brit: 'campNight', vault: 'campNight', river: 'wedding', campExt: 'campNight' };

function applyLight(shot) {
  const set = shot.set, look = shot.look;
  const fx = look[0], fy = look[1], fz = look[2];
  scene.background = BG[set] || BG.hq;
  scene.environment = ENVS[ENV_FOR[set] || set] || ENVS.home;
  pA.intensity = 0; pB.intensity = 0; pC.intensity = 0;
  pA.distance = 12; pB.distance = 12; pC.distance = 14; pA.decay = pB.decay = pC.decay = 1.7;
  rimL.color.set('#9a7cff'); rimL.intensity = 0.7;
  let ext = 8;
  if (set === 'hq' || set === 'hqNight') {
    const night = set === 'hqNight';
    // hq: candlelit evening room — warm key from front-left, dusk window cool fill from the back-right,
    // chandelier + candelabra pools over the table, a faint fire-warm bounce on the right wall.
    hemi.color.set(night ? '#4a64a0' : '#a89e9a'); hemi.groundColor.set(night ? '#141a28' : '#3a2c24'); hemi.intensity = night ? 0.52 : 0.62;
    key.color.set(night ? '#9ab4f0' : '#ffd8a4'); key.intensity = night ? 1.45 : 2.0;
    key.position.set(fx - 3.4, fy + 5.0, fz + 5.2); key.target.position.set(fx, fy - 0.1, fz - 0.4); key.target.updateMatrixWorld();
    rimL.color.set(night ? '#6a8aff' : '#ffb468'); rimL.intensity = night ? 1.2 : 0.95;
    rimL.position.set(fx + 3.6, fy + 2.8, fz - 4.2); rimL.target.position.set(fx, fy, fz - 0.4); rimL.target.updateMatrixWorld();
    pA.color.set('#ffb050'); pA.position.set(0, 2.5, -1.45); pA.intensity = night ? 34 : 26; pA.distance = 12; pA.decay = 1.55;
    pB.color.set('#ffc478'); pB.position.set(2.3, 1.25, -1.6); pB.intensity = 10; pB.distance = 6; pB.decay = 1.8;
    pC.color.set('#6a94ff'); pC.position.set(2.95, 2.3, -3.9); pC.intensity = night ? 26 : 14; pC.distance = 10; pC.decay = 1.6;
    ext = 8.4;
  } else if (set === 'mess') {
    // tavern at night: roaring fireplace (orange, back-left) + hanging lantern over the oak table,
    // warm key from the front-right, cold night window rim from back-right.
    hemi.color.set('#8a705e'); hemi.groundColor.set('#241812'); hemi.intensity = 0.58;
    key.color.set('#ffc98c'); key.intensity = 1.9;
    key.position.set(fx + 2.8, fy + 4.8, fz + 5.4); key.target.position.set(fx, fy - 0.1, fz - 0.4); key.target.updateMatrixWorld();
    rimL.color.set('#6a8ce0'); rimL.intensity = 1.0;
    rimL.position.set(fx + 2.6, fy + 2.8, fz - 4.4); rimL.target.position.set(fx, fy, fz - 0.4); rimL.target.updateMatrixWorld();
    pA.color.set('#ff8a3a'); pA.position.set(-2.25, 0.9, -3.2); pA.intensity = 44; pA.distance = 11; pA.decay = 1.5;
    pB.color.set('#ffc070'); pB.position.set(0.35, 2.25, -1.25); pB.intensity = 26; pB.distance = 10; pB.decay = 1.55;
    pC.color.set('#ff9a4a'); pC.position.set(2.5, 2.1, -3.9); pC.intensity = 12; pC.distance = 8; pC.decay = 1.7;
    ext = 8.4;
  } else if (set === 'brit') {
    // British command: grand crimson room — warm key from front-left, candelabra & chandelier pools,
    // cold moon-blue window on the right, cool rim behind-left.
    hemi.color.set('#a08a98'); hemi.groundColor.set('#2e1c20'); hemi.intensity = 0.6;
    key.color.set('#ffd2a0'); key.intensity = 2.05;
    key.position.set(fx - 3.4, fy + 5.0, fz + 5.2); key.target.position.set(fx, fy - 0.1, fz - 0.4); key.target.updateMatrixWorld();
    rimL.color.set('#ffb460'); rimL.intensity = 1.05;
    rimL.position.set(fx - 3.6, fy + 3.0, fz - 4.2); rimL.target.position.set(fx, fy, fz - 0.4); rimL.target.updateMatrixWorld();
    pA.color.set('#ffb85c'); pA.position.set(0, 2.6, -1.4); pA.intensity = 32; pA.distance = 12; pA.decay = 1.55;
    pB.color.set('#6a8cff'); pB.position.set(3.45, 2.3, -3.9); pB.intensity = 30; pB.distance = 11; pB.decay = 1.55;
    pC.color.set('#ffc070'); pC.position.set(1.4, 1.2, -1.5); pC.intensity = 10; pC.distance = 6; pC.decay = 1.8;
    ext = 8.6;
  } else if (set === 'vault') {
    // cellar: cold blue moonlight through the iron gate (back-left) vs. warm torch pools on the stone;
    // the safe interior stays dim and empty in contrast.
    hemi.color.set('#4a5a8c'); hemi.groundColor.set('#14161e'); hemi.intensity = 0.48;
    key.color.set('#9ab8ff'); key.intensity = 1.35;
    key.position.set(fx - 3.6, fy + 5.2, fz + 5.0); key.target.position.set(fx, fy - 0.1, fz - 0.4); key.target.updateMatrixWorld();
    rimL.color.set('#ffa050'); rimL.intensity = 1.15;
    rimL.position.set(fx + 3.2, fy + 2.6, fz - 4.0); rimL.target.position.set(fx, fy, fz - 0.4); rimL.target.updateMatrixWorld();
    pA.color.set('#ff8a3a'); pA.position.set(-1.15, 2.3, -3.9); pA.intensity = 34; pA.distance = 10; pA.decay = 1.55;
    pB.color.set('#ff9a44'); pB.position.set(4.05, 2.3, -3.9); pB.intensity = 26; pB.distance = 9; pB.decay = 1.6;
    pC.color.set('#5a8aff'); pC.position.set(-3.7, 2.5, -3.4); pC.intensity = 40; pC.distance = 12; pC.decay = 1.5;
    ext = 8.6;
  } else if (set === 'river') {
    // dusk on the bluff: low orange sun from the far bank (front-left backlight), violet sky fill,
    // warm lantern/candle pool on the campaign table.
    hemi.color.set('#a890c0'); hemi.groundColor.set('#2a2434'); hemi.intensity = 0.66;
    key.color.set('#ffb070'); key.intensity = 2.1;
    key.position.set(fx - 6.0, fy + 5.0, fz + 2.5); key.target.position.set(fx, fy - 0.1, fz + 1.5); key.target.updateMatrixWorld();
    rimL.color.set('#ff9a60'); rimL.intensity = 1.6;
    rimL.position.set(fx + 1.0, fy + 3.6, fz - 8.0); rimL.target.position.set(fx, fy, fz); rimL.target.updateMatrixWorld();
    pA.color.set('#ffc070'); pA.position.set(1.28, 1.25, 0.36); pA.intensity = 14; pA.distance = 6; pA.decay = 1.7;
    pB.color.set('#ffb060'); pB.position.set(-1.55, 1.3, 0.2); pB.intensity = 8; pB.distance = 5; pB.decay = 1.8;
    pC.color.set('#8a9cff'); pC.position.set(0, 2.0, -5.5); pC.intensity = 16; pC.distance = 16; pC.decay = 1.4;
    ext = 9;
  } else if (set === 'campExt') {
    // night camp: cold moon key from the front-left, warm fire + tent-doorway pools, orange rim.
    hemi.color.set('#5a72b4'); hemi.groundColor.set('#0e1626'); hemi.intensity = 0.52;
    key.color.set('#a6c2ff'); key.intensity = 1.75;
    key.position.set(fx - 3.6, fy + 5.8, fz + 5.2); key.target.position.set(fx, fy - 0.1, fz - 1.5); key.target.updateMatrixWorld();
    rimL.color.set('#ffa860'); rimL.intensity = 1.15;
    rimL.position.set(fx + 3.4, fy + 2.8, fz - 4.6); rimL.target.position.set(fx, fy, fz - 1.2); rimL.target.updateMatrixWorld();
    pA.color.set('#ff9038'); pA.position.set(3.15, 0.9, -3.5); pA.intensity = 46; pA.distance = 12; pA.decay = 1.5;
    pB.color.set('#ffc070'); pB.position.set(0.1, 1.6, -2.5); pB.intensity = 22; pB.distance = 9; pB.decay = 1.6;
    pC.color.set('#6a88ff'); pC.position.set(-4.8, 2.6, -6.2); pC.intensity = 14; pC.distance = 12; pC.decay = 1.6;
    ext = 9.5;
  }
  const sc = key.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 0.5; sc.far = 46;
  sc.updateProjectionMatrix();
}

// ---- 2D actor cards ----
const ACTOR_H = 1.95, ACTOR_W = 1.95 * 0.9;
const ACTOR_PLANE_GEO = new THREE.PlaneGeometry(ACTOR_W, ACTOR_H);
const SHADOW_GEO = new THREE.CircleGeometry(0.36, 20);
const SHADOW_MAT = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.26, depthWrite: false });
const cardCache = new Map();
function actorCard(key) {
  if (!cardCache.has(key)) {
    const cv = document.createElement('canvas'); cv.width = 900; cv.height = 1000;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, depthWrite: true });
    cardCache.set(key, { cv, g: cv.getContext('2d'), tex, mat });
  }
  return cardCache.get(key);
}
let AUDIT_FAST = false;
function mkActorCard(who, state, f, slot) {
  const card = actorCard(who + slot);
  if (!AUDIT_FAST) {
    card.g.setTransform(1, 0, 0, 1, 0, 0);
    card.g.clearRect(0, 0, 900, 1000);
    drawCast(card.g, who, state, f);
    card.tex.needsUpdate = true;
  }
  const g = new THREE.Group();
  const plane = new THREE.Mesh(ACTOR_PLANE_GEO, card.mat);
  plane.position.y = ACTOR_H / 2; g.add(plane);
  const sh = new THREE.Mesh(SHADOW_GEO, SHADOW_MAT); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; g.add(sh);
  return g;
}
const pool = new Map();
function getActor(key) { if (!pool.has(key)) { const g = new THREE.Group(); g.userData.isActor = true; scene.add(g); pool.set(key, g); } return pool.get(key); }
const tmpV = new THREE.Vector3();

// Acting helpers: pose / expression / look keys are blended over a short ease window so hands,
// held props and faces never teleport between keys (syllable lip-sync lives in lipsync.js).
function poseAt(keys, sec, fallbackName, win = 0.28) {
  // pose channels: R/L hand anchors + optional bottle rotation (rot), head tilt (h) and head lift (dy)
  const full = (name) => { const p = POSE[name] || POSE.hang; return { name, R: p.R, L: p.L, rot: p.rot ?? -0.16, h: p.h ?? 0, dy: p.dy ?? 0 }; };
  if (!Array.isArray(keys) || !keys.length) return full(fallbackName);
  let idx = -1; for (let i = 0; i < keys.length; i++) if (sec >= keys[i][0]) idx = i;
  if (idx < 0) return full(keys[0][1]);
  const cur = full(keys[idx][1]);
  if (idx === 0) return cur;
  const prev = full(keys[idx - 1][1]), t = keys[idx][0];
  const k = smooth(clamp((sec - t) / win));
  if (k >= 1) return cur;
  const mix = (A, B) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
  return { name: cur.name, R: mix(prev.R, cur.R), L: mix(prev.L, cur.L), rot: lerp(prev.rot, cur.rot, k), h: lerp(prev.h, cur.h, k), dy: lerp(prev.dy, cur.dy, k) };
}
function exprAt(keys, sec, fallback, win = 0.26) {
  if (!Array.isArray(keys) || !keys.length) return EXPR[fallback] || EXPR.neutral;
  let idx = -1; for (let i = 0; i < keys.length; i++) if (sec >= keys[i][0]) idx = i;
  if (idx <= 0) return EXPR[idx < 0 ? keys[0][1] : keys[0][1]] || EXPR.neutral;
  const cur = EXPR[keys[idx][1]] || EXPR.neutral, prev = EXPR[keys[idx - 1][1]] || EXPR.neutral, t = keys[idx][0];
  const k = smooth(clamp((sec - t) / win));
  if (k >= 1) return cur;
  const out = { ...prev };
  for (const key of new Set([...Object.keys(prev), ...Object.keys(cur)])) {
    const a = prev[key], b = cur[key];
    if (typeof b === 'number') out[key] = lerp(typeof a === 'number' ? a : b, b, k);
    else out[key] = k >= 0.5 ? b : a;
  }
  return out;
}
function numAt(keys, sec, fallback, win = 0.24) {
  if (!Array.isArray(keys) || !keys.length) return fallback;
  let idx = -1; for (let i = 0; i < keys.length; i++) if (sec >= keys[i][0]) idx = i;
  if (idx <= 0) return idx < 0 ? keys[0][1] : keys[0][1];
  const cur = keys[idx][1], prev = keys[idx - 1][1], t = keys[idx][0];
  if (sec - t >= win) return cur;
  return lerp(prev, cur, smooth((sec - t) / win));
}
function pickKeys(keys, sec, fallback) {
  if (keys === undefined) return fallback;
  if (typeof keys === 'number') return keys;
  let v = keys[0][1];
  for (const [t, k] of keys) if (sec >= t) v = k;
  return v;
}

function placeActors(shot, sec, f, camPos) {
  for (const g of pool.values()) { g.visible = false; g.clear(); }
  const sc = shot.actorScale || 1;
  (shot.cast || []).forEach((c, i) => {
    const ps = poseAt(c.poseKeys, sec, c.pose || 'hang');
    const exprObj = exprAt(c.exprKeys, sec, c.expr || 'neutral');
    const look = numAt(c.lookKeys, sec, c.look || 0);
    // prop is held ONLY while the script says so: propKeys [[t, 'bottle'], [t2, null]] overrides c.prop
    let prop = c.prop || null, propSide = c.propSide || 'R';
    if (Array.isArray(c.propKeys)) prop = pickKeys(c.propKeys, sec, prop);
    if (Array.isArray(c.propSideKeys)) propSide = pickKeys(c.propSideKeys, sec, propSide);
    const tk = talkShape(c.who, sec);
    const st = {
      pose: ps.name, poseR: ps.R, poseL: ps.L, exprObj, look, prop, propSide,
      layout: c.layout || 'normal', propRot: ps.rot, headTilt: ps.h, headDy: ps.dy,
      talk: tk.open, talkW: tk.wide, talkTeeth: tk.teeth,
      blink: !!blinkAt(f, (c.who.charCodeAt(0) + c.who.length + i * 7) % 19),
      lean: (c.lean || 0) + Math.sin(sec * 1.4 + i * 1.7) * 0.016,
      tilt: Math.sin(sec * 0.95 + i * 0.8) * 0.01,
    };
    const actor = getActor(c.who + i);
    actor.add(mkActorCard(c.who, st, f, i));
    actor.position.set(c.pos[0], c.pos[1] + (c.y || 0), c.pos[2]);
    actor.scale.setScalar((c.scale || 1) * sc);
    actor.updateMatrixWorld(true);
    actor.getWorldPosition(tmpV);
    actor.rotation.y = Math.atan2(camPos.x - tmpV.x, camPos.z - tmpV.z);
    actor.updateMatrixWorld(true);
    actor.visible = true;
  });
}

function updateSet(shot, sec) {
  const s = sets[shot.set];
  if (s && s.update) s.update(sec, shot);
}

// ---- shots: fixed lens per plan (zoom creep = 0) ----
for (const s of SHOTS) s.zoom = { start: 1, creep: 0 };
const rig = makeRig(camera, SHOTS);

// ---- Ricks-Clips word-synced captions: Montserrat Black 88 px, thick ink outline, active word yellow ----
function findCaption(f) {
  let lo = 0, hi = CAPS.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (f < CAPS[m].start) hi = m - 1; else if (f >= CAPS[m].end) lo = m + 1; else return CAPS[m]; }
  return null;
}
const CAP_SIZE = 88, CAP_STROKE = CAP_SIZE * 0.175;
const CAP_FONT = FONT(CAP_SIZE, 900);
const CAP_Y = 1590;
function drawCaption(f) {
  const cap = findCaption(f);
  if (!cap) return;
  const sec = f / FPS;
  const tokens0 = cap.text.split(' ');
  if (tokens0.length !== cap.wi.length) return;
  const maxW = W * 0.9;
  outG.font = CAP_FONT;
  const tokObjs = tokens0.map((t, i) => ({ t, wi: cap.wi[i] }));
  const lines = [[]];
  for (const tok of tokObjs) {
    const line = lines[lines.length - 1], trial = line.concat(tok);
    if (line.length && outG.measureText(trial.map(x => x.t).join(' ')).width > maxW) lines.push([tok]); else lines[lines.length - 1] = trial;
  }
  const lw = (line) => outG.measureText(line.map(x => x.t).join(' ')).width;
  const fit = Math.min(1, maxW / Math.max(...lines.map(lw)));
  outG.save();
  outG.translate(W / 2, CAP_Y); outG.scale(fit, fit);
  outG.textAlign = 'left'; outG.textBaseline = 'middle'; outG.lineJoin = 'round'; outG.miterLimit = 2;
  const step = CAP_SIZE * 1.16, y0 = -(lines.length - 1) * step * 0.5;
  outG.lineWidth = CAP_STROKE; outG.strokeStyle = '#0d0b12';
  lines.forEach((line, li) => {
    const yy = y0 + li * step;
    const widths = line.map(x => outG.measureText(x.t).width), gap = outG.measureText(' ').width;
    let x = -(widths.reduce((a, b) => a + b, 0) + gap * (line.length - 1)) / 2;
    line.forEach((tok, ti) => {
      const w = WORDS[tok.wi];
      const active = sec >= w.s - 0.02 && sec <= w.e + 0.03;
      outG.strokeText(tok.t, x, yy);
      outG.fillStyle = active ? '#ffd43a' : '#fffdf6';
      outG.fillText(tok.t, x, yy);
      x += widths[ti] + gap;
    });
  });
  outG.restore();
}

// ---- crisp 2D paper insert: the family photo «На фото — вся семья» ----
let _photoCv = null;
function buildFamilyPhoto() {
  const PW = 1000, PH = 1280;
  const [c, g] = cvs(PW, PH);
  // warm studio backdrop inside the photo
  const bg = g.createLinearGradient(0, 0, 0, PH);
  bg.addColorStop(0, '#f2d7a4'); bg.addColorStop(0.55, '#d8a86a'); bg.addColorStop(1, '#9a6a3e');
  g.fillStyle = bg; g.fillRect(0, 0, PW, PH);
  // soft studio light behind the family (smooth gradient, crisp edges)
  const glow = g.createRadialGradient(PW * 0.5, PH * 0.36, 40, PW * 0.5, PH * 0.42, PW * 0.72);
  glow.addColorStop(0, 'rgba(255,246,220,0.85)'); glow.addColorStop(0.45, 'rgba(255,222,160,0.35)'); glow.addColorStop(1, 'rgba(120,70,30,0.0)');
  g.fillStyle = glow; g.fillRect(0, 0, PW, PH);
  // painted backdrop drape folds
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 112;
    const fg = g.createLinearGradient(x - 50, 0, x + 50, 0);
    fg.addColorStop(0, 'rgba(120,70,34,0)'); fg.addColorStop(0.5, 'rgba(120,70,34,0.16)'); fg.addColorStop(1, 'rgba(120,70,34,0)');
    g.fillStyle = fg; g.fillRect(x - 50, 0, 100, PH * 0.72);
  }
  // floor
  const fl = g.createLinearGradient(0, PH * 0.7, 0, PH);
  fl.addColorStop(0, '#8a5a34'); fl.addColorStop(1, '#5a361e');
  g.fillStyle = fl; g.fillRect(0, PH * 0.72, PW, PH * 0.28);
  g.fillStyle = 'rgba(255,220,170,0.25)'; g.fillRect(0, PH * 0.72, PW, 6);
  // family group photo: card size 900×1000 per member
  const tmp = cvs(900, 1000);
  const member = (who, cx, baseY, s, expr, pose = 'hang', opt = {}) => {
    tmp[1].setTransform(1, 0, 0, 1, 0, 0); tmp[1].clearRect(0, 0, 900, 1000);
    drawCast(tmp[1], who, { pose, poseR: POSE[pose].R, poseL: POSE[pose].L, expr, exprObj: EXPR[expr] || EXPR.neutral, look: opt.look || 0, blink: false, lean: opt.lean || 0, tilt: opt.tilt || 0, prop: opt.prop || null, propSide: opt.propSide || 'R' }, opt.f || 0);
    // soft contact shadow (hard ellipse gradient under the feet)
    g.save();
    g.fillStyle = 'rgba(40,20,8,0.28)';
    g.beginPath(); g.ellipse(cx, baseY - 6, 128 * s, 26 * s, 0, 0, 7); g.fill();
    const dw = 900 * s, dh = 1000 * s;
    g.drawImage(tmp[0], cx - dw / 2, baseY - dh, dw, dh);
    g.restore();
  };
  // back row (groom, adult, grandpa) — slightly smaller; front row (mother, bride)
  member('groom', 500, 760, 0.6, 'smile', 'hang', { f: 2 });
  member('adult', 245, 790, 0.62, 'proud', 'chest', { f: 5, look: 0.15 });
  member('grandpa', 770, 795, 0.6, 'laugh', 'chest', { f: 9, look: -0.15 });
  member('mother', 305, 1010, 0.66, 'warm', 'hold', { f: 14, look: 0.1 });
  member('bride', 650, 1015, 0.68, 'smile', 'hold', { f: 18, look: -0.1, tilt: 0.04 });
  // film grain-free warm wash at the very edges, thin inner keyline
  const vg = g.createLinearGradient(0, 0, 0, PH);
  vg.addColorStop(0, 'rgba(30,16,6,0.20)'); vg.addColorStop(0.12, 'rgba(30,16,6,0)'); vg.addColorStop(0.88, 'rgba(30,16,6,0)'); vg.addColorStop(1, 'rgba(30,16,6,0.26)');
  g.fillStyle = vg; g.fillRect(0, 0, PW, PH);
  g.strokeStyle = 'rgba(60,34,16,0.55)'; g.lineWidth = 6; g.strokeRect(14, 14, PW - 28, PH - 28);
  return c;
}
function drawFamilyPhoto(s, f) {
  const k = clamp((f - s.s) / FPS / 0.35);
  const e = smooth(k);
  if (!_photoCv) _photoCv = buildFamilyPhoto();
  // table/album surface behind the print: deep warm wood-tone gradient with crisp string-light bokeh dots
  const bg = outG.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#2a1a2e'); bg.addColorStop(0.5, '#3a2230'); bg.addColorStop(1, '#1c1018');
  outG.fillStyle = bg; outG.fillRect(0, 0, W, H);
  const r = rng(8801);
  for (let i = 0; i < 26; i++) {
    const x = r() * W, y = 80 + r() * 620, rad = 8 + r() * 20;
    outG.fillStyle = i % 3 === 0 ? 'rgba(255,214,140,0.34)' : (i % 3 === 1 ? 'rgba(255,160,110,0.28)' : 'rgba(160,200,255,0.24)');
    outG.beginPath(); outG.arc(x, y, rad, 0, 7); outG.fill();
    outG.fillStyle = 'rgba(255,246,220,0.55)'; outG.beginPath(); outG.arc(x, y, rad * 0.42, 0, 7); outG.fill();
  }
  const warm = outG.createRadialGradient(W / 2, 760, 80, W / 2, 860, 980);
  warm.addColorStop(0, 'rgba(255,200,130,0.26)'); warm.addColorStop(0.6, 'rgba(255,170,100,0.08)'); warm.addColorStop(1, 'rgba(0,0,0,0)');
  outG.fillStyle = warm; outG.fillRect(0, 0, W, H);

  // the print: white photo paper with a wide border, two hard offset shadows (no blur)
  const pw = 900, ph = pw * (1280 / 1000), border = 34;
  const cx = W / 2, cy = 890 - (1 - e) * 26, rot = -0.022;
  outG.save();
  outG.translate(cx, cy); outG.rotate(rot);
  outG.fillStyle = 'rgba(0,0,0,0.45)'; outG.fillRect(-pw / 2 - border + 16, -ph / 2 - border + 22, pw + border * 2, ph + border * 2);
  outG.fillStyle = 'rgba(0,0,0,0.30)'; outG.fillRect(-pw / 2 - border + 8, -ph / 2 - border + 11, pw + border * 2, ph + border * 2);
  outG.fillStyle = '#fbf6ea'; outG.fillRect(-pw / 2 - border, -ph / 2 - border, pw + border * 2, ph + border * 2);
  outG.imageSmoothingEnabled = true; outG.imageSmoothingQuality = 'high';
  outG.drawImage(_photoCv, -pw / 2, -ph / 2, pw, ph);
  outG.strokeStyle = 'rgba(60,40,24,0.55)'; outG.lineWidth = 4; outG.strokeRect(-pw / 2, -ph / 2, pw, ph);
  // handwritten-style caption in the bottom border
  outG.fillStyle = '#4a2e1c'; outG.font = FONT(42, 800); outG.textAlign = 'center'; outG.textBaseline = 'middle';
  outG.fillText('НАША СЕМЬЯ  ·  2026', 0, ph / 2 + border * 0.5 + 2);
  // two pieces of masking tape holding the corners
  for (const sx of [-1, 1]) {
    outG.save(); outG.translate(sx * (pw / 2 + border - 62), -ph / 2 - border + 16); outG.rotate(sx * -0.62);
    outG.fillStyle = 'rgba(238,222,180,0.82)'; outG.fillRect(-70, -20, 140, 40);
    outG.strokeStyle = 'rgba(150,120,70,0.35)'; outG.lineWidth = 2; outG.strokeRect(-70, -20, 140, 40);
    outG.restore();
  }
  outG.restore();
}

// ---- deterministic audit ----
const VIS_HALF_W = 0.62, VIS_TOP = 1.66, VIS_BOT = 0.02;
function audit(shot, sec, f) {
  const issues = [];
  const camPos = camera.position;
  if (f > shot.s && f < TOTAL) {
    const prev = rig.shotFor(f - 1);
    if (prev === shot) {
      rig.apply(f - 1);
      const px = camera.position.x, py = camera.position.y, pz = camera.position.z;
      rig.apply(f);
      const d = Math.hypot(camera.position.x - px, camera.position.y - py, camera.position.z - pz);
      if (d > 0.08) issues.push(`camera-jump ${d.toFixed(3)}`);
    }
  }
  if (shot.bounds) {
    const [x0, x1, y0, y1, z0, z1] = shot.bounds;
    if (camPos.x < x0 - 0.01 || camPos.x > x1 + 0.01 || camPos.y < y0 - 0.01 || camPos.y > y1 + 0.01 || camPos.z < z0 - 0.01 || camPos.z > z1 + 0.01) issues.push('camera-out-of-bounds');
  }
  if (shot.cast && shot.cast.length && !shot.cropOk) {
    const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
    for (const c of shot.cast) {
      const g = pool.get(c.who + (shot.cast.indexOf(c)));
      if (!g || !g.visible) continue;
      const tmpC = new THREE.Vector3(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, behind = false;
      const sc = (c.scale || 1) * (shot.actorScale || 1);
      for (const [dx, dy] of [[-VIS_HALF_W, VIS_BOT], [VIS_HALF_W, VIS_BOT], [-VIS_HALF_W, VIS_TOP], [VIS_HALF_W, VIS_TOP]]) {
        tmpC.set(dx * sc, dy * sc, 0); g.localToWorld(tmpC);
        if (tmpC.clone().sub(camPos).dot(fwd) < 0.15) behind = true;
        tmpC.project(camera);
        const px = (tmpC.x + 1) * 0.5 * W, py = (1 - tmpC.y) * 0.5 * H;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      // captions must never cover the character's head / face (caption band y 1460..1720).
      let hy0 = 1e9, hy1 = -1e9, hbehind = false;
      for (const [dx, dy] of [[-0.46, 1.14], [0.46, 1.14], [-0.46, VIS_TOP], [0.46, VIS_TOP]]) {
        tmpC.set(dx * sc, dy * sc, 0); g.localToWorld(tmpC);
        if (tmpC.clone().sub(camPos).dot(fwd) < 0.15) hbehind = true;
        tmpC.project(camera);
        const py = (1 - tmpC.y) * 0.5 * H;
        hy0 = Math.min(hy0, py); hy1 = Math.max(hy1, py);
      }
      const bandTop = 1460, bandBot = 1720;
      if (!hbehind && hy1 > bandTop && hy0 < bandBot) issues.push(`caption-band ${c.who} head y=${hy0.toFixed(0)}..${hy1.toFixed(0)}`);
      if (!hbehind && hy0 >= bandBot) issues.push(`caption-hidden ${c.who} head top=${hy0.toFixed(0)}`);
      if (!hbehind && hy0 > H - 20) issues.push(`head-offscreen ${c.who} head y=${hy0.toFixed(0)}..${hy1.toFixed(0)}`);
      if (!hbehind && (x1 < 0 || x0 > W)) issues.push(`actor-offscreen-x ${c.who} x=${x0.toFixed(0)}..${x1.toFixed(0)}`);
      if (!behind && y0 < 760 && y1 < 1100) issues.push(`actor-too-high/tiny ${c.who} y=${y0.toFixed(0)}..${y1.toFixed(0)}`);
    }
  }
  return issues;
}

let frameNo = 0;
function drawFrame(f, skipRender = false) {
  frameNo = Math.max(0, Math.min(TOTAL - 1, Math.round(f)));
  const sec = frameNo / FPS;
  const { s } = rig.apply(frameNo);
  if (s.photo) {
    if (!skipRender) { drawFamilyPhoto(s, frameNo); drawCaption(frameNo); }
    return frameNo;
  }
  camera.fov = s.fov; camera.updateProjectionMatrix();
  applyLight(s);
  showOnly(s.set);
  updateSet(s, sec);
  placeActors(s, sec, frameNo, camera.position);
  if (!skipRender) {
    renderer.setRenderTarget(null); renderer.clear(true, true, true);
    renderer.render(scene, camera);
    outG.save();
    outG.drawImage(glCanvas, 0, 0, W, H);
    outG.restore();
    drawCaption(frameNo);
  }
  return frameNo;
}

window.renderFrame = async function (f) { return drawFrame(f); };
window.TOTAL_FRAMES = TOTAL;
window.__AUDIT__ = (f) => { const s = rig.shotFor(f); AUDIT_FAST = true; try { drawFrame(f, true); } finally { AUDIT_FAST = false; } return { shot: s.set, plan: s.id, frame: f, sec: f / FPS, issues: audit(s, f / FPS, f) }; };
window.__DBG__ = { scene, renderer, camera, sets, SHOTS, rig, CAPS, WORDS, FPS, TOTAL, CAP_SIZE, CAP_STROKE, TOTAL_FRAMES,
  capsFit: () => { outG.font = CAP_FONT; return CAPS.map(c => { const maxW = W * 0.9, toks = c.text.split(' '); const lines = [[]]; for (const t of toks) { const l = lines[lines.length - 1], tr = l.concat(t); if (l.length && outG.measureText(tr.join(' ')).width > maxW) lines.push([t]); else lines[lines.length - 1] = tr; } const w = Math.max(...lines.map(l => outG.measureText(l.join(' ')).width)); return { text: c.text, lines: lines.length, fit: Math.min(1, maxW / w) }; }); },
  captionAt: (f) => { const c = findCaption(f); return c ? c.text : null; },
  fontLoaded: () => document.fonts.check(`900 ${CAP_SIZE}px Montserrat`, 'Четыре года На фото вся семья'),
};
Promise.all([
  document.fonts.load(`900 ${CAP_SIZE}px Montserrat`, 'Четыре года На фото вся семья не выдумывай'),
  document.fonts.ready,
]).then(() => { window.__READY__ = true; });
