/* Shindo Competitive — router, global event delegation, shell (header/footer/banner). */
(function () {
  const SC = window.SC, S = SC.store, U = SC.ui, P = SC.pages, A = SC.actions, t = U.t, esc = U.esc;
  const NAV = [['', 'nav.home'], ['rankings', 'nav.rankings'], ['catalog', 'nav.catalog'], ['players', 'nav.players'], ['teams', 'nav.teams'], ['challenges', 'nav.challenges'], ['matches', 'nav.matches'], ['hall-of-fame', 'nav.hof'], ['rules', 'nav.rules'], ['admin', 'nav.admin']];
  const app = SC.app = {};
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  let io = null;
  function reveal() {
    const els = document.querySelectorAll('#app [data-reveal]:not(.in)'); if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    if (!io) io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach((e) => io.observe(e));
  }
  /* Region panels: the artwork leans a few pixels toward the pointer. Off when the user asks for reduced motion. */
  function parallax() {
    const g = document.querySelector('.gate-grid'); if (!g || reduce) return;
    g.querySelectorAll('.rt').forEach((el) => {
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3)); });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); });
    });
  }

  function parse() {
    const h = location.hash.replace(/^#/, '') || '/', i = h.indexOf('?');
    const path = i < 0 ? h : h.slice(0, i), q = {}; new URLSearchParams(i < 0 ? '' : h.slice(i + 1)).forEach((v, k) => { q[k] = v; });
    return { seg: path.split('/').filter(Boolean).map(decodeURIComponent), q };
  }
  function view(r) {
    const d = S.d, [a, ...rest] = r.seg;
    switch (a) {
      case undefined: return P.home(d);
      case 'rankings': return P.rankings(d, rest);
      case 'catalog': return P.catalog(d, rest);
      case 'players': return rest[0] ? P.player(d, rest) : P.players(d);
      case 'teams': return rest[0] ? P.team(d, rest) : P.teams(d);
      case 'challenges': return rest[0] === 'new' ? P.challengeNew(d, rest, r.q) : (rest[0] && !['active', 'completed', 'all'].includes(rest[0]) ? P.challenge(d, rest) : P.challenges(d, rest));
      case 'matches': return P.matches(d, rest);
      case 'hall-of-fame': return P.hof(d);
      case 'rules': return P.rules(d);
      case 'admin': return P.admin(d, rest);
      default: return U.empty(t('notFound'), '', '<a class="btn primary" href="#/">' + esc(t('nav.home')) + '</a>');
    }
  }
  function shell() {
    const r = parse(), cur = r.seg[0] || '';
    document.documentElement.lang = S.lang();
    document.getElementById('nav').innerHTML = NAV.map((n) => '<a href="#/' + n[0] + '"' + (n[0] === cur ? ' class="on" aria-current="page"' : '') + '>' + esc(t(n[1])) + '</a>').join('');
    document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('on', b.dataset.lang === S.lang()));
    document.getElementById('foot-text').textContent = t('foot.text');
    document.getElementById('foot-proto').textContent = t('foot.proto');
    document.getElementById('skip').textContent = t('skip');
    document.getElementById('menu-btn').setAttribute('aria-label', t('menu'));
    document.getElementById('countries').innerHTML = SC.config.countries.map((c) => '<option value="' + esc(c) + '">').join('');
    const ban = document.getElementById('demo-banner');
    ban.hidden = !S.isDemo();
    if (S.isDemo()) ban.innerHTML = '<strong>' + esc(t('demo.label')) + '</strong> ' + esc(t('demo.banner')) + ' <button class="btn sm ghost" data-action="demo-leave">' + esc(t('demo.leave')) + '</button>';
  }
  app.render = (keep) => {
    const y = window.scrollY, r = parse();
    const html = view(r); document.getElementById('app').innerHTML = html.startsWith('<!--raw-->') ? html : '<div class="wrap page">' + html + '</div>';
    shell(); document.title = 'Shindo Competitive' + (S.isDemo() ? ' [DEMO]' : '');
    const main = document.getElementById('app'); main.classList.remove('enter');
    if (!keep) { window.scrollTo(0, 0); void main.offsetWidth; main.classList.add('enter'); } else window.scrollTo(0, y);
    reveal(); parallax();
    document.querySelectorAll('#app [data-filter]').forEach(applyFilter); if (P.catalogApply) P.catalogApply();
    document.getElementById('nav').classList.remove('open');
  };
  app.refresh = () => app.render(true);

  function applyFilter(input) {
    const box = document.querySelector(input.dataset.filter); if (!box) return;
    const q = (input.value || '').toLowerCase().trim(), rs = document.querySelector('[data-filter-region="' + input.dataset.filter + '"]'), reg = rs ? rs.value : '';
    let shown = 0; box.querySelectorAll('[data-s]').forEach((el) => { const ok = (!q || el.dataset.s.includes(q)) && (!reg || el.dataset.r === reg); el.hidden = !ok; if (ok) shown++; });
    const none = box.querySelector('.none'); if (none) none.hidden = shown > 0;
  }

  document.addEventListener('click', (e) => {
    const lang = e.target.closest('[data-lang]'); if (lang) { S.setLang(lang.dataset.lang); app.refresh(); return; }
    if (e.target.closest('#menu-btn')) { document.getElementById('nav').classList.toggle('open'); return; }
    if (e.target.closest('#nav a')) document.getElementById('nav').classList.remove('open');
    const rt = e.target.closest('.rt[data-region]');
    if (rt && !reduce && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); const g = rt.closest('.gate-grid'); if (g.classList.contains('picked')) return; g.classList.add('picked'); rt.classList.add('sel'); setTimeout(() => { const go = () => { location.hash = rt.getAttribute('href').slice(1); }; if (!document.startViewTransition) return go(); const art = rt.querySelector('.rgart'); if (art) art.style.viewTransitionName = 'region-art'; document.startViewTransition(() => new Promise((res) => { window.addEventListener('hashchange', () => requestAnimationFrame(res), { once: true }); setTimeout(res, 600); go(); })); }, 380); return; }
    const sc = e.target.closest('[data-scroll]'); if (sc) { e.preventDefault(); const el = document.getElementById(sc.dataset.scroll); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const a = e.target.closest('[data-action]'); if (!a) return;
    const fn = A[a.dataset.action]; if (fn) fn(a, e); else console.warn('Unhandled action', a.dataset.action);
  });
  A['demo-leave'] = () => { S.setMode('real'); app.refresh(); };
  document.addEventListener('change', (e) => {
    const c = e.target.closest('[data-change]'); if (c && A[c.dataset.change]) A[c.dataset.change](c, e);
    const r = e.target.closest('[data-filter-region]'); if (r) { const i = document.querySelector('[data-filter="' + r.dataset.filterRegion + '"]'); if (i) applyFilter(i); }
  });
  document.addEventListener('input', (e) => { const i = e.target.closest('[data-filter]'); if (i) applyFilter(i); });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
    const v = {}; new FormData(f).forEach((val, k) => { v[k] = typeof val === 'string' ? val.trim() : val; });
    f.querySelectorAll('input[type=checkbox]').forEach((c) => { v[c.name] = c.checked; });
    const fn = SC.forms && SC.forms[f.dataset.form]; if (fn) fn(v);
  });
  window.addEventListener('hashchange', () => { U.closeModal(); app.render(false); });
  SC.i18n.onChange = () => app.refresh();
  document.addEventListener('DOMContentLoaded', () => app.render(false));
})();
