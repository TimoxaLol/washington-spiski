// Cinematic camera rig + light post-processing (no Blender).
// Taken from the Sen Yapardin 2.5D cartoon skill:
//   * centripetal Catmull-Rom splines for camera and look-at (independent paths)
//   * quaternion SLERP for orientation, damped-spring easing, organic noise sway, damped impact shake
//   * lens zoom (FOV) with slow creep + eased punch-ins, and dolly-zoom (Vertigo) beats
//   * ACES Filmic tone mapping, depth-of-field bokeh, bloom, exponential haze, vignette & film grain
import * as THREE from './lib/three.module.js';

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const smoother = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const easeOut = (x) => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
export const at = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));

// deterministic 1D gradient noise (frame-driven, never wall-clock)
function hash1(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; }
function noise1(x) { const i = Math.floor(x), f = x - i, u = smooth(f); return hash1(i) * (1 - u) + hash1(i + 1) * u; }
function fbm(x) { return noise1(x) * 0.6 + noise1(x * 2.17 + 7.3) * 0.3 + noise1(x * 4.31 + 19.7) * 0.1; }

// critically/under-damped spring step response (slight, controlled overshoot)
function springStep(x, zeta = 0.82, omega = 9.0) {
  x = clamp(x);
  if (x <= 0) return 0;
  const wd = omega * Math.sqrt(Math.max(0.01, 1 - zeta * zeta));
  return 1 - Math.exp(-zeta * omega * x) * (Math.cos(wd * x) + (zeta * omega / wd) * Math.sin(wd * x));
}

// ---------- camera rig (C2-continuous, no jerk, room-bounded) ----------
// Every shot is a single slow, smooth dolly along a shallow Catmull-Rom arc.
// Orientation is recomputed toward the smoothly interpolated look target EVERY frame
// (never a quaternion slerp between endpoints that drifts off-target), and the camera
// is clamped to the physical room envelope so it can never see through a floor or wall.
export function makeRig(camera, shots) {
  const compiled = shots.map((s, idx) => {
    const a = new THREE.Vector3(...s.cam), b = new THREE.Vector3(...s.look);
    const r = hash1(idx * 3.7 + 1), r2 = hash1(idx * 5.3 + 9);
    // Tiny controlled arc: <0.08 m lateral, <0.22 m slow dolly-in. No overshoot, no wobble.
    const camPts = [
      a.clone().add(new THREE.Vector3(-r * 0.04, r2 * 0.015, 0.12)),
      a.clone().add(new THREE.Vector3(r * 0.08, -r2 * 0.012, -0.02)),
      a.clone().add(new THREE.Vector3(-r * 0.03, r2 * 0.010, -0.16)),
    ];
    const lookPts = [
      b.clone().add(new THREE.Vector3(-r2 * 0.035, 0.008, 0)),
      b.clone().add(new THREE.Vector3(r * 0.045, -0.006, 0.02)),
      b.clone().add(new THREE.Vector3(-r2 * 0.018, 0.004, -0.03)),
    ];
    // v2: optional end-point dolly / scripted camera (continuous, zero velocity at both ends).
    const camTo = s.camTo ? new THREE.Vector3(...s.camTo) : a.clone();
    const lookTo = s.lookTo ? new THREE.Vector3(...s.lookTo) : b.clone();
    return {
      ...s, idx,
      camCurve: new THREE.CatmullRomCurve3(camPts, false, 'centripetal', 0.5),
      lookCurve: new THREE.CatmullRomCurve3(lookPts, false, 'centripetal', 0.5),
      camFromVec: a.clone(), camToVec: camTo, lookFromVec: b.clone(), lookToVec: lookTo,
    };
  });

  const tmpQ = new THREE.Quaternion();
  const lookMat = new THREE.Matrix4();
  const UP = new THREE.Vector3(0, 1, 0);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  return {
    shots: compiled,
    shotFor(frame) {
      for (const s of compiled) if (frame >= s.s && frame < s.e) return s;
      return compiled[compiled.length - 1];
    },
    apply(frame) {
      const s = this.shotFor(frame);
      const k = at(frame, s.s, s.e - 1);
      const u = smoother(k); // quintic: zero velocity & acceleration at both ends

      let p, target;
      if (s.camAt) {
        p = new THREE.Vector3(...s.camAt(k, u, frame));
      } else if (s.camTo) {
        p = s.camFromVec.clone().lerp(s.camToVec, u);
      } else {
        p = s.camCurve.getPoint(u);
      }
      if (s.lookAt) {
        target = new THREE.Vector3(...s.lookAt(k, u, frame));
      } else if (s.lookTo) {
        target = s.lookFromVec.clone().lerp(s.lookToVec, u);
      } else {
        target = s.lookCurve.getPoint(u);
      }

      // Physical room envelope: camera stays strictly inside the built shell, above the floor.
      if (s.bounds) {
        const [x0, x1, y0, y1, z0, z1] = s.bounds;
        p.x = clamp(p.x, x0, x1);
        p.y = clamp(p.y, y0, y1);
        p.z = clamp(p.z, z0, z1);
      } else if (p.y < 0.85) p.y = 0.85;

      // Single continuous, gentle lens creep (no sudden punches / shake).
      const zz = s.zoom || {};
      const z = (zz.start || 1) + (zz.creep ?? 0.10) * smoother(k);
      const baseFov = s.fov || 74;
      const tanHalf = Math.tan(baseFov * Math.PI / 360);
      camera.fov = 2 * Math.atan(tanHalf / Math.max(0.35, z)) * 180 / Math.PI;

      // Exact look-at every frame -> orientation always tracks the intended target.
      lookMat.lookAt(p, target, UP); // Matrix4.lookAt(eye, target, up) builds world basis
      tmpQ.setFromRotationMatrix(lookMat);
      camera.position.copy(p);
      camera.quaternion.copy(tmpQ);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
      const focus = s.focus !== undefined ? s.focus : p.distanceTo(target);
      return { s, k, t: frame / 30, focus, zoom: z };
    },
  };
}

