// Oh Yes He Is: panto Captain Hook. Things creep up behind him. Tap to spin round and whack them when they're close.
import { ell, rect, line, text, hoffHead, cameoHead, splat, stepParts, drawParts, SKIN } from '../art.js';
import { LINES, pick } from '../content.js';
import { VIEW, edges } from '../core.js';

export const ZONE = 0.3, SPIN = 0.45, WASTED = 1.35;
const KINDS = ['croc', 'smee', 'pan'];

export const speedFor = t => Math.min(0.95, 0.17 + t * 0.01);

export default {
  id: 'panto', title: 'Oh Yes He Is', input: 'Reaction',
  how: "Panto season. The Hoff is Captain Hook and things keep creeping up behind him. Tap to spin round and whack them, but only when they're close. Spin at nothing and you're stuck facing the audience. Andy shouts the warnings. Andy lies.",
  keys: 'Tap, click or press Space.',
  medals: [1500, 4000, 8000],
  bg: '#3a0d14', minW: 700, align: 'bottom',

  create(rand) {
    return { rand, t: 0, score: 0, over: false, dead: 0, ev: [], parts: [], foes: [], lives: 3, spin: 0, cool: 0,
      nextFoe: 1.2, whacks: 0, pop: '', popT: 0, lie: 6 + rand() * 6, shout: 0, hurt: 0 };
  },

  step(s, dt, inp) {
    s.ev.length = 0; stepParts(s.parts, dt);
    if (s.popT > 0) s.popT -= dt;
    if (s.shout > 0) s.shout -= dt;
    if (s.hurt > 0) s.hurt -= dt;
    if (s.over) { s.dead += dt; return; }
    s.t += dt;
    if (s.spin > 0) s.spin -= dt;
    if (s.cool > 0) s.cool -= dt;
    // New foes from the wings. Two at once later on, one each side.
    s.nextFoe -= dt;
    const max = s.t > 30 ? 2 : 1;
    if (s.nextFoe <= 0 && s.foes.length < max) {
      const side = s.foes.length && s.foes[0].side === -1 ? 1 : s.foes.length ? -1 : (s.rand() < 0.5 ? -1 : 1);
      const kind = KINDS[Math.floor(s.rand() * KINDS.length)];
      s.foes.push({ side, kind, d: 1, v: speedFor(s.t) * (kind === 'croc' ? 1.2 : kind === 'smee' ? 0.85 : 1) * (0.85 + s.rand() * 0.3), stop: 0, warned: false });
      s.nextFoe = Math.max(0.4, 1.6 - s.t * 0.02) * (0.6 + s.rand() * 0.8);
    }
    // They creep. Peter Pan stops and starts.
    for (const f of s.foes) {
      if (f.kind === 'pan') { f.stop -= dt; if (f.stop < -0.9) f.stop = 0.25 + s.rand() * 0.5; }
      if (f.stop <= 0) f.d -= f.v * dt;
      if (!f.warned && f.d < ZONE + 0.12) { f.warned = true; s.shout = 1; s.ev.push({ sfx: 'shout', pop: "HE'S BEHIND YOU!" }); }
    }
    // Andy's lies: a shout with nobody there.
    s.lie -= dt;
    if (s.lie <= 0) { s.lie = 7 + s.rand() * 8; if (!s.foes.some(f => f.d < ZONE + 0.2)) { s.shout = 1; s.ev.push({ sfx: 'shout', pop: "HE'S BEHIND YOU! (lie)" }); } }
    // Spin and whack.
    if (inp.tap && s.spin <= 0 && s.cool <= 0) {
      s.spin = SPIN;
      const hit = s.foes.filter(f => f.d < ZONE);
      if (hit.length) {
        for (const f of hit) {
          f.gone = true; s.whacks++;
          const close = f.d < 0.12;
          s.score += close ? 200 : 100;
          splat(s.parts, footX(f), 520, s.rand, 14, 300, f.kind === 'croc' ? ['#3a8a3a', '#c3121c'] : ['#c3121c', '#8e0a12']);
          s.pop = close ? 'CLOSE SHAVE!' : pick(LINES.panto.whack, s.rand); s.popT = 0.7;
        }
        s.ev.push({ sfx: 'whack' });
      } else {
        s.cool = WASTED; s.pop = 'OH NO HE ISN’T!'; s.popT = 0.9; s.ev.push({ sfx: 'laugh' });
      }
    }
    // Reached him: something comes off.
    for (const f of s.foes) {
      if (f.d <= 0 && !f.gone) {
        f.gone = true; s.lives--; s.hurt = 0.8;
        s.pop = LINES.panto.lose[2 - s.lives] ?? 'OW'; s.popT = 1;
        splat(s.parts, 400 + f.side * 30, s.lives === 0 ? 300 : 420, s.rand, 40, 420);
        s.ev.push({ sfx: 'chomp' });
        if (s.lives <= 0) { s.over = true; s.ev.push({ sfx: 'splat' }); }
      }
    }
    s.foes = s.foes.filter(f => !f.gone);
  },

  draw(g, s, v = VIEW) {
    const { L, R, T, B } = edges(v);
    // Curtains, stage, footlights, the audience's heads.
    rect(g, v.x, v.y, v.w, v.h, '#3a0d14');
    rect(g, 0, 140, 800, 440, '#2a5a8a');
    for (let i = 0; i < 6; i++) ell(g, 80 + i * 130, 360, 60, 30, '#3d7ab0');   // painted waves
    rect(g, v.x, v.y, -v.x, 590 - v.y, '#8e1a28'); rect(g, 800, v.y, v.x + v.w - 800, 590 - v.y, '#8e1a28');
    for (const [x, d] of [[0, 1], [800, -1]]) for (let i = 0; i < 4; i++) rect(g, x + d * i * 30 - (d < 0 ? 30 : 0), v.y, 30, 590 - v.y, i % 2 ? '#8e1a28' : '#a8202f');
    rect(g, v.x, v.y, v.w, 70 - v.y, '#8e1a28'); for (let x = Math.floor(v.x / 50) * 50 + 25; x < v.x + v.w + 50; x += 50) ell(g, x, 70, 25, 18, '#a8202f');
    rect(g, v.x, 580, v.w, 40, '#6a3a1a');
    for (let i = 0; i < 10; i++) ell(g, 40 + i * 80, 600, 14, 8, '#fff3a0');
    rect(g, v.x, 620, v.w, B - 620, '#140608');
    for (let i = 0; i < 14; i++) ell(g, 30 + i * 57, 720 + (i % 2) * 20, 26, 30, '#000');
    cameoHead(g, 'andy', 120, 690, 34, { mood: s.shout > 0 ? 'shout' : 'smile' });
    cameoHead(g, 'chris', 650, 700, 26, { mood: 'grump' });
    if (s.shout > 0) { rect(g, 160, 620, 260, 46, '#fff', 14); text(g, "HE'S BEHIND YOU!", 290, 643, 22, '#c3121c'); }
    // Foes, drawn behind him.
    for (const f of s.foes) drawFoe(g, f, s.t);
    // The Hoff as Hook. Facing the audience, or spinning.
    drawHook(g, 400, 470, s);
    // Lives: hand, leg, head.
    const parts = ['HAND', 'LEG', 'HEAD'];
    parts.forEach((p, i) => { const ok = i >= 3 - s.lives; rect(g, R - 270 + i * 92, T, 84, 32, ok ? '#37b86b' : '#5a1a1a', 10); text(g, p, R - 228 + i * 92, T + 17, 16, ok ? '#fff' : '#a66'); });
    text(g, `Whacks: ${s.whacks}`, L, T + 16, 22, '#fff', 'left');
    if (s.cool > 0) text(g, 'STUCK!', 400, 230, 30, '#ff6b5a');
    if (s.popT > 0) text(g, s.pop, 400, 180, 34, '#ffd23f');
    drawParts(g, s.parts);
  },
};

