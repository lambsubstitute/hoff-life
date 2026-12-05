// Test players for each game: a "good" one with human-ish timing errors, a "sloppy" one, and idle.
import { rng } from '../js/core.js';
import { LANES } from '../js/games/car.js';
import { markerAt, speedFor as beachSpeed, zoneFor } from '../js/games/beach.js';
import { ZONE } from '../js/games/panto.js';

const DT = 1 / 60;
export const blank = () => ({ down: false, x: 400, y: 400, tap: false, kx: 0, ky: 0 });

/** Play one run. Returns { t, score, s }. */
export function play(game, bot, seed = 1, maxT = 600) {
  const s = game.create(rng(seed)), r = rng(seed * 7919 + 13), mem = {};
  while (!s.over && s.t < maxT) game.step(s, DT, bot(s, r, mem));
  return { t: s.t, score: s.score, s };
}

export const idle = () => blank();

// Drunk Burger: put the finger where the mouth was a moment ago (reaction lag), with some shake.
export const burgerBot = (lag = 0.18, shake = 12) => (s, r, m) => {
  m.hist ??= []; m.hist.push({ ...s.mouth });
  const back = m.hist[Math.max(0, m.hist.length - 1 - Math.round(lag * 60))];
  if (m.hist.length > 120) m.hist.shift();
  return { ...blank(), down: true, x: back.x + (r() - 0.5) * shake, y: back.y + (r() - 0.5) * shake };
};

// Knight Ridiculous: every so often, look ahead and steer for the safest lane, never through a car alongside.
export const carBot = (think = 0.15, look = 520) => (s, r, m) => {
  m.next ??= 0; m.lane ??= 1;
  if (s.t >= m.next) {
    m.next = s.t + think * (0.7 + r() * 0.6);
    const cur = LANES.reduce((b, lx, i) => (Math.abs(lx - s.x) < Math.abs(LANES[b] - s.x) ? i : b), 0);
    const laneRisk = LANES.map(lx => {
      let d = 0;
      for (const o of s.obs) {
        if (o.kind === 'ped' || Math.abs(o.x - lx) > 70) continue;
        if (o.y > 640 - 130 && o.y < 640 + 130) d += 5000;            // alongside: can't go there
        else if (o.y > 640 - look && o.y <= 640 - 130) d += 1000 - (640 - o.y);
      }
      return d;
    });
    const cost = LANES.map((_, i) => {
      let c = laneRisk[i] + Math.abs(i - cur) * 40;
      for (let k = Math.min(i, cur) + 1; k < Math.max(i, cur); k++) c += laneRisk[k];   // lanes passed through
      return c;
    });
    m.lane = cost.indexOf(Math.min(...cost));
  }
  return { ...blank(), down: true, x: LANES[m.lane], y: 640 };
};

// Bay Watch Out: aim for the middle of the bar with a timing error of up to `err` seconds each pass.
export const beachBot = (err = 0.05) => (s, r, m) => {
  const inp = blank();
  const sp = beachSpeed(s.rescues), mk = markerAt(s.phase);
  const pass = Math.floor(s.phase);
  if (m.pass !== pass) { m.pass = pass; m.off = (r() * 2 - 1) * err * sp; m.done = false; }
  // The marker crosses the middle half way through each pass.
  const frac = s.phase - pass, aim = 0.5 + m.off * (pass % 2 ? -1 : 1);
  if (!m.done && s.stun <= 0 && frac >= aim) { m.done = true; inp.tap = true; }
  void mk; void zoneFor;
  return inp;
};

// Wall of Sound: tap each note with a timing error, and no faster than a human finger.
export const wallBot = (err = 0.06, minGap = 0.13) => (s, r, m) => {
  const inp = blank();
  m.last ??= -9; m.plan ??= new Map();
  for (const n of s.notes) {
    if (n.done) continue;
    if (!m.plan.has(n)) m.plan.set(n, n.at + (r() * 2 - 1) * err);
    if (s.t >= m.plan.get(n) && s.t - m.last >= minGap) { inp.tap = true; m.last = s.t; m.plan.set(n, Infinity); break; }
  }
  return inp;
};

// Oh Yes He Is: spin when the nearest foe is inside the zone, after a reaction delay.
export const pantoBot = (react = 0.22) => (s, r, m) => {
  const inp = blank();
  m.seen ??= new Map();
  for (const f of s.foes) {
    if (f.d < ZONE * 0.9 && !m.seen.has(f)) m.seen.set(f, s.t + react * (0.6 + r() * 0.8));
  }
  for (const [f, when] of m.seen) if (s.foes.includes(f) && s.t >= when && s.spin <= 0 && s.cool <= 0) { inp.tap = true; m.seen.delete(f); break; }
  return inp;
};
