# Handoff: real region artwork

**Done 2026-12-04 (v2):** six official Shindo Life illustrations at 1280x720 from the RELLGames YouTube channel (one hue per region), caption reveal, View Transition into the regional ranking, all six panels in the first mobile screen. See `assets/SOURCES.md`: not cleared for publication. Open items: written permission from RELLGames or commissioned art; originals above 1280 px.

## Original brief

Repo: `victormacha/tarefas`, branch `claude/shindo-competitive-frontend-s1godb`, project folder `shindo-competitive/`.

## State
- Home = region gate: six panels (S.A., N.A., EU, AS, AF, OC) fill the first screen; click lights the panel and opens `#/rankings/overall/1v1/<ID>`.
- Panels currently show original SVG stand-ins (`js/art.js`). The user does NOT consider them good enough; they want real, striking images related to Shindo Life / RELLGames.
- Image pipeline is ready and tested: `assets/_source/<ID>.(jpg|png|webp)` -> `python3 tools/optimize-assets.py` -> `assets/regions/<ID>-800.webp` + `-1600.webp` -> set `SC.config.assets.regions.<ID> = 'assets/regions/<ID>'` in `js/config.js` (null keeps the SVG).
- Licence register: `assets/SOURCES.md` (empty; every image needs a row). Art brief: `assets/README.md`.
- Nothing has been researched yet: the previous session had no browser tool and the network blocked rellgames.com.

## Task
1. Use Claude in Chrome to browse visually: RELLGames official site and socials, Shindo Life promotional material, official art/scenery; Naruto only as aesthetic reference. Open the pages and look at the images; do not choose from search results alone.
2. Pick six images (one per region) that work together as a set: high resolution, good composition, calm area at the bottom for the caption, no watermarks, no text/logos, consistent grade, good in wide, medium and narrow crops.
3. Do not hotlink. Download only what can be saved locally. Record, for each file, source URL, author/owner, licence or permission status and evidence in `assets/SOURCES.md`. RELLGames/Naruto art is copyrighted: label it "prototype/reference only, not cleared for publication" unless written permission exists. Prefer openly licensed or commissioned material where the user wants something publishable.
4. Optimise with `tools/optimize-assets.py`, wire them in `js/config.js`, check the Home (desktop 1366x768, 1360x900, mobile 390) and `#/rankings/overall/1v1/<ID>` visually, fix crops/contrast of the caption if needed.
5. Keep everything else intact: rankings and rules, EN/PT, no invented players or stats. Tests: `node tests/engine.test.js`.
6. If the browser tool is not available, say so plainly and list the sources/assets still needed. Never pretend to have researched or downloaded.
7. Commit and push to the branch above; republish the artifact only if asked.

## Constraints from the user
Clean but visually rich; no generic stock images, no giant flags or generic map icons as art; subtle motion only; respect reduced motion; keep the page fast (optimised webp).
