(() => {
  'use strict';

  const API = 'https://mqnuu.66-118-245-25.sslip.io';
  const TELEGRAM = 'https://t.me/manuproject';
  const T = {
    it: {
      load: 'Carico le mod…', none: 'Ancora nessuna mod qui. Intanto le trovi sul ', fail: 'L’elenco delle mod non risponde in questo momento. Le trovi anche sul ', tg: 'canale Telegram',
      get: 'scarica', on: 'vai a', more: 'dettagli e versioni', dl: n => n === 1 ? '1 download' : `${n} download`,
      h: 'Posso riconoscerti se torni?', p: 'Conto le visite in forma anonima. Se accetti, salvo nel tuo browser un codice casuale per capire quante persone tornano. Niente pubblicità, niente dati a terzi. ',
      link: 'Informativa privacy', yes: 'Accetta', no: 'Rifiuta', x: 'Chiudi senza accettare', nocount: 'Fatto: le visite da questo browser non vengono più contate.'
    },
    en: {
      load: 'Loading mods…', none: 'No mods here yet. Meanwhile you can find them on the ', fail: 'The mod list is not responding right now. You can also find them on the ', tg: 'Telegram channel',
      get: 'download', on: 'open on', more: 'details and versions', dl: n => n === 1 ? '1 download' : `${n} downloads`,
      h: 'Can I recognise you if you return?', p: 'I count visits anonymously. If you accept, I store a random code in your browser to see how many people come back. No ads, no data shared with third parties. ',
      link: 'Privacy notice', yes: 'Accept', no: 'Decline', x: 'Close without accepting', nocount: 'Done: visits from this browser are no longer counted.'
    }
  };
  const lang = () => document.documentElement.lang === 'en' ? 'en' : 'it';
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
    del: k => { try { localStorage.removeItem(k); } catch {} }
  };
  // i testi delle mod arrivano dal server: si scrivono sempre come testo, mai come HTML
  function el(tag, cls, text, attrs) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  const safe = u => typeof u === 'string' && u.startsWith(API + '/') ? u : null;

  /* elenco mod */
  const box = document.getElementById('mods-list');
  let mods = null, failed = false;
  const size = b => b < 1048576 ? `${Math.ceil(b / 1024)} KB` : `${(b / 1048576).toLocaleString(lang(), { maximumFractionDigits: 1 })} MB`;

  function getLink(f, cls, mc) {
    const t = T[lang()], ext = !!f.host;
    return el('a', cls, ext ? `${t.on} ${f.host.replace(/\.com$/, '')} ↗` : mc ? `${t.get} ${f.mc}` : t.get, { href: safe(f.url) || '#mods', rel: 'noopener', ...(ext ? { target: '_blank' } : {}) });
  }
  function render() {
    if (!box) return;
    const t = T[lang()], l = lang();
    if (!mods || !mods.length) {
      const p = el('p', 'mods-msg', failed ? t.fail : mods ? t.none : t.load);
      if (failed || mods) p.append(el('a', '', t.tg, { href: TELEGRAM, target: '_blank', rel: 'noopener' }), '.');
      box.replaceChildren(p);
      return;
    }
    const opened = new Set([...box.querySelectorAll('details[open]')].map(d => d.dataset.slug));
    box.replaceChildren(...mods.map(m => {
      const row = el('article', 'mod'), top = m.files[0], icon = safe(m.icon);
      row.append(icon ? el('img', 'mod-icon', null, { src: icon, alt: '', width: 72, height: 72, loading: 'lazy' }) : el('span', 'mod-icon', m.name[0], { 'aria-hidden': 'true' }));
      const main = el('div');
      const count = m.downloads > 0 ? ` · ${t.dl(m.downloads)}` : '';
      main.append(el('h3', '', m.name), el('p', 'mod-sum', m.summary[l]), el('p', 'mod-meta', `${m.kind} · ${[...new Set(m.files.map(f => f.loader))].join(', ')} · Minecraft ${[...new Set(m.files.filter(f => f.version === top.version).map(f => f.mc))].join(', ')}${count}`));
      const get = el('div', 'mod-get');
      // stessa versione per piu' Minecraft: un pulsante ciascuna, cosi' nessuno prende il file sbagliato
      const latest = m.files.filter(f => f.version === top.version).slice(0, 4);
      latest.forEach((f, i) => {
        const a = getLink(f, i ? 'btn btn-line' : 'btn btn-red', latest.length > 1);
        a.setAttribute('aria-label', `${a.textContent.replace(' ↗', '')}: ${m.name} ${f.version}, Minecraft ${f.mc}`);
        get.append(a);
      });
      get.append(el('small', '', `v${top.version}${top.size ? ' · ' + size(top.size) : ''}`));
      const d = el('details', '', null, { 'data-slug': m.slug }), ul = el('ul', 'mod-files');
      d.open = opened.has(m.slug);
      d.append(el('summary', '', t.more));
      if (m.body[l]) d.append(el('p', 'mod-body', m.body[l]));
      for (const f of m.files) {
        const li = el('li'); li.append(el('b', '', f.version), el('span', '', `${f.loader} · Minecraft ${f.mc} · ${new Date(f.date).toLocaleDateString(l, { day: 'numeric', month: 'short', year: 'numeric' })}`), getLink(f, ''));
        if (f.notes[l]) li.append(el('p', '', f.notes[l]));
        if (f.sha256) li.append(el('code', '', 'sha256 ' + f.sha256));
        ul.append(li);
      }
      d.append(ul);
      row.append(main, get, d);
      return row;
    }));
  }
  if (box) {
    render();
    const stop = new AbortController(); setTimeout(() => stop.abort(), 12000);
    fetch(API + '/api/mods', { signal: stop.signal }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => { mods = d.mods; }, () => { failed = true; }).then(render);
  }

  /* consenso e visite */
  const HALF_YEAR = 180 * 864e5;
  function choice() {
    try { const c = JSON.parse(store.get('consent')); if (c && Date.now() - c.t < HALF_YEAR) return c.ok; } catch {}
    store.del('rid');
    return null;
  }
  function send(path, body) { return fetch(API + path, { method: 'POST', body: JSON.stringify(body), keepalive: true, referrerPolicy: 'no-referrer' }).catch(() => {}); }
  function hit() {
    if (store.get('nocount')) return;
    let ref = '';
    try { const u = new URL(document.referrer); if (u.hostname !== location.hostname) ref = u.hostname; } catch {}
    send('/api/hit', { ref, lang: lang(), rid: choice() ? store.get('rid') : null });
  }
  function decide(ok) {
    const old = store.get('rid');
    store.set('consent', JSON.stringify({ ok, t: Date.now() }));
    if (ok) {
      if (!old) store.set('rid', [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''));
      hit();
    } else if (old) { store.del('rid'); send('/api/forget', { rid: old }); }
    close();
  }
  let bar = null;
  const close = () => { bar?.remove(); bar = null; };
  function ask(focus) {
    close();
    const t = T[lang()], p = el('p', '', t.p), row = el('div', 'consent-row');
    bar = el('section', 'consent', null, { 'aria-labelledby': 'consent-h' });
    p.append(el('a', '', t.link, { href: 'privacy.html' }));
    const btn = (cls, text, ok, label) => { const b = el('button', cls, text, { type: 'button', ...(label ? { 'aria-label': label } : {}) }); b.addEventListener('click', () => decide(ok)); return b; };
    row.append(btn('', t.no, false), btn('', t.yes, true));
    bar.append(el('h2', '', t.h, { id: 'consent-h' }), p, row, btn('consent-x', '×', false, t.x));
    document.body.append(bar);
    if (focus) row.firstChild.focus();
  }
  addEventListener('langchange', () => { render(); if (bar) ask(); });
  document.getElementById('cookie-prefs')?.addEventListener('click', () => ask(true));

  if (location.hash === '#nocount') {
    store.set('nocount', '1');
    history.replaceState(null, '', location.pathname);
    setTimeout(() => alert(T[lang()].nocount), 300);
  }
  if (choice() === null) ask();
  if (document.visibilityState === 'visible') hit();
  else document.addEventListener('visibilitychange', function f() { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', f); hit(); } });
})();
