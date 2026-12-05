// Why Did the Hoff Cross the Road? Hop from home to the pub and back. Every pint scrambles the controls a bit more.
import { VIEW, edges, clamp } from '../core.js';
import { ell, rect, line, text, hoffHead, cameoHead, chestHair, splat, stepParts, drawParts, SKIN } from '../art.js';
import { LINES, DRINKS, pick } from '../content.js';

// A grid of 8 columns by 13 rows, laid out taller than the usual square so phones show it big.
export const CW = 80, RH = 76, ROWS = 13, LEFT = 80, RIGHT = 720;
export const PUB = 0, HOME = 12;
export const X0 = LEFT + CW / 2, X1 = RIGHT - CW / 2;   // centres of the outside columns
const SPAN = [-560, 1360];                                // traffic wraps around this, well off any screen
const HOP = 0.12, LEG_TIME = 20, HIT = 26;

export const rowY = r => r * RH + RH / 2;

/** The lanes, top to bottom. kind: what drives or floats there. */
export const LANES = {
  2: { water: true, kind: 'lilo', dir: -1, speed: 70, len: 170, gap: 230 },
  3: { water: true, kind: 'pedalo', dir: 1, speed: 95, len: 130, gap: 210 },
  4: { water: true, kind: 'lilo', dir: -1, speed: 115, len: 210, gap: 250 },
  5: { water: true, kind: 'pedalo', dir: 1, speed: 60, len: 150, gap: 190 },
  7: { kind: 'van', dir: -1, speed: 230, len: 140, gap: 560 },
  8: { kind: 'scooter', dir: 1, speed: 65, len: 70, gap: 280 },
  9: { kind: 'bike', dir: -1, speed: 270, len: 60, gap: 420 },
  10: { kind: 'bus', dir: 1, speed: 95, len: 230, gap: 400 },
  11: { kind: 'car', dir: -1, speed: 145, len: 110, gap: 290 },
};

export const traffic = drinks => 1 + 0.07 * drinks + (drinks >= 5 ? 0.12 * (drinks - 4) : 0);

/** What a press means after this many pints. */
export function steer(dir, drinks, goingUp) {
  let d = dir === 'fwd' ? (goingUp ? 'up' : 'down') : dir;
  if (drinks >= 1 && (d === 'left' || d === 'right')) d = d === 'left' ? 'right' : 'left';
  if (drinks >= 4 && (d === 'up' || d === 'down')) d = d === 'up' ? 'down' : 'up';
  return d;
}

