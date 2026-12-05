import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanSave, medalFor, qualifies, addScore, record, allGold, TABLE_SIZE } from '../js/core.js';
import { SHARE, SIGN } from '../js/content.js';

const game = { id: 'x', medals: [100, 200, 300] };

test('medals by score', () => {
  assert.equal(medalFor(99, game.medals), null);
  assert.equal(medalFor(100, game.medals), 'Bronze');
  assert.equal(medalFor(250, game.medals), 'Silver');
  assert.equal(medalFor(9999, game.medals), 'Gold');
});

test('high score table keeps the top five', () => {
  let rows = [];
  for (const sc of [50, 10, 90, 30, 70, 20]) rows = addScore(rows, 'A', sc).rows;
  assert.equal(rows.length, TABLE_SIZE);
  assert.deepEqual(rows.map(r => r.score), [90, 70, 50, 30, 20]);
  assert.ok(!qualifies(rows, 15)); assert.ok(qualifies(rows, 25)); assert.ok(!qualifies([], 0));
  assert.equal(addScore(rows, 'B', 80).place, 1);
  assert.equal(addScore([], '   ', 5).rows[0].name, 'Anon');
});

test('record keeps the best medal and says when it is new', () => {
  const save = cleanSave();
  let r = record(save, game, 'Chris', 210);
  assert.equal(r.medal, 'Silver'); assert.ok(r.newMedal); assert.equal(r.place, 0);
  r = record(save, game, 'Tim', 120);
  assert.equal(save.medals.x, 'Silver'); assert.ok(!r.newMedal); assert.equal(r.place, 1);
  r = record(save, game, 'Jen', 310);
  assert.equal(save.medals.x, 'Gold'); assert.ok(r.newMedal);
  assert.ok(allGold(save, [game])); assert.ok(!allGold(save, [game, { id: 'y' }]));
});

test('broken or hostile saves are repaired', () => {
  assert.deepEqual(cleanSave('nonsense').tables, {});
  const s = cleanSave({ name: 'x'.repeat(50), medals: { a: 'Platinum', b: 'Gold' }, tables: { a: [{ name: 'Nick', score: 5 }, { name: 3, score: 'lots' }, null], b: 'no' }, awardSeen: 'yes' });
  assert.equal(s.name.length, 12);
  assert.deepEqual(s.medals, { b: 'Gold' });
  assert.deepEqual(s.tables.a, [{ name: 'Nick', score: 5 }]);
  assert.equal(s.tables.b, undefined);
  assert.equal(s.awardSeen, false);
});

test('share text and sign-off', () => {
  assert.match(SHARE('Drunk Burger', 4200, 'Gold'), /4200 on Drunk Burger \(Gold\)/);
  assert.match(SIGN, /david hasslehof WhatsApp group, Christmas 2026/);
});
