/* Shindo Competitive — original art layer (no external images).
   Everything here is hand-built SVG: country flags, the six regional illustrations, the hero composition, mode emblems.
   Shared visual language: flat paper-cut layers, faceted ("low-poly") shapes, hairline rings, one accent colour per region.
   To replace any piece with your own artwork, set a path in SC.config.assets (see assets/README.md). */
(function () {
  const SC = window.SC, A = SC.art = {};
  const n1 = (n) => Math.round(n * 10) / 10;

  /* ======================= FLAGS (30x20 grid) ======================= */
  const rect = (x, y, w, h, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>';
  const R = (c) => rect(0, 0, 30, 20, c);
  const bands = (cs, ws, vert) => { ws = ws || cs.map(() => 1); const T = ws.reduce((a, b) => a + b, 0), L = vert ? 30 : 20; let o = 0; return cs.map((c, i) => { const s = L * ws[i] / T, r = vert ? rect(n1(o), 0, n1(s) + .05, 20, c) : rect(0, n1(o), 30, n1(s) + .05, c); o += s; return r; }).join(''); };
  const H = (cs, ws) => bands(cs, ws, false), V = (cs, ws) => bands(cs, ws, true);
  const circ = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
  const poly = (p, c) => '<polygon points="' + p + '" fill="' + c + '"/>';
  const star = (cx, cy, r, c) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .4 : r; p.push(n1(cx + rr * Math.cos(a)) + ',' + n1(cy + rr * Math.sin(a))); } return poly(p.join(' '), c); };
  const ln = (x1, y1, x2, y2, c, w) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + w + '"/>';
  const UJ = (x, y, w, h) => '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" viewBox="0 0 30 20" preserveAspectRatio="none">' + R('#012169') + ln(0, 0, 30, 20, '#fff', 4) + ln(30, 0, 0, 20, '#fff', 4) + ln(0, 0, 30, 20, '#C8102E', 1.4) + ln(30, 0, 0, 20, '#C8102E', 1.4) + rect(12, 0, 6, 20, '#fff') + rect(0, 7, 30, 6, '#fff') + rect(13, 0, 4, 20, '#C8102E') + rect(0, 8, 30, 4, '#C8102E') + '</svg>';
  const alt = (a, b, k) => { const c = []; for (let i = 0; i < k; i++) c.push(i % 2 ? b : a); return c; };
  const dots = (x0, y0, dx, dy, cols, rows, r, c) => { let s = ''; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) s += circ(n1(x0 + i * dx), n1(y0 + j * dy), r, c); return s; };
  const FL = {
    'Argentina': H(['#74ACDF', '#fff', '#74ACDF']) + circ(15, 10, 2.4, '#F6B40E'),
    'Australia': R('#012169') + UJ(0, 0, 15, 10) + star(7.5, 15, 2.6, '#fff') + star(22, 4.5, 1.4, '#fff') + star(26, 9, 1.4, '#fff') + star(22, 15, 1.4, '#fff') + star(18.5, 9.5, 1.4, '#fff'),
    'Austria': H(['#ED2939', '#fff', '#ED2939']), 'Belgium': V(['#000', '#FAE042', '#ED2939']), 'Bolivia': H(['#D52B1E', '#F9E300', '#007A33']),
    'Brazil': R('#009C3B') + poly('15,2 28,10 15,18 2,10', '#FFDF00') + circ(15, 10, 4.6, '#002776'),
    'Canada': V(['#D80621', '#fff', '#D80621'], [1, 2, 1]) + poly('15,4 16.5,7.5 19,6.5 18,10.5 20,11.5 16,13 16,16 14,16 14,13 10,11.5 12,10.5 11,6.5 13.5,7.5', '#D80621'),
    'Chile': H(['#fff', '#D52B1E']) + rect(0, 0, 10, 10, '#0039A6') + star(5, 5, 3, '#fff'),
    'China': R('#DE2910') + star(6, 6, 3.6, '#FFDE00') + star(12, 2.6, 1, '#FFDE00') + star(14, 5, 1, '#FFDE00') + star(14, 8, 1, '#FFDE00') + star(12, 10.4, 1, '#FFDE00'),
    'Colombia': H(['#FCD116', '#003893', '#CE1126'], [2, 1, 1]), 'Costa Rica': H(['#002B7F', '#fff', '#CE1126', '#fff', '#002B7F'], [1, 1, 2, 1, 1]),
    'Cuba': H(alt('#002A8F', '#fff', 5)) + poly('0,0 13,10 0,20', '#CF142B') + star(4.6, 10, 2.6, '#fff'),
    'Czechia': H(['#fff', '#D7141A']) + poly('0,0 15,10 0,20', '#11457E'), 'Denmark': R('#C8102E') + rect(9, 0, 3.5, 20, '#fff') + rect(0, 8.25, 30, 3.5, '#fff'),
    'Dominican Republic': R('#fff') + rect(0, 0, 12, 8, '#002D62') + rect(18, 0, 12, 8, '#CE1126') + rect(0, 12, 12, 8, '#CE1126') + rect(18, 12, 12, 8, '#002D62'),
    'Ecuador': H(['#FFDD00', '#034EA2', '#ED1C24'], [2, 1, 1]), 'Egypt': H(['#CE1126', '#fff', '#000']) + circ(15, 10, 1.8, '#C09300'),
    'Finland': R('#fff') + rect(8, 0, 4.5, 20, '#003580') + rect(0, 7.75, 30, 4.5, '#003580'), 'France': V(['#0055A4', '#fff', '#EF4135']), 'Germany': H(['#000', '#DD0000', '#FFCE00']),
    'Ghana': H(['#CE1126', '#FCD116', '#006B3F']) + star(15, 10.4, 3.4, '#000'),
    'Greece': H(alt('#0D5EAF', '#fff', 9)) + rect(0, 0, 11.1, 11.1, '#0D5EAF') + rect(4.4, 0, 2.2, 11.1, '#fff') + rect(0, 4.45, 11.1, 2.2, '#fff'),
    'Guatemala': V(['#4997D0', '#fff', '#4997D0']), 'Hungary': H(['#CD2A3E', '#fff', '#436F4D']),
    'India': H(['#FF9933', '#fff', '#138808']) + '<circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".6"/>', 'Indonesia': H(['#CE1126', '#fff']), 'Ireland': V(['#169B62', '#fff', '#FF883E']),
    'Israel': R('#fff') + rect(0, 2, 30, 3, '#0038B8') + rect(0, 15, 30, 3, '#0038B8') + '<polygon points="15,6.4 18.2,12 11.8,12" fill="none" stroke="#0038B8" stroke-width=".7"/><polygon points="15,13.6 18.2,8 11.8,8" fill="none" stroke="#0038B8" stroke-width=".7"/>',
    'Italy': V(['#009246', '#fff', '#CE2B37']), 'Japan': R('#fff') + circ(15, 10, 6, '#BC002D'),
    'Kenya': H(['#000', '#fff', '#BB0000', '#fff', '#006600'], [6, 1, 12, 1, 6]) + '<ellipse cx="15" cy="10" rx="2.6" ry="5.4" fill="#BB0000" stroke="#fff" stroke-width=".5"/>',
    'Malaysia': H(alt('#CC0001', '#fff', 14)) + rect(0, 0, 15, 10.7, '#010066') + circ(6, 5.3, 3, '#FC0') + circ(7, 5.3, 2.4, '#010066') + star(10.8, 5.3, 2, '#FC0'),
    'Mexico': V(['#006847', '#fff', '#CE1126']) + circ(15, 10, 2.2, '#8c5a2b'),
    'Morocco': R('#C1272D') + '<polygon points="15,5 17.9,14 10.2,8.4 19.8,8.4 12.1,14" fill="none" stroke="#006233" stroke-width=".8"/>',
    'Netherlands': H(['#AE1C28', '#fff', '#21468B']), 'New Zealand': R('#012169') + UJ(0, 0, 15, 10) + star(22, 15, 1.6, '#CC142B') + star(25.5, 8, 1.4, '#CC142B') + star(19, 9, 1.4, '#CC142B') + star(22, 4.5, 1.4, '#CC142B'),
    'Nigeria': V(['#008751', '#fff', '#008751']), 'Norway': R('#BA0C2F') + rect(7.5, 0, 5, 20, '#fff') + rect(0, 7.5, 30, 5, '#fff') + rect(9, 0, 2, 20, '#00205B') + rect(0, 9, 30, 2, '#00205B'),
    'Panama': R('#fff') + rect(15, 0, 15, 10, '#D21034') + rect(0, 10, 15, 10, '#005293') + star(7.5, 5, 2.6, '#005293') + star(22.5, 15, 2.6, '#D21034'),
    'Paraguay': H(['#D52B1E', '#fff', '#0038A8']) + '<circle cx="15" cy="10" r="2" fill="#fff" stroke="#666" stroke-width=".4"/>', 'Peru': V(['#D91023', '#fff', '#D91023']),
    'Philippines': H(['#0038A8', '#CE1126']) + poly('0,0 17,10 0,20', '#fff') + circ(5, 10, 2.4, '#FCD116'), 'Poland': H(['#fff', '#DC143C']),
    'Portugal': V(['#006600', '#FF0000'], [2, 3]) + circ(12, 10, 3.2, '#FFE000'), 'Romania': V(['#002B7F', '#FCD116', '#CE1126']),
    'Saudi Arabia': R('#006C35') + rect(7, 5.5, 16, 1.6, '#fff') + rect(8, 12.5, 14, 1, '#fff'),
    'Singapore': H(['#EF3340', '#fff']) + circ(6, 5, 3.6, '#fff') + circ(7.4, 5, 3.2, '#EF3340') + dots(9, 3.4, 1.5, 1, 3, 1, .45, '#fff') + dots(9.8, 5.6, 1.5, 1, 2, 1, .45, '#fff'),
    'South Africa': H(['#E03C31', '#001489']) + '<path d="M0,2 L11,10 L0,18 M11,10 H30" fill="none" stroke="#fff" stroke-width="7.2"/><path d="M0,2 L11,10 L0,18 M11,10 H30" fill="none" stroke="#007749" stroke-width="4.6"/>' + poly('0,2.4 8.2,10 0,17.6', '#FFB612') + poly('0,4.6 5.6,10 0,15.4', '#000'),
    'South Korea': R('#fff') + circ(15, 10, 4, '#CD2E3A') + '<path d="M11 10a4 4 0 0 0 8 0a2 2 0 0 0 -4 0a2 2 0 0 1 -4 0z" fill="#0047A0"/><g fill="#000">' + rect(3, 3, 5, .9, '#000') + rect(3, 4.7, 5, .9, '#000') + rect(22, 14.4, 5, .9, '#000') + rect(22, 16.1, 5, .9, '#000') + rect(22, 3, 5, .9, '#000') + rect(3, 16.1, 5, .9, '#000') + '</g>',
    'Spain': H(['#AA151B', '#F1BF00', '#AA151B'], [1, 2, 1]), 'Sweden': R('#006AA7') + rect(8, 0, 4, 20, '#FECC00') + rect(0, 8, 30, 4, '#FECC00'),
    'Switzerland': R('#DA291C') + rect(12.5, 4, 5, 12, '#fff') + rect(9, 7.5, 12, 5, '#fff'), 'Thailand': H(['#A51931', '#fff', '#2D2A4A', '#fff', '#A51931'], [1, 1, 2, 1, 1]),
    'Turkey': R('#E30A17') + circ(11.5, 10, 5, '#fff') + circ(12.9, 10, 4, '#E30A17') + star(17, 10, 2.4, '#fff'), 'Ukraine': H(['#005BBB', '#FFD500']),
    'United Kingdom': UJ(0, 0, 30, 20),
    'United States': H(alt('#B22234', '#fff', 13)) + rect(0, 0, 13, 10.8, '#3C3B6E') + dots(1.8, 1.6, 2.1, 1.8, 5, 5, .5, '#fff'),
    'Uruguay': H(alt('#fff', '#0038A8', 9)) + rect(0, 0, 11, 11.1, '#fff') + circ(5.5, 5.5, 2.6, '#FCD116'),
    'Venezuela': H(['#FFCC00', '#00247D', '#CF142B']) + dots(8.5, 9.6, 2.2, 0, 8, 1, .5, '#fff'), 'Vietnam': R('#DA251D') + star(15, 10.6, 6, '#FFFF00')
  };
  A.flag = (name, cls) => {
    const inner = FL[name];
    if (!inner) return '<span class="flag nf ' + (cls || '') + '" aria-hidden="true">' + String(name || '?').slice(0, 2).toUpperCase() + '</span>';
    return '<span class="flag ' + (cls || '') + '" aria-hidden="true"><svg viewBox="0 0 30 20" preserveAspectRatio="none">' + inner + '</svg></span>';
  };

  /* ======================= REGIONAL ILLUSTRATIONS ======================= */
  const PAL = {
    SA: { bg: '#0e2b1c', back: '#14402a', mid: '#0f3322', front: '#091a11', acc: '#70C934' },
    NA: { bg: '#161a33', back: '#252b52', mid: '#1b2042', front: '#0c0f1f', acc: '#8f9bff' },
    EU: { bg: '#12202d', back: '#21394f', mid: '#192e41', front: '#0b141c', acc: '#7fb4e6' },
    AS: { bg: '#2a1215', back: '#4d2025', mid: '#3a171b', front: '#150a0c', acc: '#F05252' },
    AF: { bg: '#2a1a0b', back: '#573813', mid: '#422a0e', front: '#150e06', acc: '#E8A33D' },
    OC: { bg: '#0a2430', back: '#0f4357', mid: '#0c3446', front: '#071a22', acc: '#3fd0d8' }
  };
  A.pal = PAL;
  A.accent = (id) => (PAL[id] ? PAL[id].acc : '#70C934');
  const CONT = {   // simplified continent outlines on a 100x100 grid (stylised on purpose)
    SA: '30,2 48,4 62,14 78,22 96,30 90,44 72,52 66,66 56,78 50,98 42,88 40,64 30,50 22,34 24,18',
    NA: '4,14 18,8 34,4 50,6 66,6 84,12 96,24 82,32 78,46 66,52 60,64 52,76 44,82 38,70 28,56 16,44 8,30',
    EU: '12,62 16,48 28,44 30,30 42,24 46,8 58,4 62,20 78,24 92,34 88,52 74,60 66,72 58,66 56,86 48,74 40,66 34,80 22,78',
    AS: '4,40 20,24 40,12 64,8 86,14 96,28 90,44 80,52 84,66 72,74 62,60 56,74 48,88 40,66 30,54 18,52',
    AF: '30,10 52,6 66,14 82,30 88,42 74,52 70,66 60,84 50,96 40,84 38,60 24,48 12,36 18,20',
    OC: '10,40 24,28 44,24 62,14 74,28 90,38 94,56 78,76 60,72 44,80 26,72 12,58'
  };
  const stars4 = (x, y, r) => { const q = r * .25; return 'M' + x + ' ' + (y - r) + 'L' + (x + q) + ' ' + (y - q) + 'L' + (x + r) + ' ' + y + 'L' + (x + q) + ' ' + (y + q) + 'L' + x + ' ' + (y + r) + 'L' + (x - q) + ' ' + (y + q) + 'L' + (x - r) + ' ' + y + 'L' + (x - q) + ' ' + (y - q) + 'Z'; };
  const tw = (list, c, op) => list.map((s, i) => '<path class="tw" style="animation-delay:' + n1(i * .7) + 's" d="' + stars4(s[0], s[1], s[2]) + '" fill="' + (c || '#fff') + '" opacity="' + (op || .85) + '"/>').join('');
  const ridge = (pts, fill, cls) => { const p = [[-40, pts[0][1]]].concat(pts, [[440, pts[pts.length - 1][1]]]); return '<polygon class="' + cls + '" points="' + p.map((q) => q.join(',')).join(' ') + ' 440,560 -40,560" fill="' + fill + '"/>'; };
  const cap = (x, y, w, h) => '<polygon points="' + (x - w) + ',' + (y + h) + ' ' + x + ',' + y + ' ' + (x + w) + ',' + (y + h) + ' ' + (x + w * .3) + ',' + (y + h * .7) + ' ' + x + ',' + (y + h) + ' ' + (x - w * .4) + ',' + (y + h * .75) + '" fill="#fff" opacity=".4"/>';
  const wave = (y, amp, wl, fill, cls) => { let d = 'M-40 ' + y + ' Q' + (-40 + wl / 4) + ' ' + (y - amp) + ' ' + (-40 + wl / 2) + ' ' + y; for (let x = -40 + wl; x < 460; x += wl / 2) d += ' T' + n1(x) + ' ' + y; return '<path class="' + cls + '" d="' + d + ' L460 560 L-40 560Z" fill="' + fill + '"/>'; };
  const emblem = (id, p, fillSun) => {
    const pts = CONT[id].split(' ').map((s) => s.split(',').map(Number)), cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length;
    const facets = pts.filter((q, i) => i % 2 === 0).map((q) => '<line x1="' + n1(cx) + '" y1="' + n1(cy) + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="' + p.acc + '" stroke-width=".6" opacity=".45"/>').join('');
    return '<g class="emb">' + (fillSun ? '<circle cx="300" cy="140" r="86" fill="' + p.acc + '" opacity=".16"/>' : '') +
      '<circle cx="300" cy="140" r="86" fill="none" stroke="' + p.acc + '" stroke-opacity=".55"/><circle class="spin" style="transform-origin:300px 140px" cx="300" cy="140" r="104" fill="none" stroke="' + p.acc + '" stroke-opacity=".4" stroke-dasharray="2 9"/>' +
      '<g transform="translate(246 86) scale(1.08)"><polygon points="' + CONT[id] + '" fill="' + p.acc + '" fill-opacity=".14" stroke="' + p.acc + '" stroke-width="1.6" stroke-linejoin="miter"/>' + facets + '<circle class="pulse" cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="2.6" fill="' + p.acc + '"/></g></g>';
  };
  const SCENE = {
    SA: (p) => tw([[70, 62, 7], [70, 128, 7], [38, 96, 6], [104, 86, 6], [88, 108, 3.5]]) + emblem('SA', p) +
      ridge([[0, 300], [50, 230], [90, 280], [140, 190], [185, 270], [240, 240], [300, 300], [350, 250], [400, 300]], p.back, 'ly ly-b') + cap(50, 230, 12, 16) + cap(140, 190, 16, 22) +
      ridge([[0, 360], [70, 310], [130, 350], [210, 290], [270, 350], [340, 320], [400, 360]], p.mid, 'ly ly-m') +
      '<path class="flow" d="M-20 440 C60 410 110 372 190 384 S320 430 420 388" fill="none" stroke="' + p.acc + '" stroke-width="3" stroke-dasharray="14 10" stroke-linecap="butt" opacity=".85"/>' +
      ridge([[0, 430], [80, 405], [160, 440], [250, 415], [330, 445], [400, 420]], p.front, 'ly ly-f'),
    NA: (p) => '<path class="drift" d="M-30 110 C50 50 140 140 220 84 S340 56 430 104 L430 132 C340 92 260 160 200 124 S60 108 -30 154Z" fill="' + p.acc + '" opacity=".2"/>' +
      '<path class="drift d2" d="M-30 150 C60 100 150 180 230 128 S350 108 430 150 L430 168 C350 134 270 196 214 160 S70 150 -30 184Z" fill="#70C934" opacity=".16"/>' + tw([[60, 50, 4], [150, 36, 3], [220, 70, 3.5], [350, 40, 4], [30, 190, 3]]) + emblem('NA', p) +
      ridge([[0, 320], [30, 270], [55, 300], [95, 230], [125, 290], [160, 250], [200, 310], [250, 240], [290, 300], [330, 260], [400, 320]], p.back, 'ly ly-b') + cap(95, 230, 14, 20) + cap(250, 240, 14, 20) +
      ridge([[0, 380], [60, 340], [120, 372], [190, 330], [260, 376], [340, 340], [400, 376]], p.mid, 'ly ly-m') +
      '<g class="ly ly-f">' + (() => { let s = ''; for (let x = -10; x < 420; x += 24) { const h = 34 + 22 * Math.abs(Math.sin(x * .07)); s += '<polygon points="' + x + ',470 ' + (x + 10) + ',' + n1(470 - h) + ' ' + (x + 20) + ',470" fill="' + p.front + '"/>'; } return s + rect(-40, 462, 480, 100, p.front); })() + '</g>' +
      '<g stroke="' + p.acc + '" stroke-opacity=".3" fill="none"><path class="flow" stroke-dasharray="6 8" d="M120 410 q30 -8 60 0 t60 0"/><path class="flow" stroke-dasharray="6 8" d="M150 424 q30 -8 60 0 t60 0"/></g>',
    EU: (p) => '<g fill="none" stroke="' + p.acc + '" stroke-opacity=".28"><path class="drift" d="M20 60h90M60 78h120"/><path class="drift d2" d="M230 190h120M270 206h70"/></g>' + tw([[60, 40, 3.5], [140, 70, 3], [34, 140, 3]], '#fff', .6) + emblem('EU', p) +
      ridge([[0, 310], [60, 250], [100, 290], [170, 200], [210, 270], [260, 230], [320, 300], [370, 260], [400, 290]], p.back, 'ly ly-b') + cap(170, 200, 18, 24) + cap(260, 230, 14, 20) +
      ridge([[0, 370], [80, 340], [150, 372], [240, 336], [320, 372], [400, 350]], p.mid, 'ly ly-m') +
      '<g class="ly ly-f">' + ridge([[0, 440], [100, 428], [200, 446], [300, 430], [400, 442]], p.front, '') + '<g fill="none" stroke="' + p.acc + '" stroke-width="2.2"><path d="M-10 398H410"/>' + [0, 1, 2, 3, 4].map((i) => '<path d="M' + (-6 + i * 86) + ' 398A43 36 0 0 0 ' + (80 + i * 86) + ' 398"/>').join('') + '</g></g>',
    AS: (p) => tw([[40, 50, 3]], '#fff', .5) + '<g fill="none" stroke="' + p.acc + '" stroke-opacity=".35"><path class="drift" d="M10 80q30-14 60 0t60 0t60 0"/><path class="drift d2" d="M30 100q30-14 60 0t60 0"/></g>' + emblem('AS', p, true) +
      ridge([[0, 280], [40, 210], [70, 250], [130, 150], [175, 240], [215, 200], [255, 260], [320, 170], [360, 230], [400, 200]], p.back, 'ly ly-b') + cap(130, 150, 20, 30) + cap(320, 170, 18, 28) +
      '<g class="ly ly-m">' + ridge([[0, 370], [90, 320], [180, 360], [270, 318], [360, 358], [400, 340]], p.mid, '') + [1, 2, 3, 4].map((k) => '<polyline fill="none" stroke="' + p.acc + '" stroke-opacity="' + n1(.5 - k * .08) + '" stroke-width="1.2" points="-40,' + (370 + k * 14) + ' 90,' + (320 + k * 14) + ' 180,' + (360 + k * 14) + ' 270,' + (318 + k * 14) + ' 360,' + (358 + k * 14) + ' 440,' + (340 + k * 14) + '"/>').join('') + '</g>' +
      ridge([[0, 448], [100, 424], [200, 450], [300, 428], [400, 448]], p.front, 'ly ly-f'),
    AF: (p) => '<circle cx="300" cy="140" r="86" fill="' + p.acc + '" opacity=".2"/>' + '<path class="drift" d="M60 70l6-4 6 4M90 54l6-4 6 4M40 40l5-3 5 3" fill="none" stroke="' + p.acc + '" stroke-opacity=".7"/>' + emblem('AF', p) +
      ridge([[0, 330], [90, 300], [170, 330], [250, 296], [330, 326], [400, 300]], p.back, 'ly ly-b') +
      ridge([[0, 380], [100, 350], [190, 385], [280, 350], [400, 385]], p.mid, 'ly ly-m') +
      '<g class="ly ly-f">' + ridge([[0, 445], [110, 425], [210, 450], [310, 428], [400, 448]], p.front, '') + '<path d="M112 428 L114 368 M114 384 L90 368 M114 380 L138 362" stroke="' + p.front + '" stroke-width="4" fill="none"/><polygon points="66,364 100,352 144,352 162,362 132,370 84,370" fill="' + p.front + '"/></g>',
    OC: (p) => tw([[60, 60, 5], [140, 40, 3.5], [40, 150, 3], [200, 90, 3]]) + emblem('OC', p) +
      '<g class="ly ly-b"><polygon points="30,310 66,262 100,310" fill="' + p.back + '"/><polygon points="150,310 170,284 196,310" fill="' + p.back + '"/><polygon points="310,310 346,252 384,310" fill="' + p.back + '"/><rect x="-40" y="308" width="480" height="252" fill="' + p.back + '"/></g>' +
      wave(338, 8, 120, p.mid, 'ly ly-m wv') + '<g fill="none" stroke="' + p.acc + '" stroke-opacity=".35"><ellipse class="ripple" style="transform-origin:300px 372px" cx="300" cy="372" rx="30" ry="6"/><ellipse class="ripple r2" style="transform-origin:300px 372px" cx="300" cy="372" rx="56" ry="11"/><ellipse class="ripple r3" style="transform-origin:300px 372px" cx="300" cy="372" rx="84" ry="16"/></g>' +
      wave(396, 10, 150, p.front, 'ly ly-f wv wv2') + '<ellipse cx="86" cy="440" rx="44" ry="10" fill="none" stroke="' + p.acc + '" stroke-dasharray="3 6" opacity=".6"/>'
  };
  /* A.region(id, {vb}) -> SVG string (or <img> if SC.config.assets.regions[id] is set) */
  A.region = (id, o) => {
    const as = SC.config.assets && SC.config.assets.regions && SC.config.assets.regions[id];
    if (as) return '<img class="rgart img" src="' + as + '" alt="" loading="lazy">';
    const p = PAL[id]; if (!p) return '';
    return '<svg class="rgart" viewBox="' + ((o && o.vb) || '0 30 400 480') + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect x="-40" y="-40" width="480" height="640" fill="' + p.bg + '"/>' + SCENE[id](p) + '</svg>';
  };
  /* Global emblem: a faceted globe with a node per region */
  A.globe = (o) => {
    const g = '#70C934', nodes = { SA: [250, 200], NA: [236, 108], EU: [310, 98], AS: [370, 128], AF: [300, 168], OC: [392, 226] };
    return '<svg class="rgart" viewBox="' + ((o && o.vb) || '0 30 400 480') + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect x="-40" y="-40" width="480" height="640" fill="#101c15"/>' +
      '<g transform="translate(-44 0)"><g fill="none" stroke="' + g + '" stroke-opacity=".5"><circle cx="300" cy="160" r="104"/><ellipse cx="300" cy="160" rx="104" ry="36"/><ellipse cx="300" cy="160" rx="50" ry="104"/><ellipse cx="300" cy="160" rx="82" ry="104" stroke-opacity=".3"/><line x1="196" y1="160" x2="404" y2="160"/><line x1="300" y1="56" x2="300" y2="264"/>' +
      '<circle class="spin" style="transform-origin:300px 160px" cx="300" cy="160" r="128" stroke-dasharray="2 9" stroke-opacity=".4"/></g>' +
      '<g stroke="' + g + '" stroke-opacity=".35" fill="none"><polyline points="' + ['NA', 'EU', 'AS', 'OC', 'AF', 'SA', 'NA'].map((k) => nodes[k].join(',')).join(' ') + '"/></g>' +
      Object.keys(nodes).map((k, i) => '<circle class="pulse" style="animation-delay:' + n1(i * .5) + 's" cx="' + nodes[k][0] + '" cy="' + nodes[k][1] + '" r="5" fill="' + PAL[k].acc + '"/>').join('') + '</g>' +
      '<g class="ly ly-b"><polygon points="-40,330 60,280 130,320 210,260 300,330 380,290 440,330 440,560 -40,560" fill="#16301f"/></g><g class="ly ly-m"><polygon points="-40,390 90,350 190,392 300,346 440,392 440,560 -40,560" fill="#112417"/></g><g class="ly ly-f"><polygon points="-40,440 120,420 260,446 440,424 440,560 -40,560" fill="#0b160f"/></g></svg>';
  };

  /* ======================= HERO COMPOSITION (1000x720) ======================= */
  const leaf = (x, y, s, d, dl) => '<g class="leaf" style="--dx:' + (-90 - s * 30) + 'px;--dy:' + (180 + s * 40) + 'px;animation-duration:' + d + 's;animation-delay:-' + dl + 's"><path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 0C6-7 15-7 20 0C15 7 6 7 0 0Z" fill="#70C934" opacity=".55"/></g>';
  const blade = (rot, cls) => '<g class="bl ' + cls + '"><g transform="translate(640 300) rotate(' + rot + ') translate(-60 0)">' +
    '<rect x="-128" y="-6" width="92" height="12" fill="#0b120e" stroke="#70C934" stroke-opacity=".5"/><path d="M-110-6v12M-92-6v12M-74-6v12M-56-6v12" stroke="#70C934" stroke-opacity=".5"/><circle cx="-132" cy="0" r="8" fill="#70C934"/>' +
    '<rect x="-36" y="-24" width="12" height="48" fill="#70C934"/><polygon points="-24,-9 168,-9 226,0 168,9 -24,9" fill="#e9eee6"/><polygon points="-24,0 226,0 168,9 -24,9" fill="#bcc8bd"/><line x1="-24" y1="0" x2="200" y2="0" stroke="#70C934" stroke-width="1.2" stroke-opacity=".7"/></g></g>';
  const pillar = (x, h, num, col, face, top, side, cls) => {
    const w = 96, y = 700 - h, d = 16;
    return '<g class="pil ' + cls + '" style="transform-origin:' + (x + w / 2) + 'px 700px">' + rect(x, y, w, h, face) + '<polygon points="' + x + ',' + y + ' ' + (x + d) + ',' + (y - d + 4) + ' ' + (x + w + d) + ',' + (y - d + 4) + ' ' + (x + w) + ',' + y + '" fill="' + top + '"/><polygon points="' + (x + w) + ',' + y + ' ' + (x + w + d) + ',' + (y - d + 4) + ' ' + (x + w + d) + ',' + (700 - d + 4) + ' ' + (x + w) + ',700" fill="' + side + '"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + 64) + '" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="600" font-size="60" fill="' + col + '">' + num + '</text></g>';
  };
  A.hero = () => {
    const as = SC.config.assets && SC.config.assets.hero;
    if (as) return '<img class="hero-img" src="' + as + '" alt="" loading="eager">';
    const g = '#70C934';
    return '<svg class="hero-svg" viewBox="0 0 1000 720" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">' +
      '<g class="px px-1"><g class="rings" fill="none" stroke="' + g + '"><circle class="spin slow" style="transform-origin:640px 300px" cx="640" cy="300" r="318" stroke-opacity=".3" stroke-width="7" stroke-dasharray="1 17"/><circle cx="640" cy="300" r="262" stroke-opacity=".16"/><circle class="spin slow rev" style="transform-origin:640px 300px" cx="640" cy="300" r="214" stroke-opacity=".28" stroke-dasharray="3 12"/></g>' +
      '<circle class="moon" cx="640" cy="300" r="164" fill="#173D27"/><circle cx="640" cy="300" r="164" fill="none" stroke="' + g + '" stroke-opacity=".55"/><circle cx="640" cy="300" r="118" fill="none" stroke="' + g + '" stroke-opacity=".18"/></g>' +
      '<g class="px px-2">' + blade(-42, 'bl-a') + blade(-138, 'bl-b') + '</g>' +
      '<g class="px px-3"><polygon points="-60,560 100,470 200,522 330,420 450,520 560,468 700,542 830,438 960,520 1060,478 1060,720 -60,720" fill="#142a1e"/><polygon points="330,420 360,452 340,446 322,462" fill="#fff" opacity=".12"/><polygon points="830,438 858,470 842,466 822,482" fill="#fff" opacity=".12"/></g>' +
      '<g class="px px-4"><polygon points="-60,628 120,564 260,614 400,546 540,620 690,558 820,614 950,572 1060,606 1060,720 -60,720" fill="#101713"/></g>' +
      '<g class="px px-5">' + pillar(520, 132, 2, '#cfd6cf', '#173a29', '#27503a', '#0f261a', 'pil-2') + pillar(636, 196, 1, g, '#1d4731', '#2f6a49', '#123023', 'pil-1') + pillar(752, 100, 3, '#C99468', '#153625', '#235039', '#0e2218', 'pil-3') +
      '<g class="gem" style="transform-origin:700px 440px"><polygon points="700,432 722,458 700,486 678,458" fill="' + g + '"/><polygon points="700,432 722,458 700,458" fill="#9be25f"/><line x1="700" y1="492" x2="700" y2="500" stroke="' + g + '" stroke-opacity=".6"/></g></g>' +
      '<g class="px px-6">' + leaf(380, 120, 1, 17, 3) + leaf(520, 40, .8, 21, 9) + leaf(830, 70, 1.1, 19, 5) + leaf(940, 180, .7, 23, 12) + leaf(300, 300, .9, 18, 7) + leaf(760, 260, .6, 25, 14) + leaf(600, 20, .7, 20, 1) +
      '<g class="spin slower" style="transform-origin:900px 120px"><path d="M900 94l7 19 19 7-19 7-7 19-7-19-19-7 19-7z" fill="#e9eee6" opacity=".75"/><circle cx="900" cy="120" r="3.5" fill="#101713"/></g>' + tw([[430, 70, 4], [560, 150, 3], [980, 300, 3.5], [350, 220, 3]], '#fff', .6) + '</g></svg>';
  };

  /* ======================= MODE EMBLEMS (64x64) ======================= */
  const EM = {
    o1: '<path d="M10 54V36h14V54M25 54V22h14V54M40 54V30h14V54M6 54H58"/><path d="M32 6l6 7-6 7-6-7z"/>',
    o2: '<path d="M20 14l11 12-11 12L9 26zM44 26l11 12-11 12-11-12z"/><path d="M28 38h8M32 18v8"/>',
    tr: '<path d="M6 12h14v10H6zM6 42h14v10H6zM6 27h14v10H6zM44 27h14v10H44z"/><path d="M20 17h10v15M20 47h10V32M30 32h14"/>',
    sp: '<path d="M12 8h40l8 14-28 34L4 22z"/><path d="M4 22h56M24 8l8 14 8-14M32 22v34"/>'
  };
  A.mode = (k) => '<svg class="memb" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="miter" aria-hidden="true">' + EM[k] + '</svg>';
  /* Pedestal emblem for ranking slots */
  A.shard = (c) => '<svg class="shard" viewBox="0 0 64 64" fill="none" stroke="' + c + '" stroke-width="1.5" aria-hidden="true"><path d="M32 4l22 20-8 32H18L10 24z"/><path d="M10 24h44M32 4l-6 20 6 32 6-32z"/></svg>';
})();
