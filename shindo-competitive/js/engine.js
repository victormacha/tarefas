/* Shindo Competitive — competitive logic. No DOM access: testable in Node (tests/engine.test.js).
   Ranking contexts ("ctx") are independent lists:
     overall.1v1.global | overall.1v1.<REGION> | overall.2v2.global | overall.2v2.<REGION>
     tournament.1v1.global | tournament.1v1.<REGION>
     spec.<group>.<itemId>   (global, Top 5 per item)
   Entities are player ids in 1v1 contexts and TEAM ids in 2v2 contexts (a team is never two individual entries). */
(function () {
  const SC = window.SC, C = SC.config, S = SC.store;
  const H = 3600e3, DAY = 864e5;
  const E = SC.engine = {};
  const ACTIVE = ['pending', 'accepted', 'submitted', 'refused'];
  E.ACTIVE = ACTIVE;

  /* ---------- contexts ---------- */
  E.parse = (ctx) => {
    const p = ctx.split('.');
    return p[0] === 'spec' ? { cat: 'spec', group: p[1], item: p[2], mode: '1v1', scope: 'global' } : { cat: p[0], mode: p[1], scope: p[2] };
  };
  E.ctx = (cat, mode, scope) => cat + '.' + mode + '.' + scope;
  E.specCtx = (group, item) => 'spec.' + group + '.' + item;
  E.cap = (ctx) => { const p = E.parse(ctx); return p.cat === 'spec' ? C.caps.spec : p.scope === 'global' ? C.caps.global : C.caps.regional; };
  E.list = (d, ctx) => d.rankings[ctx] || [];
  E.allCtx = () => {
    const out = [];
    ['overall', 'tournament'].forEach((cat) => ['1v1', '2v2'].forEach((m) => {
      if (cat === 'tournament' && m === '2v2') return;
      out.push(E.ctx(cat, m, 'global')); C.regions.forEach((r) => out.push(E.ctx(cat, m, r.id)));
    }));
    return out;
  };
  E.specItem = (d, ctx) => { const p = E.parse(ctx); return p.cat === 'spec' ? (d.catalog[p.group] || []).find((i) => i.id === p.item) || null : null; };
  E.ctxExists = (d, ctx) => { const p = E.parse(ctx); if (p.cat === 'spec') return !!E.specItem(d, ctx); return E.allCtx().includes(ctx); };

  /* ---------- entities ---------- */
  E.player = (d, id) => d.players.find((p) => p.id === id);
  E.team = (d, id) => d.teams.find((t) => t.id === id);
  E.ent = (d, mode, id) => (mode === '2v2' ? E.team(d, id) : E.player(d, id));
  E.name = (d, mode, id) => { const e = E.ent(d, mode, id); return e ? e.name : '?'; };
  E.members = (d, team) => team.members.map((id) => E.player(d, id)).filter(Boolean);
  E.suspended = (d, mode, id, now) => {
    now = now || S.now();
    const on = (p) => p && p.suspension && (!p.suspension.until || p.suspension.until > now);
    if (mode === '2v2') { const t = E.team(d, id); return !!t && E.members(d, t).some(on); }
    return !!on(E.player(d, id));
  };
  E.verified = (d, mode, id) => {
    if (mode === '2v2') { const t = E.team(d, id); return !!t && E.members(d, t).length === 2 && E.members(d, t).every((p) => p.verified); }
    const p = E.player(d, id); return !!p && !!p.verified;
  };
  E.regionOf = (d, mode, id) => { const e = E.ent(d, mode, id); return e ? e.region : null; };
  E.actKey = (mode, id) => mode + ':' + id;
  E.touch = (d, mode, id) => { d.activity[E.actKey(mode, id)] = S.now(); };

  /* ---------- ranking operations (atomic: compute on a copy, validate, then assign) ---------- */
  E.displace = (list, cap, cid, did) => {
    const l = list.slice(); const di = l.indexOf(did); let ci = l.indexOf(cid);
    if (di < 0) throw new Error('defender not ranked');
    if (ci >= 0 && ci <= di) throw new Error('challenger not below defender');
    if (ci >= 0) l.splice(ci, 1);
    l.splice(di, 0, cid);                               // challenger takes defender's position, everyone in between moves down 1
    const dropped = l.length > cap ? l.splice(cap) : []; // only happens when an unranked challenger enters a full list
    if (new Set(l).size !== l.length) throw new Error('duplicate entry');
    const changes = [];
    l.forEach((id, i) => { const o = list.indexOf(id); if (o !== i) changes.push({ id, from: o < 0 ? null : o + 1, to: i + 1 }); });
    dropped.forEach((id) => changes.push({ id, from: list.indexOf(id) + 1, to: null }));
    return { list: l, changes, dropped };
  };
  E.integrity = (d) => Object.keys(d.rankings).every((ctx) => {
    const l = d.rankings[ctx]; return new Set(l).size === l.length && l.length <= E.cap(ctx) && l.every((id) => !!E.ent(d, E.parse(ctx).mode, id));
  });

  E.placeCheck = (d, ctx, id, pos) => {
    const p = E.parse(ctx); const list = E.list(d, ctx);
    if (!E.ctxExists(d, ctx)) return { ok: false, err: 'invalidCtx' };
    const e = E.ent(d, p.mode, id); if (!e) return { ok: false, err: 'invalidEntities' };
    if (p.mode === '2v2' && e.active === false) return { ok: false, err: 'dissolved' };
    if (!E.verified(d, p.mode, id)) return { ok: false, err: 'notVerified' };
    if (p.scope !== 'global' && e.region !== p.scope) return { ok: false, err: 'wrongRegion' };
    if (list.includes(id)) return { ok: false, err: 'alreadyRanked' };
    if (list.length >= E.cap(ctx)) return { ok: false, err: 'rankingFull', cap: E.cap(ctx) };
    return { ok: true };
  };
  E.place = (d, ctx, id, pos, actor, reason) => {
    const c = E.placeCheck(d, ctx, id, pos); if (!c.ok) return c;
    const p = E.parse(ctx); const l = E.list(d, ctx).slice();
    const i = pos ? Math.max(0, Math.min(pos - 1, l.length)) : l.length;
    l.splice(i, 0, id); d.rankings[ctx] = l; E.touch(d, p.mode, id);
    if (actor) S.audit(actor, 'rank.add', ctx + ' · ' + E.name(d, p.mode, id) + ' → #' + (i + 1) + (reason ? ' · ' + reason : ''));
    return { ok: true, pos: i + 1 };
  };
  E.move = (d, ctx, id, pos, actor, reason) => {
    const p = E.parse(ctx); const l = E.list(d, ctx).slice(); const o = l.indexOf(id);
    if (o < 0) return { ok: false, err: 'notRanked' };
    const n = Math.max(0, Math.min(pos - 1, l.length - 1));
    l.splice(o, 1); l.splice(n, 0, id); d.rankings[ctx] = l;
    if (actor) S.audit(actor, 'rank.move', ctx + ' · ' + E.name(d, p.mode, id) + ' #' + (o + 1) + ' → #' + (n + 1) + (reason ? ' · ' + reason : ''));
    return { ok: true };
  };
  E.remove = (d, ctx, id, actor, reason) => {
    const p = E.parse(ctx); const l = E.list(d, ctx).filter((x) => x !== id);
    if (l.length === E.list(d, ctx).length) return { ok: false, err: 'notRanked' };
    d.rankings[ctx] = l;                                   // entries below move up one: no gaps
    if (actor) S.audit(actor, 'rank.remove', ctx + ' · ' + E.name(d, p.mode, id) + (reason ? ' · ' + reason : ''));
    return { ok: true };
  };
  E.removeEverywhere = (d, mode, id, actor, reason) => {
    Object.keys(d.rankings).forEach((ctx) => { if (E.parse(ctx).mode === mode && d.rankings[ctx].includes(id)) E.remove(d, ctx, id, actor, reason); });
  };
  E.ranksOf = (d, mode, id) => Object.keys(d.rankings).filter((ctx) => E.parse(ctx).mode === mode && d.rankings[ctx].includes(id) && E.ctxExists(d, ctx))
    .map((ctx) => ({ ctx, pos: d.rankings[ctx].indexOf(id) + 1 }));

  /* ---------- cooldowns ---------- */
  const lastDone = (d, ctx, pred) => d.challenges.filter((x) => x.ctx === ctx && x.status === 'completed' && pred(x)).reduce((m, x) => Math.max(m, x.completedAt || 0), 0);
  E.cooldown = (d, ctx, id, now) => { now = now || S.now(); const t = lastDone(d, ctx, (x) => x.challenger === id || x.defender === id); const u = t + C.challenge.cooldownHours * H; return t && u > now ? u : 0; };
  E.rematch = (d, ctx, a, b, now) => { now = now || S.now(); const t = lastDone(d, ctx, (x) => (x.challenger === a && x.defender === b) || (x.challenger === b && x.defender === a)); const u = t + C.challenge.rematchDays * DAY; return t && u > now ? u : 0; };

  /* ---------- challenge validation ---------- */
  E.validate = (d, ctx, cid, did, now) => {
    now = now || S.now();
    const p = E.parse(ctx), errs = []; const push = (k, x) => errs.push(Object.assign({ k }, x || {}));
    if (!E.ctxExists(d, ctx)) return { ok: false, errs: [{ k: 'invalidCtx' }] };
    const c = E.ent(d, p.mode, cid), df = E.ent(d, p.mode, did);
    if (!c || !df || cid === did) return { ok: false, errs: [{ k: 'invalidEntities' }] };
    [c, df].forEach((e) => { if (p.mode === '2v2' && e.active === false) push('dissolved', { who: e.name }); });
    [[c, cid], [df, did]].forEach(([e, id]) => { if (E.suspended(d, p.mode, id, now)) push('suspended', { who: e.name }); });
    if (p.scope !== 'global') [c, df].forEach((e) => { if (e.region !== p.scope) push('wrongRegion', { who: e.name }); });
    const list = E.list(d, ctx), ci = list.indexOf(cid), di = list.indexOf(did);
    if (!E.verified(d, p.mode, cid) || !E.verified(d, p.mode, did)) push('notVerified');
    if (di < 0) push('defNotRanked');
    else if (ci >= 0) {
      if (di >= ci) push('mustTargetAbove');
      else if (p.cat !== 'spec') {
        if (ci + 1 <= C.challenge.strictUpTo && di !== ci - 1) push('top10');
        else if (ci - di > C.challenge.maxRange) push('range', { max: C.challenge.maxRange });
      }
    } else if (p.cat === 'spec') { /* unranked challengers may challenge any ranked holder of the specialty */ }
    else if (p.scope === 'global') {
      const cap = C.caps.global;
      if (list.length < cap) push('globalNotFull', { cap });
      else if (di !== cap - 1) push('entryTargetLast', { cap });
      const rl = E.list(d, E.ctx(p.cat, p.mode, c.region)); const ri = rl.indexOf(cid);
      if (ri < 0 || ri >= C.regionalTopForGlobal) push('needRegionalTop5', { n: C.regionalTopForGlobal });
    } else push('regionalStaffOnly');
    const act = d.challenges.filter((x) => x.ctx === ctx && ACTIVE.includes(x.status));
    if (act.filter((x) => x.challenger === cid).length >= C.challenge.maxOutgoing) push('outgoingLimit', { n: C.challenge.maxOutgoing });
    if (act.filter((x) => x.defender === did).length >= C.challenge.maxIncoming) push('incomingLimit', { n: C.challenge.maxIncoming });
    const cc = E.cooldown(d, ctx, cid, now), cd = E.cooldown(d, ctx, did, now);
    if (cc) push('cooldown', { who: c.name, until: cc });
    if (cd) push('cooldown', { who: df.name, until: cd });
    const rm = E.rematch(d, ctx, cid, did, now); if (rm) push('rematch', { until: rm });
    return { ok: !errs.length, errs };
  };

  /* ---------- challenge lifecycle ---------- */
  E.chal = (d, id) => d.challenges.find((c) => c.id === id);
  const log = (ch, by, k, extra) => ch.history.push(Object.assign({ at: S.now(), by, k }, extra || {}));
  E.createChallenge = (d, ctx, cid, did, extra) => {
    const v = E.validate(d, ctx, cid, did); if (!v.ok) return v;
    const p = E.parse(ctx), now = S.now(), list = E.list(d, ctx);
    const ch = {
      id: S.uid('ch'), ctx, mode: p.mode, challenger: cid, defender: did, status: 'pending', createdAt: now,
      acceptDeadline: now + C.challenge.acceptHours * H, matchDeadline: null,
      rankAt: { c: list.indexOf(cid) + 1 || null, d: list.indexOf(did) + 1 },
      absences: { c: 0, d: 0 }, matchId: null, adminDecision: null, history: [], season: d.season.number,
      names: { c: E.name(d, p.mode, cid), d: E.name(d, p.mode, did) }, usesSpecialty: !!(extra && extra.usesSpecialty)
    };
    log(ch, 'c', 'created'); d.challenges.push(ch); return { ok: true, challenge: ch };
  };
  E.accept = (d, id) => {
    const ch = E.chal(d, id); if (!ch || ch.status !== 'pending') return { ok: false, err: 'badState' };
    ch.status = 'accepted'; ch.acceptedAt = S.now(); ch.matchDeadline = ch.acceptedAt + C.challenge.matchHours * H; log(ch, 'd', 'accepted'); return { ok: true };
  };
  E.refuse = (d, id) => {
    const ch = E.chal(d, id); if (!ch || ch.status !== 'pending') return { ok: false, err: 'badState' };
    ch.status = 'refused'; log(ch, 'd', 'refused'); return { ok: true };       // W.O. only after staff review
  };
  E.cancel = (d, id, by, actor, reason) => {
    const ch = E.chal(d, id); if (!ch || !ACTIVE.includes(ch.status) || ch.status === 'submitted') return { ok: false, err: 'badState' };
    ch.status = 'cancelled'; if (actor) { ch.adminDecision = { at: S.now(), by: actor.name, text: reason || '', outcome: 'cancelled' }; S.audit(actor, 'chal.cancel', ch.names.c + ' vs ' + ch.names.d + ' · ' + (reason || '')); }
    log(ch, by || 'staff', 'cancelled'); return { ok: true };
  };
  E.deadlineState = (ch, now) => {
    now = now || S.now();
    if (ch.status === 'pending' && now > ch.acceptDeadline) return 'acceptOverdue';
    if (ch.status === 'accepted' && ch.matchDeadline && now > ch.matchDeadline) return 'matchOverdue';
    return null;
  };
  // Staff records an absence. 1st unjustified: mandatory reschedule. 2nd: W.O. becomes *possible* (never automatic).
  E.recordAbsence = (d, id, side, actor, note) => {
    const ch = E.chal(d, id); if (!ch || ch.status !== 'accepted') return { ok: false, err: 'badState' };
    ch.absences[side]++; const n = ch.absences[side];
    if (n === 1) { ch.matchDeadline = S.now() + C.challenge.matchHours * H; log(ch, 'staff', 'absence1', { side }); }
    else log(ch, 'staff', 'absence2', { side });
    S.audit(actor, 'chal.absence', ch.names.c + ' vs ' + ch.names.d + ' · ' + side + ' #' + n + (note ? ' · ' + note : ''));
    return { ok: true, n };
  };

  /* ---------- match validation ---------- */
  E.match = (d, id) => d.matches.find((m) => m.id === id);
  const refreshStatus = (m) => {
    if (['approved', 'rejected', 'disputed'].includes(m.status)) return;
    m.status = !(m.confirm.c && m.confirm.d) ? 'pending_confirmation' : m.evidence.length ? 'under_review' : 'awaiting_evidence';
  };
  E.submitResult = (d, chId, reporter, winnerSide) => {
    const ch = E.chal(d, chId); if (!ch || ch.status !== 'accepted') return { ok: false, err: 'badState' };
    const m = {
      id: S.uid('m'), challengeId: ch.id, ctx: ch.ctx, mode: ch.mode, c: ch.challenger, d: ch.defender, names: ch.names,
      season: ch.season, claimedWinner: winnerSide, winner: null, status: 'pending_confirmation', type: 'played',
      confirm: { c: reporter === 'c', d: reporter === 'd' }, evidence: [], createdAt: S.now(), positionChanges: [], decision: null
    };
    d.matches.push(m); ch.status = 'submitted'; ch.matchId = m.id; log(ch, reporter, 'resultSubmitted', { winner: winnerSide }); return { ok: true, match: m };
  };
  E.confirm = (d, mId, side, agree) => {
    const m = E.match(d, mId); const ch = m && E.chal(d, m.challengeId);
    if (!m || !['pending_confirmation', 'awaiting_evidence', 'under_review'].includes(m.status)) return { ok: false, err: 'badState' };
    if (!agree) { m.status = 'disputed'; m.disputedBy = side; log(ch, side, 'disputed'); return { ok: true }; }
    m.confirm[side] = true; refreshStatus(m); log(ch, side, 'confirmed'); return { ok: true };
  };
  E.addEvidence = (d, mId, side, url, note) => {
    const m = E.match(d, mId); const ch = m && E.chal(d, m.challengeId);
    if (!m || ['approved', 'rejected'].includes(m.status)) return { ok: false, err: 'badState' };
    m.evidence.push({ at: S.now(), by: side, url: url || '', note: note || '' }); refreshStatus(m); log(ch, side, 'evidence'); return { ok: true };
  };
  const hofFormer = (d, ctx, prev, now) => {
    const p = E.parse(ctx); if (p.cat === 'spec' || p.scope !== 'global' || !prev) return;
    const cur = E.list(d, ctx)[0]; if (cur === prev) return;
    const e = E.ent(d, p.mode, prev); if (!e) return;
    e.titles = e.titles || []; if (!e.titles.some((t) => t.key === 'former1' && t.ctx === ctx)) e.titles.push({ key: 'former1', ctx, at: now });
    d.hof.push({ id: S.uid('hof'), type: 'former1', ctx, mode: p.mode, entity: prev, name: e.name, season: d.season.number, at: now, note: '', auto: true });
  };
  // Applies a result to rankings. Called ONLY by staff actions (approve / resolve / W.O.), so a disputed match can never move a ranking.
  const applyOutcome = (d, m, winner, type, actor, reasonText) => {
    const ch = E.chal(d, m.challengeId), now = S.now(), p = E.parse(m.ctx), list = E.list(d, m.ctx);
    let changes = [];
    if (winner === 'c') {
      const ci = list.indexOf(ch.challenger), di = list.indexOf(ch.defender);
      if (di < 0) return { ok: false, err: 'defNotRanked' };
      if (!(ci >= 0 && ci < di)) {
        const prev = list[0]; const r = E.displace(list, E.cap(m.ctx), ch.challenger, ch.defender);
        d.rankings[m.ctx] = r.list; changes = r.changes; hofFormer(d, m.ctx, prev, now);
      }
    }
    m.winner = winner; m.status = 'approved'; m.type = type; m.positionChanges = changes; m.approvedAt = now;
    m.decision = { at: now, by: actor.name, text: reasonText || '' };
    ch.status = 'completed'; ch.completedAt = now; ch.result = winner; ch.resultType = type;
    ch.adminDecision = { at: now, by: actor.name, text: reasonText || '', outcome: type === 'wo' ? 'wo' : 'approved' };
    E.touch(d, p.mode, ch.challenger); E.touch(d, p.mode, ch.defender);
    log(ch, 'staff', type === 'wo' ? 'wo' : 'approved', { winner });
    return { ok: true, changes };
  };
  E.approve = (d, mId, actor, text) => {
    const m = E.match(d, mId); if (!m || m.status !== 'under_review') return { ok: false, err: 'badState' };
    const r = applyOutcome(d, m, m.claimedWinner, 'played', actor, text); if (r.ok) S.audit(actor, 'match.approve', m.names.c + ' vs ' + m.names.d + ' · ' + m.ctx); return r;
  };
  E.reject = (d, mId, actor, text) => {
    const m = E.match(d, mId); if (!m || ['approved', 'rejected'].includes(m.status)) return { ok: false, err: 'badState' };
    const ch = E.chal(d, m.challengeId);
    m.status = 'rejected'; m.decision = { at: S.now(), by: actor.name, text: text || '' };
    ch.status = 'accepted'; ch.matchId = null; ch.adminDecision = { at: S.now(), by: actor.name, text: text || '', outcome: 'rejected' }; log(ch, 'staff', 'rejected');
    S.audit(actor, 'match.reject', m.names.c + ' vs ' + m.names.d + ' · ' + (text || '')); return { ok: true };
  };
  E.resolveDispute = (d, mId, outcome, actor, text) => {
    const m = E.match(d, mId); if (!m || m.status !== 'disputed') return { ok: false, err: 'badState' };
    if (outcome === 'void') return E.reject(d, mId, actor, text);
    const r = applyOutcome(d, m, outcome, 'played', actor, text);
    if (r.ok) S.audit(actor, 'match.resolve', m.names.c + ' vs ' + m.names.d + ' · winner ' + outcome + ' · ' + (text || ''));
    return r;
  };
  // W.O. is always a staff decision after review.
  E.applyWO = (d, chId, winner, actor, text) => {
    const ch = E.chal(d, chId); if (!ch || !['refused', 'accepted', 'pending'].includes(ch.status)) return { ok: false, err: 'badState' };
    const m = {
      id: S.uid('m'), challengeId: ch.id, ctx: ch.ctx, mode: ch.mode, c: ch.challenger, d: ch.defender, names: ch.names, season: ch.season,
      claimedWinner: winner, winner: null, status: 'under_review', type: 'wo', confirm: { c: true, d: true }, evidence: [], createdAt: S.now(), positionChanges: [], decision: null
    };
    d.matches.push(m); ch.matchId = m.id;
    const r = applyOutcome(d, m, winner, 'wo', actor, text);
    if (!r.ok) { d.matches.pop(); ch.matchId = null; return r; }
    S.audit(actor, 'match.wo', ch.names.c + ' vs ' + ch.names.d + ' · winner ' + winner + ' · ' + (text || '')); return r;
  };

  /* ---------- statistics (computed only from approved matches) ---------- */
  E.stats = (d, mode, id) => {
    let w = 0, l = 0;
    d.matches.forEach((m) => { if (m.status !== 'approved' || m.mode !== mode) return; if (m.c === id) { m.winner === 'c' ? w++ : l++; } else if (m.d === id) { m.winner === 'd' ? w++ : l++; } });
    return { w, l, total: w + l };
  };
  E.history = (d, mode, id) => d.matches.filter((m) => m.mode === mode && (m.c === id || m.d === id)).sort((a, b) => b.createdAt - a.createdAt);

  /* ---------- inactivity (flags only; removal is a staff decision) ---------- */
  E.inactivity = (d, now) => {
    now = now || S.now(); const seen = new Set(), out = [];
    Object.keys(d.rankings).forEach((ctx) => {
      if (!E.ctxExists(d, ctx)) return; const mode = E.parse(ctx).mode;
      d.rankings[ctx].forEach((id) => {
        const k = E.actKey(mode, id); if (seen.has(k)) return; seen.add(k);
        const last = d.activity[k] || 0; const days = Math.floor((now - last) / DAY);
        const level = days >= C.inactivity.review ? 'review' : days >= C.inactivity.flag ? 'flag' : days >= C.inactivity.warn ? 'warn' : null;
        if (level) out.push({ mode, id, name: E.name(d, mode, id), days, level });
      });
    });
    return out.sort((a, b) => b.days - a.days);
  };

  /* ---------- seasons ---------- */
  E.seasonReset = (d, nextName, recordWinners, actor) => {
    const now = S.now(), snap = {};
    Object.keys(d.rankings).forEach((ctx) => {
      if (!d.rankings[ctx].length || !E.ctxExists(d, ctx)) return; const p = E.parse(ctx); const it = E.specItem(d, ctx);
      snap[ctx] = { label: it ? it.name : null, entries: d.rankings[ctx].map((id) => ({ id, name: E.name(d, p.mode, id) })) };
    });
    if (recordWinners) Object.keys(snap).forEach((ctx) => {
      const p = E.parse(ctx), e = snap[ctx].entries[0];
      if (p.cat === 'spec' || p.scope !== 'global') return;
      d.hof.push({ id: S.uid('hof'), type: 'seasonWinner', ctx, mode: p.mode, entity: e.id, name: e.name, season: d.season.number, at: now, note: '', auto: true });
    });
    d.pastSeasons.push({ number: d.season.number, name: d.season.name, startedAt: d.season.startedAt, endedAt: now, rankings: snap });
    d.challenges.forEach((c) => { if (ACTIVE.includes(c.status)) { c.status = 'cancelled'; c.adminDecision = { at: now, by: actor.name, text: 'Season reset', outcome: 'cancelled' }; log(c, 'staff', 'seasonReset'); } });
    d.rankings = {}; d.activity = {};
    const n = d.season.number + 1; d.season = { number: n, name: nextName || ('Season ' + n), startedAt: now };
    S.audit(actor, 'season.reset', d.pastSeasons[d.pastSeasons.length - 1].name + ' → ' + d.season.name);
    return { ok: true };
  };
})();
