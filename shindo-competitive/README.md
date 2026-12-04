# Shindo Competitive (SC) — frontend prototype v1

Competitive ranking platform for Shindo Life PvP. HTML + CSS + vanilla JS, LocalStorage only.

**Run:** open `index.html` in a browser (no build, no server). **Rule tests:** `node tests/engine.test.js`.

- Public data starts **empty**. Fictional demo data lives in a separate dataset: Admin → *Data & demo* → *Enter demo mode* (red banner on every page).
- Admin is a **local prototype**: pick/create a staff identity, no password. This is *not* security, and LocalStorage is *not* a secure database.
- Languages: EN / PT (selector in the header). Translations live in `js/i18n.js`.
- See `docs/PLAN.md` for the file structure and the **open ambiguities that need your decision**.

- **Art direction (v4):** all illustrations (hero, six regions, flags, emblems) are original SVG in `js/art.js`; motion in `css/styles.css`; optional own-asset slots in `SC.config.assets` (see `assets/README.md`). Animations respect `prefers-reduced-motion`.
