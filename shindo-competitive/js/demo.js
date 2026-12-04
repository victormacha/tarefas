/* Shindo Competitive — FICTIONAL demonstration data. Written only into the isolated demo dataset, never into official data.
   Every name is prefixed "DEMO" and the whole UI shows a demo banner while this dataset is active. */
(function () {
  const SC = window.SC, S = SC.store, E = SC.engine, C = SC.config;
  const DAY = 864e5;
  function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const COUNTRY = { SA: ['Brazil', 'Argentina', 'Chile', 'Colombia'], NA: ['United States', 'Canada', 'Mexico'], EU: ['Portugal', 'Germany', 'France', 'Spain'], AS: ['Japan', 'Philippines', 'India'], AF: ['South Africa', 'Nigeria', 'Egypt'], OC: ['Australia', 'New Zealand'] };
  const COUNT = { SA: 42, NA: 12, EU: 12, AS: 8, AF: 8, OC: 8 };
  const TEAMS = { SA: 14, NA: 4, EU: 4, AS: 3, AF: 3, OC: 3 };

  SC.demo = {
    generate(d) {
      const prev = S.d; S.d = d; const rand = rng(20260101);
      const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const now = Date.now(), seeder = { name: 'Demo Seeder', role: 'founder' };
      d.season = { number: 1, name: 'DEMO Season', startedAt: now - 30 * DAY };
      const byRegion = {};
      C.regions.forEach((r) => {
        byRegion[r.id] = [];
        for (let i = 1; i <= COUNT[r.id]; i++) {
          const p = { id: S.uid('p'), name: 'DEMO_' + r.id + '_' + String(i).padStart(2, '0'), country: COUNTRY[r.id][i % COUNTRY[r.id].length], region: r.id, verified: true, verifyNote: 'DEMO', registeredAt: now - Math.floor(10 + rand() * 50) * DAY, titles: [] };
          d.players.push(p); byRegion[r.id].push(p.id);
        }
      });
      // 1v1: regional lists (overall + tournament use different, independent orders), then global lists drawn from regional Top 5
      ['overall', 'tournament'].forEach((cat) => {
        const tops = [];
        C.regions.forEach((r) => {
          const order = shuffle(byRegion[r.id]).slice(0, 40);
          order.forEach((id) => E.place(d, E.ctx(cat, '1v1', r.id), id, null, null));
          order.slice(0, C.regionalTopForGlobal).forEach((id) => tops.push(id));
        });
        shuffle(tops).slice(0, 20).forEach((id) => E.place(d, E.ctx(cat, '1v1', 'global'), id, null, null));
      });
      // 2v2 fixed teams
      const teamsBy = {};
      C.regions.forEach((r) => {
        teamsBy[r.id] = [];
        for (let i = 0; i < TEAMS[r.id]; i++) {
          const m = [byRegion[r.id][i * 2], byRegion[r.id][i * 2 + 1]];
          const x = { id: S.uid('t'), name: 'DEMO Squad ' + r.id + '-' + String(i + 1).padStart(2, '0'), members: m, region: r.id, active: true, registeredAt: now - Math.floor(5 + rand() * 40) * DAY, titles: [], rosterLog: [] };
          d.teams.push(x); teamsBy[r.id].push(x.id);
        }
      });
      const t2 = [];
      C.regions.forEach((r) => { const o = shuffle(teamsBy[r.id]); o.forEach((id) => E.place(d, E.ctx('overall', '2v2', r.id), id, null, null)); o.slice(0, 5).forEach((id) => t2.push(id)); });
      shuffle(t2).slice(0, 20).forEach((id) => E.place(d, E.ctx('overall', '2v2', 'global'), id, null, null));
      // fictional specialty items (the real catalog must be entered by staff from verified game content)
      const names = { swords: ['Sword Alpha', 'Sword Beta', 'Sword Gamma'], bloodlines: ['Bloodline Alpha', 'Bloodline Beta', 'Bloodline Gamma'], elements: ['Element Alpha', 'Element Beta', 'Element Gamma'] };
      C.groups.forEach((g) => names[g].forEach((n, i) => {
        const it = { id: 'dm' + g[0] + i, name: 'DEMO ' + n, source: 'DEMO (fictional)' }; d.catalog[g].push(it);
        shuffle(d.players.map((p) => p.id)).slice(0, 3 + (i % 3)).forEach((id) => E.place(d, E.specCtx(g, it.id), id, null, null));
      }));
      d.players.forEach((p) => E.touch(d, '1v1', p.id)); d.teams.forEach((x) => E.touch(d, '2v2', x.id));
      // a few players deliberately inactive so the inactivity flags can be inspected
      const sa = E.list(d, 'overall.1v1.SA'); [[31, 36], [22, 33], [15, 28]].forEach(([days, pos]) => { d.activity['1v1:' + sa[pos]] = now - days * DAY; });

      // lifecycle seeds through the real engine
      const staff = seeder, ctxSA = 'overall.1v1.SA';
      const play = (ctx, ci, di, winner, ageDays) => {
        const l = E.list(d, ctx); const r = E.createChallenge(d, ctx, l[ci], l[di]); if (!r.ok) return null;
        const ch = r.challenge; E.accept(d, ch.id); const m = E.submitResult(d, ch.id, 'c', winner).match;
        E.confirm(d, m.id, 'd', true); E.addEvidence(d, m.id, 'c', '', 'DEMO evidence'); E.approve(d, m.id, staff, 'DEMO');
        if (ageDays) { const sh = ageDays * DAY; ch.createdAt -= sh; ch.acceptedAt -= sh; ch.completedAt -= sh; ch.acceptDeadline -= sh; ch.matchDeadline -= sh; ch.history.forEach((h) => { h.at -= sh; }); m.createdAt -= sh; m.approvedAt -= sh; }
        return ch;
      };
      play(ctxSA, 19, 17, 'c', 20); play(ctxSA, 30, 28, 'c', 12); play(ctxSA, 12, 11, 'd', 6); play('tournament.1v1.SA', 9, 8, 'c', 3);
      play(ctxSA, 24, 22, 'c', 0);                                                                     // recent: leaves a live 24h cooldown
      const mk = (ctx, ci, di, steps) => { const l = E.list(d, ctx); const r = E.createChallenge(d, ctx, l[ci], l[di]); if (!r.ok) return null; const ch = r.challenge; steps(ch); return ch; };
      mk(ctxSA, 38, 36, () => { });                                                                        // pending acceptance
      mk(ctxSA, 35, 34, (ch) => { E.accept(d, ch.id); });                                                  // accepted, waiting for a result
      mk(ctxSA, 39, 37, (ch) => { E.accept(d, ch.id); const m = E.submitResult(d, ch.id, 'c', 'c').match; E.confirm(d, m.id, 'd', true); E.addEvidence(d, m.id, 'd', '', 'DEMO clip'); });   // under review
      mk(ctxSA, 33, 32, (ch) => { E.accept(d, ch.id); const m = E.submitResult(d, ch.id, 'c', 'c').match; E.confirm(d, m.id, 'd', false); }); // disputed
      mk('tournament.1v1.SA', 20, 19, (ch) => { E.refuse(d, ch.id); });                                   // refused → awaits staff W.O. review
      const sw = E.list(d, E.specCtx('swords', 'dms0')); if (sw.length > 1) E.createChallenge(d, E.specCtx('swords', 'dms0'), sw[sw.length - 1], sw[0]);
      d.audit = []; S.audit({ name: 'Demo Seeder', role: 'founder' }, 'demo.generated', 'DEMO dataset (fictional)');
      S.d = prev || d;
    }
  };
})();
