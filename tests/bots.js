// Test players for each game: a "good" one with human-ish timing errors, a "sloppy" one, and idle.
import { rng } from '../js/core.js';
import { patternKeys } from '../js/games/walksim.js';
import { LANES } from '../js/games/car.js';
import { markerAt, speedFor as beachSpeed, zoneFor } from '../js/games/beach.js';
import { LANES as CROSS_LANES, traffic, CW, X0, X1, LEFT, RIGHT, PUB, HOME } from '../js/games/cross.js';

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

// Why Did the Hoff Cross the Road?: look before hopping, wait for gaps, undo the drunk controls in its head
// (as a person learns to), but press the wrong way now and then, more often the drunker it gets.
export const crossBot = (think = 0.2, oops = 0.04) => (s, r, m) => {
  const inp = blank();
  m.next ??= 0;
  if (s.respawn > 0 || s.black > 0 || s.hopT > 0 || s.t < m.next) return inp;
  m.next = s.t + think * (0.6 + r() * 0.8);
  const k = traffic(s.drinks);
  const at = (o, L, tau) => o.x + L.dir * L.speed * k * tau;
  const safe = (row, x) => {
    if (row < PUB || row > HOME || x < X0 - 1 || x > X1 + 1) return false;
    if (row === 6) return Math.abs(s.jen.x - x) > 130;
    const L = CROSS_LANES[row]; if (!L) return true;
    const taus = [0.05, 0.2, 0.35, 0.5];
    if (L.water) return taus.every(t => s.lanes[row].some(o => x + L.dir * L.speed * k * t > at(o, L, t) + 22 && x + L.dir * L.speed * k * t < at(o, L, t) + L.len - 22));
    return taus.every(t => s.lanes[row].every(o => x + 40 < at(o, L, t) || x - 40 > at(o, L, t) + L.len));
  };
  const snap = (row, x) => (CROSS_LANES[row]?.water ? x : X0 + Math.round((x - X0) / CW) * CW);
  const fwd = s.up ? -1 : 1, here = safe(s.row, s.x);
  const opts = [['fwd', s.row + fwd, s.x], ['left', s.row, s.x - CW], ['right', s.row, s.x + CW], ['back', s.row - fwd, s.x]];
  let choice = null;
  if (safe(opts[0][1], snap(opts[0][1], opts[0][2]))) choice = 'fwd';
  else if (!here) for (const [d, row, x] of opts.slice(1)) if (safe(row, snap(row, x))) { choice = d; break; }
  if (!choice) return inp;
  let dir = choice === 'fwd' ? (s.up ? 'up' : 'down') : choice === 'back' ? (s.up ? 'down' : 'up') : choice;
  // Undo the pints, then sometimes get it wrong anyway.
  if (s.drinks >= 1 && (dir === 'left' || dir === 'right')) dir = dir === 'left' ? 'right' : 'left';
  if (s.drinks >= 4 && (dir === 'up' || dir === 'down')) dir = dir === 'up' ? 'down' : 'up';
  if (r() < oops * (1 + s.drinks)) dir = ['up', 'down', 'left', 'right'][Math.floor(r() * 4)];
  inp.hop = dir;
  return inp;
};

// Last Orders, Legs Akimbo: hold the keys in a repeating rhythm, with a human wobble in the timing of each stride.
// WALK_GOOD reaches the van (found by tools/walk-search.mjs on the fixed course). WALK_HINT is the rhythm the
// how-to text describes, found for Legs Akimbo.
export const WALK_GOOD = { T: 1.1751138886178791, keys: { q: [0.15346419763425345, 0.4057492767693475], w: [0.6780504433899188, 0.3852938779662364], o: [0.1723511024024338, 0.32296697384817524], p: [0.698, 0.30129146519349886] } };
export const WALK_HINT = { T: 1.088, keys: { q: [0.181, 0.395], w: [0.693, 0.399], o: [0.213, 0.306], p: [0.698, 0.315] } };
export const walkBot = (pat, wobble = 0) => (s, r, m) => {
  m.shift ??= 0; m.cycle ??= -1;
  const c = Math.floor(s.sim.t / pat.T);
  if (c !== m.cycle) { m.cycle = c; m.shift = (r() * 2 - 1) * wobble; }
  return { ...blank(), keys: patternKeys(pat, s.sim.t + m.shift) };
};
