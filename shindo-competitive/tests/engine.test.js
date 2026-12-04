/* Run: node tests/engine.test.js — verifies the competitive rules against the specification. */
globalThis.window = globalThis;
require('../js/config.js'); require('../js/store.js'); require('../js/engine.js');
const assert = require('assert');
const { engine: E, store: S } = SC;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };
const staff = { id: 's', name: 'Tester', role: 'founder' };

function world(count, region = 'SA') {
  S.d = S.blank(); const d = S.d;
  for (let i = 1; i <= count; i++) d.players.push({ id: 'p' + i, name: 'P' + i, region, country: 'X', verified: true, registeredAt: 1, titles: [] });
  return d;
}
function fill(d, ctx, count) { for (let i = 1; i <= count; i++) assert(E.place(d, ctx, 'p' + i, null, null).ok); }
const reg = 'overall.1v1.SA';
function play(d, ctx, c, df, winner) {            // full lifecycle via the real engine
  const r = E.createChallenge(d, ctx, c, df); assert(r.ok, JSON.stringify(r.errs));
  const id = r.challenge.id; assert(E.accept(d, id).ok);
  const m = E.submitResult(d, id, 'c', winner).match;
  assert(E.confirm(d, m.id, 'd', true).ok); assert.equal(m.status, 'awaiting_evidence');
  assert(E.addEvidence(d, m.id, 'c', 'http://x', '').ok); assert.equal(m.status, 'under_review');
  return { id, m, res: E.approve(d, m.id, staff, 'ok') };
}

console.log('Displacement');
ok('spec example: #20 challenger beats #15 → shifts #15..#19 down', () => {
  const d = world(20); fill(d, reg, 20);
  const r = play(d, reg, 'p20', 'p15', 'c'); // out of Top-10 range; #20 may reach #15
  assert(r.res.ok);
  assert.deepEqual(d.rankings[reg].slice(14), ['p20', 'p15', 'p16', 'p17', 'p18', 'p19']);
  assert(E.integrity(d)); assert.equal(d.rankings[reg].length, 20);
});
ok('loss keeps both positions', () => {
  const d = world(20); fill(d, reg, 20); const before = d.rankings[reg].slice();
  const r = play(d, reg, 'p20', 'p16', 'd'); assert(r.res.ok);
  assert.deepEqual(d.rankings[reg], before);
});
ok('displace() never yields duplicates or gaps (all pairs in range)', () => {
  const base = Array.from({ length: 20 }, (_, i) => 'p' + (i + 1));
  for (let c = 1; c < 20; c++) for (let df = 0; df < c; df++) {
    const r = SC.engine.displace(base, 20, base[c], base[df]);
    assert.equal(new Set(r.list).size, 20); assert.equal(r.list[df], base[c]);
  }
});

console.log('Challenge range');
ok('#20 can challenge #15..#19 but not #14', () => {
  const d = world(20); fill(d, reg, 20);
  [15, 16, 17, 18, 19].forEach((p) => assert(E.validate(d, reg, 'p20', 'p' + p).ok, 'p' + p));
  const v = E.validate(d, reg, 'p20', 'p14'); assert(!v.ok && v.errs[0].k === 'range');
});
ok('#2..#10 can only challenge immediately above; #11 can reach #6', () => {
  const d = world(20); fill(d, reg, 20);
  for (let pos = 2; pos <= 10; pos++) {
    assert(E.validate(d, reg, 'p' + pos, 'p' + (pos - 1)).ok);
    if (pos > 2) assert(!E.validate(d, reg, 'p' + pos, 'p' + (pos - 2)).ok);
  }
  assert(E.validate(d, reg, 'p11', 'p6').ok); assert(!E.validate(d, reg, 'p11', 'p5').ok);
});
ok('#1 cannot challenge anyone; cannot challenge downward', () => {
  const d = world(5); fill(d, reg, 5);
  assert(!E.validate(d, reg, 'p1', 'p2').ok); assert(!E.validate(d, reg, 'p1', 'p1').ok);
});

