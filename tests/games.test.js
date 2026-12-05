import test from 'node:test';
import assert from 'node:assert/strict';
import burger from '../js/games/burger.js';
import car from '../js/games/car.js';
import beach from '../js/games/beach.js';
import wall from '../js/games/wall.js';
import panto from '../js/games/panto.js';
import * as B from './bots.js';
import { LINES } from '../js/content.js';

// Each game: a test player with human-ish errors, a sloppier one, and one who does nothing.
const SETS = [
  [burger, B.burgerBot(0.15, 10), B.burgerBot(0.3, 30)],
  [car, B.carBot(0.12), B.carBot(0.3, 380)],
  [beach, B.beachBot(0.04), B.beachBot(0.09)],
  [wall, B.wallBot(0.05), B.wallBot(0.1)],
  [panto, B.pantoBot(0.2), B.pantoBot(0.4)],
];
const SEEDS = [1, 2, 3, 4, 5, 6];
const median = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

for (const [game, good, sloppy] of SETS) {
  const runs = bot => SEEDS.map(seed => B.play(game, bot, seed, 400));
  const G = runs(good), S = runs(sloppy), I = runs(B.idle);
  const gt = median(G.map(r => r.t)), gs = median(G.map(r => r.score)), ss = median(S.map(r => r.score));

  test(`${game.id}: good run ${gt.toFixed(0)}s scoring ${gs}, sloppy ${ss}, idle dies at ${median(I.map(r => r.t)).toFixed(0)}s`, () => {
    assert.ok(I.every(r => r.s.over && r.t < 25), 'doing nothing loses quickly');
    assert.ok(I.every(r => r.score < game.medals[0]), 'doing nothing earns no medal');
    assert.ok(G.every(r => r.s.over), 'even a good player loses in the end');
    assert.ok(gt >= 25 && gt <= 120, 'a good run lasts about 30 to 90 seconds');
    assert.ok(gs >= game.medals[1], 'a good player reaches silver');
    assert.ok(Math.max(...G.map(r => r.score)) < game.medals[2] * 1.6, 'gold is not a walkover');
    assert.ok(ss >= game.medals[0], 'a sloppy player still gets bronze');
    assert.ok(ss <= gs * 1.25, 'playing well is not worse than playing badly');
  });

  test(`${game.id}: same seed, same run`, () => {
    const a = B.play(game, good, 9, 60), b = B.play(game, good, 9, 60);
    assert.equal(a.score, b.score); assert.equal(a.t, b.t);
  });

  test(`${game.id}: has words for playing and failing`, () => {
    const L = LINES[game.id];
    assert.ok(L.play.length >= 3 && L.fail.length >= 2 && L.cameo.length >= 2);
    assert.ok(game.medals[0] < game.medals[1] && game.medals[1] < game.medals[2]);
    assert.ok(game.title && game.how && game.keys && game.bg);
  });
}

test('car: always leaves a lane open in every row', () => {
  const s = car.create(() => 0.42);
  for (let i = 0; i < 3000 && !s.over; i++) car.step(s, 1 / 60, { ...B.blank(), down: true, x: 400 });
  const rows = new Map();
  for (const o of s.obs) if (o.kind !== 'ped') rows.set(Math.round(o.y), (rows.get(Math.round(o.y)) ?? 0) + 1);
  for (const n of rows.values()) assert.ok(n <= 2);
});

test('burger: the burger bot actually bites', () => {
  const r = B.play(burger, B.burgerBot(0.15, 10), 3, 30);
  assert.ok(r.s.bites > 10 && r.s.burgers >= 2);
});

test('panto: spinning at nothing leaves him stuck', () => {
  const s = panto.create(() => 0.5);
  panto.step(s, 1 / 60, { ...B.blank(), tap: true });
  assert.ok(s.cool > 1);
  panto.step(s, 1 / 60, { ...B.blank(), tap: true });
  assert.ok(s.spin < 0.45);   // the second tap did nothing
});

test('wall: hammering the button with no notes loses the crowd', () => {
  const s = wall.create(() => 0.5);
  for (let i = 0; i < 600 && !s.over; i++) wall.step(s, 1 / 60, { ...B.blank(), tap: i % 6 === 0 });
  assert.ok(s.over);
});

test('beach: tapping wildly face-plants', () => {
  const s = beach.create(() => 0.5);
  for (let i = 0; i < 60; i++) beach.step(s, 1 / 60, { ...B.blank(), tap: true });
  assert.ok(s.pos <= 1.5);
});

// Drawing smoke test: a fake canvas that accepts any call, so a missing import or typo in draw() fails here, not on a phone.
function fakeCanvas() {
  const fn = () => ({ width: 10 });
  return new Proxy({}, { get: (t, k) => (k in t ? t[k] : fn), set: (t, k, v) => { t[k] = v; return true; } });
}
const VIEWS = { square: undefined, phone: { x: 70, y: -950, w: 660, h: 1750, top: -880 }, wide: { x: -300, y: 0, w: 1400, h: 800, top: 64 } };
for (const [game, good] of SETS) {
  test(`${game.id}: draws while playing and after failing, on every screen shape`, () => {
    for (const v of Object.values(VIEWS)) {
      const s = game.create(() => 0.37); s.view = v;
      for (let i = 0; i < 300; i++) game.step(s, 1 / 60, good(s, () => 0.5, {}));
      game.draw(fakeCanvas(), s, v);
      s.over = true; s.dead = 1; game.draw(fakeCanvas(), s, v);
    }
  });
}
