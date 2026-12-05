// Last Orders, Legs Akimbo: walk the drunk Hoff from the pub door to Nick's burger van, one leg muscle at a time.
// The physics is Legs Akimbo's ragdoll (walksim.js) on a pavement with things to step over.
import { createSim, step as simStep, worldPoint, groundAt } from './walksim.js';
import { VIEW, edges } from '../core.js';
import { ell, rect, line, text, hoffHead, cameoHead, cameoBody, chestHair, splat, stepParts, drawParts, SKIN, HAIR } from '../art.js';

export const GOAL = 40, TIME = 70;
// The same course every time, so it can be learnt. Humps are low and rounded: the physics only pushes feet upwards.
export const COURSE = {
  goal: GOAL,
  obs: [
    { x: 3, w: 0.8, h: 0.1, kind: 'kerb' },
    { x: 8, w: 0.7, h: 0.14, kind: 'bags' },
    { x: 14, w: 1.1, h: 0.18, kind: 'chris' },
    { x: 25, w: 0.5, h: 0.12, kind: 'cone' },
    { x: 31, w: 0.7, h: 0.14, kind: 'bags' },
  ],
  slips: [{ x: 19, w: 1.2 }],
};
const K = 170, GY = 560;   // world units per metre, and the pavement line

export default {
  id: 'walk', title: 'Last Orders, Legs Akimbo', input: 'Four buttons',
  how: "Closing time. Walk the Hoff from the pub door to Nick's burger van, 40 m away, by working his legs yourself. Step over the kerb, the bin bags, Chris, and whatever that puddle is. Touch the ground with anything but your feet and knees and it's over.",
  keys: 'Q and W swing the thighs, O and P bend the calves. On a phone, the four buttons (press several at once). Hint: Q with O, then W with P, about half a second each.',
  medals: [350, 1500, 4000],
  bg: '#1b1530', minW: 460, align: 'bottom', music: 'blues',
  pads: [['q', 'Q', 'thighs'], ['w', 'W', 'thighs'], ['o', 'O', 'calves'], ['p', 'P', 'calves']],

  create(rand) {
    return { rand, t: 0, score: 0, over: false, dead: 0, ev: [], parts: [], sim: createSim({}, COURSE),
      started: false, won: false, cam: 0, best: 0, passed: 0, wait: 0 };
  },

  step(s, dt, inp) {
    s.ev.length = 0; stepParts(s.parts, dt, 900);
    const keys = inp.keys ?? {};
    if (!s.started && (keys.q || keys.w || keys.o || keys.p)) s.started = true;
    simStep(s.sim, s.over ? {} : keys);   // the ragdoll keeps falling after the end
    const torso = s.sim.bodies.torso;
    s.cam += (torso.x + 0.6 - s.cam) * 0.15;
    if (s.over) { s.dead += dt; return; }
    if (s.started) s.t += dt;
    else if ((s.wait += dt) > 20) { s.over = true; s.ev.push({ sfx: 'fail', pop: 'Fell asleep in the pub doorway.' }); return; }
    const d = Math.max(0, s.sim.distance);
    s.best = Math.max(s.best, d);
    s.score = Math.floor(s.best * 100);
    while (s.passed < COURSE.obs.length && d > COURSE.obs[s.passed].x + COURSE.obs[s.passed].w) {
      s.ev.push({ sfx: 'perfect', say: COURSE.obs[s.passed].kind === 'chris' ? 'chris' : null }); s.passed++;
    }
    if (s.sim.finished) {
      s.won = true; s.over = true; s.score += Math.max(0, Math.round((TIME - s.t) * 100));
      s.ev.push({ sfx: 'rescue', say: 'nick' });
    } else if (s.sim.fallen) {
      s.over = true;
      const [hx, hy] = worldPoint(s.sim, 'head', 0, 0);
      splat(s.parts, X(s, hx), Y(hy), s.rand, 26, 300);                               // nosebleed
      splat(s.parts, X(s, hx), Y(hy), s.rand, 6, 380, ['#ffffff', '#f4f1e8']);          // teeth
      const [px, py] = worldPoint(s.sim, 'foreR', 0, -0.14);
      splat(s.parts, X(s, px), Y(py), s.rand, 16, 260, ['#e8b84a', '#f2d27a', '#ffffffaa']);   // the pint
      s.ev.push({ sfx: 'splat' });
    } else if (s.t >= TIME) {
      s.over = true; s.ev.push({ sfx: 'fail', pop: 'Nick shut the van.' });
    }
  },

  draw(g, s, v = VIEW) {
    const { L, R, T, B } = edges(v), x0 = s.cam - (400 - v.x) / K, x1 = s.cam + (v.x + v.w - 400) / K;
    // Night sky and the street behind, moving slower than the pavement.
    rect(g, v.x, v.y, v.w, GY - v.y, '#1b1530');
    for (let i = 0; i < 40; i++) ell(g, v.x + (i * 211) % v.w, v.y + (i * 97) % Math.max(1, GY - 300 - v.y), 1.5, 1.5, '#fff6');
    const par = s.cam * K * 0.4;
    for (let bx = Math.floor((v.x + par) / 220) * 220 - 220; bx < v.x + v.w + par + 220; bx += 220) {
      const h = 260 + ((bx / 220) * 73 % 5 + 5) % 5 * 40, x = bx - par;
      rect(g, x, GY - h, 200, h, '#2a2440');
      for (let wy = GY - h + 30; wy < GY - 40; wy += 60) for (let wx = 20; wx < 180; wx += 55) rect(g, x + wx, wy, 30, 34, (bx + wy + wx) % 3 ? '#f2c96a55' : '#00000055', 3);
    }
    // The pub behind the start, the van at the end.
    drawPub(g, X(s, -0.2));
    drawVan(g, X(s, GOAL + 0.3), s);
    // Pavement and road.
    rect(g, v.x, GY, v.w, 60, '#a7a39b'); rect(g, v.x, GY + 60, v.w, B - GY - 60, '#3a3a40');
    for (let m = Math.ceil(x0) - 1; m < x1 + 1; m++) line(g, [X(s, m), GY, X(s, m), GY + 60], '#8f8b84', 2);
    for (let m = Math.ceil(x0 / 5) * 5; m <= x1; m += 5) if (m > 0 && m < GOAL) text(g, `${m} m`, X(s, m), GY + 30, 18, '#ffffffaa');
    for (const p of COURSE.slips) { ell(g, X(s, p.x + p.w / 2), GY + 4, p.w * K / 2, 12, '#9ac83acc'); ell(g, X(s, p.x + p.w / 2) - 20, GY + 2, 16, 5, '#c8e85a'); }
    for (const o of COURSE.obs) drawObstacle(g, s, o);
    drawHoff(g, s);
    drawParts(g, s.parts);
    // HUD: progress, clock.
    const bw = Math.min(360, R - L - 140);
    rect(g, L, T, bw, 22, '#000a', 11); rect(g, L + 3, T + 3, (bw - 6) * Math.min(1, s.best / GOAL), 16, '#ffd23f', 8);
    text(g, `${s.best.toFixed(1)} m of ${GOAL}`, L + bw / 2, T + 12, 13);
    text(g, s.started ? `${Math.max(0, Math.ceil(TIME - s.t))}s` : 'GO', R, T + 12, 24, s.started && TIME - s.t < 10 ? '#ff6b5a' : '#ffd23f', 'right');
    if (!s.started && !s.over) text(g, 'Q with O, then W with P', 400, GY - 330, 26, '#fff');
  },
};

