// Bay Watch Out: slow-motion beach run. Tap while the swinging marker is in the green to take a stride.
import { ell, rect, line, text, hoffHead, chestHair, cameoHead, cameoBody, splat, stepParts, drawParts, SKIN, HAIR } from '../art.js';
import { VIEW, edges } from '../core.js';

const START_X = 120, SEA_X = 560;

export function zoneFor(rescues) { return Math.max(0.13, 0.3 - rescues * 0.02); }
export function speedFor(rescues) { return Math.min(1.7, 0.75 + rescues * 0.1); }   // marker sweeps per second, one way
export function markerAt(phase) { const p = phase % 2; return p < 1 ? p : 2 - p; }   // 0..1 and back

export default {
  id: 'beach', title: 'Bay Watch Out', input: 'Tap in time',
  how: 'Tim is drowning. Again. Run to him in slow motion: tap when the marker is in the green to take a stride. Tap at the wrong time and the Hoff eats sand. Hit the gold for a bonus.',
  keys: 'Tap, click or press Space.',
  medals: [800, 1600, 2400],
  bg: '#f2d48a', minW: 760, align: 'bottom', music: 'surf',

  create(rand) {
    const s = { rand, t: 0, score: 0, over: false, dead: 0, ev: [], parts: [], rescues: 0, phase: 0, lock: false, stun: 0, strideT: 0, pop: '', popT: 0 };
    newTourist(s);
    return s;
  },

  step(s, dt, inp) {
    s.ev.length = 0; stepParts(s.parts, dt, 500);
    if (s.popT > 0) s.popT -= dt;
    if (s.over) { s.dead += dt; return; }
    s.t += dt;
    s.phase += dt * speedFor(s.rescues);
    const m = markerAt(s.phase), z = zoneFor(s.rescues), inZone = Math.abs(m - 0.5) < z / 2;
    if (!inZone) s.lock = false;
    if (s.stun > 0) s.stun -= dt;
    if (s.strideT > 0) s.strideT -= dt;
    if (inp.tap && s.stun <= 0) {
      if (inZone && !s.lock) {
        const perfect = Math.abs(m - 0.5) < 0.035;
        s.lock = true; s.pos += perfect ? 1.5 : 1; s.strideT = 0.35; s.stride++;
        s.score += perfect ? 30 : 10;
        s.ev.push({ sfx: perfect ? 'perfect' : 'step' });
        if (perfect) { s.pop = 'PERFECT'; s.popT = 0.6; }
      } else {
        s.stun = 0.7; s.ev.push({ sfx: 'thud' }); s.pop = 'FACE PLANT'; s.popT = 0.7;
      }
    }
    s.air -= dt / s.allow;
    if (s.pos >= s.need) {
      s.rescues++; s.score += 100 + Math.round(s.air * 200);
      s.ev.push({ sfx: 'rescue', say: 'tim' }); s.pop = 'TIM SAVED'; s.popT = 1;
      newTourist(s);
    } else if (s.air <= 0) {
      s.air = 0; s.over = true; s.ev.push({ sfx: 'chomp' });
      splat(s.parts, timX(s), 470, s.rand, 40, 360);
    }
  },

  draw(g, s, v = VIEW) {
    const { L, R, T, B } = edges(v), seaAt = y => SEA_X - 60 + (y - 380) * 0.45;
    // Sky, sea, sand.
    rect(g, v.x, v.y, v.w, 380 - v.y, '#7fd0f0'); ell(g, 660, 200, 50, 50, '#fff3a0');
    rect(g, v.x, 380, v.w, B - 380, '#f2d48a');
    g.beginPath(); g.moveTo(seaAt(380), 380); g.lineTo(v.x + v.w, 380); g.lineTo(v.x + v.w, B); g.lineTo(seaAt(B), B); g.closePath(); g.fillStyle = '#2f8fc8'; g.fill();
    for (let i = 0; i < 8; i++) { const y = 400 + i * 50, x = SEA_X - 40 + (y - 380) * 0.4 + Math.sin(s.t * 2 + i) * 8; line(g, [x, y, x + 30, y - 6, x + 60, y], '#ffffffaa', 4); }
    if (s.over) ell(g, timX(s), 470, 90, 30, '#b0101a99');
    // Lifeguard tower and Chris on a sun lounger with a flag towel.
    rect(g, 40, 230, 16, 160, '#c98a3c'); rect(g, 120, 230, 16, 160, '#c98a3c'); rect(g, 30, 190, 116, 50, '#d8342b', 6); text(g, 'HOFF', 88, 215, 22);
    rect(g, 240, 560, 150, 24, '#fff'); rect(g, 240, 560, 150, 24, '#d22', 0); rect(g, 240, 566, 150, 12, '#fff'); rect(g, 306, 560, 18, 24, '#fff'); rect(g, 310, 560, 10, 24, '#d22');
    cameoBody(g, 'chris', 260, 520, 22); cameoHead(g, 'chris', 260, 520, 22, { mood: 'grump' });
    // Tim in the sea, or what is left of him.
    const tx = timX(s), bob = Math.sin(s.t * 6) * 8;
    if (!s.over) {
      cameoHead(g, 'tim', tx, 462 + bob + (1 - s.air) * 20, 26, { mood: 'scared' });
      line(g, [tx - 26, 470 + bob, tx - 50, 430 + bob + Math.sin(s.t * 10) * 14], '#f5cfae', 10);
      line(g, [tx + 26, 470 + bob, tx + 50, 430 + bob - Math.sin(s.t * 10) * 14], '#f5cfae', 10);
      rect(g, tx - 50, 470 + bob, 100, 30, '#2f8fc8');
      if (s.air < 0.4) {   // shark fin circling
        const fx = tx + Math.cos(s.t * 2) * 110, fy = 520 + Math.sin(s.t * 2) * 30;
        g.beginPath(); g.moveTo(fx - 22, fy); g.lineTo(fx + 4, fy - 46); g.lineTo(fx + 22, fy); g.closePath(); g.fillStyle = '#556'; g.fill();
      }
    } else {
      const fy = 470 - Math.min(80, s.dead * 160);
      g.beginPath(); g.moveTo(tx - 70, fy + 40); g.quadraticCurveTo(tx, fy - 70, tx + 70, fy + 40); g.fillStyle = '#667'; g.fill();
      for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(tx - 50 + i * 15, fy + 10); g.lineTo(tx - 43 + i * 15, fy + 26); g.lineTo(tx - 36 + i * 15, fy + 10); g.fillStyle = '#fff'; g.fill(); }
      rect(g, tx - 20, fy - 10, 40, 22, '#3a8fd6', 4);   // Tim's trunks, last seen
    }
    // The Hoff, running in slow motion.
    const hx = hoffX(s), stunned = s.stun > 0;
    drawRunner(g, hx, 470, s, stunned);
    // Distance strip.
    const pct = Math.min(1, s.pos / s.need);
    const bw0 = R - L; rect(g, L, T, bw0, 18, '#0006', 9); rect(g, L, T, bw0 * pct, 18, '#ffd23f', 9);
    rect(g, L, T + 30, bw0, 18, '#0006', 9); rect(g, L, T + 30, bw0 * Math.max(0, s.air), 18, s.air < 0.35 ? '#d8342b' : '#4ab8f0', 9);
    text(g, "TIM'S AIR", (L + R) / 2, T + 39, 14);
    text(g, `Rescues: ${s.rescues}`, L, T + 72, 22, '#fff', 'left');
    // The timing bar.
    const bx = Math.max(L, 60), bw = Math.min(R, 740) - bx, by = B - 100, z = zoneFor(s.rescues), m = markerAt(s.phase);
    rect(g, bx, by, bw, 46, '#0008', 23);
    rect(g, bx + bw * (0.5 - z / 2), by + 4, bw * z, 38, '#37b86b', 10);
    rect(g, bx + bw * (0.5 - 0.035), by + 4, bw * 0.07, 38, '#ffd23f', 8);
    rect(g, bx + bw * m - 6, by - 10, 12, 66, s.stun > 0 ? '#888' : '#fff', 6);
    if (s.popT > 0) text(g, s.pop, 400, 640, 40, s.pop === 'FACE PLANT' ? '#ff6b5a' : '#ffd23f');
    drawParts(g, s.parts);
  },
};

