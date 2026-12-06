const CONFIG = {
  links: {
    discord: 'https://discord.gg/teYTWFPcFe',
    tiktok: 'https://www.tiktok.com/@worldforge.eu',
    download: 'download/Worldforge-Setup-1.0.0-r11.exe'
  },
  store: {
    api: '/api',
    packages: [
      { id: 'g1', gold: 100,  bonus: 0,   price: { EUR: '1.99',  CZK: '49.00' },   name: { en: 'Handful of Gold', cs: 'Hrst zlata' } },
      { id: 'g2', gold: 300,  bonus: 20,  price: { EUR: '4.99',  CZK: '129.00' },  name: { en: 'Pouch', cs: 'Měšec' } },
      { id: 'g3', gold: 700,  bonus: 80,  price: { EUR: '10.99', CZK: '279.00' },  name: { en: 'Chest', cs: 'Truhla' }, feat: true },
      { id: 'g4', gold: 1600, bonus: 250, price: { EUR: '23.99', CZK: '599.00' },  name: { en: 'Vault', cs: 'Sejf' } },
      { id: 'g5', gold: 3500, bonus: 700, price: { EUR: '47.99', CZK: '1199.00' }, name: { en: 'Treasure', cs: 'Poklad' }, best: true }
    ]
  }
};

