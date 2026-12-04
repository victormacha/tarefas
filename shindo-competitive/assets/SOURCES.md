# Asset sources and licence register

**Status (2026-12-04, v2): six official Shindo Life illustrations at 1280x720 are in use as a prototype. They are RELLGames' copyrighted art and are NOT cleared for publication.** Researched with Claude in Chrome on 2026-12-04:
- `rellgames.com` redirects to the Roblox community page "RELL GAMES" (owner RELLbadman, 3.4M members); no press kit or art page.
- The official game page https://www.roblox.com/games/4616652839/Shindo-Life (creator "RELL World", verified) has seven promo illustrations, but Roblox serves them at 768x432 at most (used in v1, now replaced).
- The official YouTube channel https://www.youtube.com/@RELLGames/videos (RELLGames, 2.08M subscribers) carries the same artists' key art as video thumbnails at **1280x720** (`i.ytimg.com/vi/<id>/maxresdefault.jpg`). 24 Shindo Life thumbnails were compared; many carry the Shindo Life logo or text and were rejected. The six below have no logo, text or watermark and one dominant colour each.
- Still below the 1600 px brief: the `-1600.webp` files are 1280 px wide. Originals at higher resolution would have to come from RELLGames.
- The Shindo Life Fandom wiki was not used: personalisation prompt, and its files are user uploads with no free licence.

## Rule
Every image used on the site gets one row in the register. Artwork by RELLGames (Shindo Life) or from Naruto is copyrighted by its owners: treat it as **reference or prototype-only** until written permission exists. Do not hotlink; download, optimise (`tools/optimize-assets.py`) and keep locally.

## Candidate sources to check (all unverified)
| Source | What to look for | Notes |
|---|---|---|
| RELLGames official site / social channels / Discord | Official key art, banners, promotional images | Copyrighted; ask for written permission (or an official press kit) |
| Shindo Life game page and update announcements | Promotional images, update art | Copyrighted; same as above |
| Shindo Life community wiki | Screenshots and art for reference | Usually user uploads of copyrighted game art, not a free licence; use as reference only |
| Naruto official material | Aesthetic reference only | Not for use in the site |
| Commissioned art | Six illustrations made for SC | Cleanest option: contract grants SC the rights |
| Own screenshots/renders from the game | Scenic captures | Still the game owner's content; ask permission |
| Openly licensed landscape photography (e.g. Wikimedia Commons, Unsplash, Pexels) | Neutral stand-ins | Read each licence page; record author and licence |

## Register
| File | Region | Source URL | Author / owner | Licence or permission | Evidence (link, email, date) | Status |
|---|---|---|---|---|---|---|
| _source/SA.jpg | S.A. | https://i.ytimg.com/vi/Ea4QWo123dQ/maxresdefault.jpg (video https://www.youtube.com/watch?v=Ea4QWo123dQ) | RELLGames | None. Copyrighted | Thumbnail of "[210k RC + More] The Spirit World Update - Shindo Life" on the official RELLGames channel, viewed 2026-12-04; green | Prototype/reference only, not cleared for publication |
| _source/NA.jpg | N.A. | https://i.ytimg.com/vi/VeFZGr_bXUU/maxresdefault.jpg (video https://www.youtube.com/watch?v=VeFZGr_bXUU) | RELLGames | None. Copyrighted | Thumbnail of "[CODES] Gen 3: 2nd Tailed Beast, Pyromania, Shindo Life" on the official RELLGames channel, viewed 2026-12-04; blue/red | Prototype/reference only, not cleared for publication |
| _source/EU.jpg | EU | https://i.ytimg.com/vi/NABZYJZvvc8/maxresdefault.jpg (video https://www.youtube.com/watch?v=NABZYJZvvc8) | RELLGames | None. Copyrighted | Thumbnail of "[CODE] Shindo: The Final Bloodline" on the official RELLGames channel, viewed 2026-12-04; crimson/storm grey | Prototype/reference only, not cleared for publication |
| _source/AS.jpg | AS | https://i.ytimg.com/vi/j1RJ5MuYtwk/maxresdefault.jpg (video https://www.youtube.com/watch?v=j1RJ5MuYtwk) | RELLGames | None. Copyrighted | Thumbnail of "[CODES] Gen 3: Maru & Bruce Kenichi - Shindo Life" on the official RELLGames channel, viewed 2026-12-04; gold dragon | Prototype/reference only, not cleared for publication |
| _source/AF.jpg | AF | https://i.ytimg.com/vi/x578NuZ1T0Y/maxresdefault.jpg (video https://www.youtube.com/watch?v=x578NuZ1T0Y) | RELLGames | None. Copyrighted | Thumbnail of "Shindo Easter Event" on the official RELLGames channel, viewed 2026-12-04; lion, earth tones | Prototype/reference only, not cleared for publication |
| _source/OC.jpg | OC | https://i.ytimg.com/vi/T9kw0jI6tCA/maxresdefault.jpg (video https://www.youtube.com/watch?v=T9kw0jI6tCA) | RELLGames | None. Copyrighted | Thumbnail of "[Code] Shindo Life: 6 Years Anniversary" on the official RELLGames channel, viewed 2026-12-04; cyan | Prototype/reference only, not cleared for publication |

The `regions/<ID>-800.webp` and `-1600.webp` files are derived from these sources by `tools/optimize-assets.py` and carry the same status. Source URLs may change; the files are kept locally.

**Before publishing:** get written permission from RELLGames (ask via their Roblox community / official channels), or replace with commissioned art, or set the regions back to `null` in `js/config.js` (the SVG stand-ins return).