function newTourist(s) {
  s.pos = 0; s.stride = 0; s.need = 6 + Math.min(4, Math.floor(s.rescues / 2));
  const chances = 2 * speedFor(s.rescues);                     // passes through the green each second
  const slack = Math.max(1.35, 2.2 - s.rescues * 0.08);
  s.allow = s.need / chances * slack + 0.6; s.air = 1;
}
function hoffX(s) { return START_X + (SEA_X - 40 - START_X) * Math.min(1, s.pos / s.need); }
function timX() { return SEA_X + 110; }

function drawRunner(g, x, y, s, stunned) {
  if (stunned) {   // face down in the sand
    g.save(); g.translate(x, y + 60); g.rotate(Math.PI / 2 - 0.1);
    rect(g, -24, -60, 48, 90, SKIN, 20); rect(g, -26, 20, 52, 30, '#d8342b', 8);
    hoffHead(g, 0, -95, 30, { mood: 'shock' }); g.restore();
    text(g, '*', x + 40, y + 20, 30, '#c98a3c');
    return;
  }
  const k = s.strideT > 0 ? s.strideT / 0.35 : 0, sw = Math.sin(s.stride * Math.PI + k * 0.5) * 0.5;
  const leg = (dir, c) => line(g, [x, y + 40, x + Math.sin(dir) * 40, y + 80, x + Math.sin(dir) * 30, y + 120], c, 18);
  leg(sw, SKIN); leg(-sw, SKIN);
  rect(g, x - 26, y + 15, 52, 36, '#d8342b', 10);   // the red trunks
  rect(g, x - 28, y - 70, 56, 96, SKIN, 24); chestHair(g, x - 20, y - 60, 40, 46);
  line(g, [x - 24, y - 56, x - 40 - sw * 40, y - 10, x - 30 - sw * 30, y + 20], SKIN, 16);
  line(g, [x + 24, y - 56, x + 40 + sw * 40, y - 10, x + 30 + sw * 30, y + 20], SKIN, 16);
  rect(g, x + 22, y - 40, 34, 16, '#d8342b', 8);   // rescue float
  hoffHead(g, x, y - 105 - Math.abs(sw) * 8, 34, { mood: 'grin', tilt: sw * 0.1 });
  for (let i = 0; i < 3; i++) ell(g, x - 30 - i * 26, y + 120, 10 - i * 2, 4, '#e0bf72');   // sand puffs
  ell(g, x - 6, y - 150 - Math.abs(sw) * 14, 30, 10, HAIR);   // the hair bounces
}