(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const L = window.I18N, t = L.t;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const loc = () => (L.lang === 'cs' ? 'cs-CZ' : 'en-US');
  const cur = () => (L.lang === 'cs' ? 'CZK' : 'EUR');
  const num = n => Math.round(n).toLocaleString(loc());
  const money = (v, c = cur(), fine = false) => new Intl.NumberFormat(c === 'CZK' || L.lang === 'cs' ? 'cs-CZ' : 'en-IE', {
    style: 'currency', currency: c,
    minimumFractionDigits: c === 'CZK' && !fine ? 0 : 2, maximumFractionDigits: c === 'CZK' && !fine ? 0 : 2
  }).format(Number(v));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const API = CONFIG.store.api.replace(/\/$/, '');
  const emit = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));
  const isLocal = ['localhost', '127.0.0.1', ''].includes(location.hostname);

  const SKEY = 'wf-web-session';
  const saved = {
    get() { try { return JSON.parse(localStorage.getItem(SKEY)) || null; } catch (e) { return null; } },
    set(v) { try { v ? localStorage.setItem(SKEY, JSON.stringify(v)) : localStorage.removeItem(SKEY); } catch (e) { } }
  };

  const WF = window.WF = {
    $, $$, esc, num, money, cur, loc, reduce,
    mode: location.protocol === 'file:' ? 'preview' : 'checking',
    session: saved.get(),
    onLogin: null
  };

  WF.modeNote = () => WF.mode === 'preview' ? t('note.preview')
    : WF.mode === 'offline' ? t(isLocal ? 'banner.offlineLocal' : 'banner.offline') : '';
  WF.isDown = () => WF.mode === 'offline' || WF.mode === 'checking';

  $$('[data-link]').forEach(a => {
    const url = CONFIG.links[a.dataset.link];
    if (!url) return;
    a.href = url;
    if (a.dataset.link === 'discord') { a.target = '_blank'; a.rel = 'noopener'; }
  });

  const toastEl = $('#toast');
  let toastT;
  WF.toast = (msg, kind = '') => {
    toastEl.textContent = msg;
    toastEl.className = 'toast on ' + kind;
    clearTimeout(toastT);
    toastT = setTimeout(() => { toastEl.className = 'toast'; }, 5200);
  };
  const toast = WF.toast;

  WF.openDlg = d => { if (!d.open) { if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', ''); } };
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));

  const nav = $('#nav'), burger = $('#burger'), navLinks = $('#navLinks');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  burger.addEventListener('click', () => {
    const open = !navLinks.classList.contains('open');
    navLinks.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  navLinks.addEventListener('click', e => {
    if (e.target.closest('a')) { navLinks.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  });
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => L.apply(b.dataset.lang)));

  WF.api = async (path, opts = {}) => {
    const headers = { 'Content-Type': 'application/json' };
    if (WF.session && WF.session.token) headers.Authorization = 'Bearer ' + WF.session.token;
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), opts.timeout || 15000);
    let res;
    try {
      res = await fetch(API + path, { method: opts.method || 'GET', headers, body: opts.body ? JSON.stringify(opts.body) : undefined, signal: ctl.signal });
    } catch (e) {
      const err = new Error('network'); err.status = 0; throw err;
    } finally { clearTimeout(timer); }
    let data = null;
    try { data = await res.json(); } catch (e) { }
    if (!res.ok) { const err = new Error((data && data.error) || 'http_' + res.status); err.status = res.status; throw err; }
    return data;
  };
  const api = WF.api;

  WF.setSession = s => { WF.session = s; saved.set(s); renderNav(); emit('wf:session'); };

  let pollT;
  WF.refreshMe = async () => {
    if (WF.mode !== 'live' || !WF.session || !WF.session.token) return;
    try {
      const before = WF.session.user ? WF.session.user.pending : 0;
      const u = await api('/me');
      WF.setSession({ ...WF.session, user: u });
      if (before > 0 && u.pending < before) toast(t('toast.delivered', { gold: num(before - u.pending) }), 'ok');
      clearTimeout(pollT);
      if (u.pending > 0) pollT = setTimeout(WF.refreshMe, 10000);
    } catch (ex) {
      if (ex.status === 401) WF.setSession(null);
    }
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') WF.refreshMe(); });

  WF.logout = () => {
    if (WF.mode === 'live' && WF.session && WF.session.token) api('/auth/logout', { method: 'POST' }).catch(() => { });
    clearTimeout(pollT);
    WF.setSession(null);
    toast(t('toast.logout'));
  };

  const loginDlg = $('#loginDlg'), navAcct = $('#navAcct'), navAcctText = $('#navAcctText');

  WF.openLogin = () => {
    if (WF.mode === 'offline') { toast(WF.modeNote(), 'err'); return; }
    if (WF.mode === 'checking') return;
    $('#loginErr').innerHTML = '';
    $('#loginForm').reset();
    WF.openDlg(loginDlg);
    setTimeout(() => $('#loginForm [name=username]').focus(), 50);
  };

  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, err = $('#loginErr'), btn = $('#loginBtn');
    const username = f.username.value.trim(), password = f.password.value;
    if (!username || !password) { err.textContent = t('err.empty'); return; }
    btn.disabled = true; btn.textContent = t('login.busy'); err.textContent = '';
    try {
      if (WF.mode === 'preview') {
        if (password.length < 4) throw Object.assign(new Error('pw'), { status: -1 });
        await new Promise(r => setTimeout(r, 400));
        WF.setSession({ token: 'preview', mode: 'preview', user: { name: username, gameGold: 150, gameSyncAt: Date.now() / 1000, pending: 0, purchases: [] } });
      } else {
        const data = await api('/auth/login', { method: 'POST', body: { username, password } });
        WF.setSession({ token: data.token, mode: 'live', user: data.user });
        WF.refreshMe();
      }
      loginDlg.close();
      toast(t('toast.welcome', { name: WF.session.user.name }), 'ok');
      if (WF.onLogin) WF.onLogin();
    } catch (ex) {
      if (ex.status === 401) err.innerHTML = `${t('err.cred')}<small>${t('err.cred2')}</small>`;
      else if (ex.status === 429) err.textContent = t('err.many');
      else if (ex.status === -1) err.textContent = t('err.pw4');
      else err.textContent = t('err.net');
    } finally {
      btn.disabled = false; btn.textContent = t('login.btn');
    }
  });

  function renderNav() {
    const u = WF.session && WF.session.user;
    navAcct.classList.toggle('in', !!u);
    if (!u) { navAcctText.textContent = t('nav.login'); return; }
    const known = u.gameGold !== null && u.gameGold !== undefined;
    navAcctText.textContent = known ? `${u.name} · ${num(u.gameGold)} ${t('gold')}` : u.name;
  }
  navAcct.addEventListener('click', () => {
    if (!WF.session) { WF.openLogin(); return; }
    if (document.body.dataset.page === 'store') window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    else location.href = 'store.html';
  });

  const tDlg = $('#terms'), tBody = $('#termsBody');
  function renderTerms() {
    const T = L.TERMS[L.lang];
    tBody.innerHTML = `<p class="preview-note">${t('terms.note')}</p><p class="lead-t">${esc(T.lead)}</p>`
      + T.sec.map((s, i) => `<h4 id="t${i}">${esc(s[0])}</h4><p>${esc(s[1])}</p>`).join('');
  }
  WF.bindTerms = root => {
    $$('[data-terms]', root).forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      const i = +a.dataset.terms;
      WF.openDlg(tDlg);
      $$('h4', tBody).forEach(h => h.classList.remove('hit'));
      if (i > 0) { const h = $('#t' + i, tBody); h.classList.add('hit'); h.scrollIntoView({ block: 'start' }); } else tDlg.scrollTop = 0;
    }));
  };
  WF.bindTerms(document);
  $('#termsClose').addEventListener('click', () => tDlg.close());

  function renderModeNotes() {
    const note = WF.modeNote();
    $$('[data-mode-note]').forEach(n => { n.hidden = !note; n.textContent = note; });
  }

  document.addEventListener('langchange', () => { renderNav(); renderModeNotes(); renderTerms(); });

  L.apply(L.detect());

  WF.ready = (async () => {
    if (WF.mode !== 'preview') {
      try { await api('/health', { timeout: 5000 }); WF.mode = 'live'; } catch (e) { WF.mode = 'offline'; }
    }
    const want = WF.mode === 'preview' ? 'preview' : 'live';
    if (WF.session && WF.mode !== 'offline' && WF.session.mode !== want) { WF.session = null; saved.set(null); }
    renderNav(); renderModeNotes();
    emit('wf:mode');
    WF.refreshMe();
  })();
})();