const X = (s, m) => 400 + (m - s.cam) * K;
const Y = m => GY - m * K;

function drawPub(g, x) {
  rect(g, x - 420, GY - 420, 420, 420, '#4a2416');
  rect(g, x - 400, GY - 405, 380, 50, '#14301c', 6); text(g, "THE HOFF'S HEAD", x - 210, GY - 380, 30, '#ffd23f');
  rect(g, x - 140, GY - 250, 110, 250, '#2a160c', 6); rect(g, x - 380, GY - 300, 200, 140, '#f2c96a', 6);
  cameoBody(g, 'andy', x - 280, GY - 240, 30); cameoHead(g, 'andy', x - 280, GY - 240, 30);
}

function drawVan(g, x, s) {
  rect(g, x, GY - 330, 460, 300, '#f4f1e8', 18); rect(g, x, GY - 330, 460, 50, '#c8302a', 12);
  text(g, "NICK'S BURGERS", x + 230, GY - 305, 30, '#fff');
  rect(g, x + 40, GY - 260, 260, 140, '#2d2a28', 8);
  cameoBody(g, 'nick', x + 170, GY - 210, 36); cameoHead(g, 'nick', x + 170, GY - 210, 36, { mood: s.won ? 'shout' : 'smile' });
  ell(g, x + 90, GY - 20, 36, 36, '#222'); ell(g, x + 370, GY - 20, 36, 36, '#222');
  if (s.won) { ell(g, x + 30, GY - 150, 40, 14, '#c98a3c'); ell(g, x + 30, GY - 160, 42, 8, '#5a2f1a'); ell(g, x + 30, GY - 172, 38, 18, '#d99a48'); }
}

