/* Shindo Competitive — LOCAL administrative panel (prototype).
   IMPORTANT: the access control below is client-side only. It is NOT security: anyone with the browser can bypass it. */
(function () {
  const SC = window.SC, S = SC.store, E = SC.engine, U = SC.ui, C = SC.config, P = SC.pages, A = SC.actions;
  const t = U.t, esc = U.esc, D = () => S.d;
  const refresh = () => SC.app.refresh();
  const actor = () => S.session();
  const done = (msg) => { S.save(); if (msg) U.toast(msg, 'good'); refresh(); };
  const adm = (perm, fn) => (el, ev) => { if (!actor() || (perm && !S.can(perm))) { U.toast(t('admin.denied'), 'bad'); return; } return fn(el, ev); };
  const TABS = [['dashboard', null], ['requests', 'requests'], ['players', 'players'], ['teams', 'teams'], ['rankings', 'rankings'], ['specialties', 'specialties'], ['matches', 'matches'], ['challenges', 'challenges'], ['punishments', 'punishments'], ['seasons', 'seasons'], ['hof', 'hof'], ['audit', 'audit'], ['data', 'data'], ['staff', 'staff']];
  const tbl = (heads, rows) => '<div class="table-wrap"><table class="tbl"><thead><tr>' + heads.map((h) => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  const btn = (action, label, attrs, cls) => '<button class="btn sm ' + (cls || 'ghost') + '" data-action="' + action + '" ' + (attrs || '') + '>' + esc(label) + '</button>';
  const idA = (id, extra) => 'data-id="' + esc(id) + '"' + (extra || '');
  const regionSel = (v) => C.regions.map((r) => ({ v: r.id, l: t('region.' + r.id) }));
  const noteField = (req) => ({ name: 'note', label: t('reason'), type: 'textarea', required: !!req });
  const TT = ['former1', 'globalChampion', 'regionalChampion', 'swordMaster', 'custom'];

  /* ---------------- login gate ---------------- */
  function login() {
    const list = S.staffList();
    const banner = '<div class="notice warn">' + esc(t('admin.notSecure')) + '</div>';
    if (!list.length) return '<header class="page-head"><div><h1>' + esc(t('nav.admin')) + '</h1><p class="lede">' + esc(t('admin.firstRun')) + '</p></div></header>' + banner + '<form class="panel form-grid" data-form="staff-first"><div class="field"><label>' + esc(t('staff.name')) + '</label><input name="name" required maxlength="30"></div><div class="field"><label>' + esc(t('staff.role')) + '</label><input value="' + esc(t('role.founder')) + '" disabled></div><div class="modal-actions left wide"><button class="btn primary" type="submit">' + esc(t('admin.createFounder')) + '</button></div></form>';
    return '<header class="page-head"><div><h1>' + esc(t('nav.admin')) + '</h1><p class="lede">' + esc(t('admin.loginLede')) + '</p></div></header>' + banner + '<form class="panel form-grid" data-form="staff-login"><div class="field"><label>' + esc(t('staff.member')) + '</label><select name="id">' + list.map((s) => '<option value="' + s.id + '">' + esc(s.name) + ' — ' + esc(t('role.' + s.role)) + '</option>').join('') + '</select></div><div class="modal-actions left wide"><button class="btn primary" type="submit">' + esc(t('admin.enter')) + '</button></div></form>';
  }
  SC.forms = SC.forms || {};
  SC.forms['staff-first'] = (v) => { const s = S.addStaff(v.name, 'founder'); S.login(s.id); S.audit(s, 'staff.add', s.name + ' · founder'); S.save(); refresh(); };
  SC.forms['staff-login'] = (v) => { S.login(v.id); refresh(); };
  A['admin-logout'] = () => { S.logout(); refresh(); };

  /* ---------------- dashboard ---------------- */
  const reviewMatches = (d) => d.matches.filter((m) => ['under_review', 'disputed'].includes(m.status));
  const staffChals = (d) => d.challenges.filter((c) => c.status === 'refused' || E.deadlineState(c) || c.absences.c >= 2 || c.absences.d >= 2);
  const card = (n, label, href) => '<a class="qcard' + (n ? ' hot' : '') + '" href="' + href + '"><b>' + n + '</b><span>' + esc(label) + '</span></a>';
  const T = {};
  T.dashboard = (d) => {
    const pend = d.requests.filter((r) => r.status === 'pending').length;
    return '<h2>' + esc(t('admin.dashboard')) + '</h2><div class="qgrid">' + card(reviewMatches(d).length, t('q.matches'), '#/admin/matches') + card(staffChals(d).length, t('q.challenges'), '#/admin/challenges') + card(pend, t('q.requests'), '#/admin/requests') + card(d.players.filter((p) => !p.verified).length, t('q.unverified'), '#/admin/players') + card(E.inactivity(d).length, t('q.inactive'), '#/admin/seasons') + card(d.punishments.filter((x) => x.active).length, t('q.punishments'), '#/admin/punishments') + '</div>' +
      '<div class="panel"><h3>' + esc(t('admin.datasetNow')) + '</h3><p>' + (S.isDemo() ? U.badge('bad', t('demo.label')) + ' ' + esc(t('demo.active')) : U.badge('good', t('real.label')) + ' ' + esc(t('real.active'))) + '</p><p class="mut">' + esc(t('season')) + ': ' + esc(d.season.name) + ' · ' + esc(t('storageNote')) + '</p></div>';
  };

  /* ---------------- requests ---------------- */
  T.requests = (d) => {
    const pend = d.requests.filter((r) => r.status === 'pending'), hist = d.requests.filter((r) => r.status !== 'pending').slice(-15).reverse();
    const row = (r) => {
      let what = '';
      if (r.type === 'region') { const p = E.player(d, r.playerId); what = esc(p ? p.name : '?') + ': ' + esc(U.regionAbbr(p && p.region)) + ' → ' + esc(U.regionAbbr(r.to)); }
      if (r.type === 'roster') { const x = E.team(d, r.teamId); what = esc(x ? x.name : '?') + ': ' + esc(nm(d, r.out)) + ' → ' + esc(nm(d, r.inn)); }
      if (r.type === 'test') { const it = (d.catalog[r.group] || []).find((i) => i.id === r.item); what = esc(nm(d, r.playerId)) + ' · ' + esc(t('grp.' + r.group + '.one')) + ': ' + esc(it ? it.name : '?'); }
      return '<tr><td>' + esc(t('req.' + r.type)) + '</td><td>' + what + '<small class="block mut">' + esc(r.note || '') + '</small></td><td>' + esc(U.date(r.createdAt)) + '</td><td>' + (r.status === 'pending' ? btn('rq-approve', t('approve'), idA(r.id), 'primary') + ' ' + btn('rq-reject', t('reject'), idA(r.id), 'danger') : U.badge(r.status === 'approved' ? 'good' : 'bad', t('rs.' + r.status))) + '</td></tr>';
    };
    return '<h2>' + esc(t('tab.requests')) + '</h2>' + (pend.length ? tbl([t('type'), t('details'), t('date'), ''], pend.map(row)) : '<p class="mut">' + esc(t('req.none')) + '</p>') + (hist.length ? '<h3 class="sub-h">' + esc(t('history')) + '</h3>' + tbl([t('type'), t('details'), t('date'), t('status')], hist.map(row)) : '');
  };
  const nm = (d, id) => { const p = E.player(d, id); return p ? p.name : '?'; };
  A['rq-approve'] = adm('requests', (el) => {
    const d = D(), r = d.requests.find((x) => x.id === el.dataset.id);
    U.form({ title: t('approve'), fields: [noteField(false)], onSubmit: (v) => {
      if (r.type === 'region') { const p = E.player(d, r.playerId); const from = p.region; E.removeEverywhere(d, '1v1', p.id, actor(), 'region change'); p.region = r.to; S.audit(actor(), 'req.region', p.name + ' ' + from + ' → ' + r.to + (v.note ? ' · ' + v.note : '')); }
      if (r.type === 'roster') { const x = E.team(d, r.teamId); if (!E.player(d, r.inn)) return t('err.invalidEntities'); x.members = x.members.map((m) => (m === r.out ? r.inn : m)); x.rosterLog = x.rosterLog || []; x.rosterLog.push({ at: S.now(), text: nm(d, r.out) + ' → ' + nm(d, r.inn) }); S.audit(actor(), 'req.roster', x.name + ' · ' + nm(d, r.out) + ' → ' + nm(d, r.inn) + (v.note ? ' · ' + v.note : '')); }
      if (r.type === 'test') { const res = E.place(d, E.specCtx(r.group, r.item), r.playerId, null, actor(), 'staff test approved'); if (!res.ok) return t('err.' + res.err, res); }
      r.status = 'approved'; r.decidedBy = actor().name; done(t('toast.saved')); } });
  });
  A['rq-reject'] = adm('requests', (el) => {
    const d = D(), r = d.requests.find((x) => x.id === el.dataset.id);
    U.form({ title: t('reject'), danger: true, fields: [noteField(true)], onSubmit: (v) => { r.status = 'rejected'; r.decidedBy = actor().name; S.audit(actor(), 'req.reject', t('req.' + r.type) + ' · ' + v.note); done(t('toast.saved')); } });
  });

  /* ---------------- players ---------------- */
  const titleChips = (e, kind) => (e.titles || []).map((ti, i) => '<span class="chip gold">' + esc(U.titleLabel(ti)) + ' <button class="x" data-action="at-del" data-kind="' + kind + '" data-id="' + esc(e.id) + '" data-idx="' + i + '" aria-label="' + esc(t('remove')) + '">×</button></span>').join('') + '<button class="chip add" data-action="at-add" data-kind="' + kind + '" data-id="' + esc(e.id) + '">+ ' + esc(t('title')) + '</button>';
  T.players = (d) => '<div class="sec-row"><h2>' + esc(t('tab.players')) + '</h2>' + btn('ap-add', t('players.register'), '', 'primary') + '</div><div class="filters"><input type="search" data-filter="#ptable" placeholder="' + esc(t('search')) + '" aria-label="' + esc(t('search')) + '"></div>' +
    (d.players.length ? '<div class="table-wrap"><table class="tbl filterable" id="ptable"><thead><tr><th>' + esc(t('player')) + '</th><th>' + esc(t('region')) + '</th><th>' + esc(t('status')) + '</th><th>' + esc(t('titles')) + '</th><th></th></tr></thead><tbody>' + d.players.map((p) => {
      const susp = E.suspended(d, '1v1', p.id);
      return '<tr data-s="' + esc((p.name + ' ' + p.country).toLowerCase()) + '"><td><a href="#/players/' + p.id + '">' + esc(p.name) + '</a><small class="block mut">' + esc(p.country) + '</small>' + (p.verifyNote ? '<small class="block mut">“' + esc(p.verifyNote) + '”</small>' : '') + '</td><td>' + esc(U.regionAbbr(p.region)) + '</td><td>' + (p.verified ? U.badge('good', t('verified')) : U.badge('warn', t('unverified'))) + (susp ? U.badge('bad', t('suspended')) : '') + '</td><td class="titles-cell">' + titleChips(p, 'player') + '</td><td class="act">' + btn('ap-edit', t('edit'), idA(p.id)) + btn('ap-verify', p.verified ? t('unverify') : t('verify'), idA(p.id)) + (susp ? btn('pn-lift-player', t('lift'), idA(p.id)) : btn('pn-add', t('suspend'), idA(p.id), 'danger')) + '</td></tr>';
    }).join('') + '</tbody></table></div>' : U.empty(t('players.emptyTitle'), t('players.emptyText')));
  const playerFields = (p) => [{ name: 'name', label: t('robloxName'), required: true, value: p && p.name, maxlength: 20 }, { name: 'country', label: t('country'), required: true, list: 'countries', value: p && p.country }, { name: 'region', label: t('region'), type: 'select', required: true, options: regionSel(), value: p && p.region }, { name: 'verified', label: t('verified'), type: 'checkbox', value: p ? p.verified : true, hint: t('verifyHint') }];
  const taken = (d, n, id) => d.players.some((p) => p.id !== id && p.name.toLowerCase() === n.toLowerCase());
  A['ap-add'] = adm('players', () => { const d = D(); U.form({ title: t('players.register'), fields: playerFields(null), onSubmit: (v) => { if (taken(d, v.name)) return t('err.nameTaken'); const p = { id: S.uid('p'), name: v.name, country: v.country, region: v.region, verified: v.verified, registeredAt: S.now(), titles: [] }; d.players.push(p); S.audit(actor(), 'player.add', p.name + ' · ' + p.region); done(t('toast.playerRegistered')); } }); });
  A['ap-edit'] = adm('players', (el) => {
    const d = D(), p = E.player(d, el.dataset.id);
    U.form({ title: t('editProfile'), fields: playerFields(p).concat([noteField(false)]), onSubmit: (v) => {
      if (taken(d, v.name, p.id)) return t('err.nameTaken');
      if (v.region !== p.region) E.removeEverywhere(d, '1v1', p.id, actor(), 'region reassigned');
      if (!v.verified && p.verified) E.removeEverywhere(d, '1v1', p.id, actor(), 'verification removed');
      S.audit(actor(), 'player.edit', p.name + ' → ' + v.name + ' · ' + v.country + ' · ' + p.region + '→' + v.region + (v.note ? ' · ' + v.note : ''));
      Object.assign(p, { name: v.name, country: v.country, region: v.region, verified: v.verified }); done(t('toast.saved')); } });
  });
  A['ap-verify'] = adm('players', (el) => { const d = D(), p = E.player(d, el.dataset.id); p.verified = !p.verified; if (!p.verified) E.removeEverywhere(d, '1v1', p.id, actor(), 'verification removed'); S.audit(actor(), 'player.verify', p.name + ' · ' + p.verified); done(); });
  A['at-add'] = adm(null, (el) => {
    const d = D(), kind = el.dataset.kind, e = kind === 'team' ? E.team(d, el.dataset.id) : E.player(d, el.dataset.id);
    U.form({ title: t('title') + ' · ' + e.name, fields: [{ name: 'key', label: t('title'), type: 'select', options: TT.map((k) => ({ v: k, l: k === 'custom' ? t('title.custom') : t('title.' + k) })) }, { name: 'text', label: t('title.customText'), maxlength: 30, hint: t('title.customHint') }, noteField(false)], onSubmit: (v) => {
      if (v.key === 'custom' && !v.text) return t('err.required'); e.titles = e.titles || []; e.titles.push({ key: v.key, text: v.text, at: S.now() }); S.audit(actor(), 'title.add', e.name + ' · ' + (v.key === 'custom' ? v.text : v.key) + (v.note ? ' · ' + v.note : '')); done(t('toast.saved')); } });
  });
  A['at-del'] = adm(null, (el) => { const d = D(), e = el.dataset.kind === 'team' ? E.team(d, el.dataset.id) : E.player(d, el.dataset.id); const ti = e.titles.splice(+el.dataset.idx, 1)[0]; S.audit(actor(), 'title.remove', e.name + ' · ' + U.titleLabel(ti)); done(); });

  /* ---------------- teams ---------------- */
  T.teams = (d) => '<div class="sec-row"><h2>' + esc(t('tab.teams')) + '</h2>' + btn('team-register', t('teams.register'), '', 'primary') + '</div>' +
    (d.teams.length ? tbl([t('team'), t('members'), t('region'), t('titles'), ''], d.teams.map((x) => '<tr><td><a href="#/teams/' + x.id + '">' + esc(x.name) + '</a> ' + (x.active === false ? U.badge('bad', t('dissolved')) : '') + '</td><td>' + E.members(d, x).map((m) => esc(m.name)).join(' + ') + '</td><td>' + esc(U.regionAbbr(x.region)) + '</td><td class="titles-cell">' + titleChips(x, 'team') + '</td><td class="act">' + (x.active === false ? '' : btn('at-edit', t('edit'), idA(x.id)) + btn('at-dissolve', t('dissolve'), idA(x.id), 'danger')) + '</td></tr>')) : U.empty(t('teams.emptyTitle'), t('teams.emptyText')));
  A['at-edit'] = adm('teams', (el) => {
    const d = D(), x = E.team(d, el.dataset.id);
    U.form({ title: t('editTeam'), fields: [{ name: 'name', label: t('teamName'), required: true, value: x.name, maxlength: 30 }, { name: 'region', label: t('region'), type: 'select', options: regionSel(), value: x.region, hint: t('teamRegionHint') }, noteField(false)], onSubmit: (v) => {
      if (d.teams.some((o) => o.id !== x.id && o.name.toLowerCase() === v.name.toLowerCase())) return t('err.nameTaken');
      if (v.region !== x.region) E.removeEverywhere(d, '2v2', x.id, actor(), 'team region reassigned');
      S.audit(actor(), 'team.edit', x.name + ' → ' + v.name + ' · ' + x.region + '→' + v.region + (v.note ? ' · ' + v.note : '')); x.name = v.name; x.region = v.region; done(t('toast.saved')); } });
  });
  A['at-dissolve'] = adm('teams', (el) => {
    const d = D(), x = E.team(d, el.dataset.id);
    U.form({ title: t('dissolve') + ' · ' + x.name, intro: esc(t('dissolve.note')), danger: true, fields: [noteField(true)], onSubmit: (v) => { E.removeEverywhere(d, '2v2', x.id, actor(), 'dissolved'); d.challenges.forEach((c) => { if (c.mode === '2v2' && E.ACTIVE.includes(c.status) && (c.challenger === x.id || c.defender === x.id)) E.cancel(d, c.id, 'staff', actor(), 'team dissolved'); }); x.active = false; S.audit(actor(), 'team.dissolve', x.name + ' · ' + v.note); done(t('toast.saved')); } });
  });

  /* ---------------- rankings (shared editor) ---------------- */
  const AR = { cat: 'overall', mode: '1v1', scope: 'global' }, AS = { group: 'bloodlines', item: '' };
  function editor(d, ctx) {
    const p = E.parse(ctx), list = E.list(d, ctx), cap = E.cap(ctx);
    const rows = list.map((id, i) => '<tr class="' + (i < 3 ? 'r' + (i + 1) : '') + '"><td class="rk"><span class="rn">' + (i + 1) + '</span></td><td>' + esc(E.name(d, p.mode, id)) + (p.mode === '2v2' ? '<small class="block mut">' + E.members(d, E.team(d, id)).map((m) => esc(m.name)).join(' + ') + '</small>' : '') + '</td><td class="act">' + btn('ar-up', '↑', idA(id, ' data-ctx="' + esc(ctx) + '" aria-label="up"')) + btn('ar-down', '↓', idA(id, ' data-ctx="' + esc(ctx) + '" aria-label="down"')) + btn('ar-move', t('moveTo'), idA(id, ' data-ctx="' + esc(ctx) + '"')) + btn('ar-remove', t('remove'), idA(id, ' data-ctx="' + esc(ctx) + '"'), 'danger') + '</td></tr>').join('');
    return '<div class="sec-row"><h3>' + esc(U.ctxLabel(d, ctx)) + ' <small>' + list.length + '/' + cap + '</small></h3>' + btn('ar-add', t('rank.add'), 'data-ctx="' + esc(ctx) + '"', 'primary') + '</div>' + (list.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th class="rk">#</th><th>' + esc(p.mode === '2v2' ? t('team') : t('player')) + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<p class="mut">' + esc(t('lb.emptyShort')) + '</p>');
  }
  T.rankings = (d) => {
    const sel = (k, label, opts) => '<div class="field"><label>' + esc(label) + '</label><select data-change="ar-set" data-k="' + k + '">' + opts + '</select></div>';
    if (AR.cat === 'tournament') AR.mode = '1v1';
    const ctx = E.ctx(AR.cat, AR.mode, AR.scope);
    return '<h2>' + esc(t('tab.rankings')) + '</h2><p class="hint">' + esc(t('rank.adminNote')) + '</p><div class="form-grid inline">' +
      sel('cat', t('ranking'), ['overall', 'tournament'].map((c) => '<option value="' + c + '"' + (AR.cat === c ? ' selected' : '') + '>' + esc(t('cat.' + c)) + '</option>').join('')) + (AR.cat === 'overall' ? sel('mode', t('modality'), ['1v1', '2v2'].map((m) => '<option' + (AR.mode === m ? ' selected' : '') + '>' + m + '</option>').join('')) : '') + sel('scope', t('scope'), '<option value="global"' + (AR.scope === 'global' ? ' selected' : '') + '>' + esc(t('scope.global')) + '</option>' + C.regions.map((r) => '<option value="' + r.id + '"' + (AR.scope === r.id ? ' selected' : '') + '>' + esc(t('region.' + r.id)) + '</option>').join('')) + '</div>' + editor(d, ctx);
  };
  A['ar-set'] = (el) => { AR[el.dataset.k] = el.value; refresh(); };
  A['ar-up'] = adm('rankings', (el) => { const d = D(), l = E.list(d, el.dataset.ctx), i = l.indexOf(el.dataset.id); if (i > 0) { E.move(d, el.dataset.ctx, el.dataset.id, i, actor()); done(); } });
  A['ar-down'] = adm('rankings', (el) => { const d = D(), l = E.list(d, el.dataset.ctx), i = l.indexOf(el.dataset.id); if (i < l.length - 1) { E.move(d, el.dataset.ctx, el.dataset.id, i + 2, actor()); done(); } });
  A['ar-move'] = adm('rankings', (el) => { const d = D(), ctx = el.dataset.ctx, id = el.dataset.id; U.form({ title: t('moveTo'), fields: [{ name: 'pos', label: t('position'), type: 'number', min: 1, max: E.list(d, ctx).length, required: true }, noteField(true)], onSubmit: (v) => { const r = E.move(d, ctx, id, +v.pos, actor(), v.note); if (!r.ok) return t('err.' + r.err); done(t('toast.saved')); } }); });
  A['ar-remove'] = adm('rankings', (el) => { const d = D(), ctx = el.dataset.ctx, id = el.dataset.id; U.form({ title: t('remove'), danger: true, fields: [noteField(true)], onSubmit: (v) => { E.remove(d, ctx, id, actor(), v.note); done(t('toast.saved')); } }); });
  A['ar-add'] = adm('rankings', (el) => {
    const d = D(), ctx = el.dataset.ctx, p = E.parse(ctx), list = E.list(d, ctx);
    const pool = (p.mode === '2v2' ? d.teams.filter((x) => x.active !== false) : d.players).filter((e) => !list.includes(e.id) && (p.scope === 'global' || p.cat === 'spec' || e.region === p.scope));
    if (!pool.length) { U.toast(t('rank.noCandidates'), 'warn'); return; }
    U.form({ title: t('rank.add') + ' · ' + U.ctxLabel(d, ctx), fields: [{ name: 'id', label: p.mode === '2v2' ? t('team') : t('player'), type: 'select', required: true, options: pool.map((e) => ({ v: e.id, l: e.name + ' (' + U.regionAbbr(e.region) + ')' + (E.verified(d, p.mode, e.id) ? '' : ' — ' + t('unverified')) })) }, { name: 'pos', label: t('position'), type: 'number', min: 1, hint: t('position.hint') }, noteField(true)], onSubmit: (v) => {
      if (p.cat !== 'spec' && p.scope === 'global') { const rl = E.list(d, E.ctx(p.cat, p.mode, E.regionOf(d, p.mode, v.id))); if (rl.indexOf(v.id) < 0 || rl.indexOf(v.id) >= C.regionalTopForGlobal) return t('err.needRegionalTop5', { n: C.regionalTopForGlobal }); }
      const r = E.place(d, ctx, v.id, v.pos ? +v.pos : null, actor(), v.note); if (!r.ok) return t('err.' + r.err, r); done(t('toast.saved')); } });
  });

  /* ---------------- specialties ---------------- */
  T.specialties = (d) => {
    if (!d.catalog[AS.group]) AS.group = C.groups[0];
    const items = d.catalog[AS.group];
    if (!items.some((i) => i.id === AS.item)) AS.item = items[0] ? items[0].id : '';
    const grp = '<nav class="tabs">' + C.groups.map((g) => '<a class="tab' + (g === AS.group ? ' on' : '') + '" href="#/admin/specialties" data-action="as-group" data-g="' + g + '">' + esc(t('grp.' + g)) + ' <small>' + d.catalog[g].length + '</small></a>').join('') + '</nav>';
    return '<h2>' + esc(t('tab.specialties')) + '</h2><div class="notice">' + esc(t('spec.catalogNote')) + '</div>' + grp +
      '<div class="sec-row"><h3>' + esc(t('spec.catalog')) + ' · ' + esc(t('grp.' + AS.group)) + '</h3>' + btn('as-add', t('spec.addItem'), '', 'primary') + '</div>' +
      (items.length > 24 ? '<label class="fld"><span>' + esc(t('spec.catalog')) + '</span><select data-change="as-pick">' + items.slice().sort((x, y) => x.name.localeCompare(y.name)).map((i) => '<option value="' + esc(i.id) + '"' + (i.id === AS.item ? ' selected' : '') + '>' + esc(i.name) + ' (' + E.list(d, E.specCtx(AS.group, i.id)).length + '/5)</option>').join('') + '</select></label>' + (items.find((i) => i.id === AS.item && !i.seed) ? ' <button class="btn sm ghost" data-action="as-del" data-i="' + esc(AS.item) + '">' + esc(t('remove')) + '</button>' : '') : items.length ? '<div class="chips">' + items.map((i) => '<span class="chip sel' + (i.id === AS.item ? ' on' : '') + '"><a href="#/admin/specialties" data-action="as-item" data-i="' + i.id + '">' + esc(i.name) + ' <small>' + E.list(d, E.specCtx(AS.group, i.id)).length + '/5</small></a>' + (i.seed ? '' : ' <button class="x" data-action="as-del" data-i="' + i.id + '" aria-label="' + esc(t('remove')) + '">×</button>') + '</span>').join('') + '</div>' : '<p class="mut">' + esc(t('spec.emptyText')) + '</p>') +
      (AS.item ? editor(d, E.specCtx(AS.group, AS.item)) + '<p class="hint">' + esc(t('spec.rule')) + '</p>' : '');
  };
  A['as-group'] = (el, ev) => { ev.preventDefault(); AS.group = el.dataset.g; AS.item = ''; refresh(); };
  A['as-item'] = (el, ev) => { ev.preventDefault(); AS.item = el.dataset.i; refresh(); };
  A['as-pick'] = (el) => { AS.item = el.value; refresh(); };
  A['as-add'] = adm('specialties', () => { const d = D(); U.form({ title: t('spec.addItem') + ' · ' + t('grp.' + AS.group), intro: esc(t('spec.verifiedOnly')), fields: [{ name: 'name', label: t('name'), required: true, maxlength: 40 }, { name: 'src', label: t('spec.source'), required: true, hint: t('spec.sourceHint') }], onSubmit: (v) => { if (d.catalog[AS.group].some((i) => i.name.toLowerCase() === v.name.toLowerCase())) return t('err.nameTaken'); const it = { id: 'i' + S.uid('x').slice(2).replace(/[^a-z0-9]/g, ''), name: v.name, source: v.src }; d.catalog[AS.group].push(it); AS.item = it.id; S.audit(actor(), 'spec.add', AS.group + ' · ' + v.name + ' · ' + v.src); done(t('toast.saved')); } }); });
  A['as-del'] = adm('specialties', (el) => { const d = D(), it = d.catalog[AS.group].find((i) => i.id === el.dataset.i), ctx = E.specCtx(AS.group, it.id); if (E.list(d, ctx).length || d.challenges.some((c) => c.ctx === ctx && E.ACTIVE.includes(c.status))) { U.toast(t('spec.cannotDelete'), 'bad'); return; } U.confirm(t('remove'), it.name, () => { d.catalog[AS.group] = d.catalog[AS.group].filter((i) => i.id !== it.id); S.audit(actor(), 'spec.remove', AS.group + ' · ' + it.name); done(); }, true); });

  /* ---------------- matches ---------------- */
  let mFilter = 'action';
  A['am-filter'] = (el) => { mFilter = el.dataset.f; refresh(); };
  T.matches = (d) => {
    const act = ['pending_confirmation', 'awaiting_evidence', 'under_review', 'disputed'];
    const list = d.matches.filter((m) => (mFilter === 'action' ? act.includes(m.status) : mFilter === 'all' ? true : m.status === mFilter)).sort((a, b) => b.createdAt - a.createdAt);
    const fl = ['action', 'under_review', 'disputed', 'approved', 'rejected', 'all'].map((f) => '<button class="tab' + (mFilter === f ? ' on' : '') + '" data-action="am-filter" data-f="' + f + '">' + esc(f === 'action' ? t('needsAction') : f === 'all' ? t('all') : t('ms.' + f)) + '</button>').join('');
    const rows = list.map((m) => {
      let a = '';
      if (m.status === 'under_review') a += btn('am-approve', t('approve'), idA(m.id), 'primary');
      if (m.status === 'disputed') a += btn('am-resolve', t('resolve'), idA(m.id), 'primary');
      if (!['approved', 'rejected'].includes(m.status)) a += btn('am-reject', t('reject'), idA(m.id), 'danger');
      const ev = m.evidence.length ? '<ul class="plain">' + m.evidence.map((e) => '<li>' + (e.url ? '<a href="' + esc(/^https?:/i.test(e.url) ? e.url : '#') + '" target="_blank" rel="noopener noreferrer">' + esc(e.url) + '</a> ' : '') + esc(e.note) + '</li>').join('') + '</ul>' : '<span class="mut">' + esc(t('evidence.none')) + '</span>';
      return '<tr><td><a href="#/challenges/' + esc(m.challengeId) + '">' + esc(m.names.c) + ' vs ' + esc(m.names.d) + '</a><small class="block mut">' + esc(U.ctxLabel(d, m.ctx)) + '</small></td><td>' + U.statusBadge('ms', m.status) + (m.type === 'wo' ? ' ' + U.badge('mute', 'W.O.') : '') + '<small class="block mut">' + esc(t('claimed')) + ': ' + esc(m.names[m.claimedWinner]) + (m.disputedBy ? ' · ' + esc(t('disputedBy')) + ' ' + esc(m.names[m.disputedBy]) : '') + '</small></td><td>' + (m.confirm.c ? '✓' : '·') + ' / ' + (m.confirm.d ? '✓' : '·') + '</td><td>' + ev + '</td><td>' + (m.decision ? esc(m.decision.by) + (m.decision.text ? ': ' + esc(m.decision.text) : '') : '—') + '</td><td class="act">' + a + '</td></tr>';
    }).join('');
    return '<h2>' + esc(t('tab.matches')) + '</h2><nav class="tabs">' + fl + '</nav>' + (list.length ? tbl([t('match'), t('status'), t('confirmations'), t('evidence'), t('adminDecision'), ''], [rows]) : '<p class="mut">' + esc(t('matches.emptyText')) + '</p>');
  };
  const blocked = (r) => (r.ok ? null : t('err.' + r.err, r));
  A['am-approve'] = adm('matches', (el) => U.form({ title: t('approve'), intro: esc(t('approve.intro')), fields: [noteField(false)], onSubmit: (v) => { const r = E.approve(D(), el.dataset.id, actor(), v.note); if (!r.ok) return blocked(r); done(t('toast.approved')); } }));
  A['am-reject'] = adm('matches', (el) => U.form({ title: t('reject'), danger: true, fields: [noteField(true)], onSubmit: (v) => { const r = E.reject(D(), el.dataset.id, actor(), v.note); if (!r.ok) return blocked(r); done(t('toast.saved')); } }));
  A['am-resolve'] = adm('matches', (el) => { const m = E.match(D(), el.dataset.id); U.form({ title: t('resolve'), intro: esc(t('resolve.intro')), fields: [{ name: 'o', label: t('outcome'), type: 'select', options: [{ v: 'c', l: t('winner') + ': ' + m.names.c }, { v: 'd', l: t('winner') + ': ' + m.names.d }, { v: 'void', l: t('voidResult') }] }, noteField(true)], onSubmit: (v) => { const r = E.resolveDispute(D(), m.id, v.o, actor(), v.note); if (!r.ok) return blocked(r); done(t('toast.saved')); } }); });

  /* ---------------- challenges (staff review) ---------------- */
  T.challenges = (d) => {
    const list = d.challenges.filter((c) => E.ACTIVE.includes(c.status)).sort((a, b) => b.createdAt - a.createdAt);
    return '<h2>' + esc(t('tab.challenges')) + '</h2><div class="notice">' + esc(t('wo.rule')) + '</div>' + (list.length ? tbl([t('challenge'), t('status'), t('absences'), t('deadlines'), ''], list.map((c) => {
      const od = E.deadlineState(c), canWO = c.status === 'refused' || c.absences.c >= 2 || c.absences.d >= 2 || !!od;
      return '<tr><td><a href="#/challenges/' + c.id + '">' + esc(c.names.c) + ' vs ' + esc(c.names.d) + '</a><small class="block mut">' + esc(U.ctxLabel(d, c.ctx)) + '</small></td><td>' + U.statusBadge('cs', c.status) + (od ? ' ' + U.badge('bad', t('od.' + od)) : '') + '</td><td>' + c.absences.c + ' / ' + c.absences.d + '</td><td><small>' + esc(U.dt(c.acceptDeadline)) + '<br>' + esc(c.matchDeadline ? U.dt(c.matchDeadline) : '—') + '</small></td><td class="act">' + (c.status === 'accepted' ? btn('ac-absence', t('recordAbsence'), idA(c.id)) : '') + (canWO && c.status !== 'submitted' ? btn('ac-wo', t('applyWO'), idA(c.id), 'primary') : '') + (c.status !== 'submitted' ? btn('ac-cancel', t('dismiss'), idA(c.id), 'danger') : '') + '</td></tr>';
    })) : '<p class="mut">' + esc(t('chal.emptyText')) + '</p>');
  };
  A['ac-absence'] = adm('challenges', (el) => { const c = E.chal(D(), el.dataset.id); U.form({ title: t('recordAbsence'), intro: esc(t('absence.intro')), fields: [{ name: 'side', label: t('absentSide'), type: 'select', options: [{ v: 'c', l: c.names.c }, { v: 'd', l: c.names.d }] }, noteField(true)], onSubmit: (v) => { const r = E.recordAbsence(D(), c.id, v.side, actor(), v.note); if (!r.ok) return blocked(r); done(t(r.n === 1 ? 'toast.resched' : 'toast.absence2')); } }); });
  A['ac-wo'] = adm('challenges', (el) => {
    const d = D(), c = E.chal(d, el.dataset.id); let def = 'c'; if (c.absences.c >= 2) def = 'd';
    U.form({ title: t('applyWO'), intro: esc(t('wo.intro')), danger: true, fields: [{ name: 'w', label: t('winner'), type: 'select', value: def, options: [{ v: 'c', l: c.names.c }, { v: 'd', l: c.names.d }] }, noteField(true)], onSubmit: (v) => { const r = E.applyWO(d, c.id, v.w, actor(), v.note); if (!r.ok) return blocked(r); done(t('toast.saved')); } });
  });
  A['ac-cancel'] = adm('challenges', (el) => U.form({ title: t('dismiss'), danger: true, fields: [noteField(true)], onSubmit: (v) => { const r = E.cancel(D(), el.dataset.id, 'staff', actor(), v.note); if (!r.ok) return blocked(r); done(t('toast.saved')); } }));

  /* ---------------- punishments ---------------- */
  T.punishments = (d) => '<div class="sec-row"><h2>' + esc(t('tab.punishments')) + '</h2>' + btn('pn-add', t('pn.register'), '', 'primary') + '</div>' +
    (d.punishments.length ? tbl([t('date'), t('player'), t('type'), t('reason'), t('by'), ''], d.punishments.slice().reverse().map((x) => '<tr><td>' + esc(U.date(x.at)) + '</td><td>' + esc(nm(d, x.playerId)) + '</td><td>' + esc(t('pn.' + x.kind)) + (x.kind === 'suspension' ? '<small class="block mut">' + (x.until ? esc(t('until')) + ' ' + esc(U.date(x.until)) : esc(t('indefinite'))) + '</small>' : '') + '</td><td>' + esc(x.reason) + '</td><td>' + esc(x.by) + '</td><td class="act">' + (x.kind === 'suspension' && x.active ? btn('pn-lift', t('lift'), idA(x.id)) : x.kind === 'suspension' ? U.badge('mute', t('lifted')) : '') + '</td></tr>')) : '<p class="mut">' + esc(t('pn.none')) + '</p>');
  A['pn-add'] = adm('punishments', (el) => {
    const d = D(); if (!d.players.length) { U.toast(t('players.emptyText'), 'warn'); return; }
    U.form({ title: t('pn.register'), danger: true, fields: [{ name: 'p', label: t('player'), type: 'select', value: el.dataset.id, options: d.players.map((p) => ({ v: p.id, l: p.name })) }, { name: 'kind', label: t('type'), type: 'select', options: ['warning', 'suspension', 'decision'].map((k) => ({ v: k, l: t('pn.' + k) })) }, { name: 'days', label: t('pn.days'), type: 'number', min: 0, value: 0, hint: t('pn.daysHint') }, { name: 'reason', label: t('reason'), type: 'textarea', required: true }], onSubmit: (v) => {
      const p = E.player(d, v.p), until = v.kind === 'suspension' && +v.days > 0 ? S.now() + (+v.days) * 864e5 : null;
      const x = { id: S.uid('pn'), playerId: p.id, kind: v.kind, reason: v.reason, at: S.now(), until, by: actor().name, active: v.kind === 'suspension' };
      d.punishments.push(x); if (v.kind === 'suspension') p.suspension = { reason: v.reason, from: x.at, until, punishmentId: x.id };
      S.audit(actor(), 'pn.' + v.kind, p.name + ' · ' + v.reason + (until ? ' · ' + v.days + 'd' : '')); done(t('toast.saved')); } });
  });
  const lift = (d, pn) => { const p = E.player(d, pn.playerId); pn.active = false; if (p && p.suspension && p.suspension.punishmentId === pn.id) delete p.suspension; S.audit(actor(), 'pn.lift', (p ? p.name : '?') + ' · ' + pn.reason); };
  A['pn-lift'] = adm('punishments', (el) => { const d = D(); lift(d, d.punishments.find((x) => x.id === el.dataset.id)); done(); });
  A['pn-lift-player'] = adm('punishments', (el) => { const d = D(); d.punishments.filter((x) => x.playerId === el.dataset.id && x.active).forEach((x) => lift(d, x)); const p = E.player(d, el.dataset.id); if (p) delete p.suspension; done(); });

  /* ---------------- seasons & inactivity ---------------- */
  T.seasons = (d) => {
    const ina = E.inactivity(d);
    return '<h2>' + esc(t('tab.seasons')) + '</h2><div class="panel"><h3>' + esc(d.season.name) + ' <small>' + esc(t('since')) + ' ' + esc(U.date(d.season.startedAt)) + '</small></h3><p class="mut">' + esc(t('season.note')) + '</p>' + btn('se-reset', t('season.reset'), '', 'danger') + '</div>' +
      '<h3 class="sub-h">' + esc(t('inactivity')) + '</h3><p class="hint">' + esc(t('inactivity.rule', { a: C.inactivity.warn, b: C.inactivity.flag, c: C.inactivity.review })) + '</p>' +
      (ina.length ? tbl([t('player') + ' / ' + t('team'), t('daysInactive'), t('status'), ''], ina.map((x) => '<tr><td>' + esc(x.name) + ' <small class="mut">' + x.mode + '</small></td><td>' + x.days + '</td><td>' + U.badge(x.level === 'warn' ? 'warn' : 'bad', t('ina.' + x.level)) + '</td><td class="act">' + (x.level === 'review' ? btn('in-remove', t('ina.removeAfterReview'), 'data-mode="' + x.mode + '" ' + idA(x.id), 'danger') : '') + '</td></tr>')) : '<p class="mut">' + esc(t('ina.none')) + '</p>') +
      (d.pastSeasons.length ? '<h3 class="sub-h">' + esc(t('hof.seasons')) + '</h3><ul class="plain">' + d.pastSeasons.map((s) => '<li>' + esc(s.name) + ' · ' + esc(U.date(s.startedAt)) + ' → ' + esc(U.date(s.endedAt)) + '</li>').join('') + '</ul>' : '');
  };
  A['se-reset'] = adm('seasons', () => {
    const d = D();
    U.form({ title: t('season.reset'), intro: esc(t('season.resetIntro')), danger: true, fields: [{ name: 'name', label: t('season.nextName'), value: 'Season ' + (d.season.number + 1), required: true, maxlength: 30 }, { name: 'win', label: t('season.recordWinners'), type: 'checkbox', value: true }, { name: 'ok', label: t('season.understand'), type: 'checkbox', required: true }], onSubmit: (v) => { E.seasonReset(d, v.name, v.win, actor()); done(t('toast.seasonReset')); } });
  });
  A['in-remove'] = adm('rankings', (el) => { const d = D(), mode = el.dataset.mode, id = el.dataset.id; U.form({ title: t('ina.removeAfterReview'), danger: true, fields: [noteField(true)], onSubmit: (v) => { E.removeEverywhere(d, mode, id, actor(), 'inactivity: ' + v.note); done(t('toast.saved')); } }); });

  /* ---------------- hall of fame ---------------- */
  T.hof = (d) => '<div class="sec-row"><h2>' + esc(t('nav.hof')) + '</h2>' + btn('hof-add', t('hof.add'), '', 'primary') + '</div>' +
    (d.hof.length ? tbl([t('date'), t('type'), t('name'), t('season'), ''], d.hof.slice().sort((a, b) => b.at - a.at).map((h) => '<tr><td>' + esc(U.date(h.at)) + '</td><td>' + esc(t('hof.type.' + h.type)) + (h.auto ? ' <small class="mut">(' + esc(t('auto')) + ')</small>' : '') + '</td><td>' + esc(h.name) + '<small class="block mut">' + esc(h.ctx ? U.ctxLabel(d, h.ctx) : (h.label || '')) + '</small></td><td>' + esc(h.season) + '</td><td class="act">' + btn('hof-del', t('remove'), idA(h.id), 'danger') + '</td></tr>')) : '<p class="mut">' + esc(t('hof.emptyText')) + '</p>');
  A['hof-add'] = adm('hof', () => {
    const d = D(); const opts = d.players.map((p) => ({ v: '1v1:' + p.id, l: p.name })).concat(d.teams.map((x) => ({ v: '2v2:' + x.id, l: x.name + ' (2v2)' })));
    if (!opts.length) { U.toast(t('players.emptyText'), 'warn'); return; }
    U.form({ title: t('hof.add'), fields: [{ name: 'type', label: t('type'), type: 'select', options: ['globalChampion', 'regionalChampion', 'seasonWinner', 'former1', 'achievement'].map((k) => ({ v: k, l: t('hof.type.' + k) })) }, { name: 'who', label: t('player') + ' / ' + t('team'), type: 'select', options: opts }, { name: 'label', label: t('hof.label'), required: true, maxlength: 60 }, { name: 'season', label: t('season'), type: 'number', min: 1, value: d.season.number }, noteField(false)], onSubmit: (v) => {
      const [mode, id] = v.who.split(':'); d.hof.push({ id: S.uid('hof'), type: v.type, mode, entity: id, name: E.name(d, mode, id), label: v.label, season: v.season, at: S.now(), note: v.note }); S.audit(actor(), 'hof.add', E.name(d, mode, id) + ' · ' + t('hof.type.' + v.type) + ' · ' + v.label); done(t('toast.saved')); } });
  });
  A['hof-del'] = adm('hof', (el) => U.form({ title: t('remove'), danger: true, intro: esc(t('hof.delWarn')), fields: [noteField(true)], onSubmit: (v) => { const d = D(), h = d.hof.find((x) => x.id === el.dataset.id); d.hof = d.hof.filter((x) => x.id !== h.id); S.audit(actor(), 'hof.remove', h.name + ' · ' + v.note); done(); } }));

  /* ---------------- audit ---------------- */
  T.audit = (d) => '<h2>' + esc(t('tab.audit')) + '</h2><p class="hint">' + esc(t('audit.note')) + '</p>' + (d.audit.length ? tbl([t('date'), t('by'), t('action'), t('details')], d.audit.slice().reverse().map((a) => '<tr><td>' + esc(U.dt(a.at)) + '</td><td>' + esc(a.staff) + (a.role ? '<small class="block mut">' + esc(t('role.' + a.role)) + '</small>' : '') + '</td><td>' + esc(t('act.' + a.action)) + '</td><td>' + esc(a.detail) + '</td></tr>')) : '<p class="mut">' + esc(t('audit.none')) + '</p>');

  /* ---------------- data / demo mode ---------------- */
  T.data = (d) => {
    const demo = S.isDemo();
    return '<h2>' + esc(t('tab.data')) + '</h2><div class="notice warn">' + esc(t('storageNote')) + '</div>' +
      '<div class="panel"><h3>' + esc(t('demo.title')) + '</h3><p>' + esc(t('demo.text')) + '</p><p>' + (demo ? U.badge('bad', t('demo.label')) + ' ' + esc(t('demo.active')) : U.badge('good', t('real.label')) + ' ' + esc(t('real.active'))) + '</p><div class="btn-row">' +
      (demo ? btn('dm-exit', t('demo.exit'), '', 'primary') + btn('dm-gen', t('demo.regen'), '', 'ghost') + btn('dm-reset', t('demo.reset'), '', 'danger') : btn('dm-enter', t('demo.enter'), '', 'primary')) + '</div>' +
      (demo ? '<h4>' + esc(t('demo.clock')) + '</h4><p class="hint">' + esc(t('demo.clockNote')) + ' <b>' + esc(U.dt(S.now())) + '</b></p><div class="btn-row">' + [1, 3, 8, 15, 22, 31].map((n) => btn('dm-clock', '+' + n + ' ' + t('days'), 'data-n="' + n + '"')).join('') + btn('dm-clock', t('demo.clockReset'), 'data-n="0"') + '</div>' : '') + '</div>' +
      '<div class="panel"><h3>' + esc(t('settings.title')) + '</h3><form class="form-grid" data-form="settings"><label class="check wide"><input type="checkbox" name="multi"' + (d.settings.allowMultipleTeams ? ' checked' : '') + '> <span>' + esc(t('settings.multi')) + '</span></label><div class="field wide"><label>' + esc(t('settings.cross')) + '</label><textarea name="cross" rows="3" maxlength="400">' + esc(d.settings.crossRegionNote) + '</textarea><p class="hint">' + esc(t('settings.crossHint')) + '</p></div><div class="modal-actions left wide"><button class="btn primary" type="submit">' + esc(t('save')) + '</button></div></form></div>' +
      '<div class="panel"><h3>' + esc(t('clear.title')) + '</h3><p>' + esc(t('clear.text')) + '</p>' + btn('dm-clear', t('clear.btn'), '', 'danger') + '</div>';
  };
  SC.forms.settings = adm('data', (v) => { const d = D(); d.settings.allowMultipleTeams = !!v.multi; d.settings.crossRegionNote = v.cross; S.audit(actor(), 'settings', 'multiTeams=' + !!v.multi); done(t('toast.saved')); });
  A['dm-enter'] = adm('data', () => { if (!S.ls.get(S.KEYS.demo)) { S.setMode('demo'); SC.demo.generate(S.d); S.save(); } else S.setMode('demo'); U.toast(t('demo.entered'), 'good'); refresh(); });
  A['dm-exit'] = adm('data', () => { S.setMode('real'); refresh(); });
  A['dm-gen'] = adm('data', () => U.confirm(t('demo.regen'), t('demo.regenText'), () => { S.d = S.blank(); SC.demo.generate(S.d); S.save(); refresh(); }, true));
  A['dm-reset'] = adm('data', () => U.confirm(t('demo.reset'), t('demo.resetText'), () => { S.resetDataset('demo'); S.setMode('real'); refresh(); }, true));
  A['dm-clock'] = adm('data', (el) => { const d = D(); if (!S.isDemo()) return; d.clockOffset = +el.dataset.n ? (d.clockOffset || 0) + (+el.dataset.n) * 864e5 : 0; S.save(); refresh(); });
  A['dm-clear'] = adm('data', () => U.form({ title: t('clear.btn'), danger: true, intro: esc(t('clear.confirm')), fields: [{ name: 'w', label: t('clear.type'), required: true }], onSubmit: (v) => { if (v.w !== 'DELETE') return t('err.typeDelete'); S.resetDataset('real'); S.setMode('real'); S.d = S.load(); S.save(); U.toast(t('clear.done'), 'good'); refresh(); } }));

  /* ---------------- staff ---------------- */
  T.staff = () => {
    const l = S.staffList();
    return '<div class="sec-row"><h2>' + esc(t('tab.staff')) + '</h2>' + btn('st-add', t('staff.add'), '', 'primary') + '</div><p class="hint">' + esc(t('admin.notSecure')) + '</p>' + tbl([t('staff.name'), t('staff.role'), ''], l.map((s) => '<tr><td>' + esc(s.name) + '</td><td>' + esc(t('role.' + s.role)) + '</td><td class="act">' + (s.id === actor().id ? '' : btn('st-del', t('remove'), idA(s.id), 'danger')) + '</td></tr>'));
  };
  A['st-add'] = adm('staff', () => U.form({ title: t('staff.add'), fields: [{ name: 'name', label: t('staff.name'), required: true, maxlength: 30 }, { name: 'role', label: t('staff.role'), type: 'select', options: C.roles.map((r) => ({ v: r, l: t('role.' + r) })) }], onSubmit: (v) => { S.addStaff(v.name, v.role); S.audit(actor(), 'staff.add', v.name + ' · ' + v.role); done(t('toast.saved')); } }));
  A['st-del'] = adm('staff', (el) => { const l = S.staffList(), s = l.find((x) => x.id === el.dataset.id); U.confirm(t('remove'), s.name, () => { S.saveStaff(l.filter((x) => x.id !== s.id)); S.audit(actor(), 'staff.remove', s.name); done(); }, true); });

  /* ---------------- page ---------------- */
  P.admin = (d, a) => {
    if (!actor()) return login();
    const me = actor(), tab = TABS.some((x) => x[0] === a[0]) ? a[0] : 'dashboard', perm = (TABS.find((x) => x[0] === tab) || [])[1];
    const nav = TABS.filter((x) => !x[1] || S.can(x[1])).map((x) => '<a class="tab' + (x[0] === tab ? ' on' : '') + '" href="#/admin/' + x[0] + '">' + esc(t('tab.' + x[0])) + '</a>').join('');
    const body = perm && !S.can(perm) ? U.empty(t('admin.denied'), t('admin.deniedText')) : T[tab](d);
    return '<header class="page-head"><div><h1>' + esc(t('nav.admin')) + '</h1><p class="lede">' + esc(me.name) + ' · ' + esc(t('role.' + me.role)) + '</p></div><div class="page-actions"><button class="btn ghost" data-action="admin-logout">' + esc(t('admin.exit')) + '</button></div></header>' +
      '<div class="notice warn">' + esc(t('admin.notSecure')) + '</div><nav class="tabs scroll" aria-label="Admin">' + nav + '</nav><div class="admin-body">' + body + '</div>';
  };
})();
