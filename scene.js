import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

const RED = '#ff3b3f';
const PARALLAX = 0.6;
const LOAD_Z = 11.5;
const SITE_Z = 9;
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeInOut = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = x => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

const FORM_VERT = /* glsl */ `
attribute vec3 aTarget;
attribute vec4 aRand;
uniform float uForm;
uniform float uTime;
uniform float uFade;
uniform float uBurst;
uniform float uPR;
varying float vA;
varying float vRed;
void main() {
  float delay = aRand.w * 0.45;
  float f = smoothstep(delay, delay + 0.55, uForm);
  vec3 s = position;
  float ang = (1.0 - f) * (2.5 + aRand.x * 2.0) + uTime * 0.25 * (1.0 - f);
  float c = cos(ang), sn = sin(ang);
  s.xz = mat2(c, -sn, sn, c) * s.xz;
  vec3 p = mix(s, aTarget, f);
  p += normalize(aTarget + 0.001) * uBurst * (0.8 + aRand.y * 2.2);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPR * (1.8 + aRand.y * 2.2) * (11.0 / -mv.z);
  vA = (0.55 + 0.45 * f) * uFade;
  vRed = step(0.72, aRand.z);
}
`;
const FORM_FRAG = /* glsl */ `
varying float vA;
varying float vRed;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  vec3 col = mix(vec3(1.0, 0.97, 1.0) * 1.1, vec3(1.0, 0.23, 0.25) * 1.8, vRed);
  gl_FragColor = vec4(col, a * vA);
}
`;

const DUST_VERT = /* glsl */ `
attribute vec3 aSeed;
uniform float uTime;
uniform float uSpan;
uniform float uCamY;
uniform float uPR;
uniform float uAspect;
uniform float uForce;
uniform float uShow;
uniform vec2 uMouse;
uniform vec3 uPulse;
varying float vAlpha;
varying float vTint;
void main() {
  vec3 p = position;
  p.y = uCamY + mod(p.y - uCamY + uSpan * 0.5, uSpan) - uSpan * 0.5;
  p.x += sin(uTime * 0.16 + aSeed.y * 6.2831) * 0.18;
  p.y += cos(uTime * 0.13 + aSeed.y * 4.0) * 0.18;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;
  vec2 d = ndc - uMouse;
  d.x *= uAspect;
  float dist = length(d);
  float push = smoothstep(0.38, 0.0, dist) * uForce;
  vec2 dir = dist > 1e-4 ? d / dist : vec2(0.0);
  float age = uTime - uPulse.z;
  vec2 pd = ndc - uPulse.xy;
  pd.x *= uAspect;
  float pdist = length(pd);
  float wave = 0.0;
  if (age > 0.0 && age < 2.4) {
    float front = pdist - age * 1.1;
    wave = exp(-front * front * 40.0) * (1.0 - age / 2.4);
  }
  vec2 pdir = pdist > 1e-4 ? pd / pdist : vec2(0.0);
  vec2 off = dir * push * 0.14 + pdir * wave * 0.1;
  off.x /= uAspect;
  clip.xy = (ndc + off) * clip.w;
  gl_Position = clip;
  float energy = push * 1.6 + wave * 2.2;
  float depth = -mv.z;
  gl_PointSize = mix(1.2, 3.8, aSeed.x) * uPR * (11.0 / depth) * (1.0 + energy * 0.8);
  float twinkle = 0.55 + 0.45 * sin(uTime * 1.2 + aSeed.y * 40.0);
  vAlpha = uShow * twinkle * clamp(1.2 - (depth - 5.0) / 14.0, 0.15, 1.0) * (0.5 + energy);
  vTint = clamp(aSeed.z + energy, 0.0, 1.0);
}
`;
const DUST_FRAG = /* glsl */ `
varying float vAlpha;
varying float vTint;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  vec3 col = mix(vec3(0.9, 0.9, 0.95), vec3(1.0, 0.23, 0.25) * 1.3, vTint);
  gl_FragColor = vec4(col, a * vAlpha);
}
`;

