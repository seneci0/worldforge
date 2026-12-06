(() => {
  'use strict';
  const { $, $$, esc, money, cur, reduce } = WF;
  const L = window.I18N, t = L.t;

  const NS = 'http://www.w3.org/2000/svg';
  const css = getComputedStyle(document.documentElement);
  const ACCENT = css.getPropertyValue('--accent').trim() || '#e2b552';
  const ACCENT2 = css.getPropertyValue('--accent-2').trim() || '#f3d27a';
  const EMBER = css.getPropertyValue('--ember').trim() || '#ff7d45';
  const RIBBONS = {
    hero: [
      { p: [[-.04, .98], [.22, .98], [.36, .62], [.6, .5]], w: [.2, .09, .015], k: .9, n: 34 },
      { p: [[1.04, -.02], [.88, .02], [.78, .2], [.6, .3]], w: [.16, .07, .012], k: .8, n: 28 }
    ],
    cta: [{ p: [[-.02, 1.05], [.3, 1.0], [.5, .36], [.8, .36]], w: [.4, .16, .02], k: .8, n: 28, ember: true }]
  };
  const bez = (p, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]]; };
  const bezD = (p, t) => { const u = 1 - t; return [3 * u * u * (p[1][0] - p[0][0]) + 6 * u * t * (p[2][0] - p[1][0]) + 3 * t * t * (p[3][0] - p[2][0]), 3 * u * u * (p[1][1] - p[0][1]) + 6 * u * t * (p[2][1] - p[1][1]) + 3 * t * t * (p[3][1] - p[2][1])]; };
  const quad = (w, s) => (1 - s) * (1 - s) * w[0] + 2 * (1 - s) * s * w[1] + s * s * w[2];
  const byEl = new WeakMap();
  const resizer = new ResizeObserver(es => es.forEach(e => { const w = byEl.get(e.target); if (w) w.resize(); }));

  class Waves {
    constructor(svg, ribbons) {
      byEl.set(svg, this);
      this.svg = svg; this.ribbons = ribbons; this.t = Math.random() * 10;
      this.build(); this.resize(); resizer.observe(svg);
    }
    build() {
      this.svg.innerHTML = '';
      const defs = document.createElementNS(NS, 'defs');
      this.svg.appendChild(defs);
      this.ribbons.forEach(r => {
        const id = 'g' + Math.random().toString(36).slice(2, 8), g = document.createElementNS(NS, 'linearGradient');
        g.setAttribute('id', id); g.setAttribute('gradientUnits', 'userSpaceOnUse');
        const fadeIn = r.w[0] > r.w[2];
        const stops = fadeIn
          ? [[0, ACCENT, 0], [.4, ACCENT, .45], [.85, ACCENT2, .95], [1, ACCENT2, .5]]
          : [[0, ACCENT2, .5], [.15, ACCENT2, .95], [.6, ACCENT, .45], [1, ACCENT, 0]];
        if (r.ember) stops.splice(2, 0, [fadeIn ? .7 : .3, EMBER, .7]);
        stops.forEach(([o, c, a]) => {
          const s = document.createElementNS(NS, 'stop');
          s.setAttribute('offset', o); s.setAttribute('stop-color', c); s.setAttribute('stop-opacity', a);
          g.appendChild(s);
        });
        defs.appendChild(g);
        r._grad = g; r._paths = [];
        for (let i = 0; i < r.n; i++) {
          const p = document.createElementNS(NS, 'path');
          p.setAttribute('stroke', `url(#${id})`);
          this.svg.appendChild(p);
          r._paths.push(p);
        }
      });
    }
    resize() {
      const b = this.svg.getBoundingClientRect();
      this.W = Math.max(1, b.width); this.H = Math.max(1, b.height);
      this.svg.setAttribute('viewBox', `0 0 ${this.W} ${this.H}`);
      this.ribbons.forEach(r => {
        r._grad.setAttribute('x1', r.p[0][0] * this.W); r._grad.setAttribute('y1', r.p[0][1] * this.H);
        r._grad.setAttribute('x2', r.p[3][0] * this.W); r._grad.setAttribute('y2', r.p[3][1] * this.H);
      });
      this.draw();
    }
    draw() {
      const { W, H } = this, SEG = 56;
      this.ribbons.forEach(r => {
        const P = r.p.map(([x, y]) => [x * W, y * H]), base = [];
        for (let j = 0; j <= SEG; j++) {
          const s = j / SEG, pt = bez(P, s), d = bezD(P, s), len = Math.hypot(d[0], d[1]) || 1;
          base.push([pt[0], pt[1], -d[1] / len, d[0] / len, quad(r.w, s) * H, s]);
        }
        r._paths.forEach((path, i) => {
          const phi = (i / r.n) * Math.PI + this.t * .35;
          let d = '', depth = 0;
          for (let j = 0; j <= SEG; j++) {
            const [x, y, nx, ny, w, s] = base[j], ang = phi + s * r.k * Math.PI * 2, off = w * Math.sin(ang);
            depth += Math.cos(ang);
            d += (j ? 'L' : 'M') + (x + nx * off).toFixed(1) + ' ' + (y + ny * off).toFixed(1);
          }
          path.setAttribute('d', d);
          path.setAttribute('stroke-opacity', (.18 + .82 * Math.max(0, Math.min(1, .5 + .5 * (depth / (SEG + 1))))).toFixed(2));
        });
      });
    }
  }

  const waves = $$('svg[data-waves]')
    .map(svg => RIBBONS[svg.dataset.waves] && new Waves(svg, JSON.parse(JSON.stringify(RIBBONS[svg.dataset.waves]))))
    .filter(Boolean);
  const visible = new Set();
  const wio = new IntersectionObserver(es => es.forEach(e => {
    const w = waves.find(x => x.svg === e.target);
    if (w) e.isIntersecting ? visible.add(w) : visible.delete(w);
  }), { rootMargin: '100px' });
  waves.forEach(w => wio.observe(w.svg));

  const wm = $('#wm'), letters = $$('span', wm);
  const hero = $('.hero');
  let heroOn = true, mx = -9999, centers = [], lw = 0;
  const measure = () => {
    const r0 = wm.getBoundingClientRect();
    centers = letters.map(s => { const r = s.getBoundingClientRect(); return r.left + r.width / 2; });
    lw = Math.max(1, r0.width / letters.length);
  };
  new IntersectionObserver(es => { heroOn = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
  window.addEventListener('resize', measure);
  document.fonts && document.fonts.ready.then(measure);
  setTimeout(measure, 1400);
  hero.addEventListener('pointermove', e => { mx = e.clientX; });
  hero.addEventListener('pointerleave', () => { mx = -9999; });

  let last = 0, clock = 0;
  const lift = new Array(letters.length).fill(0);
  (function loop(ts) {
    const dt = Math.min(.1, (ts - last) / 1000 || 0);
    if (ts - last > 16) {
      last = ts;
      if (heroOn) {
        clock += dt;
        letters.forEach((s, i) => {
          const wave = Math.sin(clock * 1.5 + i * .6) * 1.6;
          const near = Math.max(0, 1 - Math.abs(mx - (centers[i] || 0)) / (lw * 2.4));
          const target = wave + near * near * 9;
          lift[i] += (target - lift[i]) * .14;
          s.style.setProperty('--lift', lift[i].toFixed(2));
          s.style.setProperty('--glow', (near * near).toFixed(2));
        });
      }
      visible.forEach(w => { w.t += dt; w.draw(); });
    }
    if (!reduce) requestAnimationFrame(loop);
  })(0);
  measure();

  const show = $('#eliteShow');
  function renderShow() {
    const c = cur(), lang = L.lang, U = ELITE.units;
    const sum = U.reduce((s, u) => s + Number(u.price[c]), 0), all = Number(ELITE.bundle[c]);
    show.innerHTML = U.map(u => `
      <a class="show-card" href="store.html#elite">
        <span class="show-img"><img src="${u.img}" alt="${esc(u.full[lang])}" loading="lazy" width="1100" height="760"></span>
        <span class="show-body"><small>${esc(u.cls[lang])}</small><b>${esc(u.name[lang])}</b><em>${esc(u.hl[lang])}</em>
        <span class="show-price">${money(u.price[c], c)}</span></span>
      </a>`).join('') + `
      <a class="show-card show-all" href="store.html#elite">
        <span class="show-body"><small>${t('el.bundleTag')}</small><b>${t('el.bundle')}</b><em>${t('el.bundleH')}</em>
        <span class="show-save">${t('el.save', { n: Math.round((1 - all / sum) * 100) })}</span>
        <span class="show-price">${money(ELITE.bundle[c], c)} <s>${money(sum, c)}</s></span></span>
      </a>`;
    reveal($$('.show-card', show));
  }

  const rio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
  }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
  function reveal(els) {
    els.forEach((el, i) => {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal');
      el.style.transitionDelay = ((i % 4) * 70) + 'ms';
      rio.observe(el);
    });
  }
  reveal($$('.sec-head, .tile, .rule, .steps li, .soc, .faq, .shot'));

  renderShow();
  document.addEventListener('langchange', renderShow);
})();
