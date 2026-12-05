// Screens, controls, the game loop, saving and sharing.
import { KEY, W, H, cleanSave, medalFor, qualifies, record, allGold, MEDAL_ICON, rng } from './core.js';
import { SIGN, AWARD, LINES, HOFF_FAIL, CAMEOS, SHARE, pick } from './content.js';
import { hoffHead, text, rect, ell } from './art.js';
import { sfx, music, unlock, setSound, setWobble } from './audio.js';
import burger from './games/burger.js';
import car from './games/car.js';
import beach from './games/beach.js';
import wall from './games/wall.js';
import cross from './games/cross.js';
import walk from './games/walk.js';

export const GAMES = [burger, car, beach, wall, cross, walk];
const DT = 1 / 60;
const $ = id => document.getElementById(id);
const cv = $('c'), g = cv.getContext('2d');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

let save; try { save = cleanSave(JSON.parse(localStorage.getItem(KEY))); } catch { save = cleanSave(); }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode: play on without saving */ } };
setSound(save.sound);

let mode = 'title', game = null, s = null, acc = 0, last = 0, sayT = 0, nextSay = 4, failShown = false, scale = 1, ox = 0, oy = 0, dpr = 1;
// The part of the world on screen. Games are laid out in an 800 x 800 square; the view stretches past it to fill the screen.
let view = { x: 0, y: 0, w: W, h: H, top: 20 };
const inp = { down: false, x: 400, y: 400, tap: false, kx: 0, ky: 0, hop: null };   // hop: up | down | left | right | fwd, for one step
const keys = new Set();

// ---------- screens ----------
function show(html, handlers = {}) {
  $('screen').classList.toggle('title', mode === 'title');
  $('screen').innerHTML = `<div class="card">${html}</div>`; $('screen').hidden = false; $('screen').scrollTop = 0;
  for (const [id, fn] of Object.entries(handlers)) { const el = $(id); if (el) el.onclick = () => { sfx('click'); fn(); }; }
}
function hide() { $('screen').hidden = true; }

function title() {
  mode = 'title'; $('hud').hidden = true; hideSay(); music('menu');
  show(`<h1>DON'T<br>HASSLE<br><span class="gold">THE HOFF</span></h1>
    <p><b>Six games from the life and work of David Hasselhoff.</b> Some of it even happened.</p>
    <button class="btn" id="go">Play</button><button class="btn alt" id="snd"></button>
    <p class="dim small">${esc(SIGN)}</p>`,
    { go: menu, snd: () => { save.sound = !save.sound; setSound(save.sound); store(); label(); } });
  const label = () => { $('snd').textContent = `Sound: ${save.sound ? 'on' : 'off'}`; }; label();
}

function menu() {
  mode = 'menu'; $('hud').hidden = true; hideSay(); music('menu');
  const gold = allGold(save, GAMES);
  const golds = GAMES.filter(x => save.medals[x.id] === 'Gold').length;
  show(`<h2>Pick a Hoff</h2>
    ${GAMES.map(x => {
      const best = save.tables[x.id]?.[0];
      return `<button class="game" id="g-${x.id}"><em>${save.medals[x.id] ? MEDAL_ICON[save.medals[x.id]] : '\u{1F576}️'}</em><b>${x.title}<small>${x.input}${best ? ` · Best ${best.score} (${esc(best.name)})` : ''}</small></b></button>`;
    }).join('')}
    ${gold ? '<button class="btn" id="award">\u{1F3C6} Your award</button>' : `<p class="dim">Golds: ${golds} of ${GAMES.length}. Gold in all of them and something happens.</p>`}
    <button class="btn alt" id="back">Back</button>`,
    { back: title, ...(gold ? { award } : {}), ...Object.fromEntries(GAMES.map(x => [`g-${x.id}`, () => brief(x)])) });
}

