// Drunk Burger: drag the Hoff's wobbly hand to his lolling mouth and hold it there to bite.
import { clamp, VIEW, edges } from '../core.js';
import { hoffHead, cameoHead, cameoBody, ell, rect, line, text, meter, chestHair, splat, stepParts, drawParts, SKIN } from '../art.js';

const SHOULDER = { x: 520, y: 430 }, NECK = { x: 400, y: 380 }, REACH = 400;
const BITE_R = 58, BITE_TIME = 0.45, BITES_PER_BURGER = 4;
const REST = { x: 640, y: 640 };

export default {
  id: 'burger', title: 'Drunk Burger', input: 'Drag',
  how: 'The Hoff is on the floor and he is hungry. Drag his hand to his mouth and hold it there to take a bite. Bites keep him awake. Every burger makes him drunker.',
  keys: 'Mouse or finger: drag. Keyboard: arrow keys.',
  medals: [1500, 3000, 4500],
  bg: '#6b4b3a', minW: 800, align: 'center', music: 'waltz',
  wobble(s) { return Math.min(1, (this.drunk(s) - 1) * 0.45); },

  create(rand) {
    const ph = Array.from({ length: 8 }, () => rand() * 6.28);
    return { rand, ph, t: 0, score: 0, over: false, dead: 0, ev: [], parts: [],
      hand: { ...REST }, target: { ...REST }, mouth: { ...NECK }, head: { ...NECK }, tilt: 0,
      awake: 1, bite: 0, bites: 0, left: BITES_PER_BURGER, burgers: 0, throwT: 0, flop: 0, chewT: 0 };
  },

  drunk: s => 1 + s.burgers * 0.32 + s.t / 70,

  step(s, dt, inp) {
    s.ev.length = 0; stepParts(s.parts, dt);
    if (s.over) { s.dead += dt; return; }
    s.t += dt;
    const d = this.drunk(s), ph = s.ph, t = s.t;
    // The head lolls and the body slides about on the lino.
    const amp = Math.min(1.8, 0.45 + d * 0.3);
    s.clock = (s.clock ?? 0) + dt * Math.min(2.6, 0.7 + d * 0.45);   // his own, speeding-up time
    const T = s.clock;
    s.tilt = amp * 0.5 * (Math.sin(T * 0.8 + ph[0]) + 0.6 * Math.sin(T * 1.7 + ph[1]));
    const nx = NECK.x + amp * 80 * Math.sin(T * 0.55 + ph[2]) + amp * 30 * Math.sin(T * 1.5 + ph[3]);
    const ny = NECK.y + amp * 45 * Math.sin(T * 0.7 + ph[4]);
    const rot = (dx, dy) => ({ x: nx + dx * Math.cos(s.tilt) - dy * Math.sin(s.tilt), y: ny + dx * Math.sin(s.tilt) + dy * Math.cos(s.tilt) });
    s.head = rot(0, -78); s.mouth = rot(0, -40); s.neck = { x: nx, y: ny };
    // Where the player wants the hand.
    if (inp.down) s.target = { x: inp.x, y: inp.y };
    if (inp.kx || inp.ky) { s.target.x += inp.kx * 520 * dt; s.target.y += inp.ky * 520 * dt; }
    const v = s.view ?? VIEW;
    s.target.x = clamp(s.target.x, Math.max(40, v.x + 20), Math.min(760, v.x + v.w - 20)); s.target.y = clamp(s.target.y, Math.max(-200, v.y + 20), 960);
    // The hand lags behind and wobbles, worse the drunker he is. After a bite the arm flops away.
    const wob = 16 * d, f = 1 + d * 0.25;
    const want = { x: s.target.x + wob * (Math.sin(t * 2.1 * f + ph[5]) + 0.5 * Math.sin(t * 5.3 + ph[6])),
                   y: s.target.y + wob * (Math.cos(t * 1.7 * f + ph[7]) + 0.5 * Math.sin(t * 4.1 + ph[0])) };
    const follow = Math.min(1, dt * 7 / Math.sqrt(d));
    if (s.flop > 0) { s.flop -= dt; s.hand.x += s.flopV.x * dt; s.hand.y += s.flopV.y * dt; }
    else { s.hand.x += (want.x - s.hand.x) * follow; s.hand.y += (want.y - s.hand.y) * follow; }
    // Keep the hand on the end of the arm.
    const ax = s.hand.x - SHOULDER.x, ay = s.hand.y - SHOULDER.y, al = Math.hypot(ax, ay);
    if (al > REACH) { s.hand.x = SHOULDER.x + ax / al * REACH; s.hand.y = SHOULDER.y + ay / al * REACH; }
    // Biting.
    if (s.throwT > 0) {
      s.throwT -= dt;
      if (s.throwT <= 0) { s.left = BITES_PER_BURGER; s.ev.push({ sfx: 'catch' }); }
    }
    const near = s.left > 0 && Math.hypot(s.hand.x - s.mouth.x, s.hand.y - s.mouth.y) < BITE_R;
    s.near = near;
    if (near) s.bite += dt / BITE_TIME; else s.bite = Math.max(0, s.bite - dt * 3);
    if (s.bite >= 1) {
      s.bite = 0; s.bites++; s.left--; s.score += 100; s.awake = Math.min(1, s.awake + 0.24); s.chewT = 0.5;
      s.ev.push({ sfx: 'chomp' });
      const a = s.rand() * 6.28, v = 420 + s.rand() * 260;
      s.flop = 0.35; s.flopV = { x: Math.cos(a) * v, y: Math.abs(Math.sin(a)) * v };
      if (s.left === 0) { s.burgers++; s.score += 250; s.throwT = 0.7; s.ev.push({ sfx: 'burp', say: 'nick' }); }
    }
    if (s.chewT > 0) s.chewT -= dt;
    s.awake -= dt * 0.085 * (1 + t / 55);
    if (s.awake <= 0) {
      s.awake = 0; s.over = true; s.ev.push({ sfx: 'splat' });
      splat(s.parts, s.head.x, s.head.y, s.rand, 30, 300, ['#d8261c', '#f2c12e', '#d8261c', '#6a3a1c']);
    }
  },

  draw(g, s, v = VIEW) {
    const { L, T } = edges(v);
    // Lino floor.
    for (let y = Math.floor(v.y / 80) * 80; y < v.y + v.h; y += 80) for (let x = Math.floor(v.x / 80) * 80; x < v.x + v.w; x += 80) rect(g, x, y, 80, 80, (x + y) % 160 ? '#d9c8a5' : '#b9a47e');
    // Rubbish: bottles and wrappers.
    for (const [x, y, a] of [[110, 520, 0.5], [170, 600, -1.1], [690, 300, 2], [90, 210, 1.3], [300, 720, 0.2]]) {
      g.save(); g.translate(x, y); g.rotate(a); rect(g, -10, -34, 20, 52, '#2f7a3a', 6); rect(g, -5, -48, 10, 16, '#2f7a3a', 3); rect(g, -10, -14, 20, 16, '#e9dca6'); g.restore();
    }
    ell(g, 250, 640, 48, 30, '#f2c12e55');   // something spilled
    // Nick's burger van window, top right.
    rect(g, 560, 10, 230, 150, '#e8e1d0', 12); rect(g, 572, 22, 206, 18, '#c8302a', 4);
    text(g, "NICK'S BURGERS", 675, 31, 15);
    rect(g, 580, 48, 190, 102, '#2d2a28', 6);
    cameoHead(g, 'nick', 675, 95, 30, { tag: true, mood: s.throwT > 0 ? 'shout' : 'smile' });
    // Chris wanders past and judges.
    const cp = (s.t % 26) / 26;
    if (cp > 0.55 && cp < 0.85 && !s.over) {
      const cx = -60 + (cp - 0.55) / 0.3 * 920;
      cameoBody(g, 'chris', cx, 120, 28); cameoHead(g, 'chris', cx, 120, 28, { mood: 'grump' });
    }
    const n = s.neck ?? NECK;
    // Body lying on its back, legs off the bottom.
    rect(g, n.x - 90, n.y - 4, 180, 294, '#f4f1e8', 50);   // vest
    chestHair(g, n.x - 70, n.y + 5, 140, 40);
    rect(g, n.x - 85, n.y + 270, 80, 260, '#3b5b8f', 30); rect(g, n.x + 5, n.y + 270, 80, 260, '#3b5b8f', 30);
    ell(g, n.x - 30, n.y + 150, 26, 18, '#c8a03c99'); ell(g, n.x + 40, n.y + 200, 18, 12, '#b33a2a88');   // stains
    // Left arm flopped out.
    line(g, [n.x - 80, n.y + 50, n.x - 190, n.y + 140, n.x - 250, n.y + 250], SKIN, 34);
    ell(g, n.x - 255, n.y + 262, 22, 20, SKIN);
    // Head.
    const mood = s.over ? 'dead' : s.near || s.chewT > 0 ? 'shock' : 'drunk';
    hoffHead(g, s.head.x, s.head.y, 62, { mood, tilt: s.tilt + Math.PI * 0, t: s.t });
    if (s.over) {   // face full of burger
      ell(g, s.mouth.x, s.mouth.y, 60, 26, '#c98a3c'); ell(g, s.mouth.x, s.mouth.y + 6, 62, 12, '#5a2f1a'); ell(g, s.mouth.x, s.mouth.y - 4, 58, 7, '#f2c12e');
      text(g, 'z z z', s.head.x + 90, s.head.y - 80 - 10 * Math.sin(s.dead * 3), 34);
    }
    // Right arm: shoulder, elbow bent out, hand.
    const h = s.hand, mx = (SHOULDER.x + h.x) / 2, my = (SHOULDER.y + h.y) / 2;
    const dx = h.x - SHOULDER.x, dy = h.y - SHOULDER.y, l = Math.hypot(dx, dy) || 1, bend = Math.sqrt(Math.max(0, REACH * REACH / 4 - l * l / 4)) * 0.6;
    const ex = mx + (-dy / l) * -bend, ey = my + (dx / l) * -bend;
    line(g, [n.x + 80, n.y + 50, ex, ey, h.x, h.y], SKIN, 36);
    chestHair(g, ex - 30, ey - 20, 60, 40);
    // The burger.
    if (s.left > 0) {
      const sz = 0.55 + 0.45 * s.left / BITES_PER_BURGER;
      g.save(); g.translate(h.x, h.y - 10); g.scale(sz, sz);
      ell(g, 0, 10, 52, 18, '#c98a3c'); ell(g, 0, 2, 56, 10, '#5a2f1a'); ell(g, 0, -4, 54, 7, '#f2c12e'); ell(g, 0, -6, 50, 6, '#4caf50');
      g.beginPath(); g.ellipse(0, -12, 50, 32, 0, Math.PI, 0); g.fillStyle = '#d99a48'; g.fill();
      for (let i = 0; i < 6; i++) ell(g, -30 + i * 12, -28 + (i % 2) * 6, 3, 2, '#f8edc8');
      g.restore();
    } else if (s.throwT > 0 && !s.over) {   // incoming from the van
      const k = 1 - s.throwT / 0.7, bx = 675 + (h.x - 675) * k, by = 120 + (h.y - 120) * k - Math.sin(k * Math.PI) * 160;
      ell(g, bx, by, 34, 22, '#d99a48');
    }
    ell(g, h.x, h.y + 18, 24, 20, SKIN);
    // Bite progress ring around the mouth.
    if (s.bite > 0 && !s.over) {
      g.beginPath(); g.arc(s.mouth.x, s.mouth.y, BITE_R, -Math.PI / 2, -Math.PI / 2 + s.bite * Math.PI * 2);
      g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.stroke();
    }
    drawParts(g, s.parts);
    meter(g, L, T, 300, 34, s.awake, s.awake < 0.3 ? 'NEARLY GONE' : 'AWAKE', s.awake < 0.3 ? '#d8342b' : '#37b86b');
    text(g, `Burgers: ${s.burgers}`, L + 6, T + 60, 22, '#fff', 'left');
  },
};
