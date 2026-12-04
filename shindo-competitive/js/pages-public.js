/* Shindo Competitive — public pages. Every function returns an HTML string; interactions use SC.actions (see app.js). */
(function () {
  const SC = window.SC, S = SC.store, E = SC.engine, U = SC.ui, C = SC.config;
  const t = U.t, esc = U.esc;
  const P = SC.pages = {};
  const A = SC.actions = {};
  const D = () => S.d;
  const pLink = (id, name) => '<a href="#/players/' + esc(id) + '">' + esc(name) + '</a>';
  const tLink = (id, name) => '<a href="#/teams/' + esc(id) + '">' + esc(name) + '</a>';
  const entLink = (mode, id, name) => (mode === '2v2' ? tLink(id, name) : pLink(id, name));
  const nameOf = (d, mode, id) => E.name(d, mode, id);
  const refresh = () => SC.app.refresh();
  const tabs = (items) => '<nav class="tabs" role="tablist">' + items.map((i) => '<a role="tab" class="tab' + (i.on ? ' on' : '') + '" href="' + i.href + '"' + (i.on ? ' aria-selected="true"' : '') + '>' + esc(i.label) + (i.count != null ? ' <small>' + i.count + '</small>' : '') + '</a>').join('') + '</nav>';
  const head = (title, sub, extra) => '<header class="page-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p class="lede">' + esc(sub) + '</p>' : '') + '</div>' + (extra ? '<div class="page-actions">' + extra + '</div>' : '') + '</header>';
  const posChange = (ch) => ch.to == null ? '↓ ' + t('out') : (ch.from == null ? '★ #' + ch.to : (ch.to < ch.from ? '↑ #' + ch.from + '→#' + ch.to : '↓ #' + ch.from + '→#' + ch.to));

  /* ===================== standings (leaderboard) =====================
     Editorial composition: a typographic podium for #1–#3, then a hairline table for the rest. No per-row cards. */
  const chalHref = (ctx, id) => '#/challenges/new?ctx=' + encodeURIComponent(ctx) + '&defender=' + encodeURIComponent(id);
  const originOf = (p, e) => (p.mode === '2v2' ? esc(U.region(e.region)) : esc(e.country || '—') + ' · ' + esc(U.regionAbbr(e.region)));
  function podium(d, ctx) {
    const p = E.parse(ctx), list = E.list(d, ctx);
    const slot = (i) => {
      const id = list[i], rk = i + 1, e = id && E.ent(d, p.mode, id);
      if (!e) return '<article class="pod pod-' + rk + ' open"><span class="pod-n" aria-hidden="true">' + rk + '</span><div class="pod-body"><span class="pod-name">' + esc(t('rk.open')) + '</span></div></article>';
      const s = E.stats(d, p.mode, id), mem = p.mode === '2v2' ? '<p class="pod-sub">' + E.members(d, e).map((m) => esc(m.name)).join(' + ') + '</p>' : '';
      return '<article class="pod pod-' + rk + '"><span class="pod-n" aria-hidden="true">' + rk + '</span><div class="pod-body"><a class="pod-name" href="#/' + (p.mode === '2v2' ? 'teams/' : 'players/') + esc(id) + '"><span class="sr">#' + rk + ' </span>' + esc(e.name) + '</a>' + mem + '<p class="pod-sub">' + originOf(p, e) + '</p>' +
        '<dl class="pod-rec"><div><dt>' + esc(t('col.w')) + '</dt><dd>' + s.w + '</dd></div><div><dt>' + esc(t('col.l')) + '</dt><dd>' + s.l + '</dd></div></dl>' +
        (E.suspended(d, p.mode, id) ? U.badge('bad', t('suspended')) : '') + (e.titles && e.titles.length ? '<div class="tags">' + U.titleBadges(e) + '</div>' : '') +
        '<a class="go" href="' + chalHref(ctx, id) + '">' + esc(t('chal.challenge')) + U.icon('arrow') + '</a></div></article>';
    };
    return '<div class="podium">' + slot(0) + slot(1) + slot(2) + '</div>';
  }
  function standings(d, ctx) {
    const p = E.parse(ctx), list = E.list(d, ctx), cap = E.cap(ctx);
    const meta = '<div class="board-meta"><span>' + esc(t('lb.filled', { n: list.length, cap })) + '</span><span class="meter" role="img" aria-label="' + list.length + '/' + cap + '"><i style="width:' + Math.round(list.length / cap * 100) + '%"></i></span></div>';
    let html = meta + podium(d, ctx);
    if (!list.length) return html + '<p class="board-empty">' + esc(t('rk.openAtLaunch')) + '</p>';
    if (list.length > 3) {
      html += '<h3 class="rest-h">' + esc(t('rk.rest')) + '</h3><div class="stand-wrap"><table class="stand"><thead><tr><th class="c-rk">#</th><th>' + esc(t('col.competitor')) + '</th><th class="hide-sm">' + esc(t('origin')) + '</th><th class="c-n hide-sm">' + esc(t('col.w')) + '</th><th class="c-n hide-sm">' + esc(t('col.l')) + '</th><th class="c-n show-sm">' + esc(t('wl')) + '</th><th class="c-go"><span class="sr">' + esc(t('chal.challenge')) + '</span></th></tr></thead><tbody>' +
        list.slice(3).map((id, k) => {
          const i = k + 3, e = E.ent(d, p.mode, id); if (!e) return '';
          const s = E.stats(d, p.mode, id), sub = p.mode === '2v2' ? E.members(d, e).map((m) => esc(m.name)).join(' + ') : '';
          return '<tr><td class="c-rk"><span class="rk-n">' + (i + 1) + '</span></td><td class="c-who"><a class="nm" href="#/' + (p.mode === '2v2' ? 'teams/' : 'players/') + esc(id) + '">' + esc(e.name) + '</a>' + (sub ? '<span class="sub">' + sub + '</span>' : '') + '<span class="sub show-sm">' + originOf(p, e) + '</span>' + (E.suspended(d, p.mode, id) ? U.badge('bad', t('suspended')) : '') + (e.titles && e.titles.length ? '<span class="tags">' + U.titleBadges(e) + '</span>' : '') + '</td>' +
            '<td class="hide-sm c-org">' + originOf(p, e) + '</td><td class="c-n hide-sm">' + s.w + '</td><td class="c-n hide-sm">' + s.l + '</td><td class="c-n show-sm">' + s.w + '–' + s.l + '</td>' +
            '<td class="c-go"><a class="go" href="' + chalHref(ctx, id) + '" aria-label="' + esc(t('chal.challengeThis') + ': ' + e.name) + '"><span class="hide-sm">' + esc(t('chal.challenge')) + '</span>' + U.icon('arrow') + '</a></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    return html;
  }
  P.leaderboard = standings;

  /* ===================== HOME ===================== */
  function events(d) {
    const ev = [];
    d.matches.filter((m) => m.status === 'approved').forEach((m) => ev.push({ at: m.approvedAt, text: t(m.type === 'wo' ? 'ev.wo' : 'ev.match', { w: m.names[m.winner], l: m.names[m.winner === 'c' ? 'd' : 'c'], ctx: U.ctxLabel(d, m.ctx) }) }));
    d.challenges.forEach((c) => ev.push({ at: c.createdAt, text: t('ev.challenge', { c: c.names.c, d: c.names.d, ctx: U.ctxLabel(d, c.ctx) }) }));
    d.players.forEach((p) => ev.push({ at: p.registeredAt, text: t('ev.player', { n: p.name }) }));
    d.teams.forEach((x) => ev.push({ at: x.registeredAt, text: t('ev.team', { n: x.name }) }));
    d.hof.forEach((h) => ev.push({ at: h.at, text: t('ev.hof', { n: h.name || h.label || '—' }) }));
    return ev.sort((a, b) => b.at - a.at).slice(0, 6);
  }
  const hrefOf = (ctx) => '#/rankings/' + ctx.split('.').join('/');
  function miniBoard(d, ctx, title) {
    const p = E.parse(ctx), l = E.list(d, ctx);
    const row = (i) => l[i] ? '<li class="mb-r' + (i + 1) + '"><span class="mb-n">' + (i + 1) + '</span><a href="#/' + (p.mode === '2v2' ? 'teams/' : 'players/') + esc(l[i]) + '">' + esc(nameOf(d, p.mode, l[i])) + '</a></li>' : '<li class="mb-open"><span class="mb-n">' + (i + 1) + '</span><span>' + esc(t('slot.open')) + '</span></li>';
    return '<article class="mini-board"><header><h3>' + esc(title) + '</h3><a class="go" href="' + hrefOf(ctx) + '">' + esc(t('viewRanking')) + U.icon('arrow') + '</a></header><ol>' + row(0) + row(1) + row(2) + '</ol></article>';
  }
  P.home = (d) => {
    const ev = events(d);
    const div = [['01', 'trophy', t('cat.overall') + ' 1v1', 'div.ov1.d', hrefOf('overall.1v1.global')], ['02', 'users', t('cat.overall') + ' 2v2', 'div.ov2.d', hrefOf('overall.2v2.global')], ['03', 'bolt', t('cat.tournament') + ' 1v1', 'div.tr.d', hrefOf('tournament.1v1.global')], ['04', 'gem', t('cat.spec'), 'div.sp.d', '#/rankings/spec']];
    return '<!--raw--><section class="hero"><div class="wrap hero-in"><div class="hero-copy"><p class="kicker"><span class="slash"></span>' + esc(t('home.kicker')) + '</p>' +
      '<h1 class="mega"><span>Shindo</span><span class="g">Competitive</span></h1><p class="lede">' + esc(t('home.lede')) + '</p>' +
      '<div class="hero-cta"><a class="btn primary" href="#/rankings">' + esc(t('home.cta.rank')) + U.icon('arrow') + '</a><a class="btn ghost" href="#/rules">' + esc(t('nav.rules')) + '</a></div></div>' +
      '<div class="hero-art" aria-hidden="true"><svg viewBox="0 0 520 560" preserveAspectRatio="xMidYMid meet"><polygon class="a1" points="170,20 500,20 350,540 20,540"/><polygon class="a2" points="120,20 150,20 0,540 -30,540"/><polygon class="a3" points="205,60 470,60 345,500 80,500"/><text class="a-sc" x="258" y="395" text-anchor="middle">SC</text></svg></div></div>' +
      '<div class="strip"><div class="wrap strip-in"><span><b>' + esc(d.season.name) + '</b></span><span>' + esc(t('strip.phase')) + '</span><span>' + esc(t('strip.regions')) + '</span><span>' + esc(t('strip.modes')) + '</span><span class="hot">' + esc(t('strip.open')) + '</span></div></div></section>' +
      '<section class="band paper"><div class="wrap"><div class="sec-title"><p class="kicker"><span class="slash"></span>' + esc(t('div.kicker')) + '</p><h2 class="display">' + esc(t('div.title')) + '</h2></div><div class="divs">' +
      div.map((x) => '<a class="dv" href="' + x[4] + '"><span class="dv-n">' + x[0] + '</span>' + U.icon(x[1], 'dv-ic') + '<h3>' + esc(x[2]) + '</h3><p>' + esc(t(x[3])) + '</p><span class="go">' + esc(t('div.open')) + U.icon('arrow') + '</span></a>').join('') + '</div></div></section>' +
      '<section class="band"><div class="wrap"><div class="sec-title"><p class="kicker"><span class="slash"></span>' + esc(t('home.board.kicker')) + '</p><h2 class="display">' + esc(t('home.board.title')) + '</h2></div><div class="mini-boards">' + miniBoard(d, 'overall.1v1.global', t('hl.ov1')) + miniBoard(d, 'overall.2v2.global', t('hl.ov2')) + miniBoard(d, 'tournament.1v1.global', t('hl.tr')) + '</div></div></section>' +
      '<section class="band deep"><div class="wrap"><div class="sec-title"><p class="kicker"><span class="slash"></span>' + esc(t('path.kicker')) + '</p><h2 class="display">' + esc(t('path.title')) + '</h2></div><ol class="steps">' +
      [1, 2, 3].map((n) => '<li><span class="st-n">' + n + '</span><h3>' + esc(t('path.' + n + '.t')) + '</h3><p>' + esc(t('path.' + n + '.d')) + '</p></li>').join('') + '</ol></div></section>' +
      '<section class="band"><div class="wrap split"><div class="sec-title"><p class="kicker"><span class="slash"></span>' + esc(t('home.regions')) + '</p><h2 class="display">' + esc(t('home.regions.title')) + '</h2><p class="mut">' + esc(t('region.top')) + ' · ' + esc(t('cat.overall')) + ' 1v1</p></div><ul class="regions">' +
      C.regions.map((r) => '<li><a href="#/rankings/overall/1v1/' + r.id + '"><b>' + r.abbr + '</b><span>' + esc(t('region.' + r.id)) + '</span>' + U.icon('arrow') + '</a></li>').join('') + '</ul></div></section>' +
      '<section class="band tight"><div class="wrap split"><div class="sec-title"><p class="kicker"><span class="slash"></span>' + esc(t('home.activity')) + '</p></div>' + (ev.length ? '<ul class="feed">' + ev.map((e) => '<li><span>' + esc(e.text) + '</span><time>' + esc(U.date(e.at)) + '</time></li>').join('') + '</ul>' : '<div class="feed-empty"><b>' + esc(t('home.noActivity')) + '</b><p>' + esc(t('home.noActivityText')) + '</p></div>') + '</div></section>' +
      '<section class="cta"><div class="wrap cta-in"><div><h2 class="display">' + esc(t('cta.title')) + '</h2><p>' + esc(t('cta.text')) + '</p></div><a class="btn dark" href="#/players">' + esc(t('home.register')) + U.icon('arrow') + '</a></div></section>';
  };

  /* ===================== RANKINGS ===================== */
  P.rankings = (d, a) => {
    let cat = a[0] || 'overall'; if (!['overall', 'tournament', 'spec'].includes(cat)) cat = 'overall';
    const base = '#/rankings/'; let controls = '', board = '', title = '', note = '';
    const catNav = ['overall', 'tournament', 'spec'].map((c, i) => '<a class="cat' + (c === cat ? ' on' : '') + '" href="' + base + (c === 'spec' ? 'spec' : c + '/1v1/global') + '"' + (c === cat ? ' aria-current="page"' : '') + '><i>0' + (i + 1) + '</i><span>' + esc(t('cat.' + c)) + '</span></a>').join('');
    const rail = (items) => '<nav class="rail" aria-label="' + esc(t('rk.region')) + '">' + items.map((i) => i.sep ? '<span class="rail-sep"></span>' : '<a class="rail-i' + (i.on ? ' on' : '') + '" href="' + i.href + '"' + (i.title ? ' title="' + esc(i.title) + '"' : '') + (i.on ? ' aria-current="true"' : '') + '><b>' + esc(i.label) + '</b><small>' + i.count + '</small></a>').join('') + '</nav>';
    if (cat === 'spec') {
      const group = C.groups.includes(a[1]) ? a[1] : 'swords', items = d.catalog[group] || [], item = items.find((i) => i.id === a[2]) || items[0];
      controls = '<div class="ctl"><span class="ctl-l">' + esc(t('category')) + '</span><div class="seg-sq">' + C.groups.map((g) => '<a class="' + (g === group ? 'on' : '') + '" href="' + base + 'spec/' + g + '">' + esc(t('grp.' + g)) + '</a>').join('') + '</div></div>';
      if (!items.length) board = U.empty(t('spec.emptyTitle', { g: t('grp.' + group) }), t('spec.emptyText'), '<a class="go" href="#/rules">' + esc(t('nav.rules')) + U.icon('arrow') + '</a>');
      else {
        controls += rail(items.map((i) => ({ label: i.name, count: E.list(d, E.specCtx(group, i.id)).length + '/5', href: base + 'spec/' + group + '/' + i.id, on: i === item })));
        title = item.name; board = standings(d, E.specCtx(group, item.id)); note = t('spec.rule');
      }
    } else {
      const mode = cat === 'tournament' ? '1v1' : (a[1] === '2v2' ? '2v2' : '1v1');
      const scope = a[2] === 'global' || C.regions.some((r) => r.id === a[2]) ? a[2] : 'global', ctx = E.ctx(cat, mode, scope);
      controls = '<div class="ctl"><span class="ctl-l">' + esc(t('rk.modality')) + '</span>' + (cat === 'overall' ? '<div class="seg-sq">' + ['1v1', '2v2'].map((m) => '<a class="' + (m === mode ? 'on' : '') + '" href="' + base + 'overall/' + m + '/' + scope + '">' + m + '</a>').join('') + '</div>' : '<div class="seg-sq"><span class="on">1v1</span></div><span class="ctl-n">' + esc(t('rk.tournamentOnly')) + '</span>') + '</div>' +
        rail([{ label: t('scope.global'), count: E.list(d, E.ctx(cat, mode, 'global')).length + '/20', href: base + cat + '/' + mode + '/global', on: scope === 'global' }, { sep: 1 }].concat(C.regions.map((r) => ({ label: r.abbr, title: t('region.' + r.id), count: E.list(d, E.ctx(cat, mode, r.id)).length + '/40', href: base + cat + '/' + mode + '/' + r.id, on: scope === r.id }))));
      title = t('cat.' + cat) + ' ' + mode + ' · ' + (scope === 'global' ? t('scope.global') : t('region.' + scope));
      board = standings(d, ctx); note = scope === 'global' ? t('rule.globalEntry') : (mode === '2v2' ? t('rule.regional2v2') : ''); if (cat === 'tournament') note = (note ? note + ' ' : '') + t('tour.note');
    }
    return '<!--raw--><section class="masthead"><div class="wrap"><p class="kicker"><span class="slash"></span>' + esc(t('rk.kicker')) + ' · ' + esc(d.season.name) + '</p><h1 class="mega sm"><span>' + esc(t('rk.title')) + '</span></h1><nav class="cats" aria-label="' + esc(t('nav.rankings')) + '">' + catNav + '</nav></div></section>' +
      '<div class="wrap page board-page"><div class="controls">' + controls + '</div>' + (title ? '<h2 class="board-title display">' + esc(title) + '</h2>' : '') + '<section class="board">' + board + '</section>' + (note ? '<p class="board-note">' + esc(note) + '</p>' : '') + '</div>';
  };

  /* ===================== PLAYERS ===================== */
  P.players = (d) => {
    const cards = d.players.slice().sort((a, b) => a.name.localeCompare(b.name)).map((p) => {
      const rk = E.ranksOf(d, '1v1', p.id).sort((x, y) => x.pos - y.pos)[0], s = E.stats(d, '1v1', p.id);
      return '<a class="pcard" href="#/players/' + esc(p.id) + '" data-s="' + esc((p.name + ' ' + p.country).toLowerCase()) + '" data-r="' + esc(p.region) + '">' + U.avatar(p.name) + '<div class="pc-main"><b>' + esc(p.name) + '</b><small>' + esc(p.country || '—') + ' · ' + esc(U.regionAbbr(p.region)) + '</small></div>' +
        '<div class="pc-side">' + (rk ? '<span class="chip">' + esc(U.ctxLabel(d, rk.ctx).replace(/^[^ ]+ /, '')) + ' #' + rk.pos + '</span>' : '<span class="mut">' + esc(t('unranked')) + '</span>') + '<small>' + s.w + '–' + s.l + '</small></div>' +
        (p.verified ? '' : '<span class="badge warn">' + esc(t('unverified')) + '</span>') + '</a>';
    }).join('');
    return head(t('nav.players'), t('players.lede'), '<button class="btn primary" data-action="player-register">' + esc(t('players.register')) + '</button>') +
      '<div class="filters"><input type="search" data-filter="#pgrid" placeholder="' + esc(t('search')) + '" aria-label="' + esc(t('search')) + '"><select data-filter-region="#pgrid" aria-label="' + esc(t('region')) + '">' + U.regionOptions('', true) + '</select></div>' +
      (d.players.length ? '<div id="pgrid" class="pgrid filterable">' + cards + '<p class="mut none" hidden>' + esc(t('noResults')) + '</p></div>' : U.empty(t('players.emptyTitle'), t('players.emptyText'), '<button class="btn primary" data-action="player-register">' + esc(t('players.register')) + '</button>'));
  };
  const historyTable = (d, mode, id) => {
    const h = E.history(d, mode, id).filter((m) => m.status === 'approved');
    if (!h.length) return '<p class="mut">' + esc(t('history.empty')) + '</p>';
    return '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + esc(t('date')) + '</th><th>' + esc(t('ranking')) + '</th><th>' + esc(t('opponent')) + '</th><th>' + esc(t('result')) + '</th><th class="hide-sm">' + esc(t('posChange')) + '</th></tr></thead><tbody>' + h.map((m) => {
      const me = m.c === id ? 'c' : 'd', opp = me === 'c' ? 'd' : 'c', win = m.winner === me, ch = m.positionChanges.find((x) => x.id === id);
      return '<tr><td>' + esc(U.date(m.approvedAt)) + '</td><td>' + esc(U.ctxLabel(d, m.ctx)) + '</td><td>' + esc(m.names[opp]) + '</td><td>' + U.badge(win ? 'good' : 'bad', win ? t('win') : t('loss')) + (m.type === 'wo' ? ' ' + U.badge('mute', 'W.O.') : '') + '</td><td class="hide-sm">' + (ch ? esc(posChange(ch)) : '—') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  };
  const cooldownBlock = (d, mode, id) => {
    const rk = E.ranksOf(d, mode, id), now = S.now(); const out = [];
    rk.forEach((r) => { const u = E.cooldown(d, r.ctx, id, now); if (u) out.push('<li>' + esc(U.ctxLabel(d, r.ctx)) + ' — ' + esc(t('cooldown.until', { x: U.dt(u), r: U.rel(u) })) + '</li>'); });
    return out.length ? '<ul class="plain">' + out.join('') + '</ul>' : '<p class="mut">' + esc(t('cooldown.none')) + '</p>';
  };
  const ranksBlock = (d, mode, id) => {
    const r = E.ranksOf(d, mode, id).sort((a, b) => a.ctx.localeCompare(b.ctx));
    return r.length ? '<div class="chips">' + r.map((x) => '<a class="chip sel" href="#/rankings/' + x.ctx.split('.').join('/') + '">' + esc(U.ctxLabel(d, x.ctx)) + ' <b>#' + x.pos + '</b></a>').join('') + '</div>' : '<p class="mut">' + esc(t('unranked')) + '</p>';
  };
  P.player = (d, a) => {
    const p = E.player(d, a[0]); if (!p) return U.empty(t('notFound'), '', '<a class="btn ghost" href="#/players">' + esc(t('nav.players')) + '</a>');
    const s = E.stats(d, '1v1', p.id), team = d.teams.find((x) => x.active !== false && x.members.includes(p.id));
    const hof = d.hof.filter((h) => h.entity === p.id);
    const tr = E.ranksOf(d, '1v1', p.id);
    const susp = p.suspension && (!p.suspension.until || p.suspension.until > S.now());
    return '<a class="back" href="#/players">← ' + esc(t('nav.players')) + '</a><section class="profile-head">' + U.avatar(p.name).replace('avatar', 'avatar xl') + '<div><h1>' + esc(p.name) + '</h1><p class="lede">' + esc(p.country || '—') + ' · ' + esc(U.region(p.region)) + '</p><div class="chips">' + U.titleBadges(p) + (p.verified ? U.badge('good', t('verified')) : U.badge('warn', t('unverified'))) + (susp ? U.badge('bad', t('suspended')) : '') + '</div></div>' +
      '<div class="page-actions"><button class="btn ghost" data-action="player-edit" data-id="' + esc(p.id) + '">' + esc(t('editProfile')) + '</button><button class="btn ghost" data-action="region-request" data-id="' + esc(p.id) + '">' + esc(t('regionRequest')) + '</button><button class="btn ghost" data-action="test-request" data-id="' + esc(p.id) + '">' + esc(t('testRequest')) + '</button></div></section>' +
      '<section class="stats-row"><div class="stat"><b>' + s.w + '</b><span>' + esc(t('wins')) + '</span></div><div class="stat"><b>' + s.l + '</b><span>' + esc(t('losses')) + '</span></div><div class="stat"><b>' + esc(U.date(p.registeredAt)) + '</b><span>' + esc(t('registered')) + '</span></div><div class="stat"><b>' + tr.length + '</b><span>' + esc(t('rankingsHeld')) + '</span></div></section>' +
      '<div class="grid2"><section class="panel"><h2>' + esc(t('rankings1v1')) + '</h2>' + ranksBlock(d, '1v1', p.id) + '<h3 class="sub-h">' + esc(t('team2v2')) + '</h3>' +
      (team ? '<p>' + tLink(team.id, team.name) + '</p>' + ranksBlock(d, '2v2', team.id) : '<p class="mut">' + esc(t('noTeam')) + '</p>') + '</section>' +
      '<section class="panel"><h2>' + esc(t('achievements')) + '</h2>' + ((p.titles || []).length || hof.length ? '<div class="chips">' + U.titleBadges(p) + '</div>' + (hof.length ? '<ul class="plain">' + hof.map((h) => '<li>' + esc(t('hof.type.' + h.type)) + ' · ' + esc(h.ctx ? U.ctxLabel(d, h.ctx) : (h.label || '')) + ' · ' + esc(U.date(h.at)) + '</li>').join('') + '</ul>' : '') : '<p class="mut">' + esc(t('achievements.none')) + '</p>') + '<h3 class="sub-h">' + esc(t('cooldowns')) + '</h3>' + cooldownBlock(d, '1v1', p.id) + '</section></div>' +
      '<section class="panel"><h2>' + esc(t('matchHistory')) + '</h2>' + historyTable(d, '1v1', p.id) + '</section>';
  };

  /* ===================== TEAMS ===================== */
  P.teams = (d) => {
    const act = d.teams.filter((x) => x.active !== false);
    const cards = act.sort((a, b) => a.name.localeCompare(b.name)).map((x) => {
      const rk = E.ranksOf(d, '2v2', x.id).sort((p, q) => p.pos - q.pos)[0], s = E.stats(d, '2v2', x.id);
      return '<a class="pcard" href="#/teams/' + esc(x.id) + '" data-s="' + esc((x.name + ' ' + E.members(d, x).map((m) => m.name).join(' ')).toLowerCase()) + '" data-r="' + esc(x.region) + '">' + U.avatar(x.name) + '<div class="pc-main"><b>' + esc(x.name) + '</b><small>' + E.members(d, x).map((m) => esc(m.name)).join(' + ') + '</small></div><div class="pc-side">' + (rk ? '<span class="chip">' + esc(U.ctxLabel(d, rk.ctx).replace(/^[^ ]+ /, '')) + ' #' + rk.pos + '</span>' : '<span class="mut">' + esc(t('unranked')) + '</span>') + '<small>' + s.w + '–' + s.l + '</small></div></a>';
    }).join('');
    return head(t('nav.teams'), t('teams.lede'), '<button class="btn primary" data-action="team-register">' + esc(t('teams.register')) + '</button>') +
      '<div class="filters"><input type="search" data-filter="#tgrid" placeholder="' + esc(t('search')) + '" aria-label="' + esc(t('search')) + '"><select data-filter-region="#tgrid" aria-label="' + esc(t('region')) + '">' + U.regionOptions('', true) + '</select></div>' +
      (act.length ? '<div id="tgrid" class="pgrid filterable">' + cards + '<p class="mut none" hidden>' + esc(t('noResults')) + '</p></div>' : U.empty(t('teams.emptyTitle'), t('teams.emptyText'), '<button class="btn primary" data-action="team-register">' + esc(t('teams.register')) + '</button>'));
  };
  P.team = (d, a) => {
    const x = E.team(d, a[0]); if (!x) return U.empty(t('notFound'), '', '<a class="btn ghost" href="#/teams">' + esc(t('nav.teams')) + '</a>');
    const s = E.stats(d, '2v2', x.id), pend = d.requests.filter((r) => r.type === 'roster' && r.teamId === x.id && r.status === 'pending');
    return '<a class="back" href="#/teams">← ' + esc(t('nav.teams')) + '</a><section class="profile-head">' + U.avatar(x.name).replace('avatar', 'avatar xl') + '<div><h1>' + esc(x.name) + '</h1><p class="lede">' + esc(U.region(x.region)) + ' · ' + esc(t('registered')) + ' ' + esc(U.date(x.registeredAt)) + '</p><div class="chips">' + U.titleBadges(x) + (x.active === false ? U.badge('bad', t('dissolved')) : '') + (E.verified(d, '2v2', x.id) ? U.badge('good', t('verified')) : U.badge('warn', t('unverified'))) + (E.suspended(d, '2v2', x.id) ? U.badge('bad', t('suspended')) : '') + '</div></div>' +
      (x.active === false ? '' : '<div class="page-actions"><button class="btn ghost" data-action="roster-request" data-id="' + esc(x.id) + '">' + esc(t('rosterRequest')) + '</button></div>') + '</section>' +
      (pend.length ? '<div class="notice">' + esc(t('roster.pending')) + '</div>' : '') +
      '<section class="stats-row"><div class="stat"><b>' + s.w + '</b><span>' + esc(t('wins')) + '</span></div><div class="stat"><b>' + s.l + '</b><span>' + esc(t('losses')) + '</span></div><div class="stat"><b>' + s.total + '</b><span>' + esc(t('matchesPlayed')) + '</span></div></section>' +
      '<div class="grid2"><section class="panel"><h2>' + esc(t('members')) + '</h2><ul class="members">' + E.members(d, x).map((m) => '<li>' + U.avatar(m.name) + '<div>' + pLink(m.id, m.name) + '<small>' + esc(m.country || '—') + ' · ' + esc(U.regionAbbr(m.region)) + '</small></div></li>').join('') + '</ul>' +
      '<h3 class="sub-h">' + esc(t('rosterLog')) + '</h3>' + ((x.rosterLog || []).length ? '<ul class="plain">' + x.rosterLog.map((l) => '<li>' + esc(U.date(l.at)) + ' · ' + esc(l.text) + '</li>').join('') + '</ul>' : '<p class="mut">' + esc(t('rosterLog.none')) + '</p>') + '</section>' +
      '<section class="panel"><h2>' + esc(t('rankings2v2')) + '</h2>' + ranksBlock(d, '2v2', x.id) + '<h3 class="sub-h">' + esc(t('cooldowns')) + '</h3>' + cooldownBlock(d, '2v2', x.id) + '</section></div>' +
      '<section class="panel"><h2>' + esc(t('teamHistory')) + '</h2>' + historyTable(d, '2v2', x.id) + '</section>';
  };

  /* ===================== CHALLENGES ===================== */
  const deadlineCell = (ch) => {
    const st = E.deadlineState(ch);
    const acc = ch.status === 'pending' ? '<span class="' + (st === 'acceptOverdue' ? 'warn-t' : '') + '">' + esc(U.dt(ch.acceptDeadline)) + '</span>' : esc(U.dt(ch.acceptDeadline));
    return acc;
  };
  P.challenges = (d, a) => {
    const f = a[0] === 'completed' ? 'completed' : a[0] === 'all' ? 'all' : 'active';
    const all = d.challenges.slice().sort((x, y) => y.createdAt - x.createdAt);
    const list = all.filter((c) => (f === 'all' ? true : f === 'active' ? E.ACTIVE.includes(c.status) : c.status === 'completed'));
    const rows = list.map((c) => {
      const od = E.deadlineState(c);
      return '<tr><td><a href="#/challenges/' + esc(c.id) + '">' + esc(c.names.c) + ' <span class="vs">vs</span> ' + esc(c.names.d) + '</a><small class="show-sm">' + esc(U.ctxLabel(d, c.ctx)) + '</small></td><td class="hide-sm">' + esc(U.ctxLabel(d, c.ctx)) + '</td><td>' + U.statusBadge('cs', c.status) + (od ? ' ' + U.badge('bad', t('od.' + od)) : '') + '</td><td class="hide-sm">' + esc(U.date(c.createdAt)) + '</td><td class="hide-sm">' + deadlineCell(c) + '</td><td class="hide-sm">' + esc(c.matchDeadline ? U.dt(c.matchDeadline) : '—') + '</td></tr>';
    }).join('');
    return head(t('nav.challenges'), t('challenges.lede'), '<a class="btn primary" href="#/challenges/new">' + esc(t('chal.new')) + '</a>') +
      tabs([{ label: t('chal.active'), href: '#/challenges/active', on: f === 'active', count: all.filter((c) => E.ACTIVE.includes(c.status)).length }, { label: t('chal.completed'), href: '#/challenges/completed', on: f === 'completed', count: all.filter((c) => c.status === 'completed').length }, { label: t('all'), href: '#/challenges/all', on: f === 'all', count: all.length }]) +
      (list.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + esc(t('players')) + '</th><th class="hide-sm">' + esc(t('ranking')) + '</th><th>' + esc(t('status')) + '</th><th class="hide-sm">' + esc(t('created')) + '</th><th class="hide-sm">' + esc(t('acceptDeadline')) + '</th><th class="hide-sm">' + esc(t('matchDeadline')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : U.empty(t('chal.emptyTitle'), t('chal.emptyText'), '<a class="btn primary" href="#/challenges/new">' + esc(t('chal.new')) + '</a>'));
  };

  // New-challenge form state (kept in memory while on the page)
  const CN = SC.cn = { cat: 'overall', mode: '1v1', scope: 'global', group: 'swords', item: '', challenger: '', defender: '', uses: false };
  P.challengeNew = (d, a, q) => {
    if (q.ctx && !CN._seeded) {
      const p = E.parse(q.ctx); CN.cat = p.cat; CN.mode = p.mode; CN.scope = p.scope; if (p.cat === 'spec') { CN.group = p.group; CN.item = p.item; }
      CN.defender = q.defender || ''; CN.challenger = ''; CN._seeded = true;
    }
    const spec = CN.cat === 'spec';
    if (spec) CN.mode = '1v1';
    if (CN.cat === 'tournament') CN.mode = '1v1';
    if (spec && !(d.catalog[CN.group] || []).some((i) => i.id === CN.item)) CN.item = ((d.catalog[CN.group] || [])[0] || {}).id || '';
    const ctx = spec ? (CN.item ? E.specCtx(CN.group, CN.item) : '') : E.ctx(CN.cat, CN.mode, CN.scope);
    const mode = CN.mode, list = ctx ? E.list(d, ctx) : [];
    let cands = [];
    if (ctx) {
      const set = new Set(list);
      if (spec) d.players.forEach((p) => set.add(p.id));
      else if (CN.scope === 'global') d.rankings && C.regions.forEach((r) => E.list(d, E.ctx(CN.cat, mode, r.id)).slice(0, C.regionalTopForGlobal).forEach((id) => set.add(id)));
      cands = [...set].filter((id) => E.ent(d, mode, id) && E.ent(d, mode, id).active !== false);
    }
    if (!cands.includes(CN.challenger)) CN.challenger = '';
    if (!list.includes(CN.defender)) CN.defender = '';
    const opt = (id, sel, tag) => '<option value="' + esc(id) + '"' + (id === sel ? ' selected' : '') + '>' + esc(nameOf(d, mode, id)) + (tag ? ' (' + tag + ')' : '') + '</option>';
    let v = null; if (ctx && CN.challenger && CN.defender) v = E.validate(d, ctx, CN.challenger, CN.defender);
    const sel = (id, label, opts, cls) => '<div class="field"><label for="' + id + '">' + esc(label) + '</label><select id="' + id + '" data-change="cn-set" data-k="' + id.replace('cn_', '') + '">' + opts + '</select></div>';
    const catOpts = ['overall', 'tournament', 'spec'].map((c) => '<option value="' + c + '"' + (CN.cat === c ? ' selected' : '') + '>' + esc(t('cat.' + c)) + '</option>').join('');
    const modeOpts = ['1v1', '2v2'].map((m) => '<option' + (CN.mode === m ? ' selected' : '') + '>' + m + '</option>').join('');
    const scopeOpts = '<option value="global"' + (CN.scope === 'global' ? ' selected' : '') + '>' + esc(t('scope.global')) + '</option>' + C.regions.map((r) => '<option value="' + r.id + '"' + (CN.scope === r.id ? ' selected' : '') + '>' + esc(t('region.' + r.id)) + '</option>').join('');
    const groupOpts = C.groups.map((g) => '<option value="' + g + '"' + (CN.group === g ? ' selected' : '') + '>' + esc(t('grp.' + g)) + '</option>').join('');
    const itemOpts = (d.catalog[CN.group] || []).map((i) => '<option value="' + i.id + '"' + (CN.item === i.id ? ' selected' : '') + '>' + esc(i.name) + '</option>').join('');
    const pos = (id) => { const i = list.indexOf(id); return i >= 0 ? '#' + (i + 1) : t('unranked'); };
    return '<a class="back" href="#/challenges">← ' + esc(t('nav.challenges')) + '</a>' + head(t('chal.new'), t('chal.newLede')) +
      '<div class="notice sim">' + esc(t('sim.note')) + '</div><section class="panel form-grid">' +
      sel('cn_cat', t('ranking'), catOpts) + (spec ? sel('cn_group', t('category'), groupOpts) + sel('cn_item', t('spec.item'), itemOpts || '<option value="">—</option>') : (CN.cat === 'overall' ? sel('cn_mode', t('modality'), modeOpts) : '') + sel('cn_scope', t('scope'), scopeOpts)) +
      (ctx ? sel('cn_challenger', t('challenger'), '<option value="">—</option>' + cands.map((id) => opt(id, CN.challenger, pos(id))).join('')) + sel('cn_defender', t('defender'), '<option value="">—</option>' + list.map((id) => opt(id, CN.defender, pos(id))).join('')) : '') +
      (spec && ctx ? '<label class="check wide"><input type="checkbox" data-change="cn-set" data-k="uses"' + (CN.uses ? ' checked' : '') + '> <span>' + esc(t('spec.attest')) + '</span></label>' : '') + '</section>' +
      (!ctx ? U.empty(t('spec.emptyTitle', { g: t('grp.' + CN.group) }), t('spec.emptyText')) : '') +
      (ctx && !list.length ? '<div class="notice">' + esc(t('chal.noRanked')) + '</div>' : '') +
      (v ? '<section class="panel">' + (v.ok ? '<p class="ok-t">✓ ' + esc(t('chal.allowed')) + '</p>' : '<h3>' + esc(t('chal.notAllowed')) + '</h3>' + U.errList(v.errs)) + '<div class="modal-actions left"><button class="btn primary" data-action="cn-create"' + (v.ok && (!spec || CN.uses) ? '' : ' disabled') + '>' + esc(t('chal.send')) + '</button></div>' + (spec && !CN.uses && v.ok ? '<p class="hint">' + esc(t('spec.attestNeeded')) + '</p>' : '') + '</section>' : '');
  };
  A['cn-set'] = (el) => { const k = el.dataset.k; if (k === 'uses') CN.uses = el.checked; else { CN[k] = el.value; if (['cat', 'mode', 'scope', 'group', 'item'].includes(k)) { CN.challenger = ''; CN.defender = ''; } if (k === 'cat') { if (CN.cat !== 'overall') CN.mode = '1v1'; } } refresh(); };
  A['cn-create'] = () => {
    const d = D(), spec = CN.cat === 'spec', ctx = spec ? E.specCtx(CN.group, CN.item) : E.ctx(CN.cat, CN.mode, CN.scope);
    const r = E.createChallenge(d, ctx, CN.challenger, CN.defender, { usesSpecialty: CN.uses }); if (!r.ok) { U.toast(U.errMsg(r.errs[0]), 'bad'); return; }
    S.save(); CN._seeded = false; CN.defender = ''; CN.challenger = ''; U.toast(t('chal.created'), 'good'); location.hash = '#/challenges/' + r.challenge.id;
  };

  let actAs = 'c';
  A['act-as'] = (el) => { actAs = el.dataset.side; refresh(); };
  const evidenceHtml = (m) => !m ? '<p class="mut">' + esc(t('evidence.none')) + '</p>' : (m.evidence.length ? '<ul class="plain">' + m.evidence.map((e) => '<li>' + esc(U.dt(e.at)) + ' · ' + esc(m.names[e.by]) + ' · ' + (e.url ? '<a href="' + esc(/^https?:/i.test(e.url) ? e.url : '#') + '" target="_blank" rel="noopener noreferrer">' + esc(e.url) + '</a> ' : '') + esc(e.note) + '</li>').join('') + '</ul>' : '<p class="mut">' + esc(t('evidence.none')) + '</p>');
  P.challenge = (d, a) => {
    const c = E.chal(d, a[0]); if (!c) return U.empty(t('notFound'), '', '<a class="btn ghost" href="#/challenges">' + esc(t('nav.challenges')) + '</a>');
    const m = c.matchId ? E.match(d, c.matchId) : null, od = E.deadlineState(c), sideName = (s) => c.names[s];
    let actions = '';
    if (c.status === 'pending') actions = actAs === 'd' ? '<button class="btn primary" data-action="ch-accept" data-id="' + c.id + '">' + esc(t('chal.accept')) + '</button><button class="btn danger" data-action="ch-refuse" data-id="' + c.id + '">' + esc(t('chal.refuse')) + '</button>' : '<button class="btn ghost" data-action="ch-cancel" data-id="' + c.id + '">' + esc(t('chal.cancel')) + '</button>';
    if (c.status === 'accepted') actions = '<button class="btn primary" data-action="ch-submit" data-id="' + c.id + '">' + esc(t('match.submit')) + '</button>' + (c.ctx.startsWith('spec.') ? '' : '');
    if (m && ['pending_confirmation', 'awaiting_evidence', 'under_review'].includes(m.status)) {
      if (!m.confirm[actAs]) actions += '<button class="btn primary" data-action="m-confirm" data-id="' + m.id + '">' + esc(t('match.confirm')) + '</button><button class="btn danger" data-action="m-dispute" data-id="' + m.id + '">' + esc(t('match.dispute')) + '</button>';
      actions += '<button class="btn ghost" data-action="m-evidence" data-id="' + m.id + '">' + esc(t('match.addEvidence')) + '</button>';
    }
    const hist = c.history.map((h) => '<li><time>' + esc(U.dt(h.at)) + '</time> ' + esc(t('h.' + h.k, { c: c.names.c, d: c.names.d, side: h.side ? sideName(h.side) : '', w: h.winner ? sideName(h.winner) : '' })) + '</li>').join('');
    return '<a class="back" href="#/challenges">← ' + esc(t('nav.challenges')) + '</a><section class="versus"><div class="vs-side ' + (c.result === 'c' ? 'won' : '') + '"><small>' + esc(t('challenger')) + (c.rankAt.c ? ' · #' + c.rankAt.c : '') + '</small><b>' + esc(c.names.c) + '</b></div><div class="vs-mid">VS<small>' + esc(U.ctxLabel(d, c.ctx)) + '</small></div><div class="vs-side ' + (c.result === 'd' ? 'won' : '') + '"><small>' + esc(t('defender')) + ' · #' + c.rankAt.d + '</small><b>' + esc(c.names.d) + '</b></div></section>' +
      '<div class="chips center">' + U.statusBadge('cs', c.status) + (od ? U.badge('bad', t('od.' + od)) : '') + (m ? U.statusBadge('ms', m.status) : '') + (c.resultType === 'wo' ? U.badge('mute', 'W.O.') : '') + '</div>' +
      '<div class="grid2"><section class="panel"><h2>' + esc(t('details')) + '</h2><dl class="dl"><dt>' + esc(t('created')) + '</dt><dd>' + esc(U.dt(c.createdAt)) + '</dd><dt>' + esc(t('acceptDeadline')) + '</dt><dd>' + esc(U.dt(c.acceptDeadline)) + (c.status === 'pending' ? ' <small class="mut">(' + esc(U.rel(c.acceptDeadline)) + ')</small>' : '') + '</dd><dt>' + esc(t('matchDeadline')) + '</dt><dd>' + esc(c.matchDeadline ? U.dt(c.matchDeadline) : t('afterAccept')) + (c.status === 'accepted' && c.matchDeadline ? ' <small class="mut">(' + esc(U.rel(c.matchDeadline)) + ')</small>' : '') + '</dd><dt>' + esc(t('absences')) + '</dt><dd>' + esc(c.names.c) + ': ' + c.absences.c + ' · ' + esc(c.names.d) + ': ' + c.absences.d + '</dd><dt>' + esc(t('evidenceStatus')) + '</dt><dd>' + (m ? U.statusBadge('ms', m.status) : esc(t('evidence.none'))) + '</dd><dt>' + esc(t('adminDecision')) + '</dt><dd>' + (c.adminDecision ? esc(t('dec.' + c.adminDecision.outcome)) + ' — ' + esc(c.adminDecision.by) + (c.adminDecision.text ? ': ' + esc(c.adminDecision.text) : '') : (c.status === 'refused' ? esc(t('dec.awaiting')) : '—')) + '</dd></dl>' +
      '<h3 class="sub-h">' + esc(t('evidence')) + '</h3>' + evidenceHtml(m) + '</section>' +
      '<section class="panel"><h2>' + esc(t('timeline')) + '</h2><ul class="timeline">' + hist + '</ul></section></div>' +
      (E.ACTIVE.includes(c.status) ? '<section class="panel sim"><h2>' + esc(t('sim.title')) + '</h2><p class="hint">' + esc(t('sim.note')) + '</p><div class="seg" role="group" aria-label="' + esc(t('actAs')) + '"><span>' + esc(t('actAs')) + '</span><button class="' + (actAs === 'c' ? 'on' : '') + '" data-action="act-as" data-side="c">' + esc(c.names.c) + '</button><button class="' + (actAs === 'd' ? 'on' : '') + '" data-action="act-as" data-side="d">' + esc(c.names.d) + '</button></div><div class="btn-row">' + (actions || '<span class="mut">' + esc(t('sim.waitStaff')) + '</span>') + '</div>' + (c.status === 'refused' ? '<p class="hint">' + esc(t('refuse.note')) + '</p>' : '') + '</section>' : '');
  };
  const save = (msg) => { S.save(); if (msg) U.toast(msg, 'good'); refresh(); };
  A['ch-accept'] = (el) => { const r = E.accept(D(), el.dataset.id); if (r.ok) save(t('toast.accepted')); };
  A['ch-refuse'] = (el) => U.confirm(t('chal.refuse'), t('refuse.confirm'), () => { E.refuse(D(), el.dataset.id); save(t('toast.refused')); }, true);
  A['ch-cancel'] = (el) => U.confirm(t('chal.cancel'), t('confirm.sure'), () => { E.cancel(D(), el.dataset.id, 'c'); save(); }, true);
  A['ch-submit'] = (el) => {
    const d = D(), c = E.chal(d, el.dataset.id);
    U.form({ title: t('match.submit'), intro: esc(t('match.submitIntro')), submit: t('match.submit'), fields: [{ name: 'w', label: t('winner'), type: 'select', required: true, options: [{ v: 'c', l: c.names.c }, { v: 'd', l: c.names.d }], value: actAs }], onSubmit: (v) => { const r = E.submitResult(d, c.id, actAs, v.w); if (!r.ok) return t('err.badState'); save(t('toast.submitted')); } });
  };
  A['m-confirm'] = (el) => { E.confirm(D(), el.dataset.id, actAs, true); save(t('toast.confirmed')); };
  A['m-dispute'] = (el) => U.confirm(t('match.dispute'), t('dispute.confirm'), () => { E.confirm(D(), el.dataset.id, actAs, false); save(t('toast.disputed')); }, true);
  A['m-evidence'] = (el) => U.form({ title: t('match.addEvidence'), intro: esc(t('evidence.sim')), fields: [{ name: 'url', label: t('evidence.link'), type: 'url', hint: 'https://…' }, { name: 'note', label: t('evidence.note'), type: 'textarea' }], onSubmit: (v) => { if (!v.url && !v.note) return t('err.required'); if (v.url && !/^https?:\/\//i.test(v.url)) return t('err.url'); E.addEvidence(D(), el.dataset.id, actAs, v.url, v.note); save(t('toast.evidence')); } });

  /* ===================== MATCHES ===================== */
  P.matches = (d, a) => {
    const f = a[0] || 'approved';
    const stat = ['approved', 'pending_confirmation', 'awaiting_evidence', 'under_review', 'disputed', 'rejected'];
    const all = d.matches.slice().sort((x, y) => (y.approvedAt || y.createdAt) - (x.approvedAt || x.createdAt));
    const list = all.filter((m) => f === 'all' || m.status === f);
    const rows = list.map((m) => {
      const when = m.approvedAt || m.createdAt;
      const w = m.winner ? m.names[m.winner] : '—';
      const pc = m.positionChanges.length ? '<details><summary>' + m.positionChanges.length + '</summary><ul class="plain">' + m.positionChanges.map((x) => '<li>' + esc(nameOf(d, m.mode, x.id)) + ' ' + esc(posChange(x)) + '</li>').join('') + '</ul></details>' : '—';
      return '<tr><td>' + esc(U.date(when)) + '</td><td class="hide-sm">' + esc(U.ctxLabel(d, m.ctx)) + '</td><td><a href="#/challenges/' + esc(m.challengeId) + '">' + esc(m.names.c) + ' <span class="vs">vs</span> ' + esc(m.names.d) + '</a></td><td>' + esc(w) + (m.type === 'wo' ? ' ' + U.badge('mute', 'W.O.') : '') + '</td><td class="hide-sm">' + pc + '</td><td>' + (m.type === 'wo' ? U.badge('mute', t('evidence.na')) : U.statusBadge('ms', m.status)) + '</td></tr>';
    }).join('');
    return head(t('nav.matches'), t('matches.lede')) +
      tabs([{ label: t('ms.approved'), href: '#/matches/approved', on: f === 'approved' }, { label: t('matches.inValidation'), href: '#/matches/all', on: f === 'all' }].concat(stat.slice(1).map((s) => ({ label: t('ms.' + s), href: '#/matches/' + s, on: f === s })))) +
      (list.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>' + esc(t('date')) + '</th><th class="hide-sm">' + esc(t('ranking')) + '</th><th>' + esc(t('match')) + '</th><th>' + esc(t('winner')) + '</th><th class="hide-sm">' + esc(t('posChange')) + '</th><th>' + esc(t('evidenceStatus')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : U.empty(t('matches.emptyTitle'), t('matches.emptyText')));
  };

  /* ===================== HALL OF FAME ===================== */
  P.hof = (d) => {
    const types = ['former1', 'globalChampion', 'regionalChampion', 'seasonWinner', 'achievement'];
    const block = (ty) => {
      const l = d.hof.filter((h) => h.type === ty).sort((a, b) => b.at - a.at); if (!l.length) return '';
      return '<section class="panel"><h2>' + esc(t('hof.type.' + ty)) + '</h2><ul class="hof">' + l.map((h) => '<li><div class="hof-main"><b>' + (h.entity && E.ent(d, h.mode || '1v1', h.entity) ? entLink(h.mode || '1v1', h.entity, h.name) : esc(h.name)) + '</b><small>' + esc(h.ctx ? U.ctxLabel(d, h.ctx) : '') + (h.label ? esc(h.label) : '') + ' · ' + esc(t('season')) + ' ' + esc(h.season) + (h.note ? ' · ' + esc(h.note) : '') + '</small></div><time>' + esc(U.date(h.at)) + '</time></li>').join('') + '</ul></section>';
    };
    const body = types.map(block).join('');
    const past = d.pastSeasons.length ? '<section class="panel"><h2>' + esc(t('hof.seasons')) + '</h2>' + d.pastSeasons.slice().reverse().map((s) => '<details class="season"><summary>' + esc(s.name) + ' <small>' + esc(U.date(s.startedAt)) + ' → ' + esc(U.date(s.endedAt)) + '</small></summary>' + (Object.keys(s.rankings).length ? Object.keys(s.rankings).map((ctx) => '<h4>' + esc(s.rankings[ctx].label ? U.ctxLabel(d, ctx).split(':')[0] + ': ' + s.rankings[ctx].label : U.ctxLabel(d, ctx)) + '</h4><ol class="small">' + s.rankings[ctx].entries.slice(0, 5).map((e) => '<li>' + esc(e.name) + '</li>').join('') + '</ol>').join('') : '<p class="mut">' + esc(t('lb.emptyShort')) + '</p>') + '</details>').join('') + '</section>' : '';
    return head(t('nav.hof'), t('hof.lede')) + (body || past ? body + past : U.empty(t('hof.emptyTitle'), t('hof.emptyText'))) + '<p class="hint">' + esc(t('hof.permanent')) + '</p>';
  };

  /* ===================== RULES ===================== */
  P.rules = () => {
    const secs = SC.i18n.rules();
    return head(t('nav.rules'), t('rules.lede')) + '<div class="rules-layout"><nav class="toc" aria-label="' + esc(t('rules.toc')) + '">' + secs.map((s, i) => '<a href="#/rules" data-scroll="r' + i + '">' + esc(s.h) + '</a>').join('') + '</nav><div>' +
      secs.map((s, i) => '<section class="panel rule" id="r' + i + '"><h2>' + esc(s.h) + '</h2>' + (s.p ? s.p.map((x) => '<p>' + esc(x) + '</p>').join('') : '') + (s.l ? '<ul>' + s.l.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') + '</section>').join('') + '</div></div>';
  };

  /* ===================== public forms ===================== */
  const countryField = (v) => ({ name: 'country', label: t('country'), required: true, list: 'countries', value: v || '', maxlength: 40 });
  const nameTaken = (d, n, except) => d.players.some((p) => p.id !== except && p.name.toLowerCase() === n.toLowerCase());
  A['player-register'] = () => {
    const d = D();
    U.form({ title: t('players.register'), intro: esc(t('players.registerIntro')), submit: t('players.register'), fields: [{ name: 'name', label: t('robloxName'), required: true, maxlength: 20 }, countryField(), { name: 'region', label: t('region'), type: 'select', required: true, options: C.regions.map((r) => ({ v: r.id, l: t('region.' + r.id) })) }, { name: 'verify', label: t('verifyNote'), type: 'textarea', required: true, hint: t('verifyHint') }],
      onSubmit: (v) => { if (nameTaken(d, v.name)) return t('err.nameTaken'); const p = { id: S.uid('p'), name: v.name, country: v.country, region: v.region, verified: false, verifyNote: v.verify, registeredAt: S.now(), titles: [] }; d.players.push(p); S.save(); U.toast(t('toast.playerRegistered'), 'good'); location.hash = '#/players/' + p.id; } });
  };
  A['player-edit'] = (el) => {
    const d = D(), p = E.player(d, el.dataset.id);
    U.form({ title: t('editProfile'), intro: esc(t('editNote')), fields: [{ name: 'name', label: t('robloxName'), required: true, value: p.name, maxlength: 20 }, countryField(p.country)], onSubmit: (v) => { if (nameTaken(d, v.name, p.id)) return t('err.nameTaken'); p.name = v.name; p.country = v.country; S.save(); refresh(); U.toast(t('toast.saved'), 'good'); } });
  };
  A['region-request'] = (el) => {
    const d = D(), p = E.player(d, el.dataset.id);
    U.form({ title: t('regionRequest'), intro: esc(t('regionRequest.intro')), fields: [{ name: 'to', label: t('newRegion'), type: 'select', required: true, options: C.regions.filter((r) => r.id !== p.region).map((r) => ({ v: r.id, l: t('region.' + r.id) })) }, { name: 'note', label: t('verifyNote'), type: 'textarea', required: true }], submit: t('request.send'),
      onSubmit: (v) => { d.requests.push({ id: S.uid('rq'), type: 'region', playerId: p.id, to: v.to, note: v.note, status: 'pending', createdAt: S.now() }); S.save(); U.toast(t('toast.requestSent'), 'good'); } });
  };
  A['test-request'] = (el) => {
    const d = D(), p = E.player(d, el.dataset.id);
    const opts = []; C.groups.forEach((g) => d.catalog[g].forEach((i) => opts.push({ v: g + '.' + i.id, l: t('grp.' + g + '.one') + ': ' + i.name })));
    if (!opts.length) { U.toast(t('spec.emptyText'), 'warn'); return; }
    U.form({ title: t('testRequest'), intro: esc(t('testRequest.intro')), submit: t('request.send'), fields: [{ name: 'item', label: t('spec.item'), type: 'select', required: true, options: opts }, { name: 'note', label: t('evidence.note'), type: 'textarea', required: true }],
      onSubmit: (v) => { const [g, id] = v.item.split('.'); d.requests.push({ id: S.uid('rq'), type: 'test', playerId: p.id, group: g, item: id, note: v.note, status: 'pending', createdAt: S.now() }); S.save(); U.toast(t('toast.requestSent'), 'good'); } });
  };
  const freePlayers = (d) => d.players.filter((p) => d.settings.allowMultipleTeams || !d.teams.some((x) => x.active !== false && x.members.includes(p.id)));
  A['team-register'] = () => {
    const d = D(), fp = freePlayers(d);
    if (fp.length < 2) { U.toast(t('teams.needPlayers'), 'warn'); return; }
    const opts = fp.map((p) => ({ v: p.id, l: p.name + ' (' + U.regionAbbr(p.region) + ')' }));
    U.form({ title: t('teams.register'), intro: esc(t('teams.registerIntro')), submit: t('teams.register'), fields: [{ name: 'name', label: t('teamName'), required: true, maxlength: 30 }, { name: 'm1', label: t('member') + ' 1', type: 'select', required: true, options: opts }, { name: 'm2', label: t('member') + ' 2', type: 'select', required: true, options: opts, value: opts[1].v }, { name: 'region', label: t('region'), type: 'select', required: true, options: C.regions.map((r) => ({ v: r.id, l: t('region.' + r.id) })), hint: t('teamRegionHint') }],
      onSubmit: (v) => { if (v.m1 === v.m2) return t('err.sameMember'); if (d.teams.some((x) => x.name.toLowerCase() === v.name.toLowerCase())) return t('err.nameTaken'); const x = { id: S.uid('t'), name: v.name, members: [v.m1, v.m2], region: v.region, active: true, registeredAt: S.now(), titles: [], rosterLog: [] }; d.teams.push(x); const inAdmin = !!S.session() && location.hash.indexOf('#/admin') === 0; if (inAdmin) S.audit(S.session(), 'team.add', x.name + ' · ' + x.region); S.save(); U.toast(t('toast.teamRegistered'), 'good'); if (inAdmin) refresh(); else location.hash = '#/teams/' + x.id; } });
  };
  A['roster-request'] = (el) => {
    const d = D(), x = E.team(d, el.dataset.id), fp = freePlayers(d).filter((p) => !x.members.includes(p.id));
    if (!fp.length) { U.toast(t('teams.needPlayers'), 'warn'); return; }
    U.form({ title: t('rosterRequest'), intro: esc(t('rosterRequest.intro')), submit: t('request.send'), fields: [{ name: 'out', label: t('memberOut'), type: 'select', required: true, options: E.members(d, x).map((m) => ({ v: m.id, l: m.name })) }, { name: 'inn', label: t('memberIn'), type: 'select', required: true, options: fp.map((p) => ({ v: p.id, l: p.name })) }, { name: 'note', label: t('reason'), type: 'textarea', required: true }],
      onSubmit: (v) => { d.requests.push({ id: S.uid('rq'), type: 'roster', teamId: x.id, out: v.out, inn: v.inn, note: v.note, status: 'pending', createdAt: S.now() }); S.save(); U.toast(t('toast.requestSent'), 'good'); refresh(); } });
  };
})();