// Studio lighting baked into an environment map: the reflections are the whole look of the metal.
function studioEnvironment(renderer) {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 16),
    new THREE.MeshBasicMaterial({ color: 0x060607, side: THREE.BackSide })
  ));
  const panel = (w, h, color, k, pos) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  panel(16, 2.4, '#ffffff', 2.2, [0, 10, 3]);
  panel(2.2, 14, RED, 4.5, [-10, 0, 1]);
  panel(2.4, 11, RED, 3, [9, -1, -7]);
  panel(11, 1.3, '#ffffff', 1.1, [3, -8, 6]);
  panel(4.5, 4.5, '#ffe3de', 0.8, [7, 4, 9]);
  panel(1.2, 8, '#ffffff', 1.4, [-4, 2, 10]);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.03).texture;
  pm.dispose();
  env.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  return tex;
}

export function createScene(canvas, { reduce = false, mobile = false, stage = null, anchors = [] } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#09090b');
  scene.environment = studioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
  camera.position.set(0, 0, reduce ? SITE_Z : LOAD_Z);

  const key = new THREE.DirectionalLight(0xffffff, 0.8);
  key.position.set(3, 5, 6);
  const rim = new THREE.DirectionalLight(RED, 1.6);
  rim.position.set(-6, -1, -4);
  scene.add(key, rim);

  // hero object
  const hero = new THREE.Group();
  scene.add(hero);
  const spinner = new THREE.Group();
  hero.add(spinner);

  const metal = new THREE.MeshPhysicalMaterial({
    color: 0xc9c9d1, metalness: 1, roughness: 0.13, clearcoat: 1, clearcoatRoughness: 0.06,
    envMapIntensity: 1.1, transparent: !reduce, opacity: reduce ? 1 : 0
  });
  const knotGeo = new THREE.TorusKnotGeometry(1, 0.3, mobile ? 240 : 400, mobile ? 36 : 64, 2, 3);
  const knot = new THREE.Mesh(knotGeo, metal);
  spinner.add(knot);

  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(RED).multiplyScalar(1.6), transparent: true, opacity: reduce ? 1 : 0 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.011, 8, 320), ringMat);
  const ringPivot = new THREE.Group();
  ringPivot.rotation.set(1.25, 0.35, 0);
  ringPivot.add(ring);
  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.005, 6, 320), ringMat2);
  const ringPivot2 = new THREE.Group();
  ringPivot2.rotation.set(1.5, -0.5, 0.2);
  ringPivot2.add(ring2);
  hero.add(ringPivot, ringPivot2);

  // loader particles that assemble on the knot surface
  const FORM = reduce ? 0 : mobile ? 3500 : 8000;
  let form = null;
  const formU = { uForm: { value: 0 }, uTime: { value: 0 }, uFade: { value: 1 }, uBurst: { value: 0 }, uPR: { value: 1 } };
  if (FORM) {
    const sampler = new MeshSurfaceSampler(knot).build();
    const target = new Float32Array(FORM * 3), start = new Float32Array(FORM * 3), rnd = new Float32Array(FORM * 4);
    const v = new THREE.Vector3();
    for (let i = 0; i < FORM; i++) {
      sampler.sample(v);
      target.set([v.x, v.y, v.z], i * 3);
      v.randomDirection().multiplyScalar(4 + Math.random() * 8);
      start.set([v.x, v.y * 0.7, v.z], i * 3);
      rnd.set([Math.random(), Math.pow(Math.random(), 2), Math.random(), Math.random()], i * 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(start, 3));
    g.setAttribute('aTarget', new THREE.BufferAttribute(target, 3));
    g.setAttribute('aRand', new THREE.BufferAttribute(rnd, 4));
    form = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: formU, vertexShader: FORM_VERT, fragmentShader: FORM_FRAG,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    form.frustumCulled = false;
    spinner.add(form);
  }

  // floating pieces spread along the whole page: they sit at different depths, so scrolling shows real parallax
  const debris = new THREE.Group();
  scene.add(debris);
  const darkMetal = new THREE.MeshPhysicalMaterial({ color: 0xa8a8b2, metalness: 1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.3 });
  const redMetal = new THREE.MeshPhysicalMaterial({ color: RED, metalness: 0.55, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 });
  const shapes = [
    new THREE.SphereGeometry(0.3, 48, 24),
    new THREE.TorusGeometry(0.32, 0.1, 24, 72),
    new THREE.OctahedronGeometry(0.4),
    new THREE.IcosahedronGeometry(0.38, 0),
    new THREE.TorusKnotGeometry(0.24, 0.08, 140, 18),
    new THREE.CapsuleGeometry(0.14, 0.42, 8, 20)
  ];
  const PIECES = mobile ? 12 : 18;
  const pieces = [];
  for (let i = 0; i < PIECES; i++) {
    const m = new THREE.Mesh(shapes[i % shapes.length], i % 4 === 1 ? redMetal : darkMetal);
    const side = i % 2 ? 1 : -1;
    const z = -8 + Math.random() * 9;
    pieces.push({
      m, side, z,
      v: (i + 0.2 + Math.random() * 0.6) / PIECES,
      r: 0.22 + Math.random() * 0.3,
      s: 0.7 + Math.random() * 0.9 - Math.max(0, z) * 0.08,
      spin: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.8),
      bob: Math.random() * 6.28
    });
    m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    m.scale.setScalar(0.0001);
    debris.add(m);
  }

  // ambient dust
  const DUST = mobile ? 1200 : 2800;
  const dpos = new Float32Array(DUST * 3), dseed = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dpos.set([(Math.random() * 2 - 1) * 13, (Math.random() * 2 - 1) * 9, 4 - Math.pow(Math.random(), 0.7) * 14], i * 3);
    dseed.set([Math.pow(Math.random(), 3), Math.random(), Math.random() < 0.25 ? 1 : 0], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dseed, 3));
  const dustU = {
    uTime: { value: 0 }, uSpan: { value: 18 }, uCamY: { value: 0 }, uPR: { value: 1 }, uAspect: { value: 1 },
    uForce: { value: 0 }, uShow: { value: reduce ? 1 : 0 }, uMouse: { value: new THREE.Vector2(9, 9) },
    uPulse: { value: new THREE.Vector3(9, 9, -10) }
  };
  const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    uniforms: dustU, vertexShader: DUST_VERT, fragmentShader: DUST_FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  // post-processing
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: mobile ? 0 : 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), mobile ? 0.3 : 0.38, 0.45, 0.9);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const st = {
    w: 1, h: 1, unit: 0.01, visH: 1, t: 0,
    mouse: new THREE.Vector2(9, 9), target: new THREE.Vector2(9, 9), cam: new THREE.Vector2(),
    force: 0, forceTarget: 0, hover: 0, spin: 0, lastSy: scrollY,
    progress: reduce ? 1 : 0, form: reduce ? 1 : 0,
    revealAt: reduce ? -10 : -1, reveal: reduce ? 1 : 0,
    keys: [], cur: null
  };

  const visHAt = dist => 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist;

  function layout() {
    const w = innerWidth, h = innerHeight;
    const pr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75);
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(pr);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    st.w = w; st.h = h;
    st.visH = visHAt(SITE_Z);
    st.unit = st.visH / h;
    const sy = scrollY;
    st.keys = anchors.map((a, i) => {
      const el = document.querySelector(a.sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const k = { at: r.top + sy + Math.min(r.height, h) * (mobile ? 0.2 : 0.5), x: a.x, y: a.y, s: a.s, e: a.e };
      if (i === 0 && stage && !mobile) {
        const sr = stage.getBoundingClientRect();
        k.x = (sr.left + sr.width / 2) / w - 0.5;
        k.y = -((sr.top + sr.height / 2) / h - 0.5);
        k.s = Math.min(sr.width, sr.height) / h * 0.9;
      }
      return k;
    }).filter(Boolean);
    if (st.keys.length) st.keys[0].at = Math.min(st.keys[0].at, h * 0.5);
    if (!st.cur && st.keys.length) st.cur = { ...st.keys[0] };

    const docH = document.documentElement.scrollHeight;
    const span = Math.max(0, docH - h) * st.unit * PARALLAX + st.visH;
    const visW = st.visH * camera.aspect;
    for (const p of pieces) {
      const depthK = (SITE_Z - p.z) / SITE_Z;
      p.m.position.set(p.side * (mobile ? 0.42 : 0.4 + p.r * 0.25) * visW * depthK, -st.visH * 0.45 - p.v * span, p.z);
      p.baseY = p.m.position.y;
    }
    formU.uPR.value = dustU.uPR.value = pr;
    dustU.uAspect.value = camera.aspect;
  }

  function keyAt(c) {
    const ks = st.keys;
    if (!ks.length) return { x: 0, y: 0, s: 0.5, e: 1 };
    if (c <= ks[0].at) return ks[0];
    for (let i = 0; i < ks.length - 1; i++) {
      const a = ks[i], b = ks[i + 1];
      if (c < b.at) {
        const t = easeInOut(clamp01((c - a.at) / (b.at - a.at)));
        return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t), e: lerp(a.e, b.e, t) };
      }
    }
    return ks[ks.length - 1];
  }

  const ndc = new THREE.Vector3();
  function update(dt) {
    if (!reduce) st.t += dt;
    const t = st.t;
    const sy = scrollY;

    st.force += (st.forceTarget - st.force) * (1 - Math.exp(-dt * 4));
    st.mouse.lerp(st.target, 1 - Math.exp(-dt * 7));
    st.cam.lerp(st.forceTarget > 0 ? st.target : new THREE.Vector2(), 1 - Math.exp(-dt * 2.5));

    // loading: particles follow the real progress
    st.form += (st.progress - st.form) * (1 - Math.exp(-dt * 3.5));
    if (st.revealAt >= 0) st.reveal = clamp01((t - st.revealAt) / 1.9);
    const rv = easeInOut(st.reveal);
    const mat = reduce ? 1 : smooth(0.05, 0.55, st.reveal);

    if (form) {
      formU.uTime.value = t;
      formU.uForm.value = Math.max(st.form, smooth(0, 0.25, st.reveal));
      formU.uFade.value = 1 - smooth(0.2, 0.75, st.reveal);
      formU.uBurst.value = easeOut(smooth(0.15, 1, st.reveal)) * 1.6;
      form.visible = st.reveal < 1;
    }
    metal.opacity = mat;
    if (mat >= 1 && metal.transparent) { metal.transparent = false; metal.needsUpdate = true; }
    dustU.uShow.value = smooth(0.3, 1, st.reveal);

    // camera: dolly in after loading, then follow the scroll with parallax
    const vel = dt > 0 ? (sy - st.lastSy) / dt : 0;
    st.lastSy = sy;
    camera.position.z = lerp(LOAD_Z, SITE_Z, rv);
    camera.position.x = st.cam.x * 0.35 * rv;
    const baseY = -sy * st.unit * PARALLAX;
    camera.position.y = baseY + st.cam.y * 0.22 * rv;

    // hero object glides between the section keyframes
    const k = keyAt(sy + st.h * 0.5);
    const cur = st.cur || k;
    const kk = 1 - Math.exp(-dt * 3.2);
    cur.x = lerp(cur.x, k.x, kk); cur.y = lerp(cur.y, k.y, kk); cur.s = lerp(cur.s, k.s, kk); cur.e = lerp(cur.e, k.e, kk);
    const visH = st.visH, visW = visH * camera.aspect;
    hero.position.set(lerp(0, cur.x * visW, rv), baseY + lerp(0, cur.y * visH, rv), 0);
    const loadScale = (visHAt(LOAD_Z) * (mobile ? 0.36 : 0.42)) / 4.2;
    hero.scale.setScalar(lerp(loadScale, (cur.s * visH) / 4.2, rv));

    st.spin = st.spin * Math.exp(-dt * 1.6) + Math.min(Math.abs(vel), 4000) * 0.00045 * dt * 60 * 0.016;
    spinner.rotation.y += dt * (0.28 + st.spin + st.hover * 0.6) * (reduce ? 0 : 1);
    spinner.rotation.x = 0.35 + Math.sin(t * 0.3) * 0.12 + sy * 0.0004;
    hero.rotation.x = -st.cam.y * 0.3 * rv;
    hero.rotation.y = st.cam.x * 0.4 * rv;
    ring.rotation.z = t * 0.4;
    ringPivot2.rotation.z = -t * 0.15;

    hero.updateMatrixWorld();
    camera.updateMatrixWorld();
    ndc.setFromMatrixPosition(hero.matrixWorld).project(camera);
    const dx = (st.mouse.x - ndc.x) * camera.aspect, dy = st.mouse.y - ndc.y;
    const hoverT = st.force * smooth(0.6 * cur.s / 0.5, 0.1, Math.hypot(dx, dy)) * rv;
    if (Number.isFinite(hoverT)) st.hover += (hoverT - st.hover) * (1 - Math.exp(-dt * 5));

    metal.envMapIntensity = 1.1 * lerp(1, cur.e, rv) + st.hover * 0.5;
    ringMat.opacity = mat * lerp(1, cur.e, rv) * (0.85 + st.hover * 0.15);
    ringMat2.opacity = mat * 0.14;
    rim.intensity = 1.6 * lerp(1, cur.e, rv) + st.hover * 2;

    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      const sIn = easeOut(smooth(0.35 + (i % 6) * 0.06, 1, st.reveal));
      p.m.scale.setScalar(Math.max(0.0001, p.s * sIn));
      p.m.rotation.x += p.spin.x * dt * (1 + st.spin * 4);
      p.m.rotation.y += p.spin.y * dt * (1 + st.spin * 4);
      p.m.position.y = p.baseY + Math.sin(t * 0.5 + p.bob) * 0.12;
    }
    debris.visible = st.reveal > 0.3;

    dustU.uTime.value = t;
    dustU.uCamY.value = camera.position.y;
    dustU.uMouse.value.copy(st.mouse);
    dustU.uForce.value = st.force;
  }

  let last = performance.now();
  let firstFrame;
  const ready = new Promise(r => { firstFrame = r; });
  function frame(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    update(dt);
    composer.render(dt);
    if (firstFrame) { firstFrame(); firstFrame = null; }
  }

  let pending = false;
  const renderOnce = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; st.cur = null; layout(); update(0); composer.render(0); if (firstFrame) { firstFrame(); firstFrame = null; } });
  };
  let paused = false;
  const start = () => { if (paused) return; last = performance.now(); renderer.setAnimationLoop(frame); };
  const stop = () => renderer.setAnimationLoop(null);

  const toNdc = e => st.target.set((e.clientX / st.w) * 2 - 1, -(e.clientY / st.h) * 2 + 1);
  const onMove = e => {
    toNdc(e);
    if (st.forceTarget === 0) st.mouse.copy(st.target);
    st.forceTarget = 1;
  };
  const onDown = e => {
    toNdc(e);
    st.mouse.copy(st.target);
    dustU.uPulse.value.set(st.target.x, st.target.y, st.t);
    if (st.hover > 0.3) st.spin += 2.2;
  };
  const onUp = e => { if (e.pointerType !== 'mouse') st.forceTarget = 0; };
  const onOut = e => { if (!e.relatedTarget) st.forceTarget = 0; };
  let rz = 0;
  const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { layout(); if (reduce) renderOnce(); }); };
  const onVis = () => { if (!reduce) document.hidden ? stop() : start(); };

  addEventListener('resize', onResize);
  // late images/fonts shift section offsets after the first layout
  let roT = 0;
  new ResizeObserver(() => { clearTimeout(roT); roT = setTimeout(onResize, 120); }).observe(document.body);
  if (reduce) {
    addEventListener('scroll', renderOnce, { passive: true });
  } else {
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerdown', onDown, { passive: true });
    addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerout', onOut);
    document.addEventListener('visibilitychange', onVis);
  }

  layout();
  if (reduce) renderOnce(); else start();

  return {
    ready,
    setProgress(p) { st.progress = clamp01(p); },
    reveal() { if (st.revealAt < 0) st.revealAt = st.t; },
    relayout: onResize,
    pause() { paused = true; stop(); },
    resume() { paused = false; if (!reduce && !document.hidden) start(); }
  };
}
