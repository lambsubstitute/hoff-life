// Wall of Sound: Berlin Wall, New Year's Eve 1989. Tap as each note reaches the line.
import { ell, rect, line, text, hoffHead, cameoHead, cameoBody, chestHair, SKIN } from '../art.js';
import { LINES, pick } from '../content.js';
import { VIEW, edges } from '../core.js';

export const STRAY = 0.2;
// Timing windows tighten as the tempo climbs.
export const goodAt = bar => Math.max(0.085, 0.14 - bar * 0.0025);
export const perfectAt = bar => goodAt(bar) * 0.45;
const HIT_X = 140, LANE_Y = 712, PX_PER_S = 360, LEAD = 2;
// An original eight-note tune, played a note per hit. Scale steps in A minor.
const TUNE = [0, 2, 4, 7, 5, 4, 2, 4, 0, 2, 4, 9, 7, 5, 4, 2];

export const bpmAt = bar => Math.min(210, 96 + bar * 4);

export default {
  id: 'wall', title: 'Wall of Sound', input: 'Rhythm',
  how: "The Berlin Wall, New Year's Eve 1989. The Hoff is singing in a light-up jacket. Tap as each note hits the circle. Miss and the crowd turns on him. Jen loves him. Chris wants the wall back.",
  keys: 'Tap, click or press Space, in time.',
  medals: [8000, 20000, 40000],
  bg: '#0b1030', minW: 720, align: 'bottom',

  create(rand) {
    const s = { rand, t: -LEAD, score: 0, over: false, dead: 0, ev: [], notes: [], crowd: 0.7, combo: 0, best: 0,
      bar: 0, barT: 0, beatN: 0, nextBeat: 0, tune: 0, junk: [], pop: '', popT: 0, glow: 0, hits: 0, misses: 0 };
    fillBars(s, 0, 3);
    return s;
  },

  step(s, dt, inp) {
    s.ev.length = 0;
    if (s.popT > 0) s.popT -= dt;
    if (s.glow > 0) s.glow -= dt * 3;
    for (const j of s.junk) { j.vy += 900 * dt; j.x += j.vx * dt; j.y += j.vy * dt; j.a += j.va * dt; }
    s.junk = s.junk.filter(j => j.y < 820);
    if (s.over) { s.dead += dt; return; }
    s.t += dt;
    // The beat: a kick on every beat, generated just ahead of time.
    while (s.t >= s.nextBeat) {
      s.ev.push({ sfx: s.beatN % 2 ? 'snare' : 'kick', beat: s.beatN });
      const bar = Math.floor(s.beatN / 4);
      s.nextBeat += 60 / bpmAt(bar); s.beatN++;
      if (s.beatN % 4 === 0) fillBars(s, s.bars, 1);
    }
    // Tapping.
    const GOOD = goodAt(Math.floor(s.beatN / 4)), PERFECT = perfectAt(Math.floor(s.beatN / 4));
    if (inp.tap) {
      let best = null;
      for (const n of s.notes) if (!n.done && (!best || Math.abs(n.at - s.t) < Math.abs(best.at - s.t))) best = n;
      const off = best ? Math.abs(best.at - s.t) : Infinity;
      if (off <= GOOD) {
        best.done = true; s.combo++; s.best = Math.max(s.best, s.combo); s.hits++;
        const mult = Math.min(4, 1 + Math.floor(s.combo / 10)), perfect = off <= PERFECT;
        s.score += (perfect ? 100 : 50) * mult; s.crowd = Math.min(1, s.crowd + (perfect ? 0.05 : 0.03));
        s.pop = perfect ? 'PERFECT' : 'GOOD'; s.popT = 0.4; s.glow = 1;
        s.ev.push({ sfx: 'note', note: TUNE[s.tune++ % TUNE.length] });
      } else if (off > STRAY) miss(s, 'stray');
      else miss(s, 'early');
    }
    for (const n of s.notes) if (!n.done && s.t - n.at > GOOD) { n.done = true; miss(s, 'late'); }
    s.notes = s.notes.filter(n => !n.done || s.t - n.at < 1);
    if (s.crowd <= 0) { s.crowd = 0; s.over = true; s.ev.push({ sfx: 'boo' }); }
  },

  draw(g, s, v = VIEW) {
    const { L, R, T, B } = edges(v);
    // Night sky, fireworks.
    rect(g, v.x, v.y, v.w, v.h, '#0b1030');
    for (let i = 0; i < 90; i++) ell(g, v.x + (i * 197) % v.w, v.y + (i * 83) % Math.max(1, 330 - v.y), 1.5, 1.5, '#fff8');
    for (let k = 0; k < 3; k++) {
      const p = ((s.t + 10) * 0.5 + k / 3) % 1, fx = 150 + k * 250, fy = 140 + k * 30;
      if (p < 0.5) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; ell(g, fx + Math.cos(a) * p * 160, fy + Math.sin(a) * p * 160, 4, 4, ['#ffd23f', '#ff5a8a', '#5ae8ff'][k]); }
    }
    // The Wall, covered in graffiti.
    rect(g, v.x, 380, v.w, 220, '#cfcabc');
    for (let x = Math.floor(v.x / 100) * 100; x < v.x + v.w; x += 100) rect(g, x, 380, 4, 220, '#a8a294');
    rect(g, v.x - 10, 372, v.w + 20, 18, '#b9b3a4', 8);
    rect(g, v.x, 600, v.w, B - 600, '#141428');
    const tags = [['HOFF', 110, '#e8343e', 44], ['FREIHEIT', 330, '#2a8fe8', 32], ['DON’T HASSLE', 620, '#2fa84a', 30]];
    for (const [w, x, c, sz] of tags) text(g, w, x, 500, sz, c);
    // The Hoff on top of the Wall.
    drawSinger(g, 400, 300, s);
    // The crowd. Jen at the front with her sign, Chris with his.
    for (let x = Math.floor(v.x / 50) * 50 + 25, i = 0; x < v.x + v.w + 50; x += 50, i++) {
      const y = 640 + (i % 2) * 14 + Math.sin(s.t * 8 + i) * (s.crowd > 0.5 ? 8 : 2);
      ell(g, x, y + 40, 26, 40, '#1a1a2a'); ell(g, x, y, 18, 20, '#2a2a3a');
    }
    cameoBody(g, 'jen', 300, 610, 24); cameoHead(g, 'jen', 300, 610, 24, { mood: s.crowd > 0.3 ? 'shout' : 'scared' });
    rect(g, 230, 540, 140, 40, '#fff', 6); text(g, 'HOFF ♥ JEN', 300, 560, 18, '#d63a8a');
    cameoBody(g, 'chris', 560, 610, 24); cameoHead(g, 'chris', 560, 610, 24, { mood: 'shout' });
    rect(g, 480, 540, 160, 40, '#fff', 6); text(g, 'BUILD IT BACK', 560, 560, 17, '#d22');
    for (const j of s.junk) {
      g.save(); g.translate(j.x, j.y); g.rotate(j.a);
      if (j.kind === 'wurst') { rect(g, -24, -8, 48, 16, '#9a4a22', 8); line(g, [-14, -2, 14, -2], '#c8703a', 3); }
      else ell(g, 0, 0, 16, 16, '#7ac84a');
      g.restore();
    }
    // The note lane.
    rect(g, v.x, LANE_Y - 40, v.w, 80, '#000a');
    ell(g, HIT_X, LANE_Y, 34, 34, s.glow > 0 ? '#ffd23f' : '#fff3'); ell(g, HIT_X, LANE_Y, 26, 26, '#000c');
    for (const n of s.notes) {
      if (n.done) continue;
      const x = HIT_X + (n.at - s.t) * PX_PER_S;
      if (x > 840) continue;
      ell(g, x, LANE_Y, 22, 22, '#ff5a8a'); ell(g, x, LANE_Y, 12, 12, '#ffd2e0');
    }
    // Crowd meter and combo.
    rect(g, L, T, 300, 30, '#000a', 15); rect(g, L + 3, T + 3, 294 * s.crowd, 24, s.crowd < 0.3 ? '#d8342b' : '#37b86b', 12);
    text(g, 'CROWD', L + 150, T + 16, 16);
    if (s.combo >= 5) text(g, `${s.combo} combo  x${Math.min(4, 1 + Math.floor(s.combo / 10))}`, R, T + 56, 24, '#ffd23f', 'right');
    if (s.popT > 0) text(g, s.pop, HIT_X + 20, LANE_Y - 70, 30, s.pop === 'MISS' ? '#ff6b5a' : '#ffd23f');
    if (s.t < 0) text(g, String(Math.ceil(-s.t)), 400, 200, 90, '#ffd23f');
  },
};