function table(x, mark = -1) {
  const rows = save.tables[x.id] ?? [];
  if (!rows.length) return '<p class="dim">No scores yet. Be the first.</p>';
  return `<table>${rows.map((r, i) => `<tr class="${i === mark ? 'me' : ''}"><td>${i + 1}. ${esc(r.name)}</td><td>${r.score}</td></tr>`).join('')}</table>`;
}

function brief(x) {
  mode = 'brief'; game = x;
  show(`<h2>${x.title}</h2><p>${x.how}</p><p class="dim">${x.keys}</p>
    <p class="medals">\u{1F949} ${x.medals[0]} &nbsp; \u{1F948} ${x.medals[1]} &nbsp; \u{1F947} ${x.medals[2]}</p>
    ${table(x)}
    <button class="btn" id="go">Go</button><button class="btn alt" id="back">Back</button>`,
    { go: () => start(x), back: menu });
}

function start(x) {
  unlock(); hide(); music(x.music ?? null);   // Wall of Sound has none: it plays its own beat
  game = x; s = x.create(rng((Date.now() ^ (Math.random() * 1e9)) >>> 0));
  mode = 'play'; failShown = false; acc = 0; sayT = 0; nextSay = 3 + Math.random() * 2;
  inp.down = false; inp.tap = false; inp.hop = null; $('hud').hidden = false; hideSay();
  showPads(x.pads);
}

// On-screen buttons for games that need several held at once (the walk). Each finger is tracked, so presses combine.
const held = new Map();
function showPads(pads) {
  held.clear(); const el = $('pads');
  if (!pads) { el.hidden = true; el.innerHTML = ''; return; }
  el.innerHTML = pads.map(([k, label, sub]) => `<button class="pad" data-k="${k}">${label}<small>${sub}</small></button>`).join('');
  el.hidden = false;
  for (const b of el.querySelectorAll('.pad')) {
    b.onpointerdown = e => {
      unlock(); held.set(e.pointerId, b.dataset.k); e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch { /* not a live pointer: the press still counts */ }
    };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = e => { held.delete(e.pointerId); };
  }
}
function padKeys() {
  const k = {};
  for (const c of 'qwop') k[c] = keys.has('Key' + c.toUpperCase());
  for (const c of held.values()) k[c] = true;
  for (const b of document.querySelectorAll('#pads .pad')) b.classList.toggle('on', !!k[b.dataset.k]);
  return k;
}

function fail() {
  failShown = true; mode = 'fail'; music(null); sfx('fail');
  const x = game, score = s.score, medal = medalFor(score, x.medals), q = qualifies(save.tables[x.id], score);
  const before = save.medals[x.id];
  const line = s.won ? pick(LINES[x.id].win) : pick([...LINES[x.id].fail, ...LINES[x.id].fail, ...HOFF_FAIL]);
  let recorded = false;
  const keep = () => {
    if (recorded) return; recorded = true;
    const name = q ? ($('name').value.trim() || 'Anon') : (save.name || 'Anon');
    if (q) save.name = name.slice(0, 12);
    const r = record(save, x, name, score); store(); return r;
  };
  const bragText = SHARE(x.title, score, medal);
  show(`<h2>${x.title}</h2><p class="quote">“${esc(line)}”</p>
    <p class="big">${score}</p>
    ${medal ? `<p class="gold">${MEDAL_ICON[medal]} ${medal}${before && before !== medal ? ` (your best: ${before})` : ''}</p>` : `<p class="dim">Bronze at ${x.medals[0]}.</p>`}
    ${q ? `<p><label>A high score. Your name:<br><input id="name" maxlength="12" autocomplete="off" value="${esc(save.name)}" placeholder="Name"></label></p>` : ''}
    <button class="btn" id="again">Play again</button>
    <button class="btn alt" id="share">Share score</button>
    <button class="btn alt" id="scores">High scores</button>
    <button class="btn alt" id="menu">Menu</button>`,
    {
      again: () => { keep(); start(x); },
      menu: () => { keep(); afterMenu(); },
      scores: () => { const r = keep(); scores(x, r?.place ?? -1); },
      share: () => share(bragText),
    });
  if (medal && (!before || medal !== before)) setTimeout(() => sfx('medal'), 900);
}
function afterMenu() { allGold(save, GAMES) && !save.awardSeen ? award() : menu(); }

