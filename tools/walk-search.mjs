// Looks for a key rhythm that gets furthest along the Burger Run course. Tuning aid, not a test.
//   node tools/walk-search.mjs [seconds] [seed]
import { createSim, step, patternKeys } from '../js/games/walksim.js';
import { COURSE } from '../js/games/walk.js';

export function rng(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function run(pat, secs = 70) {
  const s = createSim({}, COURSE);
  while (s.t < secs && !s.fallen && !s.finished) { step(s, patternKeys(pat, s.t)); if (s.ticks > 240 && s.distance < 0.3) break; }
  return { d: s.distance, t: s.t, fallen: s.fallen, finished: s.finished };
}
const randomPattern = r => {
  const keys = {}; for (const k of 'qwop') keys[k] = [r(), 0.1 + 0.5 * r()];
  if (r() < 0.6) { keys.w = [(keys.q[0] + 0.5) % 1, keys.q[1]]; keys.p = [(keys.o[0] + 0.5) % 1, keys.o[1]]; }
  return { T: 0.35 + 1.6 * r(), keys };
};
const mutate = (p, r, size) => {
  const n = structuredClone(p), g = () => (r() + r() + r() - 1.5) * size;
  if (r() < 0.5) n.T = Math.max(0.25, n.T * (1 + g()));
  for (const k of 'qwop') { if (r() < 0.5) n.keys[k][0] = (n.keys[k][0] + g() + 1) % 1; if (r() < 0.5) n.keys[k][1] = Math.max(0, Math.min(0.95, n.keys[k][1] + g())); }
  return n;
};
const GOOD = { T: 1.088, keys: { q: [0.181, 0.395], w: [0.693, 0.399], o: [0.213, 0.306], p: [0.698, 0.315] } };
if (process.argv[1]?.endsWith('walk-search.mjs')) {
  const end = Date.now() + 1000 * (+process.argv[2] || 60), r = rng(+process.argv[3] || 1);
  const score = x => x.d + (x.finished ? 100 - x.t : 0);
  let cur = { p: GOOD, x: run(GOOD) }; cur.s = score(cur.x); let top = cur, n = 0;
  console.log('start', JSON.stringify(cur.x));
  while (Date.now() < end) {
    for (let i = 0; i < 300 && Date.now() < end; i++) {
      const p = i % 10 === 0 ? randomPattern(r) : mutate(top.p, r, [0.3, 0.1, 0.03][i % 3]), x = run(p); n++;
      const sc = score(x);
      if (sc > top.s) { top = { p, x, s: sc }; console.log(n, JSON.stringify(x), JSON.stringify(p)); }
    }
  }
  console.log('runs', n);
}