function miss(s, why) {
  s.combo = 0; s.misses++; s.crowd -= why === 'stray' ? 0.07 : 0.11; s.pop = 'MISS'; s.popT = 0.45;
  s.ev.push({ sfx: 'miss', pop: s.misses % 4 === 1 ? pick(LINES.wall.miss, s.rand) : null });
  const fromLeft = s.rand() < 0.5;
  s.junk.push({ kind: s.rand() < 0.6 ? 'wurst' : 'cabbage', x: fromLeft ? 200 : 600, y: 640, vx: (fromLeft ? 1 : -1) * (150 + s.rand() * 80), vy: -700 - s.rand() * 150, a: 0, va: 8 });
}

/** Write notes for the next n bars. Busier as the bars go by. */
function fillBars(s, from, n) {
  s.bars = (s.bars ?? 0);
  for (let b = from; b < from + n; b++) {
    const bpm = bpmAt(b), beat = 60 / bpm;
    const start = barStart(b);
    const busy = Math.min(0.75, 0.1 + b * 0.04);
    const fast = b >= 18 ? Math.min(0.8, (b - 18) * 0.05) : 0;   // sixteenth notes creep in later
    for (let i = 0; i < 16; i++) {
      const onBeat = i % 4 === 0, eighth = i % 2 === 0;
      if (!eighth && !(s.rand() < fast)) continue;
      if (eighth && !onBeat && (b < 2 || !(s.rand() < busy))) continue;
      if (onBeat && !(s.rand() < 0.85)) continue;
      s.notes.push({ at: start + i * beat / 4, done: false });
    }
    s.bars = b + 1;
  }
}
function barStart(b) { let t = 0; for (let i = 0; i < b; i++) t += 4 * 60 / bpmAt(i); return t; }

