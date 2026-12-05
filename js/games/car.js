// Knight Ridiculous: steer B.E.E.F. down the road. Dodge traffic, flatten pedestrians for points.
import { clamp, VIEW, edges } from '../core.js';
import { ell, rect, line, text, cameoHead, splat, stepParts, drawParts, HAIR } from '../art.js';
import { LINES, pick } from '../content.js';

export const ROAD = { left: 160, right: 640 }, LANES = [240, 400, 560];
const CAR_Y = 640, CAR_W = 62, CAR_H = 110;

export default {
  id: 'car', title: 'Knight Ridiculous', input: 'Steer',
  how: "Drive B.E.E.F., a talking car that hates its job. Dodge the traffic and the cones. It gets faster. Pedestrians are worth bonus points, if you're that sort of person.",
  keys: 'Finger or mouse: hold where you want to steer. Keyboard: left and right arrows.',
  medals: [1000, 2200, 3500],
  bg: '#3d7a3a', minW: 600, align: 'bottom', music: 'chase',

  create(rand) {
    return { rand, t: 0, score: 0, over: false, dead: 0, ev: [], parts: [], blood: [],
      x: LANES[1], v: 430, dist: 0, nextRow: 500, obs: [], splats: 0, scroll: 0 };
  },

  step(s, dt, inp) {
    s.ev.length = 0; stepParts(s.parts, dt);
    if (s.over) { s.dead += dt; s.v *= 0.9; return; }
    s.t += dt;
    s.v = Math.min(1150, 430 + s.t * 10);
    const d = s.v * dt;
    s.dist += d; s.scroll = (s.scroll + d) % 80;
    s.score = Math.floor(s.dist / 10) + s.splats * 250;
    // Steering: towards the finger, or with the keys.
    let want = s.x;
    if (inp.down) want = inp.x; else if (inp.kx) want = s.x + inp.kx * 200;
    const maxV = 760;
    s.x += clamp(want - s.x, -maxV * dt, maxV * dt);
    s.x = clamp(s.x, ROAD.left + CAR_W / 2 + 4, ROAD.right - CAR_W / 2 - 4);
    // New rows of stuff. Always leave at least one lane clear.
    s.nextRow -= d;
    if (s.nextRow <= 0) {
      const gap = Math.max(260, 520 - s.t * 4);
      s.nextRow = gap * (0.8 + s.rand() * 0.5);
      const free = Math.floor(s.rand() * 3), n = s.t > 25 && s.rand() < 0.5 ? 2 : 1;
      const lanes = [0, 1, 2].filter(i => i !== free).sort(() => s.rand() - 0.5).slice(0, n);
      for (const i of lanes) {
        const r = s.rand();
        const kind = r < 0.18 ? 'chris' : r < 0.45 ? 'cone' : 'car';
        s.obs.push({ kind, x: LANES[i], lane: LANES[i], y: (s.view?.y ?? 0) - 80, vy: kind === 'cone' ? 0 : 0, sway: kind === 'chris' ? s.rand() * 6 : 0, color: pick(['#d84a3a', '#3a7ad8', '#e8c43a', '#7a4ad8', '#eeeeee'], s.rand) });
        if (kind === 'chris') s.ev.push({ say: 'chris' });
      }
      if (s.rand() < 0.45) {   // someone crossing
        const fromLeft = s.rand() < 0.5;
        s.obs.push({ kind: 'ped', x: fromLeft ? ROAD.left - 20 : ROAD.right + 20, y: (s.view?.y ?? 0) - 40 - s.rand() * 120, vx: (fromLeft ? 1 : -1) * (90 + s.rand() * 70), vy: 0, color: pick(['#e85a9a', '#5ad8a8', '#d8a85a', '#9a9aea'], s.rand) });
      }
    }
    for (const o of s.obs) {
      o.y += d - o.vy * dt;   // other cars drive the same way, slower than us
      if (o.kind === 'ped') o.x += o.vx * dt;
      if (o.kind === 'chris') o.x = o.lane + Math.sin(s.t * 2.4 + o.sway) * 34;   // wanders within his lane, never across
    }
    s.obs = s.obs.filter(o => o.y < 900 && o.x > ROAD.left - 80 && o.x < ROAD.right + 80 && !o.gone);
    // Hits.
    for (const o of s.obs) {
      const w = o.kind === 'ped' ? 24 : o.kind === 'cone' ? 30 : CAR_W, h = o.kind === 'ped' ? 24 : o.kind === 'cone' ? 30 : CAR_H;
      if (Math.abs(o.x - s.x) < (w + CAR_W) / 2 - 6 && Math.abs(o.y - CAR_Y) < (h + CAR_H) / 2 - 8) {
        if (o.kind === 'ped') {
          o.gone = true; s.splats++; s.score += 250;
          splat(s.parts, o.x, o.y, s.rand, 26, 320); s.blood.push({ x: o.x, y: o.y, r: 30 + s.rand() * 20 });
          s.ev.push({ sfx: 'splat', pop: pick(LINES.car.splat, s.rand) });
        } else {
          s.over = true; s.ev.push({ sfx: 'crash' });
          splat(s.parts, s.x, CAR_Y - 40, s.rand, 40, 460, ['#ff9a2a', '#ffd23f', '#555', '#c3121c']);
        }
      }
    }
    for (const b of s.blood) b.y += d;
    s.blood = s.blood.filter(b => b.y < 900);
  },

  draw(g, s, v = VIEW) {
    const { R, T } = edges(v), y0 = v.y - 80 + ((s.scroll - v.y) % 80 + 80) % 80, y1 = v.y + v.h;
    // Verges, road, lines.
    rect(g, v.x, v.y, v.w, v.h, '#3d7a3a');
    for (let y = y0; y < y1; y += 80) { ell(g, 80, y, 26, 26, '#2f6a2e'); ell(g, 720, y + 40, 30, 30, '#2f6a2e'); }
    rect(g, ROAD.left, v.y, ROAD.right - ROAD.left, v.h, '#3a3a40');
    rect(g, ROAD.left - 8, v.y, 8, v.h, '#ddd'); rect(g, ROAD.right, v.y, 8, v.h, '#ddd');
    for (const x of [320, 480]) for (let y = y0; y < y1; y += 80) rect(g, x - 4, y, 8, 44, '#eee');
    for (const b of s.blood) ell(g, b.x, b.y, b.r, b.r * 0.7, '#8e0a12cc');
    for (const o of s.obs) {
      if (o.kind === 'cone') {
        ell(g, o.x, o.y, 18, 18, '#f07a1a'); ell(g, o.x, o.y, 9, 9, '#fff'); ell(g, o.x, o.y, 5, 5, '#f07a1a');
      } else if (o.kind === 'ped') {
        const step = Math.sin(s.t * 12 + o.x) * 6;
        ell(g, o.x - 6, o.y + step, 6, 9, '#333'); ell(g, o.x + 6, o.y - step, 6, 9, '#333');
        ell(g, o.x, o.y, 16, 11, o.color); ell(g, o.x, o.y, 9, 9, '#e9c39f');
      } else drawCar(g, o.x, o.y, o.kind === 'chris' ? '#ffffff' : o.color, o.kind === 'chris', s.t);
    }
    if (!s.over) drawHero(g, s.x, CAR_Y, s.t);
    else {   // wreck
      g.save(); g.translate(s.x, CAR_Y); g.rotate(0.6 + s.dead * 0.2); drawHero(g, 0, 0, s.t, true); g.restore();
      for (let i = 0; i < 6; i++) ell(g, s.x + Math.sin(i * 2 + s.dead) * 40, CAR_Y - 60 - ((s.dead * 80 + i * 30) % 160), 22 + i * 3, 22 + i * 3, '#444a');
    }
    drawParts(g, s.parts);
    text(g, `${Math.round(s.v / 10)} MPH`, R, T + 10, 24, '#ffd23f', 'right');
    text(g, `Splats: ${s.splats}`, R, T + 42, 20, '#fff', 'right');
  },
};

