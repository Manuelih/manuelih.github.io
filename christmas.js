// Albero di Natale in caratteri: un modello 3D proiettato su una griglia di glifi, a tempo con audio/natale.mp3

const STAR = 18.45;          // stacco della canzone: si accende la stella
const BEAT0 = 21.64;         // primo colpo di batteria
const BEAT = 0.4;            // 150 bpm
const MESSAGE = 30.45;
const END = 40;
const STILL = 36;            // istante mostrato con "riduci movimento"

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const easeOut = v => 1 - Math.pow(1 - clamp(v), 3);
const lerp = (a, b, k) => a + (b - a) * k;

function rng(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let r = Math.imul(seed ^ seed >>> 15, 1 | seed);
    r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r;
    return ((r ^ r >>> 14) >>> 0) / 4294967296;
  };
}

const CLASSES = {
  star: ['#dfe8ff', '.·+*'],
  teal: ['#2fb8a6', ':~-=~'],
  blue: ['#4a63d8', ':~-~='],
  ground: ['#8fa3c4', '.·.:'],
  pine: ['#1f7f6b', ':;~+=/\\x'],
  leaf: ['#4fd3a8', '/\\vx%#&*+=w^'],
  snow: ['#dce8ff', '*o%*+o'],
  trunk: ['#d99a5b', '|[]HI#=:'],
  red: ['#ff3b3f', '@O0Q'],
  gold: ['#ffc24d', '@O0Q'],
  wire: ['#e9dcb4', '~=~-'],
  lamp: ['#fff6dc', 'o@*'],
  crown: ['#ffe37a', '*+%#'],
  ember: ['#ffcf7a', '.·.*'],
  moon: ['#f4efd8', ')'],
  fresh: ['#c9ffd9', '*+x%'],
  far: ['#2c4a78', '^/\\:'],
  gift: ['#ff6b5e', '#'],
  ribbon: ['#fff1c9', '#']
};
const NAMES = Object.keys(CLASSES);
const C = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const CHARS = [...new Set(NAMES.map(n => CLASSES[n][1]).join('') + "|-+='.[]_,()Y\"")];
const CH = Object.fromEntries(CHARS.map((c, i) => [c, i]));
const SETS = NAMES.map(n => [...CLASSES[n][1]].map(c => CH[c]));

const CODE = [
  [0.6, 'public final class Natale implements Scene {'],
  [1.9, ''],
  [2.0, '    @Override'],
  [2.6, '    public void play(Sky sky, Music music) {'],
  [3.9, '        var tree = new Tree(sky.ground());'],
  [5.2, ''],
  [5.3, '        sky.stars(240).snow(Wind.SLOW);'],
  [6.8, '        tree.trunk().grow();'],
  [8.0, ''],
  [8.1, '        for (Branch b : tree.branches()) {'],
  [9.5, '            b.extend(Ease.OUT);'],
  [10.6, '            b.needles(Color.PINE);'],
  [11.8, '        }'],
  [12.2, ''],
  [12.3, '        tree.garland(6).lamps(84);'],
  [13.7, '        tree.baubles(RED, GOLD);'],
  [15.0, ''],
  [15.2, '        // aspetta lo stacco'],
  [16.3, '        music.on(Cue.DROP, tree.star()::ignite);'],
  [19.4, '        music.onBeat(tree.lamps()::pulse);'],
  [21.6, ''],
  [21.8, '        sky.snow(Wind.HEAVY);'],
  [23.6, '        tree.gifts(4).wrap();'],
  [25.4, '        sky.sleigh().fly();'],
  [27.2, ''],
  [28.4, '        say("buon natale");'],
  [30.6, '    }'],
  [31.0, '}']
];

const GIFTS = [
  { x: -0.62, rows: ["  \\/  ", "+-==-+", "| == |", "+-==-+"], cls: C.gift },
  { x: 0.46, rows: ["  \\/   ", "+--=--+", "|  =  |", "|  =  |", "+--=--+"], cls: C.gold },
  { x: -0.3, rows: [" \\/ ", "+==+", "+==+"], cls: C.teal },
  { x: 0.84, rows: [" \\/  ", "+-=-+", "+-=-+"], cls: C.red }
];

const SLEIGH = { from: 26.05, to: 36.4, rows: [
  '   o                     ',
  ' _/#\\_       Y    Y    Y ',
  '(#####)~~~,""\'~,""\'~,""\' ',
  ' \\___\\_/   /\\   /\\   /\\  '
] };

const HOUSE = [
  '   []_____  ',
  '  /#######\\ ',
  ' /#########\\',
  '  | [] [] | ',
  '  |   _   | ',
  '  |__| |__| '
];

const TEXT = {
  it: { title: 'Buon Natale', sub: 'da mqnuu', again: 'rivedi', back: 'torna al portfolio', close: 'Chiudi', mute: 'Disattiva audio', unmute: 'Attiva audio', volume: 'Volume', label: 'Animazione di Natale', hint: 'apri i regali · trascina per girare l\'albero', gifts: ['0 bug', '20 TPS', 'caffè', 'build ok'] },
  en: { title: 'Merry Christmas', sub: 'from mqnuu', again: 'replay', back: 'back to the portfolio', close: 'Close', mute: 'Mute', unmute: 'Unmute', volume: 'Volume', label: 'Christmas animation', hint: 'open the gifts · drag to spin the tree', gifts: ['0 bugs', '20 TPS', 'coffee', 'build ok'] }
};

const envelope = y => 0.05 + 0.95 * Math.pow(clamp(1 - y), 0.92);