function drawSinger(g, x, y, s) {
  const t = s.t, lit = s.over ? 0 : 1;
  // Legs and boots on the wall top.
  line(g, [x - 16, y + 40, x - 24, y + 75], '#1b2a4a', 18); line(g, [x + 16, y + 40, x + 24, y + 75], '#1b2a4a', 18);
  // The light-up jacket.
  rect(g, x - 44, y - 60, 88, 106, '#1a1a1a', 22);
  rect(g, x - 14, y - 58, 28, 70, SKIN, 6); chestHair(g, x - 12, y - 54, 24, 50);
  for (let i = 0; i < 14; i++) {
    const side = i < 7 ? -1 : 1, k = i % 7, lx = x + side * (24 + (k % 2) * 10), ly = y - 50 + k * 13;
    const c = ['#ff2a6a', '#ffd23f', '#2affd0', '#5a8aff'][(i + Math.floor(t * 8)) % 4];
    ell(g, lx, ly, 4.5, 4.5, lit ? c : '#333');
  }
  // Arms: one with the mic, one punching the air on the beat.
  const pump = Math.abs(Math.sin(t * Math.PI * bpmAt(Math.floor(s.beatN / 4)) / 60));
  line(g, [x - 40, y - 46, x - 70, y - 20, x - 34, y - 70], '#1a1a1a', 18); ell(g, x - 30, y - 76, 9, 12, '#222');
  line(g, [x + 40, y - 46, x + 66, y - 70 - pump * 30, x + 60, y - 110 - pump * 30], '#1a1a1a', 18);
  hoffHead(g, x, y - 100, 36, { mood: s.over ? 'shock' : 'sing', t });
  if (s.over) text(g, 'BOO!', x + 120, y - 120, 40, '#ff6b5a');
}
