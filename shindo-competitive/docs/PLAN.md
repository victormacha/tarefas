# Shindo Competitive (SC) — Implementation plan, structure and open questions

Frontend-only prototype: HTML5 + CSS3 + vanilla JavaScript, LocalStorage persistence.
No backend, database, Discord integration, external auth, paid APIs or frameworks.
Open `index.html` directly in a browser (works from `file://`; scripts are classic scripts, not ES modules).

> LocalStorage is prototype persistence only. It is **not** a secure database and the admin
> "login" is **not** real authentication. The UI says so wherever it matters.

## File structure

```
shindo-competitive/
  index.html            App shell (header, #app, footer, script tags)
  css/styles.css        Design system + layouts + responsive rules
  js/config.js          Constants: regions, limits, roles, permission matrix (placeholder), countries
  js/i18n.js            EN / PT dictionaries + t() + language switch
  js/store.js           LocalStorage, real vs demo datasets (isolated), staff, audit log, simulated clock (demo only)
  js/engine.js          Pure competitive logic: ranking contexts, challenge validation, displacement,
                        cooldowns, match validation state machine, W.O., seasons, inactivity
  js/ui.js              Helpers: escaping, dates, modal form builder, toasts, badges, tables
  js/pages-public.js    Home, Rankings, Players, Teams, Challenges, Matches, Hall of Fame, Rules
  js/pages-admin.js     Local admin panel (all tabs)
  js/demo.js            Fictional demo-data generator (isolated dataset)
  js/app.js             Hash router, global event delegation, language/demo wiring
  tests/engine.test.js  Node tests for displacement, limits, cooldowns, validation flow (node tests/engine.test.js)
  docs/PLAN.md          This file
```

Phases implemented in the order of the specification: 1 Foundation → 2 Rankings → 3 Players/Teams →
4 Mechanics → 5 Admin → 6 Finishing.

## Data isolation

Two independent LocalStorage keys: official prototype data (starts **empty**) and demo data (fictional, generated on
demand from the admin panel). A persistent red banner is shown on every page while demo mode is active.
Demo data is never written to the official dataset; switching back restores the official view untouched.

## Ambiguities and decisions requiring your confirmation

The specification forbids inventing rules, so each item below is implemented in the **most conservative
way possible** and is isolated in `js/config.js` / `js/engine.js` so it can be changed in one place.

1. **Specialty catalog (swords, bloodlines, elements).** I cannot verify Shindo Life content from here, so the
   catalog ships **empty**. Staff add verified items in Admin → Specialties. Demo mode uses clearly fictional items.
2. **How a player first enters a *regional* ranking.** The spec defines global entry (regional Top 5 + challenge vs
   Global #20) but not regional entry. Implemented: staff placement only (Admin → Rankings, audited).
3. **Global ranking with fewer than 20 entries.** "Challenge Global #20" is impossible while #20 does not exist.
   Implemented: staff placement (requires regional Top 5 eligibility warning); the challenge route opens once the list is full (20).
   When a challenger enters by beating #20, the old #20 leaves the Top 20.
4. **Challenge range inside specialty rankings.** The 5-position / Top-10 rule is defined for Overall and Tournament.
   For specialties I allowed challenging any player ranked above you (or any ranked player if you are unranked), with the same
   displacement mechanic and a 5-entry cap (the entry that falls out of #5 leaves the list).
5. **Specialty rankings are 1v1.** The spec does not mention 2v2 specialties.
6. **Match deadline clock.** Starts when the challenge is accepted (72 h). Rescheduling after a first absence opens a new 72 h window.
7. **Who confirms a 2v2 result.** One confirmation per team (either member). Staff approval is required for every result
   in the prototype ("staff review when necessary" is not defined).
8. **Cooldowns apply to both sides** of a ranking context (a player in cooldown can neither challenge nor be challenged there).
   A W.O. counts as a completed match for cooldowns.
9. **Role → permission mapping.** The spec lists the seven staff roles but not what each may do. A placeholder matrix lives in
   `config.js` (`perms`). Audit history is visible to Founder, Co-Founder, Head Admin and Admin in that placeholder.
10. **2v2 regional eligibility / roster replacement / dissolution.** Left configurable: a team has a staff-assignable region,
    roster changes and dissolution are staff-approved actions, and a setting toggles whether a player may be in more than one team
    (default: no). The final policy is *not* decided here.
11. **Region verification.** No real geolocation exists in a static page. Players provide a verification note; staff mark the player verified.
    Only verified players can be placed in rankings or challenge.
12. **Statistics.** Wins/losses are computed only from approved matches; nothing is pre-filled.
13. **Existing repository content.** The repo already contains an unrelated app ("Hexa") at its root. SC lives in `shindo-competitive/`
    and does not touch it.