function footX(f) { return 400 + f.side * (60 + f.d * 300); }

function drawFoe(g, f, t) {
  const x = footX(f), y = 520, face = -f.side;
  g.save(); g.translate(x, y); g.scale(face, 1);
  if (f.kind === 'croc') {
    rect(g, -80, -30, 130, 50, '#3a8a3a', 20);
    const snap = Math.abs(Math.sin(t * 8)) * 0.4;
    g.save(); g.translate(40, -10); g.rotate(-snap); rect(g, 0, -14, 70, 18, '#3a8a3a', 6); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(8 + i * 12, 4); g.lineTo(14 + i * 12, 14); g.lineTo(20 + i * 12, 4); g.fillStyle = '#fff'; g.fill(); } g.restore();
    rect(g, 40, -4, 70, 16, '#3a8a3a', 6);
    ell(g, 46, -30, 9, 9, '#ffd23f'); ell(g, 48, -30, 4, 6, '#000');
    // A ticking clock inside, obviously.
    ell(g, -20, -6, 12, 12, '#eee'); line(g, [-20, -6, -20, -14], '#000', 2);
  } else if (f.kind === 'smee') {
    rect(g, -26, -90, 52, 100, '#2a4aa0', 20); line(g, [-26, -60, 26, -50], '#fff', 6);
    ell(g, 0, -110, 26, 26, '#f0c4a0'); ell(g, 0, -134, 28, 10, '#c8302a'); ell(g, 8, -100, 12, 6, '#d88');
    line(g, [20, -70, 50, -100], '#888', 6);   // a little dagger
  } else {
    const hover = Math.sin(t * 4) * 10;
    rect(g, -20, -90 + hover, 40, 80, '#3aa84a', 14); ell(g, 0, -110 + hover, 22, 22, '#f6d2b5');
    g.beginPath(); g.moveTo(-26, -122 + hover); g.lineTo(0, -160 + hover); g.lineTo(26, -122 + hover); g.closePath(); g.fillStyle = '#3aa84a'; g.fill();
    line(g, [8, -126 + hover, 30, -150 + hover], '#d22', 3);
    line(g, [20, -60 + hover, 60, -80 + hover], '#aaa', 5);
  }
  g.restore();
}