function drawCar(g, x, y, color, chris, t) {
  rect(g, x - CAR_W / 2 + 4, y - CAR_H / 2 + 6, CAR_W, CAR_H, '#0004', 14);
  rect(g, x - CAR_W / 2, y - CAR_H / 2, CAR_W, CAR_H, color, 14);
  rect(g, x - CAR_W / 2 + 7, y - CAR_H / 2 + 22, CAR_W - 14, 26, '#223a', 6);
  rect(g, x - CAR_W / 2 + 7, y + 22, CAR_W - 14, 18, '#223a', 6);
  if (chris) {   // England flag on the roof and a newspaper on the dash
    rect(g, x - 20, y - 6, 40, 26, '#fff'); rect(g, x - 4, y - 6, 8, 26, '#d22'); rect(g, x - 20, y + 4, 40, 6, '#d22');
    rect(g, x - 16, y - CAR_H / 2 + 26, 24, 12, '#eee'); rect(g, x - 16, y - CAR_H / 2 + 26, 24, 4, '#d22');
    cameoHead(g, 'chris', x + CAR_W / 2 + 26, y - 20, 18, { mood: 'shout', tag: true });
  }
}

/** B.E.E.F.: long black car, red scanner sweeping across the nose, the Hoff's hair visible through the roof. */
function drawHero(g, x, y, t, wreck = false) {
  rect(g, x - CAR_W / 2 + 5, y - CAR_H / 2 + 8, CAR_W, CAR_H + 14, '#0005', 16);
  rect(g, x - CAR_W / 2, y - CAR_H / 2 - 10, CAR_W, CAR_H + 20, '#151518', 16);
  rect(g, x - CAR_W / 2 + 6, y - CAR_H / 2 + 26, CAR_W - 12, 28, '#3a4a6a', 8);   // windscreen
  ell(g, x - 6, y - 6, 20, 18, HAIR); ell(g, x - 10, y - 12, 10, 6, '#6e4428');     // hair from above
  rect(g, x - CAR_W / 2 + 6, y + 18, CAR_W - 12, 22, '#3a4a6a', 6);
  // Scanner.
  rect(g, x - CAR_W / 2 + 6, y - CAR_H / 2 - 6, CAR_W - 12, 8, '#300', 3);
  if (!wreck) {
    const sx = x + Math.sin(t * 5) * (CAR_W / 2 - 12);
    g.shadowColor = '#f22'; g.shadowBlur = 16; rect(g, sx - 7, y - CAR_H / 2 - 6, 14, 8, '#ff2a2a', 3); g.shadowBlur = 0;
  }
  text(g, 'B.E.E.F.', x, y + CAR_H / 2 + 2, 12, '#ffd23f');
}
