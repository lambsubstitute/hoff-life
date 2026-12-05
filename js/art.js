// Shared drawing: the Hoff, the cameo heads, splats. Everything is drawn in code.
import { CAMEOS } from './content.js';

export const SKIN = '#e7b08a', HAIR = '#4b2c18', HAIR_HI = '#6e4428';
const TAU = Math.PI * 2;

export function ell(g, x, y, rx, ry, fill, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); g.fillStyle = fill; g.fill(); }
export function rect(g, x, y, w, h, fill, r = 0) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); }
export function line(g, pts, stroke, width = 4) {
  g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.strokeStyle = stroke; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.stroke();
}
export function text(g, s, x, y, size = 24, fill = '#fff', align = 'center', weight = 800) {
  g.font = `${weight} ${size}px "Avenir Next","Trebuchet MS",system-ui,sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
  g.lineWidth = Math.max(3, size / 6); g.strokeStyle = '#0008'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y);
}

/**
 * The Hoff's head, centred on (x, y), r = head half-height.
 * mood: grin | shock | dead | drunk | sing. hat: null | 'pirate'.
 */
export function hoffHead(g, x, y, r, { mood = 'grin', tilt = 0, hat = null, shades = mood !== 'dead', t = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(tilt);
  // The hair: a bouffant with its own postcode.
  if (!hat) {
    ell(g, 0, -r * 0.55, r * 1.15, r * 0.75, HAIR);
    ell(g, -r * 0.85, -r * 0.05, r * 0.35, r * 0.6, HAIR);
    ell(g, r * 0.85, -r * 0.05, r * 0.35, r * 0.6, HAIR);
    ell(g, -r * 0.3, -r * 0.95, r * 0.55, r * 0.3, HAIR_HI, -0.3);
  } else ell(g, 0, -r * 0.1, r * 1.05, r * 0.9, HAIR);
  // Neck, ears, face. The jaw is a square-ish oval.
  rect(g, -r * 0.3, r * 0.6, r * 0.6, r * 0.6, SKIN);
  ell(g, -r * 0.82, r * 0.05, r * 0.16, r * 0.22, SKIN);
  ell(g, r * 0.82, r * 0.05, r * 0.16, r * 0.22, SKIN);
  g.beginPath(); g.roundRect(-r * 0.78, -r * 0.6, r * 1.56, r * 1.55, [r * 0.5, r * 0.5, r * 0.7, r * 0.7]); g.fillStyle = SKIN; g.fill();
  if (!hat) ell(g, -r * 0.1, -r * 0.62, r * 0.75, r * 0.22, HAIR, -0.1);   // fringe
  // Brows and eyes.
  if (shades) {
    rect(g, -r * 0.72, -r * 0.2, r * 0.66, r * 0.4, '#111', r * 0.15);
    rect(g, r * 0.06, -r * 0.2, r * 0.66, r * 0.4, '#111', r * 0.15);
    rect(g, -r * 0.1, -r * 0.14, r * 0.2, r * 0.07, '#111');
    line(g, [-r * 0.6, -r * 0.1, -r * 0.42, -r * 0.1], '#ffffffaa', r * 0.06);
    line(g, [r * 0.18, -r * 0.1, r * 0.36, -r * 0.1], '#ffffffaa', r * 0.06);
  } else if (mood === 'dead') {
    for (const sx of [-0.38, 0.38]) {
      line(g, [r * (sx - 0.14), -r * 0.12, r * (sx + 0.14), r * 0.1], '#222', r * 0.08);
      line(g, [r * (sx + 0.14), -r * 0.12, r * (sx - 0.14), r * 0.1], '#222', r * 0.08);
    }
  }
  line(g, [-r * 0.66, -r * 0.32, -r * 0.12, -r * 0.3], HAIR, r * 0.1);
  line(g, [r * 0.12, -r * 0.3, r * 0.66, -r * 0.32], HAIR, r * 0.1);
  // Nose and cheeks.
  line(g, [0, -r * 0.05, -r * 0.08, r * 0.3, r * 0.06, r * 0.32], '#b97c5a', r * 0.06);
  if (mood === 'drunk') { ell(g, -r * 0.5, r * 0.35, r * 0.18, r * 0.1, '#e0645a88'); ell(g, r * 0.5, r * 0.35, r * 0.18, r * 0.1, '#e0645a88'); }
  // Mouth.
  if (mood === 'grin' || mood === 'drunk') {
    g.beginPath(); g.moveTo(-r * 0.38, r * 0.48); g.quadraticCurveTo(0, r * (mood === 'drunk' ? 0.62 : 0.8), r * 0.38, r * 0.48); g.closePath();
    g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#7a3b2a'; g.lineWidth = r * 0.05; g.stroke();
  } else if (mood === 'shock' || mood === 'sing') {
    const o = mood === 'sing' ? 0.18 + 0.1 * Math.abs(Math.sin(t * 9)) : 0.22;
    ell(g, 0, r * 0.58, r * 0.2, r * o, '#5a1d16');
  } else if (mood === 'dead') {
    line(g, [-r * 0.3, r * 0.55, r * 0.3, r * 0.55], '#7a3b2a', r * 0.06);
    ell(g, r * 0.12, r * 0.68, r * 0.12, r * 0.16, '#e26a7a');
  }
  line(g, [0, r * 0.82, 0, r * 0.9], '#b97c5a', r * 0.04);   // chin dimple
  if (hat === 'pirate') {
    g.beginPath(); g.moveTo(-r * 1.4, -r * 0.45); g.quadraticCurveTo(0, -r * 1.9, r * 1.4, -r * 0.45);
    g.quadraticCurveTo(0, -r * 0.75, -r * 1.4, -r * 0.45); g.fillStyle = '#1b1b1b'; g.fill();
    ell(g, 0, -r * 0.95, r * 0.18, r * 0.16, '#f2f2f2');
    line(g, [-r * 0.15, -r * 0.78, r * 0.15, -r * 0.65], '#f2f2f2', r * 0.06);
    line(g, [r * 0.15, -r * 0.78, -r * 0.15, -r * 0.65], '#f2f2f2', r * 0.06);
  }
  g.restore();
}

/** Chest hair: a rug of squiggles over (x, y, w, h). */
export function chestHair(g, x, y, w, h) {
  g.strokeStyle = HAIR; g.lineWidth = Math.max(1.5, w / 50); g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const px = x + ((i * 37) % 100) / 100 * w, py = y + ((i * 53) % 100) / 100 * h;
    g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + w * 0.04, py + h * 0.04, px, py + h * 0.08); g.stroke();
  }
}

/** A cameo's head with a name tag. key is a CAMEOS key. */
export function cameoHead(g, key, x, y, r, { mood = 'smile', tag = true, tilt = 0 } = {}) {
  const c = CAMEOS[key]; if (!c) return;
  g.save(); g.translate(x, y); g.rotate(tilt);
  if (c.style === 'long') ell(g, 0, r * 0.2, r * 1.05, r * 1.15, c.hair);
  ell(g, 0, 0, r * 0.82, r, c.skin);
  if (c.style === 'short' || c.style === 'beard') ell(g, 0, -r * 0.7, r * 0.82, r * 0.38, c.hair);
  if (c.style === 'messy') for (let i = -3; i <= 3; i++) ell(g, i * r * 0.22, -r * 0.78, r * 0.2, r * 0.3, c.hair, i * 0.3);
  if (c.style === 'long') ell(g, 0, -r * 0.72, r * 0.85, r * 0.36, c.hair);
  if (c.style === 'beard') { g.beginPath(); g.ellipse(0, r * 0.35, r * 0.8, r * 0.65, 0, 0, Math.PI); g.fillStyle = c.hair; g.fill(); }
  if (c.extra === 'cap') { ell(g, 0, -r * 0.6, r * 0.85, r * 0.45, '#c8302a'); rect(g, 0, -r * 0.55, r * 1.1, r * 0.18, '#a0221d', r * 0.08); }
  // Eyes and mouth.
  const ey = -r * 0.1;
  if (mood === 'dead') {
    for (const sx of [-0.32, 0.32]) { line(g, [r * (sx - 0.1), ey - r * 0.1, r * (sx + 0.1), ey + r * 0.1], '#222', r * 0.08); line(g, [r * (sx + 0.1), ey - r * 0.1, r * (sx - 0.1), ey + r * 0.1], '#222', r * 0.08); }
  } else { ell(g, -r * 0.32, ey, r * 0.09, r * 0.12, '#222'); ell(g, r * 0.32, ey, r * 0.09, r * 0.12, '#222'); }
  if (c.extra === 'glasses') {
    g.strokeStyle = '#222'; g.lineWidth = r * 0.07;
    g.strokeRect(-r * 0.55, ey - r * 0.16, r * 0.42, r * 0.32); g.strokeRect(r * 0.13, ey - r * 0.16, r * 0.42, r * 0.32);
  }
  if (mood === 'shout' || mood === 'scared') ell(g, 0, r * 0.45, r * 0.22, r * 0.25, '#5a1d16');
  else if (mood === 'grump') line(g, [-r * 0.28, r * 0.5, 0, r * 0.4, r * 0.28, r * 0.5], '#5a1d16', r * 0.08);
  else if (mood !== 'dead') { g.beginPath(); g.arc(0, r * 0.3, r * 0.3, 0.2, Math.PI - 0.2); g.strokeStyle = '#5a1d16'; g.lineWidth = r * 0.08; g.stroke(); }
  if (mood === 'grump') { line(g, [-r * 0.5, ey - r * 0.3, -r * 0.15, ey - r * 0.18], '#222', r * 0.08); line(g, [r * 0.5, ey - r * 0.3, r * 0.15, ey - r * 0.18], '#222', r * 0.08); }
  g.restore();
  if (tag) {
    g.font = `800 ${Math.max(12, r * 0.55)}px "Avenir Next",system-ui,sans-serif`;
    const w = g.measureText(c.name).width + r * 0.5;
    rect(g, x - w / 2, y + r * 1.1, w, r * 0.75, '#000a', r * 0.2);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.name, x, y + r * 1.48);
  }
}

/** A little body under a cameo head: shirt-coloured torso. */
export function cameoBody(g, key, x, y, r) {
  const c = CAMEOS[key]; if (!c) return;
  rect(g, x - r * 0.9, y + r * 0.8, r * 1.8, r * 2, c.shirt, r * 0.6);
  if (c.extra === 'flag') {   // Chris: a little St George's cross badge
    rect(g, x + r * 0.15, y + r * 1.2, r * 0.55, r * 0.4, '#fff'); rect(g, x + r * 0.37, y + r * 1.2, r * 0.11, r * 0.4, '#d22');
    rect(g, x + r * 0.15, y + r * 1.35, r * 0.55, r * 0.1, '#d22');
  }
}

/** Blood and bits. Particles live in a game's state; this moves and draws them. */
export function splat(list, x, y, rand, n = 24, power = 360, colors = ['#c3121c', '#8e0a12', '#e8343e']) {
  for (let i = 0; i < n; i++) {
    const a = rand() * TAU, v = power * (0.3 + rand());
    list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.4, r: 3 + rand() * 8, life: 1.2 + rand(), c: colors[i % colors.length] });
  }
}
export function stepParts(list, dt, gravity = 900) {
  for (const p of list) { p.vy += gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
  for (let i = list.length - 1; i >= 0; i--) if (list[i].life <= 0) list.splice(i, 1);
}
export function drawParts(g, list) {
  for (const p of list) { g.globalAlpha = Math.min(1, p.life); ell(g, p.x, p.y, p.r, p.r, p.c); }
  g.globalAlpha = 1;
}

/** A meter bar in the world, 0..1. */
export function meter(g, x, y, w, h, v, label, color = '#37b86b') {
  rect(g, x, y, w, h, '#000a', h / 2);
  if (v > 0) rect(g, x + 3, y + 3, Math.max(h - 6, (w - 6) * Math.min(1, v)), h - 6, color, (h - 6) / 2);
  text(g, label, x + w / 2, y + h / 2 + 1, h * 0.55);
}
