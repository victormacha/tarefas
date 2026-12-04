# Own artwork slots

The site ships with original, hand-built SVG art (`js/art.js`) and needs no image files.
To use your own illustrations, drop files here and point to them in `js/config.js` → `SC.config.assets`:

```js
assets: { hero: 'assets/hero/hero.webp', regions: { SA: 'assets/regions/SA.webp', NA: null, EU: null, AS: null, AF: null, OC: null } }
```

- `null` keeps the built-in SVG for that slot; a path replaces it.
- Region art: portrait, about 800 x 960 px (5:6). Keep the key subject in the upper-middle; the caption overlays the bottom.
- Hero art: about 2000 x 1440 px, subject on the right, left side calm (text sits there). Transparent PNG/WebP works best.
- Use only artwork you own or have rights to. Do not use official Shindo Life character art or third-party images.