function drawHook(g, x, y, s) {
  const spinning = s.spin > 0, k = spinning ? 1 - s.spin / SPIN : 0, sq = spinning ? Math.cos(k * Math.PI * 2) : 1;
  g.save(); g.translate(x, y);
  if (s.hurt > 0) g.translate(Math.sin(s.hurt * 60) * 6, 0);
  g.scale(Math.abs(sq) < 0.15 ? 0.15 : sq, 1);
  const lostHand = s.lives <= 2, lostLeg = s.lives <= 1, lostHead = s.lives <= 0;
  // Legs (one is a peg after the second hit).
  rect(g, -34, 40, 26, 90, '#1b1b1b', 8);
  if (lostLeg) rect(g, 12, 40, 14, 90, '#9a6a3a', 6); else rect(g, 8, 40, 26, 90, '#1b1b1b', 8);
  // Red coat.
  g.beginPath(); g.moveTo(-60, 60); g.lineTo(-48, -70); g.lineTo(48, -70); g.lineTo(60, 60); g.closePath(); g.fillStyle = '#b01e2e'; g.fill();
  rect(g, -14, -68, 28, 60, '#f3efe4', 6);
  for (let i = 0; i < 4; i++) ell(g, -30, -50 + i * 26, 5, 5, '#ffd23f'), ell(g, 30, -50 + i * 26, 5, 5, '#ffd23f');
  // Arms: the hook on the left, the hand (or another hook) on the right.
  line(g, [-46, -56, -80, -10, -78, 20], '#b01e2e', 20);
  g.beginPath(); g.arc(-70, 40, 14, Math.PI, 0.2); g.strokeStyle = '#ccc'; g.lineWidth = 6; g.stroke();
  line(g, [46, -56, 80, -10, 78, 20], '#b01e2e', 20);
  if (lostHand) { g.beginPath(); g.arc(86, 40, 14, Math.PI, 0.2); g.strokeStyle = '#ccc'; g.lineWidth = 6; g.stroke(); ell(g, 78, 22, 10, 6, '#c3121c'); }
  else ell(g, 78, 28, 12, 12, SKIN);
  if (!lostHead) hoffHead(g, 0, -110, 40, { mood: s.hurt > 0 ? 'shock' : 'grin', hat: 'pirate' });
  else { rect(g, -14, -84, 28, 16, SKIN, 4); ell(g, 0, -86, 16, 6, '#c3121c'); }
  g.restore();
  if (lostHead) {   // the head, rolling across the stage
    const hx = x + 60 + s.dead * 150, hy = 560;
    hoffHead(g, Math.min(hx, 740), hy, 32, { mood: 'dead', hat: 'pirate', tilt: s.dead * 5 });
  }
}