// ---------- light post-processing ----------
export function makePost(renderer, scene, camera, W, H, opts = {}) {
  const depth = new THREE.DepthTexture(W, H);
  depth.type = THREE.UnsignedShortType;
  const rt = new THREE.WebGLRenderTarget(W, H, {
    type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    depthBuffer: true, depthTexture: depth,
  });
  const bw = Math.round(W / 2), bh = Math.round(H / 2);
  const rtOpts = { type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  const bright = new THREE.WebGLRenderTarget(bw, bh, rtOpts);
  const blurA = new THREE.WebGLRenderTarget(bw, bh, rtOpts);
  const blurB = new THREE.WebGLRenderTarget(bw, bh, rtOpts);
  const aoRT = new THREE.WebGLRenderTarget(bw, bh, rtOpts);
  const finalRT = new THREE.WebGLRenderTarget(W, H, rtOpts);

  const quadScene = new THREE.Scene();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial());
  quadScene.add(quad);
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

  // Depth-based screen-space ambient occlusion (contact shadows / crevice grounding).
  // AO disabled: 2D alpha-tested sprite depth created black/white halos and temporal
  // flicker around characters. Grounding comes from real shadows + soft contact discs.
  const aoMat = new THREE.ShaderMaterial({
    vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false,
    fragmentShader: `void main(){ gl_FragColor = vec4(1.0); }`,
  });
  const brightMat = new THREE.ShaderMaterial({
    vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { tDiffuse: { value: rt.texture }, threshold: { value: opts.bloomThreshold ?? 0.82 } },
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float threshold; varying vec2 vUv;
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        gl_FragColor = vec4(c * smoothstep(threshold, threshold + 0.65, l), 1.0); }`,
  });
  const blurMat = new THREE.ShaderMaterial({
    vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { tDiffuse: { value: null }, dir: { value: new THREE.Vector2() } },
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform vec2 dir; varying vec2 vUv;
      void main(){ vec3 s = texture2D(tDiffuse, vUv).rgb * 0.227027;
        s += texture2D(tDiffuse, vUv + dir * 1.3846).rgb * 0.316216;
        s += texture2D(tDiffuse, vUv - dir * 1.3846).rgb * 0.316216;
        s += texture2D(tDiffuse, vUv + dir * 3.2308).rgb * 0.070270;
        s += texture2D(tDiffuse, vUv - dir * 3.2308).rgb * 0.070270;
        gl_FragColor = vec4(s, 1.0); }`,
  });
  const compMat = new THREE.ShaderMaterial({
    vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: {
      tDiffuse: { value: rt.texture }, tDepth: { value: depth }, tBloom: { value: blurB.texture },
      tAO: { value: aoRT.texture },
      res: { value: new THREE.Vector2(W, H) }, near: { value: camera.near }, far: { value: camera.far },
      focus: { value: opts.focus ?? 6.0 }, dof: { value: opts.dof ?? 3.2 },
      haze: { value: new THREE.Color(opts.hazeColor || '#0b1a2a') }, hazeDensity: { value: opts.hazeDensity ?? 0.011 },
      bloom: { value: opts.bloom ?? 0.42 }, exposure: { value: opts.exposure ?? 1.10 },
      grain: { value: opts.grain ?? 0.018 }, time: { value: 0 },
    },
    fragmentShader: `
      uniform sampler2D tDiffuse, tDepth, tBloom, tAO;
      uniform vec2 res; uniform float near, far, focus, dof, hazeDensity, bloom, exposure, grain, time;
      uniform vec3 haze; varying vec2 vUv;
      float linDepth(vec2 uv){ float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
        return 2.0 * near * far / (far + near - z * (far - near)); }
      float coc(float d){ return clamp(abs(d - focus) / max(d, 0.2) * dof, 0.0, 7.0); }
      vec3 aces(vec3 x){ x *= exposure / 0.6;
        const mat3 a = mat3(vec3(0.59719,0.07600,0.02840), vec3(0.35458,0.90834,0.13383), vec3(0.04823,0.01566,0.83777));
        const mat3 b = mat3(vec3(1.60475,-0.10208,-0.00327), vec3(-0.53108,1.10813,-0.07276), vec3(-0.07367,-0.00605,1.07602));
        x = a * x; x = (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081);
        return clamp(b * x, 0.0, 1.0); }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        float d0 = linDepth(vUv);
        float c0 = coc(d0);
        vec3 col = texture2D(tDiffuse, vUv).rgb;
        if (c0 > 0.35 && d0 < far * 0.97) {
          vec3 sum = col; float wsum = 1.0;
          for (int i = 0; i < 12; i++) {
            float r = sqrt((float(i) + 0.5) / 12.0), a = float(i) * 2.399963;
            vec2 uv = vUv + vec2(cos(a), sin(a)) * r * c0 / res;
            float cs = coc(linDepth(uv));
            float w = smoothstep(0.0, 1.0, cs / max(c0 * r, 0.4));
            sum += texture2D(tDiffuse, uv).rgb * w; wsum += w;
          }
          col = sum / wsum;
        }
        // screen-space ambient occlusion — grounds props, crevices and contact shadows
        col *= texture2D(tAO, vUv).r;
        // atmospheric depth haze (depth-aware, sky untouched)
        if (d0 < far * 0.97) col = mix(col, haze, 1.0 - exp(-hazeDensity * hazeDensity * d0 * d0));
        col += texture2D(tBloom, vUv).rgb * bloom;
        col = aces(col);
        // subtle cinematic grade: cooler shadows, warm highlights
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(col * vec3(0.93, 0.97, 1.06), col * vec3(1.04, 1.01, 0.95), smoothstep(0.25, 0.85, lum));
        // vignette
        vec2 q = vUv - 0.5;
        col *= 1.0 - 0.34 * dot(q, q);
        // no temporal film grain — keeps edges and characters flicker-free
        // linear -> sRGB
        col = pow(max(col, 0.0), vec3(1.0 / 2.2));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });

  // FXAA: clean antialiased silhouettes on every 3D edge (renderer antialias is off for speed).
  const fxaaMat = new THREE.ShaderMaterial({
    vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { tDiffuse: { value: finalRT.texture }, res: { value: new THREE.Vector2(W, H) } },
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform vec2 res; varying vec2 vUv;
      float luma(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
      void main(){
        vec2 px = 1.0 / res;
        vec3 rgbM  = texture2D(tDiffuse, vUv).rgb;
        vec3 rgbNW = texture2D(tDiffuse, vUv + vec2(-1.0,-1.0)*px).rgb;
        vec3 rgbNE = texture2D(tDiffuse, vUv + vec2( 1.0,-1.0)*px).rgb;
        vec3 rgbSW = texture2D(tDiffuse, vUv + vec2(-1.0, 1.0)*px).rgb;
        vec3 rgbSE = texture2D(tDiffuse, vUv + vec2( 1.0, 1.0)*px).rgb;
        float lM = luma(rgbM), lNW = luma(rgbNW), lNE = luma(rgbNE), lSW = luma(rgbSW), lSE = luma(rgbSE);
        float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
        float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
        if (lMax - lMin < max(0.045, lMax * 0.14)) { gl_FragColor = vec4(rgbM, 1.0); return; }
        vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), ((lNW + lSW) - (lNE + lSE)));
        float dirRed = min(abs(dir.x), abs(dir.y)) + dot(dir, dir);
        dir *= clamp(0.25 / max(dirRed, 0.0001), 0.0, 1.5);
        vec3 rgbA = 0.5 * (texture2D(tDiffuse, vUv + dir * (1.0/3.0 - 0.5)).rgb
                         + texture2D(tDiffuse, vUv + dir * (2.0/3.0 - 0.5)).rgb);
        vec3 rgbB = rgbA * 0.5 + 0.25 * (texture2D(tDiffuse, vUv + dir * -0.5).rgb
                                       + texture2D(tDiffuse, vUv + dir *  0.5).rgb);
        float lB = luma(rgbB);
        gl_FragColor = vec4((lB < lMin || lB > lMax) ? rgbA : rgbB, 1.0);
      }`,
  });

  const drawQuad = (mat, target) => {
    quad.material = mat;
    renderer.setRenderTarget(target || null);
    renderer.render(quadScene, quadCam);
  };

  return {
    rt, compMat,
    render(frame, focus, hazeCol, hazeDens) {
      compMat.uniforms.focus.value = focus;
      compMat.uniforms.time.value = frame * 0.37;
      if (hazeCol) compMat.uniforms.haze.value.set(hazeCol);
      if (hazeDens !== undefined) compMat.uniforms.hazeDensity.value = hazeDens;

      renderer.setRenderTarget(rt);
      renderer.clear(true, true, true);
      renderer.render(scene, camera);

      drawQuad(aoMat, aoRT);
      drawQuad(brightMat, bright);
      blurMat.uniforms.tDiffuse.value = bright.texture;
      blurMat.uniforms.dir.value.set(1.6 / bw, 0);
      drawQuad(blurMat, blurA);
      blurMat.uniforms.tDiffuse.value = blurA.texture;
      blurMat.uniforms.dir.value.set(0, 1.6 / bh);
      drawQuad(blurMat, blurB);
      drawQuad(compMat, finalRT);
      drawQuad(fxaaMat, null);
    },
  };
}