function buildTree() {
  const rnd = rng(2412);
  const x = [], y = [], z = [], born = [], light = [], kind = [], snowAt = [];
  const add = (px, py, pz, b, l, k, s = 99) => { x.push(px); y.push(py); z.push(pz); born.push(b); light.push(l); kind.push(k); snowAt.push(s); };

  for (let i = 0; i < 1500; i++) {
    const h = Math.pow(rnd(), 1.5) * 1.1 - 0.15, a = rnd() * TAU;
    const r = 0.085 * (1 - Math.max(0, h) * 0.85) + (h < -0.11 ? 0.03 : 0);
    add(Math.cos(a) * r, h, Math.sin(a) * r, 1.2 + (h + 0.15) * 7, 0.95, C.trunk);
  }

  const tiers = 10;
  for (let k = 0; k < tiers; k++) {
    const u = k / (tiers - 1);
    const tipY = 0.02 + 0.9 * Math.pow(u, 0.95);
    const reach = envelope(tipY);
    const lift = 0.19 - 0.07 * u;
    const count = Math.round(30 - 18 * u);
    for (let i = 0; i < count; i++) {
      const a = (i + rnd() * 0.5) / count * TAU + k * 2.4;
      const len = reach * (0.84 + rnd() * 0.26);
      const ca = Math.cos(a), sa = Math.sin(a);
      const start = 3 + 12.2 * u + rnd() * 0.7;
      const n = Math.round(14 + 62 * len);
      for (let j = 0; j < n; j++) {
        const s = Math.sqrt((j + rnd()) / n);
        const w = (rnd() - 0.5) * 0.2 * (1.15 - s * 0.75) * (0.4 + reach * 0.6);
        const hang = rnd();
        const r = s * len;
        const py = tipY + lift * (1 - Math.pow(s, 1.25)) + 0.02 * Math.max(0, s - 0.8) * 5 - hang * 0.042;
        const top = hang < 0.26 && s > 0.42 && rnd() < 0.75;
        add(ca * r - sa * w, py, sa * r + ca * w, start + s * 2.1, (0.14 + 0.92 * Math.pow(s, 1.5)) * (1 - hang * 0.45), C.leaf, top ? 21.6 + rnd() * 17 : 99);
      }
    }
  }

  const spiral = q => {
    const h = 0.03 + 0.87 * q, a = q * 6 * TAU + 0.6;
    const r = envelope(h) * 1.03 + 0.015;
    return [Math.cos(a) * r, h - 0.012 * Math.sin(q * 84 * Math.PI) ** 2, Math.sin(a) * r];
  };
  const along = q => 1 - Math.pow(1 - q, 0.62);
  for (let i = 0; i < 1500; i++) {
    const q = along(i / 1500), p = spiral(q);
    add(p[0], p[1], p[2], 9 + q * 8.2, 0.8, C.wire);
  }

  const lamps = [];
  for (let i = 0; i < 84; i++) {
    const q = along((i + 0.5) / 84), p = spiral(q);
    lamps.push({ x: p[0], y: p[1], z: p[2], born: 9.1 + q * 8.2, on: STAR + 0.15 + (1 - p[1]) * 2.6, tint: [0, 1, 0, 2, 0, 3][i % 6], group: i % 2, phase: rnd() * TAU });
  }

  const baubles = [];
  for (let i = 0; i < 30; i++) {
    const h = 0.03 + 0.8 * Math.pow((i + 0.5) / 30, 1.15), a = i * 2.39996 + 0.9;
    const r = envelope(h) * 0.97;
    baubles.push({ x: Math.cos(a) * r, y: h - 0.02, z: Math.sin(a) * r, r: 0.062 * (1 - h * 0.35), born: 10.5 + h * 7 + rnd() * 0.8, cls: i % 2 ? C.gold : C.red });
  }

  return {
    n: x.length,
    x: Float32Array.from(x), y: Float32Array.from(y), z: Float32Array.from(z), born: Float32Array.from(born),
    light: Float32Array.from(light), kind: Uint8Array.from(kind), snowAt: Float32Array.from(snowAt), lamps, baubles
  };
}

function starShape(dx, dy) {
  const a = Math.atan2(dx, -dy), d = Math.hypot(dx, dy);
  const seg = TAU / 5, m = Math.abs(((a % seg) + seg * 1.5) % seg - seg / 2);
  const outer = 1, inner = 0.42;
  const px = Math.cos(m) * d, py = Math.sin(m) * d;
  const ex = Math.cos(seg / 2) * inner, ey = Math.sin(seg / 2) * inner;
  return (px - outer) * (ey) - (py) * (ex - outer) <= 0 ? 1 - d : -1;
}

function glowSprite(rgb) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, `rgba(${rgb},.95)`);
  r.addColorStop(0.12, `rgba(${rgb},.55)`);
  r.addColorStop(0.35, `rgba(${rgb},.17)`);
  r.addColorStop(0.7, `rgba(${rgb},.035)`);
  r.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return c;
}

const escapeHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paint = s => {
  if (s.trim().startsWith('//')) return `<span class="c">${escapeHtml(s)}</span>`;
  return s.split(/("[^"]*"?|@\w+|\b(?:public|final|class|implements|void|var|new|for)\b|\b\d+\b|\b\w+(?=\())/).map((p, i) => {
    if (!(i % 2)) return escapeHtml(p);
    const k = p[0] === '"' ? 's' : /^\d/.test(p) ? 'n' : p[0] === '@' || /^(public|final|class|implements|void|var|new|for)$/.test(p) ? 'k' : 'f';
    return `<span class="${k}">${escapeHtml(p)}</span>`;
  }).join('');
};