function scores(x, mark) {
  show(`<h2>${x.title}</h2><p class="dim">High scores on this phone or computer.</p>${table(x, mark)}
    <button class="btn" id="again">Play again</button><button class="btn alt" id="menu">Menu</button>`,
    { again: () => start(x), menu: afterMenu });
}

async function share(t) {
  try {
    if (navigator.share) { await navigator.share({ text: `${t} ${location.href}` }); return; }
    await navigator.clipboard.writeText(`${t} ${location.href}`);
    $('share').textContent = 'Copied. Paste it in the group.';
  } catch (e) {
    if (e?.name === 'AbortError') return;
    $('share').textContent = 'Could not copy. Screenshot it instead.';
  }
}

function award() {
  mode = 'award'; save.awardSeen = true; store(); music('menu'); sfx('medal');
  show(`<div class="trophy">\u{1F3C6}</div><h2>${esc(AWARD.title)}</h2><p>${esc(AWARD.text)}</p><p class="gold">${esc(AWARD.from)}</p>
    <p class="dim small">${esc(SIGN)}</p><button class="btn" id="menu">Menu</button>`, { menu });
}

// ---------- speech ----------
function say(who, line, sec = 3) {
  const el = $('say');
  const name = who === 'hoff' ? 'The Hoff' : who ? CAMEOS[who]?.name ?? '' : '';
  el.innerHTML = `${name ? `<b>${esc(name)}:</b> ` : ''}${esc(line)}`; el.hidden = false; sayT = sec;
}
function hideSay() { $('say').hidden = true; sayT = 0; }
function chatter() {
  const L = LINES[game.id];
  if (Math.random() < 0.55) say('hoff', pick(L.play));
  else { const [who, line] = pick(L.cameo); say(who, line); }
}
function handle(ev) {
  for (const e of ev) {
    if (e.sfx) sfx(e.sfx, e);
    if (e.say) {
      const opts = LINES[game.id].cameo.filter(([w]) => w === e.say);
      if (opts.length && (sayT <= 0 || Math.random() < 0.5)) { const [w, l] = pick(opts); say(w, l); nextSay = 5 + Math.random() * 3; }
    }
    if (e.pop) say(game.id === 'car' ? 'beef' : null, e.pop, 1.4);
  }
}

// ---------- loop ----------
function frame(now) {
  const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
  resize();
  if (mode === 'play' || mode === 'fail') {
    acc += dt;
    while (acc >= DT) {
      inp.kx = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
      inp.ky = (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0);
      inp.keys = padKeys();
      s.view = view; game.step(s, DT, inp); inp.tap = false; inp.hop = null; acc -= DT;
      if (mode === 'play') handle(s.ev);
    }
    if (mode === 'play') {
      $('score').textContent = s.score;
      if (game.wobble) setWobble(game.wobble(s));
      if (sayT > 0 && (sayT -= dt) <= 0) hideSay();
      if ((nextSay -= dt) <= 0) { chatter(); nextSay = 5 + Math.random() * 4; }
      if (s.over && s.dead > 1.6 && !failShown) { hideSay(); $('hud').hidden = true; showPads(null); fail(); }
    }
    drawWorld(game.bg, () => game.draw(g, s, view));
  } else drawWorld('#150a2a', () => drawTitleScene(now / 1000));
  requestAnimationFrame(frame);
}

