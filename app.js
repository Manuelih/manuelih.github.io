(() => {
  'use strict';

  const EN = {
    'nav.about': 'about', 'nav.now': 'now', 'nav.work': 'what I do', 'nav.mods': 'mods', 'nav.stack': 'stack', 'nav.path': 'journey', 'nav.contact': 'contact',
    'xmas.open': 'light up the tree',
    'hero.status': 'open to new projects',
    'hero.lead': "I'm Emanuele, 20. I write backends in Java and Kotlin, Discord bots, websites and web panels, and systems for Minecraft servers. Code built to hold up under load and to be maintained over time, not patches that break on the next update.",
    'hero.cta1': 'what I can build', 'hero.cta2': 'contact me',
    'hero.hint': 'move the cursor · click the object', 'hero.hintTouch': 'tap the screen for a wave',
    'stat.years': 'years of code', 'stat.projects': 'projects shipped', 'stat.reply': 'to get a reply',
    'about.title': 'about me',
    'about.p1': 'I started in 2022 with Minecraft plugins. At first a guy who already wrote them was guiding me; the rest I learned from YouTube videos and by testing everything on a test server.',
    'about.p2': 'From there the systems kept getting bigger: economies, the full core of a prison server, then Fabric and Forge mods. Along the way the work grew wider: Discord bots, backends and websites, for the same communities and for private clients.',
    'about.p3': "Today the projects are different but the method is the same: understand what's needed, write it clean, measure it. The best work is the kind nobody notices, because it just works.",
    'about.l1': 'focus', 'about.l2': 'reply', 'about.l2v': 'within 24h', 'about.l3': 'languages',
    'now.title': 'now', 'now.role': 'Developer · current',
    'now.d1': 'I work as a developer at AtlantisRP, an Italian Minecraft roleplay server set in the Canary Islands.',
    'now.d2': "I'm part of the team building the server: I write modules and gameplay systems, test them and ship them to a community that's active every day. Alongside it I run my own freelance projects.",
    'now.cap': 'official AtlantisRP trailer',
    'work.title': 'what I do',
    'work.sub': "I work for private clients, so you won't find names here: you'll find what I can build for you.",
    'w1.t': 'Backends and APIs',
    'w1.d': 'The engine behind a product: APIs, databases, caching and background jobs. Built in modules, so one part can be updated without breaking the rest.',
    'w1.a': 'Documented, versioned APIs', 'w1.b': 'Async database with caching, fast responses even under load', 'w1.c': 'Profiling and optimisation where it actually matters',
    'w2.t': 'Discord bots',
    'w2.d': 'Custom bots for servers and communities: tickets, moderation, automatic roles, shops and links to the services you already use.',
    'w2.a': 'Slash commands, buttons and forms', 'w2.b': 'Connected to databases, websites and game servers', 'w2.c': 'Logs and panels for your staff',
    'w3.t': 'Websites and web panels',
    'w3.d': 'Fast websites and management panels: landing pages, dashboards, admin areas for orders and users. Lightweight, responsive and wired to your backend.',
    'w3.a': 'Responsive from phone to big monitor', 'w3.b': 'Admin panels with login and permissions', 'w3.c': 'Connected to existing APIs and databases',
    'w4.t': 'Minecraft plugins and mods',
    'w4.d': "Where I started and where I still work every day: modular cores, custom plugins, Fabric and Forge mods, servers that don't lag.",
    'w4.a': 'Modular cores for Paper and Velocity networks', 'w4.b': 'Complete mods with Mixin and GeckoLib', 'w4.c': 'Lag analysis and rewrites of the hot spots',
    'stack.title': 'stack', 'stack.sub': 'The tools I use every day, from the editor to the running server.',
    'st.java': 'backend &amp; plugins', 'st.kotlin': 'backend &amp; apps', 'st.ts': 'bots &amp; web', 'st.js': 'web', 'st.node': 'bots &amp; tools',
    'st.discord': 'bots', 'st.html': 'markup', 'st.css': 'styling', 'st.redis': 'cache &amp; sync', 'st.db': 'database', 'st.db2': 'local data',
    'st.lua': 'scripting', 'st.build': 'build', 'st.maven': 'build', 'st.git': 'versioning', 'st.github': 'repos &amp; CI', 'st.ops': 'VPS &amp; deploy', 'st.ide': 'editor',
    'path.title': 'journey',
    'tl.1w': 'today', 'tl.1t': 'AtlantisRP and freelance work',
    'tl.1d': 'Building for AtlantisRP, an Italian Minecraft roleplay server. Alongside it I take freelance work: backends, Discord bots, websites and custom plugins.',
    'tl.2t': 'The first mods', 'tl.2d': "I move to Fabric and Forge too: mixins, client-server packets, animated entities. First time writing code that runs on the player's computer.",
    'tl.3t': 'The first big project', 'tl.3d': 'The core of a prison server: multiple currencies, rankup and prestige. First time with MySQL and async queries, and first time performance became my problem.',
    'tl.4t': 'The first clients', 'tl.4d': 'Kits, scoreboards, commands and small systems for friends and acquaintances. This is where I learned to read logs, to talk to the people asking for work, and not to crash anything.',
    'tl.5t': 'The first lines of code', 'tl.5d': 'Guided by a guy and lots of YouTube videos. The first finished program was a plugin that replaced Essentials: /gmc, /gms, /fly, /heal.',
    'contact.title': 'contact',
    'contact.big': 'Got a project in mind?<br><span class="red">Let\'s talk.</span>',
    'contact.sub': 'Tell me what you need, rough timing and budget. I usually reply the same day.',
    'contact.copy': 'copy',
    'mods.title': 'my mods',
    'mods.sub': 'The ones I made public, free to download. New releases are announced on the <a href="https://t.me/manuproject" target="_blank" rel="noopener">Telegram channel</a>.',
    'foot.privacy': 'privacy', 'foot.cookie': 'cookie preferences',
    'foot': 'handwritten, three.js for the 3D', 'foot.top': 'back to top ↑'
  };

  const UI = {
    it: {
      roles: ['Software Developer', 'Backend Java & Kotlin', 'Bot Discord', 'Siti e pannelli web', 'Plugin e mod Minecraft'],
      steps: { boot: 'avvio', fonts: 'caricamento font', page: 'caricamento pagina', three: 'caricamento three.js', scene: 'assemblaggio scena 3D', done: 'pronto' }
    },
    en: {
      roles: ['Software Developer', 'Java & Kotlin backends', 'Discord bots', 'Websites & panels', 'Minecraft plugins & mods'],
      steps: { boot: 'booting', fonts: 'loading fonts', page: 'loading page', three: 'loading three.js', scene: 'assembling 3D scene', done: 'ready' }
    }
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const store = {
    get: (k, s = localStorage) => { try { return s.getItem(k); } catch { return null; } },
    set: (k, v, s = localStorage) => { try { s.setItem(k, v); } catch {} }
  };

  const IT = {};
  $$('[data-i18n]').forEach(el => { IT[el.dataset.i18n] = el.innerHTML; });

  let lang = store.get('lang') || (navigator.language || 'it').slice(0, 2);
  if (lang !== 'en') lang = 'it';

  function setLang(l) {
    lang = l;
    root.lang = l;
    $$('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      const v = l === 'en' ? EN[k] : IT[k];
      if (v != null) el.innerHTML = v;
    });
    $$('.lang span').forEach(s => s.classList.toggle('on', s.dataset.l === l));
    store.set('lang', l);
    showStep();
    restartTyping();
    runTerminal();
    dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }

  const P = '<span class="c-red">$</span> ';
  const kv = (k, v) => `<span class="c-key">${k}:</span> ${v}`;
  const SCRIPTS = l => {
    const it = l !== 'en';
    return [
      [
        { c: 'whoami' },
        { o: '<span class="c-dim">emanuele <span class="c-red">aka</span> mqnuu</span>' },
        { c: 'cat profile.yml' },
        { o: kv('role', 'software developer') },
        { o: kv('main', 'Java · Kotlin · TypeScript') },
        { o: kv('does', 'backend · bot · web · minecraft') },
        { o: kv('based', it ? 'Italia' : 'Italy') }
      ],
      [
        { c: './gradlew build' },
        { o: '<span class="c-dim">&gt; Task :compileKotlin</span>', d: 520 },
        { o: '<span class="c-dim">&gt; Task :test</span>', d: 680 },
        { o: '<span class="c-ok">BUILD SUCCESSFUL</span> <span class="c-dim">in 6s</span>', d: 420 },
        { c: 'scp build/libs/api.jar vps:services/' },
        { o: '<span class="c-dim">api.jar</span>  <span class="bar" style="--w:100%"></span> 100%', d: 300, bar: true },
        { o: `<span class="c-ok">✓</span> ${it ? 'deploy fatto, zero downtime' : 'deployed, zero downtime'}`, d: 450 }
      ],
      [
        { c: 'npm run start' },
        { o: `<span class="c-dim">› ${it ? 'connessione al gateway…' : 'connecting to gateway…'}</span>`, d: 400 },
        { o: kv('slash', it ? '24 comandi registrati' : '24 commands registered'), d: 500 },
        { o: kv('db', it ? 'connesso · 3 ms' : 'connected · 3 ms'), d: 300 },
        { o: `<span class="c-ok">✓</span> ${it ? 'bot online in' : 'bot online in'} 1.2s`, d: 600 }
      ]
    ];
  };

  let termRun = 0;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function runTerminal() {
    const box = $('#term');
    if (!box) return;
    const id = ++termRun;
    const scripts = SCRIPTS(lang);
    const line = html => { const p = document.createElement('p'); p.innerHTML = html; box.appendChild(p); return p; };
    const prompt = () => line(P + '<span class="t"></span><span class="blink">▍</span>');
    if (reduce) {
      box.innerHTML = '';
      scripts[0].forEach(s => line(s.c ? P + s.c : s.o));
      prompt();
      return;
    }
    for (let n = 0; ; n = (n + 1) % scripts.length) {
      box.innerHTML = '';
      let cur = prompt();
      await sleep(n === 0 ? 500 : 700);
      for (const s of scripts[n]) {
        if (id !== termRun) return;
        if (s.c) {
          if (!cur) { cur = prompt(); await sleep(350); }
          const t = $('.t', cur);
          for (const ch of s.c) {
            if (id !== termRun) return;
            t.textContent += ch;
            await sleep(38 + Math.random() * 70);
          }
          await sleep(260);
          $('.blink', cur).remove();
          cur = null;
        } else {
          await sleep(s.d || 110);
          if (id !== termRun) return;
          const p = line(s.o);
          p.classList.add('in');
          if (s.bar) requestAnimationFrame(() => p.classList.add('go'));
        }
      }
      prompt();
      await sleep(3800);
      if (id !== termRun) return;
    }
  }

  function countUp(el) {
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = end + suf; return; }
    const t0 = performance.now(), dur = 1400;
    const f = now => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + suf;
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  let typeTimer = null;
  function restartTyping() {
    const el = $('.typed');
    clearTimeout(typeTimer);
    const words = UI[lang].roles;
    if (reduce) { el.textContent = words[0]; return; }
    let w = 0, i = words[0].length, del = false;
    el.textContent = words[0];
    const tick = () => {
      const word = words[w];
      i += del ? -1 : 1;
      el.textContent = word.slice(0, i);
      let d = del ? 35 : 75;
      if (!del && i === word.length) { del = true; d = 1800; }
      else if (del && i === 0) { del = false; w = (w + 1) % words.length; d = 350; }
      typeTimer = setTimeout(tick, d);
    };
    del = true;
    typeTimer = setTimeout(tick, 2600);
  }

  $$('.svc').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`);
    c.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  $('.lang').addEventListener('click', () => setLang(lang === 'it' ? 'en' : 'it'));

  const nav = $('.nav');
  const links = $('.nav-links');
  const burger = $('.burger');
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }));

  const GLYPHS = 'abcdefghijklmnopqrstuvwxyz/{}[]=+*#$_';
  function scramble(el) {
    if (reduce || el.dataset.busy) return;
    const final = el.textContent;
    el.dataset.busy = '1';
    const t0 = performance.now(), dur = 650;
    const f = now => {
      const k = Math.min(1, (now - t0) / dur);
      const shown = Math.floor(final.length * k);
      if (k < 1) {
        const rest = [...final.slice(shown)].map(c => c === ' ' ? ' ' : GLYPHS[Math.random() * GLYPHS.length | 0]).join('');
        el.innerHTML = final.slice(0, shown) + `<span class="scramble">${rest}</span>`;
        requestAnimationFrame(f);
      } else {
        el.textContent = final;
        delete el.dataset.busy;
      }
    };
    requestAnimationFrame(f);
  }

  const term = $('.term');
  if (term && !reduce && matchMedia('(hover: hover)').matches) {
    term.addEventListener('pointermove', e => {
      const r = term.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      term.classList.add('tilt');
      term.style.transform = `perspective(1000px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
    });
    term.addEventListener('pointerleave', () => { term.classList.remove('tilt'); term.style.transform = ''; });
  }

  function observers() {
    if (!('IntersectionObserver' in window)) return;
    const counters = $$('[data-count]');
    counters.forEach(c => { c.textContent = '0' + (c.dataset.suffix || ''); });
    const co = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); }
    }), { threshold: .6 });
    counters.forEach(c => co.observe(c));

    const so = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { scramble(e.target); so.unobserve(e.target); }
    }), { threshold: 1 });
    $$('.sec-head h2').forEach(h => so.observe(h));

    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) $$('a', links).forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => spy.observe(s));

    if (!reduce) {
      const rev = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rev.unobserve(en.target); } });
      }, { threshold: .1 });
      $$('.sec-head, .sec-sub, .about, .stack, .svc, .timeline li, .contact').forEach(el => { el.classList.add('reveal'); rev.observe(el); });
    }
  }

  // parallax: elements drift at their own speed relative to the scroll
  const heroText = $('.hero-text');
  const layers = $$('[data-speed]').map(el => ({ el, s: +el.dataset.speed * (mobile ? .5 : 1), y: 0 }));
  let ticking = false;
  function parallax() {
    ticking = false;
    const vh = innerHeight, sy = scrollY;
    nav.classList.toggle('scrolled', sy > 12);
    if (reduce) return;
    for (const l of layers) {
      const r = l.el.getBoundingClientRect();
      const center = r.top + r.height / 2 - l.y;
      if (center < -vh || center > vh * 2) continue;
      l.y = l.el === heroText ? sy * l.s : Math.max(-48, Math.min(48, (vh / 2 - center) * l.s));
      l.el.style.translate = `0 ${l.y.toFixed(1)}px`;
    }
    if (heroText) heroText.style.opacity = Math.max(0, 1 - sy / (vh * .75)).toFixed(3);
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  parallax();

  // loader: progress follows real work, and the 3D scene assembles while it runs
  const loader = $('#loader');
  const numEl = $('#ld-num'), barEl = $('#ld-bar'), stepEl = $('#ld-step');
  const WEIGHTS = { boot: 8, fonts: 12, page: 15, three: 30, scene: 35 };
  const ORDER = ['fonts', 'page', 'three', 'scene'];
  const done = { boot: true };
  let shown = 0, finished = false, sceneApi = null;
  const seen = store.get('seen', sessionStorage);
  const t0 = performance.now();
  const MIN = reduce ? 200 : seen ? 1100 : 2800;

  function showStep() {
    if (!stepEl) return;
    let acc = WEIGHTS.boot, next = 'done';
    if (!finished) for (const k of ORDER) { acc += WEIGHTS[k]; if (shown < acc - .5) { next = k; break; } }
    stepEl.textContent = UI[lang].steps[next];
  }
  const mark = k => { done[k] = true; };
  const target = () => Object.keys(done).reduce((s, k) => s + (WEIGHTS[k] || 0), 0);

  function finish() {
    finished = true;
    showStep();
    store.set('seen', '1', sessionStorage);
    sceneApi?.setProgress(1);
    sceneApi?.reveal();
    loader.classList.add('leaving');
    setTimeout(() => {
      root.classList.remove('loading');
      sceneApi?.relayout();
      observers();
      onScroll();
    }, sceneApi && !reduce ? 650 : 0);
    setTimeout(() => loader.classList.remove('leaving'), reduce ? 0 : 1400);
  }

  function tickLoader(now) {
    if (finished) return;
    const goal = target();
    const elapsed = now - t0;
    if (reduce) shown = goal;
    else shown = Math.min(goal, (elapsed / MIN) * 100, shown + (goal - shown) * .06 + .35);
    const p = Math.floor(shown);
    if (numEl.textContent !== String(p)) { numEl.textContent = p; showStep(); }
    barEl.style.setProperty('--p', (shown / 100).toFixed(4));
    sceneApi?.setProgress(shown / 100);
    if (goal >= 100 && shown >= 99.5) { numEl.textContent = 100; finish(); return; }
    requestAnimationFrame(tickLoader);
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => mark('fonts'), () => mark('fonts'));
  else mark('fonts');
  if (document.readyState === 'complete') mark('page');
  else addEventListener('load', () => mark('page'), { once: true });

  const SECTIONS = mobile ? [
    { sel: '.hero', x: 0, y: .27, s: .4, e: 1 },
    { sel: '#about', x: .44, y: .36, s: .16, e: .3 },
    { sel: '#now', x: -.44, y: .36, s: .16, e: .3 },
    { sel: '#work', x: .44, y: .36, s: .16, e: .3 },
    { sel: '#mods', x: -.44, y: .36, s: .16, e: .3 },
    { sel: '#stack', x: .44, y: .36, s: .16, e: .3 },
    { sel: '#path', x: -.44, y: .36, s: .16, e: .3 },
    { sel: '#contact', x: 0, y: .3, s: .22, e: .45 }
  ] : [
    { sel: '.hero', x: .2, y: 0, s: .7, e: 1 },
    { sel: '#about', x: .3, y: .04, s: .55, e: .55 },
    { sel: '#now', x: .2, y: 0, s: .8, e: .6 },
    { sel: '#work', x: 0, y: 0, s: .85, e: .45 },
    { sel: '#mods', x: .36, y: 0, s: .5, e: .5 },
    { sel: '#stack', x: .32, y: .06, s: .5, e: .55 },
    { sel: '#path', x: .35, y: 0, s: .45, e: .6 },
    { sel: '#contact', x: .27, y: .04, s: .55, e: .8 }
  ];

  const canvas = $('#gl');
  (async () => {
    try {
      const { createScene } = await import('./scene.js?v=16');
      mark('three');
      sceneApi = createScene(canvas, { reduce, mobile, stage: $('.hero-stage'), anchors: SECTIONS });
      await sceneApi.ready;
    } catch (err) {
      sceneApi = null;
      root.classList.add('no-gl');
      console.warn('3D scene unavailable:', err);
    }
  })().finally(() => { mark('three'); mark('scene'); });

  setTimeout(() => { ORDER.forEach(k => { done[k] = true; }); }, 9000);

  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const label = $('.arrow', b);
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch { return; }
    label.textContent = lang === 'en' ? 'copied ✓' : 'copiato ✓';
    label.classList.add('done');
    setTimeout(() => { label.textContent = lang === 'en' ? EN['contact.copy'] : IT['contact.copy']; label.classList.remove('done'); }, 1600);
  }));

  const nowBox = $('.now-video');
  if (nowBox) {
    const vid = $('video', nowBox);
    const start = () => { nowBox.classList.add('playing'); vid.controls = true; vid.play().catch(() => {}); };
    $('.now-play', nowBox).addEventListener('click', start);
    vid.addEventListener('play', () => nowBox.classList.add('playing'));
    vid.addEventListener('ended', () => nowBox.classList.remove('playing'));
  }

  // Natale: l'invito compare dal 1 dicembre al 6 gennaio, oppure sempre con #natale
  const xmasBtn = $('#xmas-open');
  const today = new Date();
  const season = today.getMonth() === 11 || (today.getMonth() === 0 && today.getDate() <= 6);
  if (xmasBtn && (season || location.hash === '#natale')) {
    const load = () => import('./christmas.js?v=3');
    const song = new Audio();
    song.preload = 'none';
    song.src = 'audio/natale.mp3?v=1';
    let busy = false;
    xmasBtn.hidden = false;
    xmasBtn.addEventListener('pointerenter', () => { load().catch(() => {}); song.preload = 'auto'; }, { once: true });
    xmasBtn.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      $('.now-video video')?.pause();
      // play() va chiamato subito, dentro il clic, altrimenti il browser blocca l'audio
      song.currentTime = 0;
      song.play().catch(() => {});
      try {
        const { openChristmas } = await load();
        sceneApi?.pause();
        root.classList.add('xmas-on');
        openChristmas({ audio: song, lang, reduce, onClose() {
          root.classList.remove('xmas-on');
          sceneApi?.resume();
          busy = false;
          xmasBtn.focus({ preventScroll: true });
        } });
      } catch (err) {
        song.pause();
        busy = false;
        console.warn('Christmas scene unavailable:', err);
      }
    });
  }

  $('#year').textContent = new Date().getFullYear();
  setLang(lang);
  requestAnimationFrame(tickLoader);
})();
