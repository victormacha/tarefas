# Region artwork

The site works without any image file: each region shows an original SVG stand-in (`js/art.js`). Real artwork replaces it per region.

## How to add an image
1. Put the original in `assets/_source/` named by region id: `SA`, `NA`, `EU`, `AS`, `AF`, `OC` (`.jpg`, `.png` or `.webp`).
2. Run `python3 tools/optimize-assets.py` (needs Pillow). It writes `assets/regions/<ID>-800.webp` and `-1600.webp`.
3. In `js/config.js`, set `SC.config.assets.regions.SA = 'assets/regions/SA'` (base path, no extension). `null` keeps the SVG stand-in.
4. **Fill in `assets/SOURCES.md` for that file** (source, author, licence, permission). Do not publish an image without a row there.

## Art brief
- Landscape-leaning, about 3:2, at least 1600 px wide; the key subject in the upper two thirds. The caption (abbreviation, name) overlays the bottom.
- The panels crop differently (wide, medium, narrow), so avoid important detail at the far edges.
- One consistent grade across the six (similar contrast and saturation) so they read as a set.
- No watermarks, no text, no third-party logos.
- Keep `assets/_source/` out of the published site (originals are large).

## Catalog icons
Item data ships in `js/catalog-data.js` (Shindo Life Wiki, see `SOURCES.md`). Icons are not included: the wiki's image CDN refused automated downloads. Save icons as `assets/catalog/<group>/<id>.webp` (group: bloodlines, elements, ninjatools, kenjutsu; id as in `catalog-data.js`; about 192 px, transparent) and set `SC.config.assets.catalogIcons = true`. Original URLs: `assets/catalog/icon-sources.json`. Items without a file keep their monogram.
