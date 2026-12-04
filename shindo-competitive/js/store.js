/* Shindo Competitive — LocalStorage persistence (PROTOTYPE ONLY: not secure, not a database).
   Two isolated datasets: "real" (official prototype data, starts empty) and "demo" (fictional). */
(function () {
  const SC = window.SC;
  const KEYS = { real: 'sc_proto_real_v1', demo: 'sc_proto_demo_v1', mode: 'sc_proto_mode_v1', staff: 'sc_proto_staff_v1', lang: 'sc_proto_lang_v1', sess: 'sc_proto_session_v1' };
  const mem = {};
  const ls = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return mem[k] == null ? null : mem[k]; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { mem[k] = v; } },
    del(k) { try { window.localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };
  const ss = {
    get(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return mem['s' + k] == null ? null : mem['s' + k]; } },
    set(k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) { mem['s' + k] = v; } },
    del(k) { try { window.sessionStorage.removeItem(k); } catch (e) { delete mem['s' + k]; } }
  };

  function blank() {
    return {
      version: 1,
      players: [], teams: [],
      rankings: {},                       // ctx -> [entityId] (index 0 = #1)
      catalog: { swords: [], bloodlines: [], elements: [] },
      challenges: [], matches: [], punishments: [], audit: [], hof: [], requests: [],
      activity: {},                       // "1v1:<id>" / "2v2:<id>" -> last activity timestamp
      season: { number: 1, name: 'Season 1', startedAt: Date.now() },
      pastSeasons: [],
      settings: { allowMultipleTeams: false, crossRegionNote: '' },
      clockOffset: 0                      // only ever non-zero in the demo dataset
    };
  }

  const S = SC.store = { d: null, KEYS, ls, ss, blank };
  let counter = 0;
  S.uid = (p) => p + '_' + Date.now().toString(36) + (counter++).toString(36) + Math.random().toString(36).slice(2, 6);
  S.now = () => Date.now() + ((S.d && S.d.clockOffset) || 0);
  S.mode = () => (ls.get(KEYS.mode) === 'demo' ? 'demo' : 'real');
  S.isDemo = () => S.mode() === 'demo';

  function load(mode) {
    let d = null;
    try { d = JSON.parse(ls.get(KEYS[mode]) || 'null'); } catch (e) { d = null; }
    const b = blank();
    if (!d) return b;
    return Object.assign(b, d, {
      catalog: Object.assign(b.catalog, d.catalog || {}),
      settings: Object.assign(b.settings, d.settings || {})
    });
  }
  S.load = () => { S.d = load(S.mode()); return S.d; };
  S.save = () => { ls.set(KEYS[S.mode()], JSON.stringify(S.d)); };
  S.setMode = (m) => { ls.set(KEYS.mode, m === 'demo' ? 'demo' : 'real'); S.load(); };
  S.resetDataset = (mode) => { ls.del(KEYS[mode]); if (S.mode() === mode) S.load(); };

  // Language
  S.lang = () => (ls.get(KEYS.lang) === 'pt' ? 'pt' : 'en');
  S.setLang = (l) => ls.set(KEYS.lang, l);

  // Staff (shared between datasets so that audit entries always name a real staff account) — prototype only.
  S.staffList = () => { try { return JSON.parse(ls.get(KEYS.staff) || '[]'); } catch (e) { return []; } };
  S.saveStaff = (list) => ls.set(KEYS.staff, JSON.stringify(list));
  S.addStaff = (name, role) => { const l = S.staffList(); const s = { id: S.uid('st'), name, role }; l.push(s); S.saveStaff(l); return s; };
  S.session = () => { const id = ss.get(KEYS.sess); return S.staffList().find((s) => s.id === id) || null; };
  S.login = (id) => ss.set(KEYS.sess, id);
  S.logout = () => ss.del(KEYS.sess);
  S.can = (perm) => {
    const s = S.session(); if (!s) return false;
    const p = SC.config.perms[s.role] || [];
    return p.includes('*') || p.includes(perm);
  };

  // Audit log: every administrative change is recorded with action, responsible staff member and timestamp.
  S.audit = (actor, action, detail) => {
    const a = actor || S.session();
    S.d.audit.push({ id: S.uid('au'), at: S.now(), staff: a ? a.name : '—', role: a ? a.role : '', action, detail: detail || '', mode: S.mode() });
  };

  S.load();
})();
