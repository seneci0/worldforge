(() => {
  'use strict';
  const { $, $$, esc, num, money, cur, reduce } = WF;
  const L = window.I18N, t = L.t;

  const UNITS = ELITE.units.map(u => ({ ...u, price: { ...u.price } }));
  const BUNDLE = { id: 'e_all', price: { ...ELITE.bundle } };
  let PACKS = CONFIG.store.packages.map(p => ({ ...p, price: { ...p.price } }));
  let buying = null;
  let pendingProduct = null;

  const lang = () => L.lang;
  const owned = () => new Set((WF.session && WF.session.user && WF.session.user.owned) || []);
  const hasAll = o => UNITS.every(u => o.has(u.id));
  const pct = (a, b) => Math.round((a / Math.max(1, b) - 1) * 100);
  const ago = ts => {
    const s = Math.max(0, Date.now() / 1000 - ts);
    if (s < 60) return t('ago.now');
    if (s < 3600) return t('ago.min', { n: Math.floor(s / 60) });
    if (s < 86400) return t('ago.h', { n: Math.floor(s / 3600) });
    return t('ago.d', { n: Math.floor(s / 86400) });
  };
  const sum = c => UNITS.reduce((s, u) => s + Number(u.price[c]), 0);

  function productName(id) {
    const u = UNITS.find(x => x.id === id);
    if (u) return u.full[lang()];
    if (id === BUNDLE.id) return t('el.bundle');
    const p = PACKS.find(x => x.id === id);
    return p ? p.name[lang()] || p.name.en : id;
  }

  const banner = $('#storeBanner'), acctEl = $('#acct'), recentEl = $('#recent'), packsEl = $('#packs'), gridEl = $('#eliteGrid');

  function renderBanner() {
    const note = WF.modeNote();
    banner.hidden = !note;
    banner.textContent = note;
    banner.className = 'store-banner ' + WF.mode;
  }

  function renderAccount() {
    const u = WF.session && WF.session.user;
    acctEl.classList.toggle('in', !!u);
    if (u) {
      const known = u.gameGold !== null && u.gameGold !== undefined;
      acctEl.innerHTML = `
        <span class="acct-av">${esc(u.name.charAt(0).toUpperCase())}</span>
        <div class="acct-t"><b>${t('acct.in.t', { name: esc(u.name) })}</b>
          <span>${known && u.gameSyncAt ? t('acct.sync', { gold: num(u.gameGold), ago: ago(u.gameSyncAt) }) : t('acct.nosync')}</span></div>
        <div class="acct-act">
          ${u.pending ? `<span class="acct-pend"><i></i>${t('acct.pending', { gold: num(u.pending) })}</span>` : ''}
          ${known ? `<span class="acct-bal"><svg class="i16"><use href="#i-coin"/></svg>${num(u.gameGold)}</span>` : ''}
          <button class="btn btn-ghost btn-sm" type="button" data-act="logout">${t('acct.logout')}</button>
        </div>`;
    } else {
      acctEl.innerHTML = `
        <span class="acct-av"><svg><use href="#i-user"/></svg></span>
        <div class="acct-t"><b>${t('acct.out.t')}</b><span>${t('acct.out.s')}</span></div>
        <div class="acct-act"><button class="btn btn-gold btn-sm" type="button" data-act="login" ${WF.mode === 'checking' ? 'disabled' : ''}>${t('acct.login')}</button></div>`;
    }
    const list = (u && u.purchases) || [];
    recentEl.hidden = !list.length;
    recentEl.innerHTML = list.length ? `<h4>${t('rec.h')}</h4>` + list.slice(0, 4).map(p => {
      const st = p.status === 'refunded' ? ['ref', t('rec.refunded')] : p.deliveredAt ? ['ok', t('rec.delivered')] : ['wait', t('rec.waiting')];
      const what = p.gold ? `<svg class="i14"><use href="#i-coin"/></svg>${num(p.gold)}` : t('el.kind');
      return `<div class="rec-r"><span class="rec-n">${esc(productName(p.package))}</span><span class="rec-g">${what}</span>
        <span class="rec-p">${money(p.amount, p.currency)}</span><span class="rec-d">${p.paidAt ? new Date(p.paidAt * 1000).toLocaleDateString(WF.loc()) : ''}</span>
        <span class="rec-s ${st[0]}">${st[0] === 'ok' ? '<svg class="i14"><use href="#i-check"/></svg>' : '<i></i>'}${st[1]}</span></div>`;
    }).join('') : '';
  }

  const chip = (label, a, b) => {
    const p = pct(a, b);
    return `<span class="chip"><small>${label}</small><b>${a}</b>${p > 0 ? `<em>+${p}%</em>` : ''}</span>`;
  };

  function renderElite() {
    const c = cur(), l = lang(), own = owned(), off = WF.isDown();
    const cards = UNITS.map(u => {
      const mine = own.has(u.id);
      return `
        <article class="el-card${mine ? ' own' : ''}">
          <button class="el-open" type="button" data-unit="${u.id}" aria-label="${esc(u.full[l])}">
            <span class="el-img"><img src="${u.img}" alt="" loading="lazy" width="1100" height="760"></span>
            ${mine ? `<span class="el-own"><svg class="i14"><use href="#i-check"/></svg>${t('el.owned')}</span>` : ''}
          </button>
          <div class="el-body">
            <small class="el-cls">${esc(u.cls[l])}</small>
            <h4>${esc(u.name[l])}</h4>
            <p>${esc(u.hl[l])}</p>
            <div class="chips">${chip(t('st.atk'), u.atk, u.vs.atk)}${chip(t('st.def'), u.df, u.vs.df)}${chip(t('st.hp'), u.hp, u.vs.hp)}</div>
            <div class="el-foot">
              <b class="el-price">${mine ? t('el.owned') : money(u.price[c], c)}</b>
              <span class="el-btns">
                <button class="btn btn-ghost btn-sm" type="button" data-unit="${u.id}">${t('el.details')}</button>
                ${mine ? '' : `<button class="btn btn-gold btn-sm" type="button" data-buy="${u.id}" ${off ? 'disabled' : ''}>${t('el.buy')}</button>`}
              </span>
            </div>
          </div>
        </article>`;
    }).join('');
    const all = hasAll(own), total = sum(c), price = Number(BUNDLE.price[c]);
    const bundle = `
      <article class="el-card el-bundle${all ? ' own' : ''}">
        <div class="el-thumbs">${UNITS.map(u => `<img src="${u.img}" alt="${esc(u.name[l])}" loading="lazy" width="1100" height="760">`).join('')}</div>
        <div class="el-body">
          <small class="el-cls">${t('el.bundleTag')}</small>
          <h4>${t('el.bundle')}</h4>
          <p>${t('el.bundleH')}</p>
          <div class="el-save"><s>${money(total, c)}</s><span>${t('el.save', { n: Math.round((1 - price / total) * 100) })}</span></div>
          <div class="el-foot">
            <b class="el-price">${all ? t('el.owned') : money(price, c)}</b>
            <span class="el-btns">${all ? '' : `<button class="btn btn-gold btn-sm" type="button" data-buy="${BUNDLE.id}" ${off ? 'disabled' : ''}>${t('el.buy')}</button>`}</span>
          </div>
        </div>
      </article>`;
    gridEl.innerHTML = cards + bundle;
  }

  function renderPacks() {
    const c = cur(), off = WF.isDown();
    packsEl.innerHTML = PACKS.map((p, i) => {
      const total = p.gold + p.bonus, price = p.price[c];
      const coins = Array.from({ length: Math.min(5, i + 1) }, () => '<svg><use href="#i-coin"/></svg>').join('');
      const tag = p.feat ? t('pack.rec') : p.best ? t('pack.best') : '';
      return `
        <article class="pack${p.feat ? ' feat' : ''}">
          ${tag ? `<span class="pack-badge${p.feat ? '' : ' alt'}">${tag}</span>` : ''}
          <div class="pack-n">${esc(p.name[lang()] || p.name.en)}</div>
          <div class="pack-coins" aria-hidden="true">${coins}</div>
          <div class="pack-g">${num(total)}<small>${t('gold')}</small></div>
          <div class="pack-b">${p.bonus ? `<em>${t('pack.bonus', { n: num(p.bonus) })}</em>${num(p.gold)} + ${num(p.bonus)}` : t('pack.base')}</div>
          <div class="pack-p"><b>${money(price, c)}</b><span>${t('pack.per', { price: money(price / total * 100, c, true) })}</span></div>
          <button class="btn ${p.feat ? 'btn-gold' : 'btn-ghost'} btn-sm btn-block" type="button" data-buy="${esc(p.id)}" ${off ? 'disabled' : ''}>${t('pack.buy')}</button>
        </article>`;
    }).join('');
  }

  const unitDlg = $('#unitDlg'), unitBody = $('#unitBody');
  const bar = (label, a, b, unit) => {
    const mx = Math.max(a, b) * 1.08, p = pct(a, b);
    return `<div class="bar-r"><span>${label}</span><div class="bar-t"><i class="g" style="width:${Math.min(100, a / mx * 100)}%"></i><i class="r" style="width:${Math.min(100, b / mx * 100)}%"></i></div><b>${a}${unit || ''}</b><em>${p > 0 ? '+' + p + '%' : ''}</em></div>`;
  };

  function openUnit(id) {
    const u = UNITS.find(x => x.id === id);
    if (!u) return;
    const l = lang(), c = cur(), mine = owned().has(id);
    const cost = Object.entries(u.train.cost).map(([k, v]) => `<span class="cost"><small>${t('r.' + k)}</small><b>${v}</b></span>`).join('');
    unitBody.innerHTML = `
      <button class="modal-x ud-x" type="button" data-close aria-label="${t('close')}">×</button>
      <div class="ud">
        <div class="ud-img"><img src="${u.img}" alt="${esc(u.full[l])}"><span class="ud-tag">${esc(u.cls[l])}</span></div>
        <div class="ud-info">
          <h3>${esc(u.full[l])}</h3>
          <p class="ud-role">${esc(u.role[l])}</p>
          <p class="ud-desc">${esc(u.desc[l])}</p>
          <div class="ud-cmp">
            <div class="ud-leg"><span><i class="g"></i>${esc(u.name[l])}</span><span><i class="r"></i>${t('el.best', { name: esc(u.vs.name[l]) })}</span></div>
            ${bar(t('st.atk'), u.atk, u.vs.atk)}${bar(t('st.def'), u.df, u.vs.df)}${bar(t('st.hp'), u.hp, u.vs.hp)}${u.rng ? bar(t('st.rng'), u.rng, u.vs.rng, ' km') : ''}
          </div>
          <div class="ud-train">
            <b>${t('el.train')}</b>
            <span>${t('el.trained', { bld: esc(u.train.bld[l]), days: u.train.days })}</span>
            <div class="costs"><small>${t('el.cost')}</small>${cost}</div>
          </div>
          <p class="ud-tip">${esc(u.tip[l])}</p>
          <div class="ud-buy">
            ${mine ? `<span class="ud-own"><svg class="i16"><use href="#i-check"/></svg>${t('el.unlockedNote')}</span>`
              : `<div class="ud-price"><small>${t('el.once')}</small><b>${money(u.price[c], c)}</b></div><button class="btn btn-gold" type="button" data-buy="${u.id}" ${WF.isDown() ? 'disabled' : ''}>${t('el.buy')}</button>`}
          </div>
        </div>
      </div>`;
    WF.openDlg(unitDlg);
  }

  const buyDlg = $('#buyDlg'), buyForm = $('#buyForm');

  function describe(id) {
    const c = cur(), l = lang();
    const u = UNITS.find(x => x.id === id);
    if (u) return { name: u.full[l], type: t('buy.kindUnit'), price: u.price[c], unit: true };
    if (id === BUNDLE.id) return { name: t('el.bundle'), type: t('buy.kindBundle'), price: BUNDLE.price[c], unit: true };
    const p = PACKS.find(x => x.id === id);
    if (!p) return null;
    return { name: p.name[l] || p.name.en, gold: p.gold + p.bonus, bonus: p.bonus, price: p.price[c], unit: false };
  }

  function openBuy(id) {
    const d = describe(id);
    if (!d || WF.isDown()) return;
    if (!WF.session) { pendingProduct = id; WF.openLogin(); return; }
    if (d.unit) {
      const o = owned();
      if (id === BUNDLE.id ? hasAll(o) : o.has(id)) { WF.toast(t('buy.owned')); return; }
    }
    buying = { id, ...d };
    const c = cur();
    const rows = d.unit
      ? `<div><dt>${t('buy.item')}</dt><dd>${esc(d.name)}</dd></div><div><dt>${t('buy.type')}</dt><dd>${esc(d.type)}</dd></div>`
      : `<div><dt>${t('buy.item')}</dt><dd>${esc(d.name)}</dd></div><div><dt>${t('buy.gold')}</dt><dd>${num(d.gold)}${d.bonus ? ` <span class="sum-b">(${t('buy.incl', { n: num(d.bonus) })})</span>` : ''}</dd></div>`;
    buyForm.innerHTML = `
      <div class="modal-h"><span class="buy-coin"><svg><use href="#i-coin"/></svg></span><button class="modal-x" type="button" data-close aria-label="${t('close')}">×</button></div>
      <h3>${t('buy.h')}</h3>
      ${WF.mode === 'preview' ? `<div class="preview-note">${t('note.preview')}</div>` : ''}
      <dl class="sum">${rows}
        <div><dt>${t('buy.acct')}</dt><dd>${esc(WF.session.user.name)}</dd></div>
        <div class="total"><dt>${t('buy.total')}</dt><dd>${money(d.price, c)}</dd></div>
      </dl>
      <p class="pp-note"><span class="pp-logo"><b>Pay</b><i>Pal</i></span>${t('buy.paypal')}</p>
      <label class="check"><input type="checkbox" id="buyAgree"><span>${t('buy.agree')}</span></label>
      <p class="form-err" id="buyErr" role="alert"></p>
      <button class="btn btn-gold btn-block" type="submit" id="buyBtn">${t('buy.btn')}</button>`;
    WF.bindTerms(buyForm);
    WF.openDlg(buyDlg);
  }

  buyForm.addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('#buyErr'), btn = $('#buyBtn');
    if (!$('#buyAgree').checked) { err.textContent = t('buy.needAgree'); return; }
    btn.disabled = true; btn.textContent = t('buy.busy'); err.textContent = '';
    if (WF.mode === 'preview') {
      await new Promise(r => setTimeout(r, 600));
      const user = WF.session.user;
      if (buying.unit) user.owned = Array.from(new Set([...(user.owned || []), ...(buying.id === BUNDLE.id ? UNITS.map(u => u.id) : [buying.id])]));
      else user.gameGold = (user.gameGold || 0) + buying.gold;
      WF.setSession(WF.session);
      buyForm.innerHTML = `
        <div class="modal-h"><span></span><button class="modal-x" type="button" data-close aria-label="${t('close')}">×</button></div>
        <div class="done"><svg><use href="#i-check"/></svg><h3>${t('done.h')}</h3>
          <p>${t('done.p', { item: esc(buying.name), name: esc(user.name) })}</p>
          <button class="btn btn-gold btn-block" type="button" data-close>${t('done.btn')}</button></div>`;
      return;
    }
    try {
      const data = await WF.api('/store/checkout', { method: 'POST', body: { packageId: buying.id, currency: cur(), lang: lang() } });
      if (!data || !data.url) throw new Error('no_url');
      location.href = data.url;
    } catch (ex) {
      if (ex.status === 401) { buyDlg.close(); WF.setSession(null); pendingProduct = buying.id; WF.openLogin(); return; }
      if (ex.status === 409) { buyDlg.close(); WF.toast(t('buy.owned')); WF.refreshMe(); return; }
      err.textContent = t('buy.err');
      btn.disabled = false; btn.textContent = t('buy.btn');
    }
  });

  WF.onLogin = () => {
    if (pendingProduct) { const id = pendingProduct; pendingProduct = null; openBuy(id); }
  };

  document.addEventListener('click', e => {
    const buy = e.target.closest('[data-buy]');
    if (buy) { if (unitDlg.open) unitDlg.close(); openBuy(buy.dataset.buy); return; }
    const unit = e.target.closest('[data-unit]');
    if (unit) { openUnit(unit.dataset.unit); return; }
    const a = e.target.closest('[data-act]');
    if (a) a.dataset.act === 'login' ? WF.openLogin() : WF.logout();
  });

  const renderAll = () => { renderBanner(); renderElite(); renderPacks(); renderAccount(); };
  document.addEventListener('wf:session', () => { renderAccount(); renderElite(); });
  document.addEventListener('langchange', () => {
    renderAll();
    if (unitDlg.open) { const img = $('.ud-img img', unitDlg); const u = UNITS.find(x => img && img.getAttribute('src') === x.img); if (u) openUnit(u.id); }
    if (buyDlg.open && buying) openBuy(buying.id);
  });
  renderAll();

  WF.ready.then(async () => {
    if (WF.mode === 'live') {
      try {
        const d = await WF.api('/store/packages');
        PACKS = d.packages.map(p => ({ id: p.id, gold: p.gold, bonus: p.bonus, price: p.price, name: p.name, feat: p.feat, best: p.best }));
        d.elite.forEach(e => { const u = UNITS.find(x => x.id === e.id); if (u) u.price = e.price; });
        BUNDLE.price = d.bundle.price;
      } catch (e) { WF.mode = 'offline'; }
    }
    renderAll();
    const q = new URLSearchParams(location.search), r = q.get('purchase');
    if (r) {
      WF.toast(t(r === 'success' ? 'toast.success' : r === 'cancel' ? 'toast.cancel' : 'toast.failed'), r === 'success' ? 'ok' : r === 'cancel' ? '' : 'err');
      q.delete('purchase');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    }
  });
})();