function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = innerWidth, h = innerHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  // Fit the part of the square each game needs (minW wide, all 800 tall), then show as much world around it as the screen has room for.
  const playing = (mode === 'play' || mode === 'fail') && game;
  const minW = playing ? game.minW ?? W : W, align = playing ? game.align ?? 'center' : 'top';
  const GH = playing ? game.H ?? H : H;   // a game can be laid out taller than the square
  const pad = playing ? game.padTop ?? 0 : 0;   // and ask for room above it for the score bar
  scale = Math.min(w / minW, h / (GH + pad));
  const vw = w / scale, vh = h / scale, ex = (vw - W) / 2;
  const ey = align === 'bottom' ? vh - GH : align === 'top' ? 0 : (vh - GH - pad) / 2 + pad;
  ox = ex * scale; oy = ey * scale;
  view = { x: -ex, y: -ey, w: vw, h: vh, top: -ey + 64 / scale };   // top: just below the score and Quit buttons
}
function drawWorld(bg, fn) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
  g.save(); fn(); g.restore();
}
function drawTitleScene(t) {
  rect(g, view.x, view.y, view.w, view.h, '#150a2a');
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + t * 0.15; g.beginPath(); g.moveTo(400, 420); g.arc(400, 420, 2400, a, a + 0.17); g.fillStyle = i % 2 ? '#2a1450' : '#3a1a6a'; g.fill(); }
  hoffHead(g, 400, (mode === 'title' ? 250 : 430) + Math.sin(t * 2) * 10, mode === 'title' ? 150 : 170, { mood: 'grin', tilt: Math.sin(t * 1.3) * 0.08 });
  for (let i = 0; i < 6; i++) { const a = t * 1.5 + i; ell(g, 400 + Math.cos(a) * 300, 420 + Math.sin(a * 1.3) * 260, 6, 6, '#ffd23f'); }
  if (mode === 'award') text(g, '\u{1F3C6}', 400, 140, 120);
}

// ---------- input ----------
function toWorld(e) { return { x: (e.clientX - ox) / scale, y: (e.clientY - oy) / scale }; }
cv.addEventListener('pointerdown', e => {
  unlock(); if (mode !== 'play') return;
  cv.setPointerCapture?.(e.pointerId);
  const p = toWorld(e); inp.down = true; inp.tap = true; inp.x = p.x; inp.y = p.y; e.preventDefault();
  swipe = { x: e.clientX, y: e.clientY, t: performance.now() };
});
cv.addEventListener('pointermove', e => { if (!inp.down) return; const p = toWorld(e); inp.x = p.x; inp.y = p.y; });
// A swipe (or a tap, which hops forward) is read when the finger lifts.
let swipe = null;
const up = e => {
  inp.down = false;
  if (!swipe || mode !== 'play' || e.type !== 'pointerup') { swipe = null; return; }
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y, far = Math.hypot(dx, dy) > 24;
  inp.hop = !far ? 'fwd' : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  swipe = null;
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
addEventListener('keydown', e => {
  if (e.target instanceof HTMLInputElement) return;
  if (mode === 'play') {
    if (e.code === 'Escape') { quit(); return; }
    if (['Space', 'Enter'].includes(e.code) && !e.repeat) { inp.tap = true; inp.hop = 'fwd'; e.preventDefault(); }
    const arrow = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' }[e.code];
    if (arrow && !e.repeat) inp.hop = arrow;
    if (e.code.startsWith('Arrow')) e.preventDefault();
    keys.add(e.code);
  }
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); inp.down = false; });
// Quitting goes straight back to the menu: no score, no medal.
function quit() { if (mode !== 'play') return; hideSay(); $('hud').hidden = true; showPads(null); menu(); }
$('quit').onclick = quit;

window.__hoff = { get state() { return s; }, view: () => ({ scale, ox, oy, ...view }), gold: () => { GAMES.forEach(x => { save.medals[x.id] = 'Gold'; }); store(); menu(); }, reset: () => { localStorage.removeItem(KEY); location.reload(); } };

title();
requestAnimationFrame(frame);