export function openChristmas({ audio, lang = 'it', reduce = false, onClose } = {}) {
  const tx = TEXT[lang] || TEXT.it;
  const box = document.createElement('dialog');
  box.className = 'xmas';
  box.setAttribute('aria-label', tx.label);
  box.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <div class="xmas-top">
      <label class="xmas-vol"><input type="range" min="0" max="100" step="1" aria-label="${tx.volume}"></label>
      <button class="xmas-btn xmas-sound" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/><path class="on" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="off" d="M16 9.500l5 5M21 9.500l-5 5"/></svg></button>
      <button class="xmas-btn xmas-close" type="button" aria-label="${tx.close}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    <div class="xmas-code" aria-hidden="true">
      <div class="term-bar"><i></i><i></i><i></i><span>Natale.java</span></div>
      <div class="xmas-view"><ol></ol></div>
    </div>
    <div class="xmas-msg">
      <p class="xmas-title">${[...tx.title].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</p>
      <p class="xmas-sub"><span>${tx.sub} · ${new Date().getFullYear()}</span><span>${tx.hint}</span></p>
      <div class="xmas-end">
        <button class="btn btn-red xmas-again" type="button">${tx.again}</button>
        <button class="btn btn-line xmas-back" type="button">${tx.back}</button>
      </div>
    </div>
    <div class="xmas-bar"><i></i></div>`;
  document.body.appendChild(box);

  const $ = s => box.querySelector(s);
  const canvas = $('canvas'), g = canvas.getContext('2d', { alpha: false });
  const panel = $('.xmas-code'), view = $('.xmas-view'), list = $('ol'), msg = $('.xmas-msg'), bar = $('.xmas-bar i');
  const tree = buildTree();
  const GLOW = {
    warm: glowSprite('255,205,120'), white: glowSprite('255,244,220'), cool: glowSprite('150,190,255'),
    red: glowSprite('255,70,70'), gold: glowSprite('255,190,70'), moon: glowSprite('190,205,255')
  };
  const LAMP_GLOW = [GLOW.warm, GLOW.white, GLOW.cool, GLOW.red];

  let W, H, dpr, cw, rh, cols, rows, stageH, cx, baseY, treeH, treeR, groundY, atlas, atlasBig, sky;
  let a, cls, ch, tA, tC, tZ, tG, hash, bgA, bgC, bgG, twinkle, house = null;
  let sideways = false, moon = { x: 0, y: 0, r: 0 };
  let clock = 1, spin = 0, spinV = 0, opened = [0, 0, 0, 0], boxes = [];
  let flakes = [], bokeh = [], sparks = [];

  function makeAtlas(scale) {
    const c = document.createElement('canvas');
    const w = Math.ceil(cw * dpr * scale), h = Math.ceil(rh * dpr * scale);
    c.width = w * CHARS.length;
    c.height = h * NAMES.length;
    const k = c.getContext('2d');
    k.font = `700 ${h * 0.86}px "JetBrains Mono", ui-monospace, Consolas, monospace`;
    k.textAlign = 'center';
    k.textBaseline = 'middle';
    NAMES.forEach((n, row) => {
      k.fillStyle = CLASSES[n][0];
      CHARS.forEach((s, col) => k.fillText(s, (col + 0.5) * w, (row + 0.54) * h));
    });
    return { c, w, h };
  }

  function layout() {
    W = innerWidth; H = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const side = W >= 900 && W > H * 1.15;
    const short = H < 520;
    sideways = side;
    box.classList.toggle('side', side);
    box.classList.toggle('short', short && !side);
    const panelH = side || short ? 0 : Math.min(250, H * 0.29);
    box.style.setProperty('--panel', `${panelH}px`);
    stageH = H - panelH;
    rh = Math.max(9, Math.min(17, stageH / 62));
    rh = Math.round(rh * dpr) / dpr;
    cw = Math.round(rh * 0.62 * dpr) / dpr;
    cols = Math.ceil(W / cw); rows = Math.ceil(H / rh);
    cx = side ? (W - Math.min(470, W * 0.36)) / 2 : W / 2;
    treeH = stageH * 0.605;
    treeR = Math.min(treeH * 0.5, (side ? cx : W / 2) * 0.92);
    if (treeR < treeH * 0.36) treeH = treeR / 0.36;
    groundY = stageH * 0.8;
    baseY = groundY - treeH * 0.11;
    box.style.setProperty('--cx', `${cx}px`);
    box.style.setProperty('--ground', `${groundY}px`);
    box.style.setProperty('--stage', `${stageH}px`);

    atlas = makeAtlas(1);
    atlasBig = makeAtlas(1.6);
    const n = cols * rows, rnd = rng(77);
    a = new Float32Array(n); cls = new Uint8Array(n); ch = new Uint8Array(n);
    tA = new Float32Array(n); tC = new Uint8Array(n); tZ = new Float32Array(n); tG = new Int16Array(n);
    hash = new Float32Array(n); bgA = new Float32Array(n); bgC = new Uint8Array(n); bgG = new Int16Array(n).fill(-1); twinkle = new Float32Array(n);
    for (let i = 0; i < n; i++) hash[i] = rnd();
    buildBackdrop(rnd);

    sky = document.createElement('canvas');
    sky.width = canvas.width; sky.height = canvas.height;
    const s = sky.getContext('2d');
    s.scale(dpr, dpr);
    let q = s.createLinearGradient(0, 0, 0, H);
    q.addColorStop(0, '#04050d'); q.addColorStop(0.45, '#070c20'); q.addColorStop(clamp(groundY / H, 0.5, 0.95), '#0b1020'); q.addColorStop(1, '#09090b');
    s.fillStyle = q; s.fillRect(0, 0, W, H);
    q = s.createRadialGradient(cx, stageH * 0.45, 0, cx, stageH * 0.45, Math.max(W, H) * 0.6);
    q.addColorStop(0, 'rgba(28,52,110,.42)'); q.addColorStop(1, 'rgba(8,10,24,0)');
    s.fillStyle = q; s.fillRect(0, 0, W, H);

    const many = clamp(W * H / 1e6, 0.45, 2);
    flakes = Array.from({ length: Math.round(170 * many) }, () => {
      const d = Math.pow(rnd(), 1.6);
      return { x: rnd() * W, y: rnd() * H, d, v: 14 + d * 44, sway: rnd() * TAU, amp: 5 + rnd() * 16, glyph: d > 0.55 ? CH['*'] : d > 0.25 ? CH['+'] : CH['·'], late: rnd() };
    });
    bokeh = Array.from({ length: Math.round(11 * many) }, () => ({ x: rnd() * W, y: rnd() * H, r: 14 + rnd() * 34, v: 5 + rnd() * 9, p: rnd() * TAU }));
  }

  const hill = x => groundY + Math.sin(x / W * 5 + 0.7) * rh * 0.9 + Math.sin(x / W * 13) * rh * 0.35;

  function buildBackdrop(rnd) {
    const put = (c, r, k, v, tw = 0) => {
      if (c < 0 || r < 0 || c >= cols || r >= rows) return;
      const i = r * cols + c;
      bgC[i] = k; bgA[i] = v; twinkle[i] = tw;
    };
    const horizon = Math.floor(groundY / rh);
    for (let i = 0; i < cols * horizon * 0.022; i++) put(rnd() * cols | 0, Math.pow(rnd(), 1.25) * horizon | 0, C.star, 0.25 + rnd() * 0.6, 0.6 + rnd() * 2.2);

    const mr = Math.max(3.1, Math.min(5.5, rows * 0.075)), mx = sideways ? cols * 0.09 : cols - mr / cw * rh - 3, my = mr + (sideways ? 4 : Math.max(4.5, 70 / rh));
    moon = { x: mx * cw, y: my * rh, r: mr * rh };
    for (let r = Math.floor(my - mr); r <= my + mr; r++) for (let c = 0; c < cols; c++) {
      const dx = (c - mx) * cw / rh, dy = r - my;
      if (dx * dx + dy * dy < mr * mr && (dx + mr * 0.5) ** 2 + (dy + mr * 0.14) ** 2 > mr * mr * 0.92) put(c, r, C.moon, 0.9);
    }

    for (let i = 0; i < cols / 7; i++) {
      const x = rnd() * cols, h = 2 + rnd() * 5 | 0, foot = Math.floor(hill(x * cw) / rh);
      for (let k = 0; k < h; k++) for (let d = -k; d <= k; d++) put(Math.round(x + d), foot - h + k, C.far, 0.34 + rnd() * 0.2);
    }
    house = null;
    const room = (cx - treeR * 1.06) / cw;
    if (room >= 13 && H >= 520) {
      const c0 = Math.round(room / 2 - 6), foot = Math.floor(hill((c0 + 6) * cw) / rh), r0 = foot - HOUSE.length + 1;
      HOUSE.forEach((row, r) => [...row].forEach((s, c) => {
        const wall = r > 2 && c > 1 && c < 11;
        if (s === ' ' && !wall) return;
        const k = r === 3 && (s === '[' || s === ']') ? C.gold : r < 3 && s !== '[' && s !== ']' ? C.snow : C.trunk;
        put(c0 + c, r0 + r, k, s === ' ' ? 0 : k === C.gold ? 1 : 0.62);
        const i = (r0 + r) * cols + c0 + c;
        if (s !== ' ' && i >= 0 && i < bgG.length) bgG[i] = CH[s];
      }));
      house = { x: (c0 + 4) * cw, y: r0 * rh, wx: (c0 + 6.5) * cw, wy: (r0 + 3.5) * rh };
    }
    for (let c = 0; c < cols; c++) {
      const top = Math.floor(hill(c * cw) / rh);
      for (let r = top; r < rows; r++) {
        if (bgG[r * cols + c] >= 0) continue;
        const depth = r - top;
        const on = depth === 0 || (c + (r % 2) * 2) % 4 === 0 || rnd() < 0.05;
        put(c, r, C.ground, on ? (depth === 0 ? 0.62 : 0.4 * Math.exp(-depth / 16) + 0.07) : 0);
      }
    }
  }

  const plot = (px, py, z, k, v, glyph = -1) => {
    const c = px / cw | 0, r = py / rh | 0;
    if (px < 0 || py < 0 || c >= cols || r >= rows) return;
    const i = r * cols + c;
    if (z < tZ[i]) return;
    tZ[i] = z; tC[i] = k; tA[i] = v; tG[i] = glyph;
  };

  // luce delle lampadine al tempo t: scendono accese dalla stella, poi seguono la batteria
  function lampLevel(l, t) {
    if (t < l.on) return 0.1 + 0.1 * Math.sin(t * 2 + l.phase) ** 2;
    const start = easeOut((t - l.on) / 0.35), flash = Math.exp(-(t - l.on) * 3) * 0.7;
    const slow = 0.62 + 0.25 * Math.sin(t * 1.3 + l.phase);
    if (t < BEAT0 || reduce) return start * slow + flash;
    const poke = l.poke && t >= l.poke ? Math.exp(-(t - l.poke) * 2.2) : 0;
    const b = (t - BEAT0) / BEAT, k = Math.floor(b);
    const hit = Math.exp(-(b - k) * 2.1);
    const beat = 0.34 + (k % 2 === l.group ? 0.8 : 0.22) * hit;
    return lerp(beat, slow, ease((t - 36.5) / 3.5)) * start + flash + poke;
  }

  function camera(t) {
    if (reduce) return { s: 1, y: 0 };
    const out = ease((t - 5) / 12.5);
    const kick = t > STAR ? 0.045 * Math.exp(-(t - STAR) * 1.5) : 0;
    return { s: lerp(1.55, 1, out) + kick, fy: lerp(groundY - treeH * 0.14, stageH * 0.5, out) };
  }

  const cometAt = k => {
    const e = ease(k), tipY = baseY - treeH * 1.05;
    return [lerp(sideways ? W * 1.02 : -W * 0.04, cx, e), lerp(stageH * 0.3, tipY, e) - Math.sin(e * Math.PI) * stageH * 0.13 * (1 - e * 0.5)];
  };

  function simulate(t, dt) {
    const n = cols * rows, night = ease(t / 3);
    const warm = ease((t - STAR) / 2.5);
    const pulse = t > BEAT0 && !reduce ? Math.exp(-(((t - BEAT0) / BEAT) % 1) * 2.2) * (1 - ease((t - 36.5) / 3)) : 0;
    const gcx = cx / cw, gy = groundY / rh, tr = treeR / cw * 1.7;
    const auroraRows = Math.floor(groundY / rh * 0.74);
    for (let i = 0; i < n; i++) {
      const r = i / cols | 0, c = i - r * cols;
      let v = bgA[i], k = bgC[i];
      if (k === C.star && v) v *= 0.55 + 0.45 * Math.sin(t * twinkle[i] + hash[i] * TAU);
      else if (k === C.ground && v) {
        const dx = (c - gcx) / tr, dy = (r - gy) / 9;
        const near = Math.exp(-dx * dx * 1.6 - dy * dy);
        v *= 0.75 + near * (0.4 + warm * (1.2 + pulse * 0.5));
        if (warm > 0.2 && near > 0.3 && hash[i] > 0.45) k = C.ember;
      } else if (!v && r < auroraRows) {
        const x = c / cols;
        const mid = 0.42 + 0.16 * Math.sin(x * 5.2 + t * 0.11) + 0.06 * Math.sin(x * 13 - t * 0.17);
        const d = (r / auroraRows - mid) / 0.24;
        const f = Math.exp(-d * d) * (0.5 + 0.5 * Math.sin(x * 21 + t * 0.35 + Math.sin(x * 7) * 2));
        v = f * (0.2 + 0.14 * warm) * ((c + r) % 2 ? 1 : 0.35);
        k = d < 0.15 ? C.blue : C.teal;
      }
      if (k === C.gold && v) v *= 0.45 + warm * 0.55;
      tA[i] = v * night; tC[i] = k; tZ[i] = -9; tG[i] = bgG[i];
    }

    const rot = (reduce ? 0.6 : t * 0.2 + Math.max(0, t - STAR) * 0.07) + spin;
    const ca = Math.cos(rot), sa = Math.sin(rot), { x, y, z, born, light, kind, snowAt } = tree;
    const lift = 0.13 * treeR;
    for (let i = 0; i < tree.n; i++) {
      const age = t - born[i];
      if (age < 0) continue;
      const zz = z[i] * ca - x[i] * sa;
      if (zz < -0.35 && kind[i] !== C.trunk) continue;
      const xx = x[i] * ca + z[i] * sa;
      let k = kind[i], v = light[i];
      if (k === C.leaf) {
        const side = 0.5 + 0.5 * clamp(zz * 1.1 - xx * 0.35 + 0.15, -1, 1);
        v *= 0.3 + 0.75 * side + warm * 0.12 + pulse * 0.05;
        if (t > snowAt[i]) { k = C.snow; v = 0.22 + v * 0.75; }
        else if (age < 0.9) { k = C.fresh; v = 1 - age * 0.45; }
        else if (v < 0.42) { k = C.pine; v *= 1.7; }
      } else if (k === C.trunk) {
        v *= 0.42 + 0.58 * clamp(0.5 + zz * 6 - xx * 3);
        if (age < 0.7) v = 1;
      } else {
        if (zz < 0) continue;
        v *= 0.3 + 0.45 * zz + warm * 0.25;
        if (age < 0.5) v = 1;
      }
      plot(cx + xx * treeR, baseY - y[i] * treeH + zz * lift, zz, k, v > 1 ? 1 : v);
    }

    for (const b of tree.baubles) {
      const age = t - b.born;
      const zz = b.z * ca - b.x * sa;
      b.show = 0;
      if (age < 0 || zz < -0.05) continue;
      const xx = b.x * ca + b.z * sa, p = clamp(age / 0.7);
      const pop = reduce ? 1 : 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
      const R = Math.max(rh * 0.95, b.r * treeR) * pop;
      const bx = b.px = cx + xx * treeR, by = b.py = baseY - b.y * treeH + zz * lift;
      b.show = clamp((zz + 0.05) * 5);
      for (let yy = by - R; yy <= by + R; yy += rh * 0.5) for (let q = bx - R; q <= bx + R; q += cw * 0.5) {
        const dx = (q - bx) / R, dy = (yy - by) / R, d = dx * dx + dy * dy;
        if (d > 1) continue;
        const hi = clamp(1 - Math.hypot(dx + 0.35, dy + 0.4));
        plot(q, yy, zz + 0.1, hi > 0.72 ? C.lamp : b.cls, 0.5 + hi * 0.55 + warm * 0.1);
      }
    }

    for (const l of tree.lamps) {
      l.show = 0;
      if (t < l.born) continue;
      const zz = l.z * ca - l.x * sa;
      if (zz < -0.12) continue;
      l.px = cx + (l.x * ca + l.z * sa) * treeR;
      l.py = baseY - l.y * treeH + zz * lift;
      l.show = clamp((zz + 0.12) * 4);
      l.v = lampLevel(l, t);
      plot(l.px, l.py, zz + 0.2, C.lamp, 0.35 + l.v * 0.7);
    }

    if (t > 24) GIFTS.forEach((f, i) => {
      const k = (t - 24.04 - i * BEAT * 2) / 0.45;
      if (k < 0) return;
      const drop = reduce ? 0 : (1 - easeOut(k)) * 6;
      const open = opened[i] ? easeOut((clock - opened[i]) / 0.5) : 0;
      const w = f.rows[1].length, c0 = Math.round((cx + f.x * treeR) / cw - w / 2), r0 = Math.round(groundY / rh + 2.2 + (i % 2) - f.rows.length - drop);
      boxes[i] = { x: c0 * cw, y: r0 * rh, w: w * cw, h: f.rows.length * rh };
      f.rows.forEach((row, r) => [...row].forEach((s, c) => {
        if (open && r === 0) return;
        const inside = r > 0;
        if (s === ' ' && !inside) return;
        plot((c0 + c + 0.5 + (r === 1 ? open * 1.5 : 0)) * cw, (r0 + r + 0.5 - (r === 1 ? open * 1.4 : 0)) * rh, 2 + i * 0.01, r === 0 || s === '=' ? C.ribbon : f.cls, s === ' ' ? 0 : 0.95, CH[s] ?? CH['+']);
      }));
    });

    const tip = baseY - treeH * 1.05, sr = Math.max(rh * 2.9, treeR * 0.19);
    if (t > STAR) {
      const R = sr * (reduce ? 1 : easeOut((t - STAR) / 0.4) * (1 + pulse * 0.07));
      for (let yy = tip - R; yy <= tip + R; yy += rh * 0.5) for (let q = cx - R; q <= cx + R; q += cw * 0.5) {
        const s = starShape((q - cx) / R, (yy - tip) / R);
        if (s >= 0) plot(q, yy, 5, s > 0.5 ? C.lamp : C.crown, 0.85 + s * 0.3);
      }
    }

    const up = 1 - Math.exp(-dt * 13), down = 1 - Math.exp(-dt * 7);
    for (let i = 0; i < n; i++) {
      const v = tA[i];
      if (v > 0.015 || a[i] < 0.03) {
        if (cls[i] !== tC[i] || tG[i] >= 0) { cls[i] = tC[i]; ch[i] = 255; }
        const set = SETS[cls[i]];
        ch[i] = tG[i] >= 0 ? tG[i] : set[(hash[i] * 997 + Math.floor(t * 0.45 + hash[i] * 7)) % set.length | 0];
      }
      a[i] += (v - a[i]) * (v > a[i] ? up : down);
    }
    return { pulse, warm, tip, sr };
  }

  function glow(img, x, y, r, v) {
    if (v <= 0.01) return;
    g.globalAlpha = v > 1 ? 1 : v;
    g.drawImage(img, x - r, y - r, r * 2, r * 2);
  }

  // la slitta passa dietro l'albero: i caratteri coperti dai rami non si disegnano
  function drawSleigh(t, at) {
    const k = (t - SLEIGH.from) / (SLEIGH.to - SLEIGH.from);
    if (reduce || k <= 0 || k >= 1) return;
    const len = SLEIGH.rows[0].length, x0 = lerp(-len * cw - 10, W + 10, k);
    const yAt = x => { const q = clamp(x / W, -0.2, 1.2); return stageH * (0.36 - 0.3 * q) + Math.sin(q * 9 + t * 0.8) * rh * 0.6; };
    SLEIGH.rows.forEach((row, r) => [...row].forEach((s, c) => {
      if (s === ' ') return;
      const x = x0 + c * cw, y = yAt(x) + r * rh;
      const col = Math.floor(x / cw + 0.5), line = Math.floor(y / rh + 0.5);
      if (col >= 0 && line >= 0 && col < cols && line < rows && tZ[line * cols + col] > -1) return;
      const stride = r === 3 && c > 8 && Math.floor(t / BEAT * 2 + c / 5) % 2;
      const kind = s === '~' ? C.ribbon : c < 8 ? (r === 0 ? C.lamp : r === 3 ? C.gold : C.red) : C.trunk;
      g.globalAlpha = 1;
      g.drawImage(at.c, (stride ? CH['|'] : CH[s]) * at.w, kind * at.h, at.w, at.h, x, y, cw, rh);
    }));
    g.globalCompositeOperation = 'lighter';
    const nose = x0 + (len - 1) * cw;
    glow(GLOW.red, nose, yAt(nose) + rh * 2.4, rh * 1.7, 0.95);
    glow(GLOW.gold, x0 + cw * 3, yAt(x0) + rh * 2, rh * 5, 0.28);
    g.globalCompositeOperation = 'source-over';
    if (Math.random() < 0.45) spark(x0, yAt(x0) + rh * 2.5, 12, 1.2);
  }

  function draw(t, dt, s) {
    const cam = camera(t), fy = cam.fy ?? H / 2;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.drawImage(sky, 0, 0, W, H);

    // zoom attorno al punto inquadrato, senza mai scoprire i bordi
    const ox = cx - cx * cam.s;
    const oy = clamp(stageH / 2 - fy * cam.s, H - H * cam.s, 0);
    g.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * ox, dpr * oy);
    const at = cam.s > 1.015 ? atlasBig : atlas;
    drawSleigh(t, at);
    const r0 = Math.max(0, Math.floor(-oy / cam.s / rh)), r1 = Math.min(rows, Math.ceil((H - oy) / cam.s / rh));
    const c0 = Math.max(0, Math.floor(-ox / cam.s / cw)), c1 = Math.min(cols, Math.ceil((W - ox) / cam.s / cw));
    for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) {
      const i = r * cols + c, v = a[i];
      if (v < 0.03) continue;
      g.globalAlpha = v > 1 ? 1 : v;
      g.drawImage(at.c, ch[i] * at.w, cls[i] * at.h, at.w, at.h, c * cw, r * rh, cw, rh);
    }

    g.globalCompositeOperation = 'lighter';
    const night = ease(t / 3), u = treeR / 260;
    glow(GLOW.moon, moon.x + moon.r * 0.55, moon.y, moon.r * 3.4, 0.34 * night);
    glow(GLOW.warm, cx, groundY + rh, treeR * 1.5, s.warm * (0.2 + s.pulse * 0.08));
    glow(GLOW.gold, cx, baseY - treeH * 0.4, treeH * 0.85, s.warm * (0.12 + s.pulse * 0.06));
    for (const b of tree.baubles) if (b.show) glow(b.cls === C.red ? GLOW.red : GLOW.gold, b.px, b.py, Math.max(20, 42 * u), b.show * (0.2 + s.warm * 0.12));
    for (const l of tree.lamps) if (l.show) glow(LAMP_GLOW[l.tint], l.px, l.py, Math.max(20, (38 + l.v * 26) * u), l.show * l.v);

    if (t > STAR) {
      const since = t - STAR, boom = reduce ? 0 : Math.exp(-since * 1.7);
      const live = 0.7 + 0.12 * Math.sin(t * 2.1) + s.pulse * 0.2;
      glow(GLOW.gold, cx, s.tip, s.sr * (5.2 + boom * 13), live * 0.75);
      glow(GLOW.white, cx, s.tip, s.sr * 2.3, live * 0.8);
      const ray = s.sr * (4.6 + s.pulse * 0.9 + boom * 9);
      g.globalAlpha = clamp(0.38 * live + boom * 0.5);
      g.drawImage(GLOW.white, cx - ray, s.tip - s.sr * 0.13, ray * 2, s.sr * 0.26);
      g.drawImage(GLOW.white, cx - s.sr * 0.13, s.tip - ray, s.sr * 0.26, ray * 2);
      if (!reduce && since < 3) {
        const r = 1 + easeOut(since / 3) * Math.max(W, H) * 0.85;
        const wave = g.createRadialGradient(cx, s.tip, r * 0.55, cx, s.tip, r);
        wave.addColorStop(0, 'rgba(255,200,100,0)');
        wave.addColorStop(0.8, 'rgba(255,196,96,.13)');
        wave.addColorStop(1, 'rgba(255,220,150,0)');
        g.globalAlpha = Math.pow(1 - since / 3, 1.4);
        g.fillStyle = wave;
        g.beginPath();
        g.arc(cx, s.tip, r, 0, TAU);
        g.fill();
      }
    } else if (!reduce && t > STAR - 2.1) {
      const k = (t - STAR + 2.1) / 2.1;
      for (let i = 0; i < 34; i++) {
        const q = k - i * 0.011;
        if (q < 0) break;
        const p = cometAt(q);
        glow(i ? GLOW.gold : GLOW.white, p[0], p[1], (i ? 26 - i * 0.6 : 36) * Math.max(0.7, u), (1 - i / 34) * 0.55);
      }
      if (Math.random() < 0.7) { const p = cometAt(k); spark(p[0], p[1], 14, 0.9); }
    }

    if (house) {
      glow(GLOW.gold, house.wx, house.wy, rh * 5, night * (0.16 + s.warm * 0.3 + 0.03 * Math.sin(t * 7)));
      g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 6; i++) {
        const q = ((reduce ? 0 : t * 0.16) + i / 6) % 1;
        g.globalAlpha = night * 0.4 * Math.sin(q * Math.PI);
        g.drawImage(at.c, CH[i % 2 ? '~' : 'o'] * at.w, C.star * at.h, at.w, at.h, house.x + Math.sin(q * 5 + i) * cw * 1.2 * q + q * cw * 3, house.y - rh - q * rh * 6, cw, rh);
      }
      g.globalCompositeOperation = 'lighter';
    }
    opened.forEach((from, i) => {
      const age = clock - from, b = boxes[i];
      if (!from || !b) return;
      const x = b.x + b.w / 2;
      glow(GLOW.gold, x, b.y + rh, rh * 4.5, 0.5 + 0.4 * Math.exp(-age * 2));
      if (age > 3.4) return;
      const size = Math.max(13, rh * 1.15);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = clamp(age * 5) * clamp((3.4 - age) * 1.6);
      g.font = `700 ${size}px "JetBrains Mono", ui-monospace, Consolas, monospace`;
      g.textAlign = 'center';
      const half = g.measureText(tx.gifts[i]).width / 2 + 8, y = b.y - easeOut(age / 1.6) * rh * 2.2, mid = clamp(x, half, W - half);
      g.fillStyle = 'rgba(7,10,22,.86)';
      g.fillRect(mid - half, y - size, half * 2, size * 1.45);
      g.fillStyle = '#ffe37a';
      g.fillText(tx.gifts[i], mid, y);
      g.globalCompositeOperation = 'lighter';
    });

    const heavy = ease((t - STAR) / 5);
    const wind = Math.sin(t * 0.23) * 9 + heavy * 6;
    for (const f of flakes) {
      if (!reduce) {
        f.y += f.v * (1 + heavy * 0.3) * dt;
        f.x += (wind * f.d + Math.cos(t * 0.7 + f.sway) * f.amp * 0.5) * dt;
        if (f.y > H + 10) { f.y = -10; f.x = Math.random() * W; }
        if (f.x > W + 10) f.x = -10; else if (f.x < -10) f.x = W + 10;
      }
      if (f.late > 0.45 + heavy * 0.55) continue;
      g.globalAlpha = night * (0.22 + f.d * 0.6);
      const w = cw * (0.75 + f.d * 0.7), h = rh * (0.75 + f.d * 0.7);
      g.drawImage(at.c, f.glyph * at.w, C.snow * at.h, at.w, at.h, f.x - w / 2, f.y - h / 2, w, h);
    }
    for (const b of bokeh) {
      if (!reduce) { b.y += b.v * dt; if (b.y > H + 50) { b.y = -50; b.x = Math.random() * W; } }
      glow(GLOW.gold, b.x + Math.sin(t * 0.3 + b.p) * 18, b.y, b.r, night * (0.1 + 0.07 * Math.sin(t * 0.8 + b.p)));
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age > p.life) { sparks.splice(i, 1); continue; }
      p.vx *= 1 - dt * 0.9; p.vy = p.vy * (1 - dt * 0.9) + 34 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const v = 1 - p.age / p.life;
      g.globalAlpha = v * (0.55 + 0.45 * Math.sin(p.age * 14 + p.life * 9));
      g.drawImage(at.c, p.glyph * at.w, C.crown * at.h, at.w, at.h, p.x - cw / 2, p.y - rh / 2, cw, rh);
      glow(GLOW.gold, p.x, p.y, 9, v * 0.4);
    }

    if (t < 1.2 && !reduce) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1 - ease(t / 1.2);
      g.fillStyle = '#09090b';
      g.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  function spark(x, y, speed, life) {
    if (sparks.length > 260) return;
    const q = Math.random() * TAU, v = speed * (0.3 + Math.random());
    sparks.push({ x, y, vx: Math.cos(q) * v, vy: Math.sin(q) * v - speed * 0.2, age: 0, life: life * (0.6 + Math.random()), glyph: CH['*+·'[Math.random() * 3 | 0]] });
  }

  list.innerHTML = CODE.map(() => '<li></li>').join('');
  const lines = [...list.children];
  const typed = new Int16Array(CODE.length).fill(-1);
  let active = -1;
  function typeCode(t) {
    let now = 0;
    CODE.forEach(([at, text], i) => {
      const lead = text.length - text.trimStart().length;
      const count = t < at ? 0 : Math.min(text.length, lead + Math.floor((t - at) * 34));
      if (t >= at) now = i;
      if (count === typed[i]) return;
      typed[i] = count;
      lines[i].innerHTML = paint(text.slice(0, count));
    });
    if (now === active) return;
    active = now;
    lines.forEach((l, i) => { l.classList.toggle('on', i === now); l.classList.toggle('seen', i <= now); });
    const top = lines[now].offsetTop + lines[now].offsetHeight - view.clientHeight + 14;
    list.style.transform = `translateY(${-Math.max(0, top)}px)`;
  }

  let t = 0, last = 0, raf = 0, closing = false, silent = !audio, waited = 0, ignited = false, lastBar = -1, ended = false;
  const sub = $('.xmas-sub');
  if (audio) {
    audio.addEventListener('error', () => { silent = true; });
    if (audio.error) silent = true;
  }

  // il tempo segue la canzone; se l'audio non parte l'animazione va avanti da sola
  function tick(dt) {
    if (silent || audio.ended || t >= END) return t + dt;
    if (audio.paused || audio.readyState < 3) {
      waited += dt;
      if (waited > 3) silent = true;
      return t;
    }
    waited = 0;
    const next = t + dt, err = audio.currentTime - next;
    return Math.abs(err) > 0.2 ? audio.currentTime : next + err * 0.06;
  }

  // interazione: trascinando si gira l'albero, con un tocco si aprono i regali o si fanno brillare le luci
  let grab = null;
  const boxAt = (x, y) => t < 26 && !reduce ? -1 : boxes.findIndex(b => b && x > b.x - 8 && x < b.x + b.w + 8 && y > b.y - 8 && y < b.y + b.h + 8);
  const onTree = (x, y) => y < groundY && y > baseY - treeH * 1.25 && Math.abs(x - cx) < treeR * (0.28 + 0.9 * clamp(1 - (baseY - y) / treeH));
  function tap(x, y) {
    const i = boxAt(x, y);
    if (i >= 0) {
      if (opened[i] && clock - opened[i] < 1) return;
      opened[i] = clock;
      if (!reduce) for (let k = 0; k < 36; k++) spark(boxes[i].x + boxes[i].w / 2, boxes[i].y + rh, 95, 1.3);
      return;
    }
    if (reduce || !onTree(x, y)) return;
    for (const l of tree.lamps) if (l.show && Math.hypot(l.px - x, l.py - y) < treeR * 0.34) l.poke = t;
    const star = t > STAR && y < baseY - treeH * 0.92;
    for (let k = 0; k < (star ? 80 : 20); k++) spark(x, y, star ? 150 : 60, star ? 1.8 : 1);
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button) return;
    grab = { x: e.clientX, y: e.clientY, last: e.clientX, moved: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!grab) { canvas.style.cursor = boxAt(e.clientX, e.clientY) >= 0 ? 'pointer' : onTree(e.clientX, e.clientY) ? 'grab' : ''; return; }
    if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 7) grab.moved = true;
    if (!grab.moved) return;
    canvas.style.cursor = 'grabbing';
    const d = (e.clientX - grab.last) / treeR;
    grab.last = e.clientX;
    spin += d;
    spinV = lerp(spinV, d * 60, 0.35);
  });
  const release = e => {
    if (grab && !grab.moved && e.type === 'pointerup') tap(e.clientX, e.clientY);
    grab = null;
    canvas.style.cursor = '';
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    t = tick(dt);
    clock += dt;
    if (grab) spinV *= Math.exp(-dt * 6);
    else { spinV = reduce ? 0 : clamp(spinV, -7, 7) * Math.exp(-dt * 1.4); spin += spinV * dt; }
    render(dt);
  }

  function render(dt) {
    const v = reduce ? STILL : t;
    const s = simulate(v, dt);
    if (!reduce) {
      if (v >= STAR && !ignited) {
        ignited = true;
        if (v < STAR + 1) for (let i = 0; i < 130; i++) spark(cx, s.tip, 190, 2.4);
      }
      const barN = Math.floor((v - BEAT0) / (BEAT * 4));
      if (v > BEAT0 && v < 37 && barN !== lastBar) {
        lastBar = barN;
        for (const l of tree.lamps) if (l.show > 0.6 && Math.random() < 0.3) for (let i = 0; i < 2; i++) spark(l.px, l.py, 26, 1.1);
      }
    }
    draw(v, dt, s);
    typeCode(v);
    msg.classList.toggle('show', v >= MESSAGE);
    sub.classList.toggle('swap', v >= 34.8);
    bar.style.transform = `scaleX(${clamp(t / END)})`;
    if (t >= END !== ended) {
      ended = t >= END;
      box.classList.toggle('done', ended);
    }
  }

  const soundBtn = $('.xmas-sound'), slider = $('.xmas-vol input');
  let level = 70;
  try { const v = parseInt(localStorage.getItem('xmas-volume'), 10); if (v >= 0 && v <= 100) level = v; } catch {}
  // curva quadratica: l'orecchio sente cosi un aumento regolare
  const applyLevel = () => { if (audio) audio.volume = (level / 100) ** 2; };
  if (audio) {
    // su iPhone e iPad il volume si regola solo dai tasti: li il cursore non serve
    audio.volume = 0.5;
    if (audio.volume !== 0.5) $('.xmas-vol').hidden = true;
  } else $('.xmas-vol').hidden = true;
  applyLevel();
  const showSound = () => {
    const off = !audio || audio.muted || level === 0;
    slider.value = off ? 0 : level;
    slider.style.setProperty('--v', `${slider.value}%`);
    soundBtn.classList.toggle('muted', off);
    soundBtn.setAttribute('aria-label', off ? tx.unmute : tx.mute);
  };
  const saveLevel = () => { try { localStorage.setItem('xmas-volume', level); } catch {} };
  soundBtn.addEventListener('click', () => {
    if (!audio) return;
    if (level === 0) { level = 50; audio.muted = false; applyLevel(); saveLevel(); }
    else audio.muted = !audio.muted;
    showSound();
  });
  slider.addEventListener('input', () => {
    level = +slider.value;
    if (audio) audio.muted = false;
    applyLevel();
    saveLevel();
    showSound();
  });
  showSound();

  function play() { if (audio) audio.play().catch(() => { silent = true; }); }
  function replay() {
    opened = [0, 0, 0, 0]; boxes = []; spin = spinV = 0;
    for (const l of tree.lamps) l.poke = 0;
    t = 0; ignited = false; lastBar = -1; waited = 0; sparks = [];
    a.fill(0);
    if (audio && !audio.error) { silent = false; audio.currentTime = 0; play(); }
    $('.xmas-close').focus({ preventScroll: true });
  }

  const onResize = () => layout();
  const onVis = () => {
    cancelAnimationFrame(raf);
    if (document.hidden) audio?.pause();
    else { last = performance.now(); raf = requestAnimationFrame(frame); if (t < END) play(); }
  };

  function close() {
    if (closing) return;
    closing = true;
    box.classList.remove('open');
    removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVis);
    const from = audio ? audio.volume : 0, t0 = performance.now();
    const fade = setInterval(() => {
      const k = clamp((performance.now() - t0) / 600);
      if (audio) audio.volume = from * (1 - k);
      if (k < 1) return;
      clearInterval(fade);
      cancelAnimationFrame(raf);
      audio?.pause();
      if (audio) audio.volume = from;
      box.close();
      box.remove();
      onClose?.();
    }, 30);
  }

  $('.xmas-close').addEventListener('click', close);
  $('.xmas-back').addEventListener('click', close);
  $('.xmas-again').addEventListener('click', replay);
  box.addEventListener('cancel', e => { e.preventDefault(); close(); });
  addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVis);

  box.showModal();
  layout();
  requestAnimationFrame(() => box.classList.add('open'));
  last = performance.now();
  raf = requestAnimationFrame(frame);

  return { close, seek(v) { silent = true; t = v; ignited = v > STAR; }, get time() { return t; } };
}
