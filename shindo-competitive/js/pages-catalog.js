/* Shindo Competitive — specialty catalog: Bloodlines, Elements, Ninja Tools (Swords inside) and Kenjutsu.
   Item data comes from js/catalog-data.js (Shindo Life Wiki, see assets/SOURCES.md) plus items staff add in Admin.
   Each group gets its own layout: Bloodlines a dense icon grid, Elements large tiles, Ninja Tools a sortable list, Kenjutsu move rows. */
(function () {
  const SC = window.SC, S = SC.store, E = SC.engine, U = SC.ui, C = SC.config, P = SC.pages;
  const t = U.t, esc = U.esc;
  const CF = { q: '', sub: '', ranked: false };            // filter state, kept while browsing
  let lastGroup = '';
  const href = (g, id) => '#/catalog/' + g + (id ? '/' + encodeURIComponent(id) : '');
  const top = (d, g, id) => E.list(d, E.specCtx(g, id)).length;
  const subKey = (s) => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  /* filter chips per group; Swords is a subdivision of Ninja Tools (Katana, Tanto and the blade-type heavy/dual tools flagged sw) */
  const SUBS = {
    bloodlines: ['clanbloodline', 'eyebloodline', 'elementalbloodline'],
    elements: [],
    ninjatools: ['swords', 'katana', 'tanto', 'heavy', 'dual', 'dagger', 'spear', 'throwable', 'instrument'],
    kenjutsu: []
  };
  const subLabel = (k) => t('sub.' + k);
  /* Icon: item.img, or assets/catalog/<group>/<id>.webp when SC.config.assets.catalogIcons is on (files placed by staff, see assets/README.md).
     Without a file the item shows a monogram in its group colour, never a stock picture. */
  const mono = (it) => esc((it.name || '?').replace(/^SL2\s+/, '').split(/[\s-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase());
  const icon = (g, it, cls) => {
    const src = it.img || (C.assets && C.assets.catalogIcons ? 'assets/catalog/' + g + '/' + it.id + '.webp' : '');
    const m = '<span class="' + (cls || 'ci') + ' ci-none" aria-hidden="true">' + mono(it) + '</span>';
    return src ? '<img class="' + (cls || 'ci') + '" src="' + esc(src) + '" alt="" loading="lazy" decoding="async" width="96" height="96" onerror="this.replaceWith(this.nextElementSibling.content.cloneNode(true))"><template>' + m + '</template>' : m;
  };
  const tags = (it) => (it.sw ? 'swords ' : '') + subKey(it.sub);
  const attrs = (it) => ' data-cs="' + esc((it.name + ' ' + (it.sub || '')).toLowerCase()) + '" data-cb="' + esc(tags(it)) + '"';
  const badge = (n) => n ? '<span class="c-top" title="' + esc(t('cat.top5')) + '">' + n + '/5</span>' : '';

  const layouts = {
    bloodlines: (d, g, items) => '<ul class="cg" role="list">' + items.map((it) => {
      const n = top(d, g, it.id);
      return '<li' + attrs(it) + ' data-cr="' + (n ? 1 : 0) + '"><a href="' + href(g, it.id) + '">' + icon(g, it) + '<b>' + esc(it.name) + '</b><small>' + esc(it.sub ? subLabel(subKey(it.sub)) : '') + '</small>' + badge(n) + '</a></li>';
    }).join('') + '</ul>',
    elements: (d, g, items) => '<ul class="ce" role="list">' + items.map((it, i) => {
      const n = top(d, g, it.id), pct = parseFloat(it.rar);
      return '<li' + attrs(it) + ' data-cr="' + (n ? 1 : 0) + '" style="--i:' + i + '"><a href="' + href(g, it.id) + '">' + icon(g, it) + '<span class="ce-t"><b>' + esc(it.name) + '</b>' +
        (it.rar ? '<small>' + esc(t('cat.rarity')) + ' ' + esc(it.rar) + '</small>' + (pct ? '<i class="ce-bar" style="--p:' + Math.min(100, pct * 4) + '%"></i>' : '') : '') + '</span>' + badge(n) + '</a></li>';
    }).join('') + '</ul>',
    ninjatools: (d, g, items) => '<div class="cl" role="table" aria-label="' + esc(t('grp.' + g)) + '"><div class="cl-h" role="row"><span role="columnheader">' + esc(t('name')) + '</span><span role="columnheader">' + esc(t('cat.type')) + '</span><span role="columnheader">' + esc(t('cat.rarity')) + '</span><span role="columnheader">' + esc(t('cat.level')) + '</span><span role="columnheader">' + esc(t('cat.location')) + '</span></div>' +
      items.map((it) => {
        const n = top(d, g, it.id);
        return '<a class="cl-r" role="row" href="' + href(g, it.id) + '"' + attrs(it) + ' data-cr="' + (n ? 1 : 0) + '"><span role="cell" class="cl-n">' + icon(g, it) + '<b>' + esc(it.name) + '</b>' + badge(n) + '</span><span role="cell">' + esc(it.sub || '—') + (it.sw ? ' <em class="sw">' + esc(t('sub.swords.one')) + '</em>' : '') + '</span><span role="cell" class="num">' + esc(it.rar || '—') + '</span><span role="cell" class="num">' + (it.lv || '—') + '</span><span role="cell" class="cl-loc">' + esc(it.loc || '—') + '</span></a>';
      }).join('') + '</div>',
    kenjutsu: (d, g, items) => '<ul class="ck" role="list">' + items.map((it) => {
      const n = top(d, g, it.id);
      return '<li' + attrs(it) + ' data-cr="' + (n ? 1 : 0) + '"><a href="' + href(g, it.id) + '">' + icon(g, it) + '<span class="ck-t"><b>' + esc(it.name) + '</b><small>' + esc(t('cat.rarity')) + ' ' + esc(it.rar || '—') + '</small></span>' +
        '<ol class="ck-m">' + (it.mv || []).map((m) => '<li><span>' + esc(m[0].replace(/^Ken Style:\s*/i, '')) + '</span>' + (m[1] ? '<small>Lv ' + m[1] + '</small>' : '') + '</li>').join('') + '</ol>' + badge(n) + '</a></li>';
    }).join('') + '</ul>'
  };

  P.catalog = (d, a) => {
    const g = C.groups.includes(a[0]) ? a[0] : C.groups[0];
    if (a[1]) return item(d, g, decodeURIComponent(a[1]));
    if (g !== lastGroup) { CF.q = ''; CF.sub = ''; CF.ranked = false; lastGroup = g; }
    const items = (d.catalog[g] || []).slice().sort((x, y) => x.name.localeCompare(y.name));
    const nav = '<nav class="c-tabs" aria-label="' + esc(t('cat.title')) + '">' + C.groups.map((x) => '<a class="' + (x === g ? 'on' : '') + '" href="' + href(x) + '"' + (x === g ? ' aria-current="page"' : '') + '>' + esc(t('grp.' + x)) + '<small>' + (d.catalog[x] || []).length + '</small></a>').join('') + '</nav>';
    const subs = SUBS[g].filter((k) => items.some((it) => tags(it).split(' ').includes(k)));
    const bar = '<div class="c-bar"><label class="c-q"><span class="sr">' + esc(t('cat.search')) + '</span>' + U.icon('search') + '<input type="search" data-cf placeholder="' + esc(t('cat.search')) + '" value="' + esc(CF.q) + '" autocomplete="off"></label>' +
      (subs.length ? '<div class="c-chips" role="group" aria-label="' + esc(t('cat.type')) + '"><button type="button" data-cf-sub="" class="' + (!CF.sub ? 'on' : '') + '" aria-pressed="' + !CF.sub + '">' + esc(t('cat.all')) + '</button>' + subs.map((k) => '<button type="button" data-cf-sub="' + k + '" class="' + (CF.sub === k ? 'on' : '') + '" aria-pressed="' + (CF.sub === k) + '">' + esc(subLabel(k)) + '</button>').join('') + '</div>' : '') +
      '<label class="c-tg"><input type="checkbox" data-cf-ranked' + (CF.ranked ? ' checked' : '') + '> ' + esc(t('cat.rankedOnly')) + '</label><span class="c-count" aria-live="polite"></span></div>';
    const body = items.length ? layouts[g](d, g, items) + '<p class="c-none" hidden>' + esc(t('cat.none')) + '</p>' : U.empty(t('spec.emptyTitle', { g: t('grp.' + g) }), t('spec.emptyText'));
    return '<header class="c-head"><h1>' + esc(t('cat.title')) + '</h1><p class="c-sub">' + esc(t('cat.sub')) + '</p></header>' + nav + bar + '<section class="c-body c-' + g + '" data-cbox>' + body + '</section>' +
      (items.some((i) => i.wiki) ? '<p class="c-src">' + esc(t('cat.srcShort')) + ' <a href="https://shindo-life-rell.fandom.com/wiki/Category:' + esc({ bloodlines: 'Bloodlines', elements: 'Elements', ninjatools: 'Ninja_Tools', kenjutsu: 'Kenjutsu' }[g]) + '" rel="noopener">Shindo Life Wiki</a></p>' : '');
  };

  function item(d, g, id) {
    const it = (d.catalog[g] || []).find((x) => x.id === id);
    if (!it) return U.empty(t('notFound'), '', '<a class="btn ghost" href="' + href(g) + '">' + esc(t('grp.' + g)) + '</a>');
    const ctx = E.specCtx(g, it.id), facts = [
      [t('cat.type'), it.sub ? (g === 'bloodlines' ? subLabel(subKey(it.sub)) : it.sub) + (it.sw ? ' · ' + t('sub.swords.one') : '') : ''],
      [t('cat.rarity'), it.rar], [t('cat.level'), it.lv], [t('cat.location'), it.loc], [t('cat.spawn'), it.spawn]
    ].filter((f) => f[1]);
    const moves = (it.mv || []).length ? '<section class="ci-moves"><h2>' + esc(t('cat.moves')) + '</h2><table class="mv"><thead><tr><th>' + esc(t('name')) + '</th><th class="num">' + esc(t('cat.levelReq')) + '</th></tr></thead><tbody>' +
      it.mv.map((m) => '<tr><td>' + esc(m[0]) + '</td><td class="num">' + (m[1] || '—') + '</td></tr>').join('') + '</tbody></table></section>' : '';
    const src = it.wiki ? '<p class="c-src">' + esc(t('cat.src', { r: it.rev || '—' })) + ' <a href="https://shindo-life-rell.fandom.com/wiki/' + esc(encodeURIComponent(it.wiki.replace(/ /g, '_'))) + '" rel="noopener">' + esc(it.wiki) + '</a></p>' : (it.source ? '<p class="c-src">' + esc(t('spec.source')) + ': ' + esc(it.source) + '</p>' : '');
    return '<nav class="crumb" aria-label="breadcrumb"><a href="' + href(g) + '">' + esc(t('cat.title')) + '</a><span aria-hidden="true">/</span><a href="' + href(g) + '">' + esc(t('grp.' + g)) + '</a></nav>' +
      '<header class="ci-head c-' + g + '"><div class="ci-art">' + icon(g, it, 'ci-big') + '</div><div><p class="kicker">' + esc(t('grp.' + g + '.one')) + '</p><h1>' + esc(it.name) + '</h1><dl class="facts">' + facts.map((f) => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(String(f[1])) + '</dd></div>').join('') + '</dl></div></header>' +
      '<section class="ci-top"><h2>' + esc(t('cat.top5')) + '</h2>' + P.leaderboard(d, ctx) + '<p class="board-note">' + esc(t('spec.rule')) + '</p></section>' + moves + src;
  }

  /* live filtering: search text, type chip and "ranked only" without re-rendering (keeps focus while typing) */
  function apply() {
    const box = document.querySelector('[data-cbox]'); if (!box) return;
    const q = CF.q.toLowerCase().trim(); let shown = 0;
    box.querySelectorAll('[data-cs]').forEach((el) => {
      const ok = (!q || el.dataset.cs.includes(q)) && (!CF.sub || el.dataset.cb.split(' ').includes(CF.sub)) && (!CF.ranked || el.dataset.cr === '1');
      el.hidden = !ok; if (ok) shown++;
    });
    const none = box.querySelector('.c-none'); if (none) none.hidden = shown > 0;
    const c = document.querySelector('.c-count'); if (c) c.textContent = t('cat.count', { n: shown });
  }
  document.addEventListener('input', (e) => { const i = e.target.closest('[data-cf]'); if (i) { CF.q = i.value; apply(); } });
  document.addEventListener('change', (e) => { const i = e.target.closest('[data-cf-ranked]'); if (i) { CF.ranked = i.checked; apply(); } });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cf-sub]'); if (!b) return;
    CF.sub = b.dataset.cfSub; document.querySelectorAll('[data-cf-sub]').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); apply();
  });
  P.catalogApply = apply;
})();