function drawObstacle(g, s, o) {
  // The hump the physics uses, drawn as a filled curve, then dressed up.
  const pts = [];
  for (let i = 0; i <= 16; i++) { const m = o.x + o.w * i / 16; pts.push(X(s, m), Y(groundAt(s.sim, m))); }
  const col = { kerb: '#8f8b84', bags: '#1d1d22', chris: '#ffffff', cone: '#f07a1a' }[o.kind];
  g.beginPath(); g.moveTo(X(s, o.x), GY); for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.lineTo(X(s, o.x + o.w), GY); g.closePath();
  g.fillStyle = col; g.fill();
  const cx = X(s, o.x + o.w / 2), top = Y(o.h);
  if (o.kind === 'bags') { ell(g, cx - 30, top + 14, 30, 22, '#26262c'); line(g, [cx + 10, top + 2, cx + 18, top - 14], '#26262c', 6); }
  if (o.kind === 'cone') { rect(g, cx - 24, top + 4, 48, 8, '#fff', 3); }
  if (o.kind === 'chris') {   // passed out on the pavement, flag shirt and all
    rect(g, cx - 14, top, 28, GY - top, '#d22'); rect(g, X(s, o.x) + 10, top + (GY - top) / 2 - 5, o.w * K - 20, 10, '#d22');
    cameoHead(g, 'chris', X(s, o.x) - 10, GY - 26, 26, { mood: 'dead', tilt: -1.4 });
    text(g, 'z z', X(s, o.x) - 10, GY - 80 - 6 * Math.sin(s.t * 3), 22);
  }
}

function drawHoff(g, s) {
  const sim = s.sim;
  const P = (n, y) => { const [x, yy] = worldPoint(sim, n, 0, y); return [X(s, x), Y(yy)]; };
  const limb = (n, w, col, edge = '#1c1c28') => {
    const b = sim.bodies[n], [ax, ay] = P(n, b.h / 2 - b.w / 2), [bx, by] = P(n, -b.h / 2 + b.w / 2);
    line(g, [ax, ay, bx, by], edge, w * K + 4); line(g, [ax, ay, bx, by], col, w * K);
  };
  const foot = n => { const [a, b] = [worldPoint(sim, n, -0.12, 0), worldPoint(sim, n, 0.12, 0)]; line(g, [X(s, a[0]), Y(a[1]), X(s, b[0]), Y(b[1])], '#111', 0.08 * K); };
  // Far side first, darker.
  limb('armL', 0.08, '#c9906c'); limb('foreL', 0.07, '#c9906c');
  limb('thighL', 0.14, '#2a3f6a'); limb('calfL', 0.11, '#2a3f6a'); foot('footL');
  // Torso: a stained white vest over a rug of chest hair.
  const t = sim.bodies.torso, [tx, ty] = P('torso', 0);
  g.save(); g.translate(tx, ty); g.rotate(-t.a);
  rect(g, -0.15 * K, -0.32 * K, 0.3 * K, 0.6 * K, '#f4f1e8', 0.1 * K);
  chestHair(g, -0.1 * K, -0.3 * K, 0.2 * K, 0.12 * K);
  ell(g, 0.03 * K, 0.05 * K, 0.05 * K, 0.035 * K, '#c8a03c99');
  rect(g, -0.15 * K, 0.18 * K, 0.3 * K, 0.12 * K, '#3b5b8f', 0.04 * K);
  g.restore();
  limb('thighR', 0.15, '#3b5b8f'); limb('calfR', 0.12, '#3b5b8f'); foot('footR');
  limb('armR', 0.09, SKIN); limb('foreR', 0.08, SKIN);
  if (!sim.fallen) { const [px, py] = P('foreR', -0.15); rect(g, px - 9, py - 26, 18, 26, '#e8b84a', 4); rect(g, px - 9, py - 30, 18, 6, '#fff', 3); }   // the pint
  const h = sim.bodies.head, [hx, hy] = P('head', 0.02);
  hoffHead(g, hx, hy, 0.16 * K, { mood: sim.fallen ? 'dead' : s.over && s.won ? 'grin' : 'drunk', tilt: -h.a });
}
