// Shared rules with no page code, so tests can run them in Node.

export const KEY = 'hoffLife.v1';
export const TABLE_SIZE = 5;
export const MEDALS = ['Bronze', 'Silver', 'Gold'];
export const MEDAL_ICON = { Bronze: '\u{1F949}', Silver: '\u{1F948}', Gold: '\u{1F947}' };

export const W = 800, H = 800;   // every game is laid out in an 800 x 800 square
/** What is on screen, in world units. The page stretches it past the square to fill the screen; tests use the bare square. */
export const VIEW = { x: 0, y: 0, w: W, h: H, top: 20 };
/** Left and right edges for HUD text: the square's corners, pulled in when the screen crops the square. */
export const edges = v => ({ L: Math.max(30, v.x + 20), R: Math.min(770, v.x + v.w - 20), T: v.top, B: v.y + v.h });

export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/** A fresh or repaired save. Bad data from older versions or other hands is thrown away, not trusted. */
export function cleanSave(d) {
  const s = { tables: {}, medals: {}, name: '', sound: true, awardSeen: false };
  if (!d || typeof d !== 'object') return s;
  if (typeof d.name === 'string') s.name = d.name.slice(0, 12);
  if (typeof d.sound === 'boolean') s.sound = d.sound;
  if (d.awardSeen === true) s.awardSeen = true;
  for (const [id, rows] of Object.entries(d.tables ?? {})) {
    if (!Array.isArray(rows)) continue;
    s.tables[id] = rows.filter(r => r && typeof r.name === 'string' && Number.isFinite(r.score))
      .map(r => ({ name: r.name.slice(0, 12), score: Math.floor(r.score) }))
      .sort((a, b) => b.score - a.score).slice(0, TABLE_SIZE);
  }
  for (const [id, m] of Object.entries(d.medals ?? {})) if (MEDALS.includes(m)) s.medals[id] = m;
  return s;
}

/** The medal a score earns, or null. thresholds = [bronze, silver, gold]. */
export function medalFor(score, thresholds) {
  let m = null;
  thresholds.forEach((t, i) => { if (score >= t) m = MEDALS[i]; });
  return m;
}
export const better = (a, b) => (MEDALS.indexOf(a) >= MEDALS.indexOf(b) ? a : b);

/** Does this score make the table? */
export function qualifies(rows = [], score) {
  return score > 0 && (rows.length < TABLE_SIZE || score > rows[rows.length - 1].score);
}

/** Add a score; returns the new table and the row's place (0-based), or -1 if it missed out. */
export function addScore(rows = [], name, score) {
  const row = { name: (name || 'Anon').trim().slice(0, 12) || 'Anon', score: Math.floor(score) };
  const next = [...rows, row].sort((a, b) => b.score - a.score).slice(0, TABLE_SIZE);
  return { rows: next, place: next.indexOf(row) };
}

/** Record a finished run in the save: medal (keep the best) and table. */
export function record(save, game, name, score) {
  const medal = medalFor(score, game.medals);
  const before = save.medals[game.id] ?? null;
  if (medal) save.medals[game.id] = before ? better(before, medal) : medal;
  let place = -1;
  if (qualifies(save.tables[game.id], score)) {
    const r = addScore(save.tables[game.id], name, score);
    save.tables[game.id] = r.rows; place = r.place;
  }
  return { medal, newMedal: !!medal && medal !== before && (!before || better(medal, before) === medal), place };
}

export const allGold = (save, games) => games.every(g => save.medals[g.id] === 'Gold');