console.log('Limits and cooldowns');
ok('max 1 outgoing / 2 incoming per ranking context, independent per context', () => {
  const d = world(20); fill(d, reg, 20); fill(d, 'tournament.1v1.SA', 20);
  assert(E.createChallenge(d, reg, 'p20', 'p19').ok);
  assert(E.validate(d, reg, 'p20', 'p18').errs.some((e) => e.k === 'outgoingLimit'));
  assert(E.validate(d, 'tournament.1v1.SA', 'p20', 'p19').ok);          // other ranking: independent
});
ok('3rd incoming challenge is refused', () => {
  const d = world(20); fill(d, reg, 20);
  assert(E.createChallenge(d, reg, 'p20', 'p16').ok); assert(E.createChallenge(d, reg, 'p19', 'p16').ok);
  assert(E.validate(d, reg, 'p18', 'p16').errs.some((e) => e.k === 'incomingLimit'));
});
ok('24h cooldown after a completed match + 7 days before same opponent', () => {
  const d = world(20); fill(d, reg, 20); play(d, reg, 'p20', 'p19', 'c');
  assert(E.validate(d, reg, 'p19', 'p18').errs.some((e) => e.k === 'cooldown'));   // p19 (the former challenger's old rival) in cooldown
  d.clockOffset = 25 * 3600e3;
  const v = E.validate(d, reg, 'p19', 'p20'); // rematch: p19 now below p20? p20 took #19; p19 is #20
  assert(v.errs.some((e) => e.k === 'rematch') && !v.errs.some((e) => e.k === 'cooldown'));
  d.clockOffset = 8 * 864e5; assert(E.validate(d, reg, 'p19', 'p20').ok);
});

console.log('Match validation');
ok('disputed match cannot be approved and does not change ranking until resolved', () => {
  const d = world(20); fill(d, reg, 20); const before = d.rankings[reg].slice();
  const ch = E.createChallenge(d, reg, 'p20', 'p19').challenge; E.accept(d, ch.id);
  const m = E.submitResult(d, ch.id, 'c', 'c').match; E.confirm(d, m.id, 'd', false);
  assert.equal(m.status, 'disputed'); assert(!E.approve(d, m.id, staff).ok);
  assert.deepEqual(d.rankings[reg], before);
  assert(E.resolveDispute(d, m.id, 'c', staff, 'evidence reviewed').ok);
  assert.equal(d.rankings[reg][18], 'p20');
});
ok('rejected result returns challenge to accepted; stats only count approved', () => {
  const d = world(20); fill(d, reg, 20);
  const ch = E.createChallenge(d, reg, 'p20', 'p19').challenge; E.accept(d, ch.id);
  const m = E.submitResult(d, ch.id, 'c', 'c').match; E.confirm(d, m.id, 'd', true); E.addEvidence(d, m.id, 'c', '', 'clip');
  assert(E.reject(d, m.id, staff, 'bad evidence').ok); assert.equal(ch.status, 'accepted');
  assert.deepEqual(E.stats(d, '1v1', 'p20'), { w: 0, l: 0, total: 0 });
});
ok('refusal never auto-applies a W.O.; staff W.O. is required', () => {
  const d = world(20); fill(d, reg, 20);
  const ch = E.createChallenge(d, reg, 'p20', 'p19').challenge; E.refuse(d, ch.id);
  assert.equal(ch.status, 'refused'); assert.equal(d.rankings[reg][18], 'p19');
  d.clockOffset = 400 * 3600e3; assert.equal(ch.status, 'refused');
  assert(E.applyWO(d, ch.id, 'c', staff, 'refused').ok); assert.equal(d.rankings[reg][18], 'p20');
});
ok('absences: 1st reschedules, 2nd only enables staff W.O.', () => {
  const d = world(20); fill(d, reg, 20);
  const ch = E.createChallenge(d, reg, 'p20', 'p19').challenge; E.accept(d, ch.id);
  assert.equal(E.recordAbsence(d, ch.id, 'd', staff).n, 1); assert.equal(ch.status, 'accepted');
  assert.equal(E.recordAbsence(d, ch.id, 'd', staff).n, 2); assert.equal(ch.status, 'accepted'); assert.equal(d.rankings[reg][18], 'p19');
});

