import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js';

const NOISE = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
    i.y + vec4(0.0, i1.y, i2.y, 1.0)) +
    i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

const BLOB_VERT = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uHover;
varying vec3 vN;
varying vec3 vView;
varying float vD;
${NOISE}
float field(vec3 p) {
  float t = uTime * 0.22;
  float n = snoise(p * 0.85 + vec3(t, t * 0.7, -t * 0.5));
  n += 0.28 * snoise(p * 2.0 - vec3(t * 1.3));
  return n;
}
vec3 displace(vec3 p) {
  vec3 dir = normalize(p);
  return p + dir * field(dir) * (uAmp + uHover * 0.16);
}
void main() {
  vec3 p = position;
  vec3 dir = normalize(p);
  vec3 t = normalize(cross(dir, abs(dir.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 b = normalize(cross(dir, t));
  vec3 p0 = displace(p);
  vec3 p1 = displace(p + t * 0.01);
  vec3 p2 = displace(p + b * 0.01);
  vec3 n = normalize(cross(p1 - p0, p2 - p0));
  if (dot(n, dir) < 0.0) n = -n;
  vD = field(dir);
  vec4 mv = modelViewMatrix * vec4(p0, 1.0);
  vN = normalize(normalMatrix * n);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const BLOB_FRAG = /* glsl */ `
uniform vec3 uRed;
uniform float uTime;
uniform float uHover;
varying vec3 vN;
varying vec3 vView;
varying float vD;
void main() {
  vec3 n = normalize(vN);
  vec3 v = normalize(vView);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.2);
  vec3 L = normalize(vec3(-0.5, 0.8, 0.7));
  vec3 H = normalize(L + v);
  float diff = max(dot(n, L), 0.0);
  float spec = pow(max(dot(n, H), 0.0), 110.0);
  float back = pow(max(dot(n, normalize(vec3(0.8, -0.3, -0.4))), 0.0), 2.0);
  float contour = smoothstep(0.9, 1.0, abs(sin(vD * 9.0 - uTime * 0.6)));
  vec3 base = vec3(0.035, 0.016, 0.018);
  vec3 col = base * (1.0 + diff * 2.0);
  col += uRed * fres * (0.95 + uHover * 0.6);
  col += uRed * back * 0.22;
  col += uRed * contour * (0.12 + uHover * 0.3) * (1.0 - fres);
  col += vec3(1.0, 0.85, 0.82) * spec * 0.35;
  gl_FragColor = vec4(col, 1.0);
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
  gl_PointSize = mix(1.2, 3.6, aSeed.x) * uPR * (11.0 / depth) * (1.0 + energy * 0.8);
  float twinkle = 0.55 + 0.45 * sin(uTime * 1.2 + aSeed.y * 40.0);
  vAlpha = twinkle * clamp(1.15 - (depth - 6.0) / 12.0, 0.12, 1.0) * (0.55 + energy);
  vTint = clamp(aSeed.z + energy, 0.0, 1.0);
}
`;

const DUST_FRAG = /* glsl */ `
uniform vec3 uRed;
varying float vAlpha;
varying float vTint;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a *= a;
  vec3 col = mix(vec3(0.86, 0.86, 0.92), uRed, vTint);
  gl_FragColor = vec4(col, a * vAlpha);
}
`;

const PARALLAX = 0.55;
const easeOut = x => 1 - Math.pow(1 - x, 4);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,59,63,0.55)');
  grad.addColorStop(0.35, 'rgba(255,59,63,0.18)');
  grad.addColorStop(1, 'rgba(255,59,63,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createScene(canvas, { reduce = false, mobile = false, stage = null } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.set(0, 0, 9);
  const RED = new THREE.Color('#ff3b3f');

  const core = new THREE.Group();
  scene.add(core);

  const blobU = {
    uTime: { value: 0 }, uAmp: { value: 0.16 }, uHover: { value: 0 }, uRed: { value: RED }
  };
  const blob = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.35, mobile ? 22 : 44),
    new THREE.ShaderMaterial({ uniforms: blobU, vertexShader: BLOB_VERT, fragmentShader: BLOB_FRAG })
  );
  core.add(blob);

  const shellGeo = new THREE.IcosahedronGeometry(2.05, 1);
  const shell = new THREE.Group();
  shell.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(shellGeo),
    new THREE.LineBasicMaterial({ color: RED, transparent: true, opacity: 0.2, depthWrite: false })
  ));
  shell.add(new THREE.Points(
    shellGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.045, transparent: true, opacity: 0.75, depthWrite: false })
  ));
  core.add(shell);

  const ringA = new THREE.Mesh(
    new THREE.TorusGeometry(2.75, 0.007, 6, 280),
    new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0.6, depthWrite: false })
  );
  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(3.3, 0.005, 6, 320),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, depthWrite: false })
  );
  const tiltA = new THREE.Group();
  tiltA.rotation.set(1.18, 0.25, 0);
  tiltA.add(ringA);
  const tiltB = new THREE.Group();
  tiltB.rotation.set(1.42, -0.5, 0.3);
  tiltB.add(ringB);
  core.add(tiltA, tiltB);

  const satGeo = new THREE.SphereGeometry(0.055, 16, 16);
  const satA = new THREE.Mesh(satGeo, new THREE.MeshBasicMaterial({ color: RED }));
  satA.position.x = 2.75;
  const orbitA = new THREE.Group();
  orbitA.add(satA);
  tiltA.add(orbitA);
  const satB = new THREE.Mesh(satGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
  satB.position.x = 3.3;
  satB.scale.setScalar(0.7);
  const orbitB = new THREE.Group();
  orbitB.add(satB);
  tiltB.add(orbitB);

  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5
  }));
  glow.scale.setScalar(8.5);
  glow.position.z = -1;
  core.add(glow);

  const COUNT = mobile ? 1100 : 2600;
  const pos = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() * 2 - 1) * 12;
    pos[i * 3 + 1] = (Math.random() * 2 - 1) * 8;
    pos[i * 3 + 2] = 3 - Math.pow(Math.random(), 0.7) * 12;
    seed[i * 3] = Math.pow(Math.random(), 3);
    seed[i * 3 + 1] = Math.random();
    seed[i * 3 + 2] = Math.random() < 0.28 ? 1 : 0;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
  const dustU = {
    uTime: { value: 0 }, uSpan: { value: 16 }, uCamY: { value: 0 }, uPR: { value: 1 }, uAspect: { value: 1 },
    uForce: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) }, uPulse: { value: new THREE.Vector3(9, 9, -10) },
    uRed: { value: RED }
  };
  const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    uniforms: dustU, vertexShader: DUST_VERT, fragmentShader: DUST_FRAG,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  dust.frustumCulled = false;
  scene.add(dust);

  const st = {
    w: 1, h: 1, unit: 0.01, t: 0,
    mouse: new THREE.Vector2(9, 9), target: new THREE.Vector2(9, 9), cam: new THREE.Vector2(),
    force: 0, forceTarget: 0, hover: 0, kick: 0,
    intro: reduce ? 1 : 0, introOn: reduce,
    base: { x: 0, y: 0, s: 1 }
  };

  const fov = () => 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;

  function layout() {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const vh = fov(), vw = vh * camera.aspect;
    st.w = w; st.h = h; st.unit = vh / h;
    if (stage) {
      const r = stage.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + scrollY + r.height / 2;
      st.base.x = (cx / w - 0.5) * vw;
      st.base.y = -(cy / h - 0.5) * vh;
      st.base.s = Math.max(0.45, Math.min(1.25, (Math.min(r.width, r.height) * st.unit) / 6.9));
    }
    dustU.uPR.value = renderer.getPixelRatio();
    dustU.uAspect.value = camera.aspect;
  }

  const ndc = new THREE.Vector3();
  function update(dt) {
    if (!reduce) st.t += dt;
    const t = st.t;
    const k = 1 - Math.exp(-dt * 7);
    st.force += (st.forceTarget - st.force) * (1 - Math.exp(-dt * 4));
    st.mouse.lerp(st.target, k);
    const camTarget = st.forceTarget > 0 ? st.target : new THREE.Vector2();
    st.cam.lerp(camTarget, 1 - Math.exp(-dt * 2.5));

    const sy = scrollY;
    const p = sy / st.h;
    camera.position.x = st.cam.x * 0.35;
    camera.position.y = -sy * st.unit * PARALLAX + st.cam.y * 0.22;

    if (st.introOn && st.intro < 1) st.intro = Math.min(1, st.intro + dt / 1.8);
    const intro = easeOut(st.intro);
    core.position.set(st.base.x, st.base.y, 0);
    core.scale.setScalar(st.base.s * (0.6 + 0.4 * intro) * (1 - Math.min(p, 1) * 0.18));
    core.rotation.y = t * 0.12 + p * 1.4 + st.cam.x * 0.35 + (1 - intro) * -1.2;
    core.rotation.x = -st.cam.y * 0.28 + p * 0.45;
    shell.rotation.y = -t * 0.09;
    shell.rotation.z = t * 0.035;
    orbitA.rotation.z = t * 0.55;
    orbitB.rotation.z = -t * 0.32;
    core.visible = p < 2.4;

    core.updateMatrixWorld();
    ndc.setFromMatrixPosition(core.matrixWorld).project(camera);
    const dx = (st.mouse.x - ndc.x) * camera.aspect, dy = st.mouse.y - ndc.y;
    const hoverTarget = st.force * smooth(0.75, 0.15, Math.hypot(dx, dy));
    st.hover += (hoverTarget - st.hover) * (1 - Math.exp(-dt * 5));
    st.kick *= Math.exp(-dt * 2.6);

    blobU.uTime.value = t;
    blobU.uHover.value = st.hover;
    blobU.uAmp.value = 0.16 + st.kick + Math.min(p, 1) * 0.08;
    glow.material.opacity = (0.42 + st.hover * 0.25 + st.kick * 1.2) * intro;

    dustU.uTime.value = t;
    dustU.uCamY.value = camera.position.y;
    dustU.uMouse.value.copy(st.mouse);
    dustU.uForce.value = st.force;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    renderer.render(scene, camera);
  }

  let pending = false;
  const renderOnce = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; update(0); renderer.render(scene, camera); });
  };

  const start = () => { last = performance.now(); renderer.setAnimationLoop(frame); };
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
    const dx = (st.target.x - ndc.x) * camera.aspect, dy = st.target.y - ndc.y;
    if (Math.hypot(dx, dy) < 0.6 * st.base.s) st.kick = 0.28;
  };
  const onUp = e => { if (e.pointerType !== 'mouse') st.forceTarget = 0; };
  const onOut = e => { if (!e.relatedTarget) st.forceTarget = 0; };
  const onResize = () => { layout(); if (reduce) renderOnce(); };
  const onVis = () => { if (reduce) return; document.hidden ? stop() : start(); };

  addEventListener('resize', onResize);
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
  update(0);
  const compile = renderer.compileAsync ? renderer.compileAsync(scene, camera) : Promise.resolve(renderer.compile(scene, camera));
  const ready = compile.then(() => {
    renderer.render(scene, camera);
    if (!reduce) start();
  });

  return {
    ready,
    relayout: onResize,
    intro() { st.introOn = true; if (reduce) renderOnce(); }
  };
}