export default {
  id: 'cross', title: 'Why Did the Hoff Cross the Road?', input: 'Swipe',
  how: "Get the Hoff across the road and the canal to the pub, then back home, then back again. Every pint scrambles the controls a bit more: left and right swap, then worse. Andy's pouring.",
  keys: 'Phone: swipe to hop, tap to hop towards where you are going. Keyboard: arrow keys, Space to hop forward.',
  medals: [700, 2500, 5000],
  bg: '#3d7a3a', minW: 640, H: ROWS * RH, padTop: 120, align: 'center', music: 'shanty',
  wobble: s => Math.min(1, s.drinks * 0.18),

  create(rand) {
    const s = { rand, t: 0, score: 0, over: false, dead: 0, ev: [], parts: [], lives: 3, drinks: 0,
      x: X0 + CW * 3, row: HOME, up: true, best: HOME, hopT: 0, from: null, face: 'up',
      legT: LEG_TIME, respawn: 0, death: null, stumble: 3 + rand() * 2, blackT: 4, black: 0,
      jen: { x: 300, dir: 1 }, lanes: {}, msg: '', msgT: 0, trips: 0 };
    for (const [r, L] of Object.entries(LANES)) {
      const objs = [];
      for (let x = SPAN[0] + rand() * L.gap; x < SPAN[1]; x += L.len + L.gap * (0.7 + rand() * 0.6)) objs.push({ x, kind: pickKind(L.kind, rand), c: Math.floor(rand() * 4) });
      s.lanes[r] = objs;
    }
    return s;
  },

  step(s, dt, inp) {
    s.ev.length = 0; stepParts(s.parts, dt);
    if (s.msgT > 0) s.msgT -= dt;
    if (s.over) { s.dead += dt; return; }
    s.t += dt;
    const k = traffic(s.drinks);
    // Traffic and floats.
    for (const [r, L] of Object.entries(LANES)) {
      for (const o of s.lanes[r]) {
        o.x += L.dir * L.speed * k * dt;
        if (L.dir > 0 && o.x > SPAN[1]) o.x -= SPAN[1] - SPAN[0];
        if (L.dir < 0 && o.x + L.len < SPAN[0]) o.x += SPAN[1] - SPAN[0];
      }
    }
    // Jen patrols the grass.
    s.jen.x += s.jen.dir * (70 + s.drinks * 10) * dt;
    if (s.jen.x < X0 || s.jen.x > X1) { s.jen.dir *= -1; s.jen.x = clamp(s.jen.x, X0, X1); }
    if (s.hopT > 0) s.hopT -= dt;
    if (s.black > 0) s.black -= dt;
    if (s.respawn > 0) { s.respawn -= dt; if (s.respawn <= 0) reset(s); return; }
    // Hops: from the player, or from his legs.
    let dir = inp.hop ? steer(inp.hop, s.drinks, s.up) : null;
    if (s.drinks >= 3 && (s.stumble -= dt) <= 0) { s.stumble = 2.2 + s.rand() * 2.2; dir = s.rand() < 0.5 ? 'left' : 'right'; s.ev.push({ sfx: 'thud' }); }
    if (s.drinks >= 5 && (s.blackT -= dt) <= 0) { s.blackT = 3 + s.rand() * 2.5; s.black = 0.55; }
    if (dir && s.hopT <= 0) hop(s, dir);
    // Riding a float.
    const L = LANES[s.row];
    if (L?.water && s.hopT <= 0) {
      const f = under(s, s.row);
      if (f) s.x += L.dir * L.speed * k * dt;
      if (!f || s.x < LEFT || s.x > RIGHT) return die(s, 'drown');
    }
    // Being hit.
    if (L && !L.water && hitBy(s, s.row)) return die(s, 'splat');
    if (s.row === 6 && Math.abs(s.jen.x - s.x) < 44) return die(s, 'hug');
    if ((s.legT -= dt) <= 0) return die(s, 'late');
  },

  draw(g, s, v = VIEW) {
    const { L: hl, R: hr, T } = edges(v), H = ROWS * RH;
    g.save();
    if (s.drinks >= 2 && !s.over) {   // the world sways
      const a = Math.sin(s.t * 1.3) * 0.012 * Math.min(4, s.drinks - 1);
      g.translate(400, H / 2); g.rotate(a); g.translate(-400 + Math.sin(s.t * 0.9) * 6 * s.drinks, -H / 2);
    }
    // Above the pub: its roof and the night. Below home: the house.
    rect(g, v.x - 40, v.y - 40, v.w + 80, -v.y + 40, '#1b1530');
    rect(g, v.x - 40, H, v.w + 80, v.y + v.h - H + 40, '#2c2a36');
    // Rows.
    for (let r = 0; r < ROWS; r++) {
      const y = r * RH, L = LANES[r];
      const c = r === PUB ? '#5a3320' : r === 1 || r === HOME ? '#a7a39b' : r === 6 ? '#4f9a3f' : L?.water ? '#2f6f9a' : r === 9 ? '#8a3a3a' : '#3a3a40';
      rect(g, v.x - 40, y, v.w + 80, RH + 1, c);
      if (r === 1 || r === HOME) for (let x = Math.floor(v.x / 80) * 80; x < v.x + v.w; x += 80) line(g, [x, y, x, y + RH], '#8f8b84', 2);
      if (L?.water) for (let x = Math.floor(v.x / 120) * 120; x < v.x + v.w; x += 120) line(g, [x + ((s.t * 30 * L.dir) % 120), y + RH / 2, x + 30 + ((s.t * 30 * L.dir) % 120), y + RH / 2 - 5], '#ffffff44', 3);
      if (r >= 8 && r <= 11) for (let x = Math.floor(v.x / 90) * 90; x < v.x + v.w; x += 90) rect(g, x, y - 3, 46, 6, '#ddd');
      if (r === 9) text(g, 'CYCLE LANE', 400, y + RH / 2, 18, '#ffffff55');
    }
    // The play area's edges: hedges at the sides (can't hop past them).
    rect(g, v.x - 40, RH, LEFT - v.x + 40, H - 2 * RH, '#0004'); rect(g, RIGHT, RH, v.x + v.w - RIGHT + 40, H - 2 * RH, '#0004');
    drawPub(g, v, s); drawHome(g, v);
    // Floats, then traffic (with drunk ghosts), then Jen, then the Hoff.
    for (const [r, L] of Object.entries(LANES)) for (const o of s.lanes[r]) drawThing(g, L, o, rowY(+r), s.t);
    if (s.drinks >= 2) { g.globalAlpha = 0.28; for (const [r, L] of Object.entries(LANES)) if (!L.water) for (const o of s.lanes[r]) drawThing(g, L, { ...o, x: o.x + 70 + Math.sin(s.t * 2) * 20 }, rowY(+r), s.t); g.globalAlpha = 1; }
    cameoHead(g, 'jen', s.jen.x, rowY(6) - 6, 22, { mood: 'shout' });
    if (!s.death) drawHoff(g, s);
    else if (s.death === 'drown') for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(s.x, rowY(s.row), 12 + i * 14 + (1 - s.respawn) * 30, 0, Math.PI * 2); g.strokeStyle = '#ffffffaa'; g.lineWidth = 3; g.stroke(); }
    else if (s.death === 'splat') { ell(g, s.x, rowY(s.row), 44, 22, '#9a0f18'); hoffHead(g, s.x, rowY(s.row), 20, { mood: 'dead', tilt: 1.4 }); }
    else { hoffHead(g, s.x, rowY(s.row) + 10, 22, { mood: 'dead', tilt: 1.57 }); text(g, 'z z z', s.x + 40, rowY(s.row) - 20, 20); }
    drawParts(g, s.parts);
    g.restore();
    if (s.black > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(1, s.black * 4)})`; g.fillRect(v.x - 40, v.y - 40, v.w + 80, v.h + 80); }
    // HUD.
    rect(g, hl, T, 200, 22, '#000a', 11); rect(g, hl + 3, T + 3, 194 * Math.max(0, s.legT / LEG_TIME), 16, s.legT < 6 ? '#d8342b' : '#ffd23f', 8);
    text(g, s.up ? 'TO THE PUB' : 'GET HOME', hl + 100, T + 12, 13);
    for (let i = 0; i < 3; i++) hoffHead(g, hr - 20 - i * 40, T + 14, 13, { mood: i < s.lives ? 'grin' : 'dead' });
    text(g, `Pints: ${s.drinks}`, hl, T + 46, 22, '#ffd23f', 'left');
    if (s.msgT > 0) { rect(g, 110, rowY(6) - 34, 580, 68, '#000c', 16); text(g, s.msg, 400, rowY(6), s.msg.length > 34 ? 21 : 26, '#ffd23f'); }
  },
};

function pickKind(kind, rand) {
  if (kind !== 'car') return kind;
  const r = rand();
  return r < 0.2 ? 'chris' : r < 0.32 ? 'beef' : 'car';
}

function hop(s, dir) {
  const nx = s.x + (dir === 'left' ? -CW : dir === 'right' ? CW : 0);
  const nr = s.row + (dir === 'up' ? -1 : dir === 'down' ? 1 : 0);
  if (nr < PUB || nr > HOME || nx < X0 - 1 || nx > X1 + 1) return;
  s.hopT = HOP; s.face = dir; s.row = nr;
  // Snap to a column when landing on solid ground; floats carry him between columns.
  s.x = LANES[nr]?.water ? nx : X0 + Math.round((nx - X0) / CW) * CW;
  s.ev.push({ sfx: 'step' });
  const goal = s.up ? PUB : HOME;
  if (s.up ? nr < s.best : nr > s.best) { s.best = nr; s.score += 10 * (1 + s.drinks); }
  if (nr === goal) arrive(s);
}

function arrive(s) {
  if (s.up) {
    s.drinks++; s.score += 300 * s.drinks; s.up = false; s.best = PUB;
    s.msg = DRINKS[Math.min(DRINKS.length - 1, s.drinks - 1)]; s.msgT = 2.6;
    s.ev.push({ sfx: 'burp', say: 'andy' });
  } else {
    s.trips++; s.score += 300 * (1 + s.drinks); s.up = true; s.best = HOME;
    s.msg = 'Home! Right. Back to the pub.'; s.msgT = 1.6;
    s.ev.push({ sfx: 'rescue' });
  }
  s.legT = LEG_TIME;
}

function under(s, r) {
  const L = LANES[r];
  return s.lanes[r].find(o => s.x > o.x + 8 && s.x < o.x + L.len - 8);
}
function hitBy(s, r) {
  const L = LANES[r];
  return s.lanes[r].some(o => s.x + HIT > o.x + 6 && s.x - HIT < o.x + L.len - 6);
}

function die(s, how) {
  s.lives--; s.death = how; s.respawn = 1.1;
  const words = { splat: LINES.cross.splat, drown: LINES.cross.drown, hug: LINES.cross.hug, late: LINES.cross.late }[how];
  s.msg = pick(words, s.rand); s.msgT = 1.1;
  if (how === 'splat') splat(s.parts, s.x, rowY(s.row), s.rand, 34, 380);
  if (how === 'drown') splat(s.parts, s.x, rowY(s.row), s.rand, 18, 260, ['#bfe6ff', '#ffffff', '#7fc4ef']);
  s.ev.push({ sfx: how === 'drown' ? 'thud' : how === 'hug' ? 'shout' : 'splat', say: how === 'hug' ? 'jen' : null });
  if (s.lives <= 0) { s.over = true; s.ev.push({ sfx: 'crash' }); }
}

function reset(s) {
  s.death = null; s.row = s.up ? HOME : PUB; s.best = s.row; s.x = X0 + CW * 3; s.legT = LEG_TIME; s.hopT = 0;
}

function drawThing(g, L, o, y, t) {
  const x = o.x, w = L.len, d = L.dir;
  switch (o.kind) {
    case 'lilo': rect(g, x, y - 20, w, 40, '#d8342b', 20); rect(g, x + 14, y - 6, w - 28, 12, '#f2f2f2', 6); break;
    case 'pedalo':
      rect(g, x, y - 26, w, 52, '#f4f1e8', 18); rect(g, x + 18, y - 16, w - 36, 32, '#4ab8f0', 10);
      ell(g, d > 0 ? x + w - 8 : x + 8, y, 14, 18, '#f4f1e8'); break;
    case 'van':
      rect(g, x, y - 28, w, 56, '#f4f1e8', 10); rect(g, x, y - 28, w, 12, '#c8302a', 6);
      text(g, "NICK'S", x + w / 2, y + 8, 16, '#c8302a');
      cameoHead(g, 'nick', d < 0 ? x + 18 : x + w - 18, y - 4, 14, { tag: false }); break;
    case 'scooter':
      rect(g, x, y - 16, w, 32, '#3a8fd6', 10); cameoHead(g, 'tim', x + w / 2, y - 6, 16, { tag: false }); break;
    case 'bike':
      ell(g, x + 10, y + 12, 10, 10, '#222'); ell(g, x + w - 10, y + 12, 10, 10, '#222');
      rect(g, x + 6, y - 22, w - 12, 26, '#f2d22a', 8); ell(g, x + w / 2, y - 26, 10, 10, '#e9c39f'); break;
    case 'bus':
      rect(g, x, y - 32, w, 64, '#c8202a', 12); for (let i = 0; i < 5; i++) rect(g, x + 14 + i * 42, y - 22, 30, 18, '#bfe2ff', 4);
      text(g, 'HOFF TOURS', x + w / 2, y + 16, 16, '#ffd23f'); break;
    case 'chris':
      rect(g, x, y - 24, w, 48, '#ffffff', 14); rect(g, x + w / 2 - 5, y - 24, 10, 48, '#d22'); rect(g, x, y - 5, w, 10, '#d22');
      cameoHead(g, 'chris', x + w / 2, y - 30, 14, { tag: false, mood: 'shout' }); break;
    case 'beef': {
      rect(g, x, y - 24, w, 48, '#151518', 14); rect(g, x + 10, y - 16, w - 20, 14, '#3a4a6a', 5);
      const sx = (d < 0 ? x + 6 : x + w - 12);
      g.shadowColor = '#f22'; g.shadowBlur = 10; rect(g, sx, y - 14 + Math.sin(t * 6) * 10, 6, 10, '#ff2a2a', 2); g.shadowBlur = 0;
      text(g, 'B.E.E.F.', x + w / 2, y + 12, 12, '#ffd23f'); break;
    }
    default: rect(g, x, y - 24, w, 48, ['#3a7ad8', '#e8c43a', '#7a4ad8', '#2fa84a'][o.c ?? 0], 14); rect(g, x + 14, y - 16, w - 28, 14, '#223a', 5);
  }
}

function drawHoff(g, s) {
  const hopK = s.hopT > 0 ? Math.sin((1 - s.hopT / HOP) * Math.PI) : 0, y = rowY(s.row) - hopK * 18;
  ell(g, s.x, rowY(s.row) + 26, 22, 7, '#0005');
  rect(g, s.x - 14, y + 6, 12, 22, '#1b2a4a', 5); rect(g, s.x + 2, y + 6, 12, 22, '#1b2a4a', 5);
  rect(g, s.x - 18, y - 18, 36, 30, '#f4f1e8', 10); chestHair(g, s.x - 10, y - 16, 20, 12);
  line(g, [s.x - 18, y - 12, s.x - 30, y + 4 + hopK * -10], SKIN, 8); line(g, [s.x + 18, y - 12, s.x + 30, y + 4 + hopK * -10], SKIN, 8);
  if (s.drinks > 0) rect(g, s.x + 26, y - 8, 10, 14, '#e8b84a', 3);   // a pint in hand
  hoffHead(g, s.x, y - 34, 20, { mood: s.drinks >= 2 ? 'drunk' : 'grin', tilt: s.drinks ? Math.sin(s.t * 3) * 0.1 * Math.min(3, s.drinks) : 0 });
}

function drawPub(g, v, s) {
  // The Hoff's Head: the pub front fills the top row (its door is the goal), with the upstairs above it on tall screens.
  rect(g, v.x - 40, v.y - 40, v.w + 80, RH - v.y + 40, '#3a2316');
  for (let x = Math.floor(v.x / 160) * 160; x < v.x + v.w; x += 160) rect(g, x + 40, -120, 80, 70, '#f2c96a55', 6);
  rect(g, LEFT + 10, 4, RIGHT - LEFT - 20, 22, '#14301c', 6);
  text(g, "THE HOFF'S HEAD", 400, 15, 18, '#ffd23f');
  for (const wx of [LEFT + 20, RIGHT - 170]) { rect(g, wx, 30, 150, 40, '#f2c96a', 6); rect(g, wx + 73, 30, 4, 40, '#5a2a1a'); }
  rect(g, 350, 28, 100, RH - 28, '#2a160c', 6);
  cameoHead(g, 'andy', LEFT + 60, 50, 15, { tag: false, mood: s.msgT > 0 && !s.up ? 'shout' : 'smile' });
}

function drawHome(g, v) {
  const y = ROWS * RH;
  rect(g, v.x - 40, y, v.w + 80, v.y + v.h - y + 40, '#6a6f7a');
  for (let x = Math.floor(v.x / 160) * 160; x < v.x + v.w; x += 160) { rect(g, x + 10, y + 18, 140, 260, '#8a5a4a'); rect(g, x + 50, y + 60, 60, 90, '#cfe8ff', 4); }
  rect(g, 360, y + 10, 80, 120, '#b01e2e', 6); text(g, 'HOFF HQ', 400, y + 150, 20, '#fff');
}
