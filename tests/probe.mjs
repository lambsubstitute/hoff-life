// Not a test: prints run lengths and scores per bot, for tuning. node tests/probe.mjs
import burger from '../js/games/burger.js';
import car from '../js/games/car.js';
import beach from '../js/games/beach.js';
import wall from '../js/games/wall.js';
import panto from '../js/games/panto.js';
import * as B from './bots.js';

const sets = [
  [burger, { idle: B.idle, good: B.burgerBot(0.15, 10), sloppy: B.burgerBot(0.3, 30) }],
  [car, { idle: B.idle, good: B.carBot(0.12), sloppy: B.carBot(0.3, 380) }],
  [beach, { idle: B.idle, good: B.beachBot(0.04), sloppy: B.beachBot(0.09) }],
  [wall, { idle: B.idle, good: B.wallBot(0.05), sloppy: B.wallBot(0.1) }],
  [panto, { idle: B.idle, good: B.pantoBot(0.2), sloppy: B.pantoBot(0.4) }],
];
for (const [g, bots] of sets) {
  const out = [];
  for (const [name, bot] of Object.entries(bots)) {
    const runs = [1, 2, 3, 4, 5, 6, 7, 8].map(seed => B.play(g, bot, seed));
    const ts = runs.map(r => r.t.toFixed(0)).join(','), sc = runs.map(r => r.score).sort((a, b) => a - b);
    out.push(`${name}: t[${ts}] score med ${sc[4]} min ${sc[0]} max ${sc[7]}`);
  }
  console.log(g.id, g.medals.join('/'), '\n  ' + out.join('\n  '));
}
