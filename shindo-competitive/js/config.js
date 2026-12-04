/* Shindo Competitive — constants. Limits come from the specification; do not change them here without a rules decision. */
window.SC = window.SC || {};
SC.config = {
  regions: [
    { id: 'SA', abbr: 'S.A.' }, { id: 'NA', abbr: 'N.A.' }, { id: 'EU', abbr: 'EU' },
    { id: 'AS', abbr: 'AS' }, { id: 'AF', abbr: 'AF' }, { id: 'OC', abbr: 'OC' }
  ],
  // Real artwork per region. null = built-in SVG stand-in. Set a base path such as 'assets/regions/SA' (see assets/README.md and assets/SOURCES.md).
  assets: { catalogIcons: false, regions: { SA: 'assets/regions/SA', NA: 'assets/regions/NA', EU: 'assets/regions/EU', AS: 'assets/regions/AS', AF: 'assets/regions/AF', OC: 'assets/regions/OC' } },
  caps: { global: 20, regional: 40, spec: 5 },
  regionalTopForGlobal: 5,
  challenge: {
    maxRange: 5,          // up to five positions above
    strictUpTo: 10,       // #2..#10 may only challenge the player immediately above
    maxOutgoing: 1, maxIncoming: 2,
    acceptHours: 72, matchHours: 72,
    cooldownHours: 24, rematchDays: 7
  },
  inactivity: { warn: 14, flag: 21, review: 30 },
  // Specialty groups (each item has its own global Top 5). Swords are a subdivision of ninjatools (item.sw), not a group.
  groups: ['bloodlines', 'elements', 'ninjatools', 'kenjutsu'],
  roles: ['founder', 'cofounder', 'headadmin', 'admin', 'moderator', 'regionalmanager', 'judge'],
  // PLACEHOLDER permission matrix (spec lists roles but not their powers) — see docs/PLAN.md item 9.
  perms: {
    founder: ['*'], cofounder: ['*'], headadmin: ['*'],
    admin: ['players', 'teams', 'rankings', 'specialties', 'matches', 'challenges', 'punishments', 'hof', 'audit', 'requests'],
    moderator: ['players', 'teams', 'matches', 'challenges', 'punishments', 'requests'],
    regionalmanager: ['players', 'teams', 'rankings', 'requests'],
    judge: ['matches', 'challenges']
  },
  countries: ['Argentina', 'Australia', 'Austria', 'Belgium', 'Bolivia', 'Brazil', 'Canada', 'Chile', 'China', 'Colombia', 'Costa Rica', 'Cuba',
    'Czechia', 'Denmark', 'Dominican Republic', 'Ecuador', 'Egypt', 'Finland', 'France', 'Germany', 'Ghana', 'Greece', 'Guatemala', 'Hungary',
    'India', 'Indonesia', 'Ireland', 'Israel', 'Italy', 'Japan', 'Kenya', 'Malaysia', 'Mexico', 'Morocco', 'Netherlands', 'New Zealand',
    'Nigeria', 'Norway', 'Panama', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Romania', 'Saudi Arabia', 'Singapore',
    'South Africa', 'South Korea', 'Spain', 'Sweden', 'Switzerland', 'Thailand', 'Turkey', 'Ukraine', 'United Kingdom', 'United States',
    'Uruguay', 'Venezuela', 'Vietnam']
};
