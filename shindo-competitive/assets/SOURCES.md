# Asset sources and licence register

**Status (2026-12-04): six official Shindo Life images are in use as a prototype. They are RELLGames' copyrighted art and are NOT cleared for publication.** Researched with Claude in Chrome on 2026-12-04:
- `rellgames.com` redirects to the Roblox community page "RELL GAMES" (owner RELLbadman, 3.4M members); no press kit or art page there.
- The official game page https://www.roblox.com/games/4616652839/Shindo-Life (creator: "RELL World", verified) carries seven promotional illustrations in its media carousel. Six were downloaded from Roblox's thumbnail CDN (`tr.rbxcdn.com`); the seventh (purple, very busy) was left out.
- The Roblox CDN serves these at **768x432 at most** (a 1920x1080 request returns HTTP 400), below the 1600 px brief: `-800` and `-1600` files are therefore the same size. For sharper panels, ask RELLGames for the originals.
- The Shindo Life Fandom wiki was not used: it hides behind a personalisation prompt and its files are user uploads with no free licence.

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
| _source/SA.webp | S.A. | https://tr.rbxcdn.com/180DAY-979720e341c92d818d05ddc063a014fa/768/432/Image/Webp/noFilter | RELL World / RELLGames | None. Copyrighted | Carousel image 6 on https://www.roblox.com/games/4616652839/Shindo-Life, viewed 2026-12-04 | Prototype/reference only, not cleared for publication |
| _source/NA.webp | N.A. | https://tr.rbxcdn.com/180DAY-3ed16ec72aac92a2151e37cd878a82dc/768/432/Image/Webp/noFilter | RELL World / RELLGames | None. Copyrighted | Carousel image 2, same page, 2026-12-04 | Prototype/reference only, not cleared for publication |
| _source/EU.webp | EU | https://tr.rbxcdn.com/180DAY-2b9bb8a7d7aa1cc9bd659fc6e2540d3a/768/432/Image/Webp/noFilter | RELL World / RELLGames | None. Copyrighted | Carousel image 3, same page, 2026-12-04 | Prototype/reference only, not cleared for publication |
| _source/AS.webp | AS | https://tr.rbxcdn.com/180DAY-da44924e27bb1f4cf3e2e001c9bb8385/768/432/Image/Webp/noFilter | RELL World / RELLGames | None. Copyrighted | Carousel image 1 (game's main image), same page, 2026-12-04 | Prototype/reference only, not cleared for publication |
| _source/AF.webp | AF | https://tr.rbxcdn.com/180DAY-972348a20f3df4c40e0d62c2069e8dff/768/432/Image/Webp/noFilter | RELL World / RELLGames | None. Copyrighted | Carousel image 4, same page, 2026-12-04 | Prototype/reference only, not cleared for publication |
| _source/OC.webp | OC | https://tr.rbxcdn.com/180DAY-d606577851538b905e11b3b931d79333/768/432/Image/Webp/noFilter | RELL World / RELLGames | None. Copyrighted | Carousel image 5, same page, 2026-12-04 (a thin horizontal line crosses the original art) | Prototype/reference only, not cleared for publication |

The `regions/<ID>-800.webp` and `-1600.webp` files are derived from these sources by `tools/optimize-assets.py` and carry the same status. The `180DAY-` CDN URLs may expire; the files are kept locally.

**Before publishing:** get written permission from RELLGames (ask via their Roblox community / official channels), or replace with commissioned art, or set the regions back to `null` in `js/config.js` (the SVG stand-ins return).