console.log('Global entry and specialties');
ok('global entry: needs full Top 20, regional Top 5 and targets #20; old #20 drops out', () => {
  const d = world(25); const g = 'overall.1v1.global';
  for (let i = 1; i <= 25; i++) d.players[i - 1].region = 'SA';
  for (let i = 1; i <= 25; i++) E.place(d, reg, 'p' + i, null, null);
  for (let i = 1; i <= 19; i++) E.place(d, g, 'p' + (i + 5), null, null);
  assert(E.validate(d, g, 'p1', 'p24').errs.some((e) => e.k === 'globalNotFull'));
  E.place(d, g, 'p25', null, null); assert.equal(E.list(d, g).length, 20);
  assert(E.validate(d, g, 'p1', 'p20').errs.some((e) => e.k === 'entryTargetLast'));
  const last = E.list(d, g)[19];
  const r = play(d, g, 'p1', last, 'c'); assert(r.res.ok);
  assert.equal(E.list(d, g)[19], 'p1'); assert(!E.list(d, g).includes(last)); assert(E.integrity(d));
});
ok('player outside regional Top 5 cannot enter global', () => {
  const d = world(26); const g = 'overall.1v1.global';
  for (let i = 1; i <= 26; i++) E.place(d, reg, 'p' + i, null, null);
  for (let i = 1; i <= 20; i++) E.place(d, g, 'p' + (i + 6), null, null);   // global holds p7..p26
  assert(E.validate(d, g, 'p6', 'p26').errs.some((e) => e.k === 'needRegionalTop5'));
  assert(E.validate(d, g, 'p5', 'p26').ok);
});
ok('specialty ranking caps at 5, separate per item; same player in several', () => {
  const d = world(8); d.catalog.ninjatools.push({ id: 'i1', name: 'Sword One', sw: true }, { id: 'i2', name: 'Sword Two', sw: true });
  const a = E.specCtx('ninjatools', 'i1'), b = E.specCtx('ninjatools', 'i2');
  for (let i = 1; i <= 5; i++) E.place(d, a, 'p' + i, null, null);
  assert(!E.place(d, a, 'p6', null, null).ok); assert(E.place(d, b, 'p1', null, null).ok);
  const r = play(d, a, 'p6', 'p3', 'c'); assert(r.res.ok);       // unranked challenger enters at #3; #5 falls out
  assert.deepEqual(E.list(d, a), ['p1', 'p2', 'p6', 'p3', 'p4']);
});
ok('v1 swords group migrates into Ninja Tools with its standings', () => {
  const v1 = { catalog: { swords: [{ id: 'k', name: 'Old Sword' }], bloodlines: [], elements: [] }, rankings: { 'spec.swords.k': ['p1'] }, challenges: [{ id: 'c', ctx: 'spec.swords.k' }] };
  S.ls.set(S.KEYS.real, JSON.stringify(v1)); S.setMode('real'); const d = S.d;
  assert(!d.catalog.swords); assert(d.catalog.ninjatools.some((i) => i.id === 'k' && i.sw)); assert.deepEqual(d.rankings['spec.ninjatools.k'], ['p1']); assert.equal(d.challenges[0].ctx, 'spec.ninjatools.k');
  assert(Array.isArray(d.catalog.kenjutsu)); S.resetDataset('real');
});
ok('2v2 uses teams as entries and is independent from 1v1', () => {
  const d = world(8);
  d.teams.push({ id: 't1', name: 'A', members: ['p1', 'p2'], region: 'SA', active: true }, { id: 't2', name: 'B', members: ['p3', 'p4'], region: 'SA', active: true });
  assert(E.place(d, 'overall.2v2.SA', 't1', null, null).ok); assert(E.place(d, 'overall.2v2.SA', 't2', null, null).ok);
  assert(!E.place(d, 'overall.2v2.SA', 'p1', null, null).ok);
  assert(E.validate(d, 'overall.2v2.SA', 't2', 't1').ok); assert.deepEqual(E.list(d, 'overall.1v1.SA'), []);
});
ok('season reset archives rankings, cancels active challenges, keeps Hall of Fame', () => {
  const d = world(20); fill(d, reg, 20); d.hof.push({ id: 'h', type: 'custom' });
  const ch = E.createChallenge(d, reg, 'p20', 'p19').challenge;
  E.seasonReset(d, 'Season 2', true, staff);
  assert.deepEqual(d.rankings, {}); assert.equal(d.season.number, 2); assert.equal(d.pastSeasons[0].rankings[reg].entries.length, 20);
  assert.equal(ch.status, 'cancelled'); assert(d.hof.some((h) => h.id === 'h'));
});

console.log('\n' + n + ' tests passed');
