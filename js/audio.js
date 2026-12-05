// Home-made synth sounds. Nothing sampled, nothing borrowed.
let ac = null, master = null, on = true;

export function setSound(v) { on = v; if (master) master.gain.value = v ? 0.5 : 0; }
export function unlock() {
  try {
    if (!ac) { ac = new AudioContext(); master = ac.createGain(); master.gain.value = on ? 0.5 : 0; master.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
  } catch { ac = null; }
}

function tone(f, d = 0.1, vol = 0.2, type = 'square', slide = 0, when = 0) {
  if (!ac || !on) return;
  const t = ac.currentTime + when, o = ac.createOscillator(), v = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
  v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(v).connect(master); o.start(t); o.stop(t + d + 0.02);
}
function noise(d = 0.2, vol = 0.3, freq = 1200, q = 1, when = 0) {
  if (!ac || !on) return;
  const t = ac.currentTime + when, len = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, len, ac.sampleRate), data = b.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
  src.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; v.gain.value = vol;
  src.connect(f).connect(v).connect(master); src.start(t);
}

const A_MINOR = [220, 246.9, 261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3, 587.3, 659.3];

export function sfx(name, e = {}) {
  switch (name) {
    case 'chomp': noise(0.12, 0.5, 600, 2); tone(140, 0.12, 0.2, 'square', 0.5); break;
    case 'burp': tone(110, 0.35, 0.3, 'sawtooth', 0.6); noise(0.3, 0.15, 300, 3); break;
    case 'catch': tone(660, 0.06, 0.12); tone(880, 0.08, 0.12, 'square', 1, 0.06); break;
    case 'splat': noise(0.35, 0.6, 400, 1.5); tone(90, 0.3, 0.3, 'sine', 0.4); break;
    case 'crash': noise(0.8, 0.7, 900, 0.6); tone(70, 0.6, 0.4, 'sawtooth', 0.4); break;
    case 'step': tone(330, 0.08, 0.12, 'triangle'); break;
    case 'perfect': tone(523, 0.07, 0.14, 'triangle'); tone(784, 0.12, 0.14, 'triangle', 1, 0.06); break;
    case 'thud': noise(0.2, 0.5, 200, 1); tone(80, 0.2, 0.3, 'sine', 0.5); break;
    case 'rescue': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.15, 0.13, 'square', 1, i * 0.08)); break;
    case 'kick': tone(120, 0.14, 0.45, 'sine', 0.35); if (e.beat !== undefined) wallBeat(e.beat); break;
    case 'snare': noise(0.1, 0.25, 2500, 0.8); if (e.beat !== undefined) wallBeat(e.beat); break;
    case 'note': { const f = A_MINOR[(e.note ?? 0) % A_MINOR.length] * 2; tone(f, 0.18, 0.12, 'sawtooth'); tone(f * 1.005, 0.18, 0.08, 'square'); break; }
    case 'miss': tone(150, 0.18, 0.18, 'sawtooth', 0.6); break;
    case 'boo': noise(1.2, 0.4, 350, 0.7); tone(110, 1, 0.2, 'sawtooth', 0.7); break;
    case 'whack': noise(0.08, 0.6, 1800, 1); tone(220, 0.1, 0.2, 'square', 0.5); break;
    case 'laugh': for (let i = 0; i < 5; i++) noise(0.08, 0.2, 900 + (i % 2) * 300, 3, i * 0.12); break;
    case 'shout': tone(440, 0.12, 0.08, 'sawtooth', 1.3); break;
    case 'medal': [523, 659, 784, 659, 1046].forEach((f, i) => tone(f, 0.2, 0.14, 'square', 1, i * 0.11)); break;
    case 'fail': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.28, 0.14, 'sawtooth', 0.97, i * 0.2)); break;
    case 'click': tone(880, 0.04, 0.08); break;
  }
}

// ---------- music ----------
// A tiny step sequencer. Every tune here is written for this game: nothing is copied from a real song or theme.
// A song is bars of 16 steps. Notes are names like 'D4'; [step, note, length in steps].
const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
export const freq = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return 440 * 2 ** ((NOTE[m[1]] + 12 * (+m[2] + 1) - 69) / 12); };

// "Chase", for Knight Ridiculous: an 80s TV car-chase feel in D minor. Galloping bass, square-wave lead,
// noise drums and a scanner whoosh every two bars.
const CHASE = {
  bpm: 132,
  chords: ['D2', 'Bb1', 'C2', 'A1', 'D2', 'Bb1', 'C2', 'A1'],
  lead: [
    [[0, 'A4', 4], [4, 'F4', 2], [6, 'G4', 2], [8, 'A4', 6], [14, 'C5', 2]],
    [[0, 'D5', 6], [6, 'C5', 2], [8, 'Bb4', 4], [12, 'A4', 4]],
    [[0, 'G4', 4], [4, 'E4', 2], [6, 'F4', 2], [8, 'G4', 4], [12, 'C5', 4]],
    [[0, 'E5', 8], [8, 'C#5', 4], [12, 'A4', 4]],
    [[0, 'F5', 2], [2, 'E5', 2], [4, 'D5', 4], [8, 'A4', 4], [12, 'D5', 4]],
    [[0, 'F5', 6], [6, 'D5', 2], [8, 'Bb4', 8]],
    [[0, 'E5', 2], [2, 'F5', 2], [4, 'G5', 4], [8, 'E5', 4], [12, 'C5', 4]],
    [[0, 'A5', 4], [4, 'G5', 2], [6, 'E5', 2], [8, 'C#5', 8]],
  ],
  bass: 'gallop', kick: [0, 6, 8], snare: [4, 12], hat: [2, 6, 10, 14], whoosh: true,
};
// "Hoff Theme", for the title and menus: a cheesy 80s power ballad in E major.
const THEME = {
  bpm: 112, chords: ['E2', 'C#2', 'A1', 'B1'], bass: 'pulse', arp: true,
  lead: [
    [[0, 'B4', 4], [4, 'G#4', 2], [6, 'E4', 2], [8, 'F#4', 4], [12, 'G#4', 4]],
    [[0, 'C#5', 6], [6, 'B4', 2], [8, 'G#4', 8]],
    [[0, 'A4', 4], [4, 'B4', 2], [6, 'C#5', 2], [8, 'E5', 4], [12, 'C#5', 4]],
    [[0, 'D#5', 8], [8, 'F#5', 8]],
  ],
  kick: [0, 8], snare: [4, 12], hat: [2, 6, 10, 14],
};
// "Floor Waltz", for Drunk Burger: an oom-pah-pah in F that goes out of tune as he gets drunker (see setWobble).
const WALTZ = {
  bpm: 92, steps: 12, chords: ['F2', 'C2', 'Bb1', 'C2'], bass: 'oompah',
  lead: [
    [[0, 'A4', 6], [6, 'G4', 3], [9, 'F4', 3]],
    [[0, 'E4', 6], [6, 'G4', 6]],
    [[0, 'D4', 3], [3, 'F4', 3], [6, 'Bb4', 6]],
    [[0, 'A4', 9], [9, 'G4', 3]],
  ],
  kick: [0], snare: [], hat: [4, 8],
};
// "Sun Lounger", for Bay Watch Out: bright surf-pop in C.
const SURF = {
  bpm: 150, chords: ['C2', 'A1', 'F1', 'G1'], bass: 'pulse',
  lead: [
    [[0, 'E5', 2], [2, 'G5', 2], [4, 'E5', 2], [6, 'C5', 2], [8, 'D5', 4], [12, 'E5', 4]],
    [[0, 'A4', 4], [4, 'C5', 4], [8, 'E5', 6], [14, 'D5', 2]],
    [[0, 'C5', 2], [2, 'D5', 2], [4, 'F5', 4], [8, 'A5', 4], [12, 'G5', 4]],
    [[0, 'G5', 6], [6, 'F5', 2], [8, 'D5', 4], [12, 'B4', 4]],
  ],
  kick: [0, 8, 10], snare: [4, 12], hat: [1, 3, 5, 7, 9, 11, 13, 15],
};
// "Last Pint Shanty", for the road crossing: a rolling 6/8 tune in A minor that wobbles with every pint.
const SHANTY = {
  bpm: 100, steps: 12, chords: ['A1', 'G1', 'F1', 'E1'], bass: 'oompah',
  lead: [
    [[0, 'E5', 3], [3, 'E5', 3], [6, 'A4', 3], [9, 'C5', 3]],
    [[0, 'B4', 3], [3, 'G4', 3], [6, 'D5', 6]],
    [[0, 'C5', 3], [3, 'A4', 3], [6, 'F4', 3], [9, 'A4', 3]],
    [[0, 'G#4', 6], [6, 'B4', 3], [9, 'E5', 3]],
  ],
  kick: [0, 6], snare: [3, 9], hat: [],
};
// "Closing Time", for the walk: a slow swung blues in G minor, triangle lead.
const BLUES = {
  bpm: 84, swing: 0.33, chords: ['G1', 'C2', 'G1', 'D2'], bass: 'walk', leadWave: 'triangle',
  lead: [
    [[0, 'D5', 4], [6, 'Bb4', 2], [8, 'G4', 8]],
    [[0, 'C5', 4], [4, 'Eb5', 4], [8, 'D5', 8]],
    [[0, 'Bb4', 2], [2, 'A4', 2], [4, 'G4', 4], [10, 'F4', 2], [12, 'G4', 4]],
    [[0, 'A4', 6], [6, 'F#4', 2], [8, 'D4', 8]],
  ],
  kick: [0, 8], snare: [4, 12], hat: [2, 6, 10, 14],
};
const SONGS = { chase: CHASE, menu: THEME, waltz: WALTZ, surf: SURF, shanty: SHANTY, blues: BLUES };

let song = null, songName = null, timer = null, nextT = 0, stepN = 0, wobble = 0;
/** 0 = in tune; 1 = very drunk. The music drifts out of tune by up to about a semitone. */
export function setWobble(x) { wobble = Math.max(0, Math.min(1, x)); }
const drift = when => 2 ** (wobble * 0.9 * Math.sin(when * 2.3) * Math.sin(when * 0.7 + 1) / 12);

function voice(f, when, d, vol, type) {
  const o = ac.createOscillator(), v = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f * drift(when), when);
  if (wobble > 0.05) o.frequency.linearRampToValueAtTime(f * drift(when + d), when + d);
  v.gain.setValueAtTime(0.0001, when); v.gain.linearRampToValueAtTime(vol, when + 0.008);
  v.gain.setValueAtTime(vol, when + Math.max(0.01, d - 0.03)); v.gain.exponentialRampToValueAtTime(0.0001, when + d);
  o.connect(v).connect(master); o.start(when); o.stop(when + d + 0.02);
}
function hiss(when, d, vol, f, q = 1, sweep = 0) {
  const len = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, len, ac.sampleRate), data = b.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (sweep ? Math.sin(Math.PI * i / len) : 1 - i / len);
  const src = ac.createBufferSource(), fl = ac.createBiquadFilter(), v = ac.createGain();
  src.buffer = b; fl.type = 'bandpass'; fl.Q.value = q; fl.frequency.setValueAtTime(f, when);
  if (sweep) fl.frequency.exponentialRampToValueAtTime(f * sweep, when + d);
  v.gain.value = vol; src.connect(fl).connect(v).connect(master); src.start(when);
}
function kick(when, vol = 0.4) {
  const o = ac.createOscillator(), v = ac.createGain(); o.frequency.setValueAtTime(150, when); o.frequency.exponentialRampToValueAtTime(40, when + 0.12);
  v.gain.setValueAtTime(vol, when); v.gain.exponentialRampToValueAtTime(0.0001, when + 0.14); o.connect(v).connect(master); o.start(when); o.stop(when + 0.16);
}
const MAJOR3 = 1.26, MINOR3 = 1.19, FIFTH = 1.5;
function playStep(sg, n, when, st) {
  const S = sg.steps ?? 16, bar = Math.floor(n / S), i = n % S, root = freq(sg.chords[bar % sg.chords.length]);
  // Bass.
  if (sg.bass === 'gallop') { const pat = [1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 2, 2, 1]; voice(root * pat[i], when, st * 0.9, 0.16, 'triangle'); }
  else if (sg.bass === 'walk' && i % 4 === 0) voice(root * [1, FIFTH, 2, FIFTH][i / 4], when, st * 3.5, 0.14, 'triangle');
  else if (sg.bass === 'pulse' && i % 2 === 0) voice(root * (i % 8 === 6 ? 2 : 1), when, st * 1.6, 0.13, 'triangle');
  else if (sg.bass === 'oompah') {   // root on the beat, a chord stab on the others
    const beat = S === 12 ? 3 : 4;
    if (i === 0 || (S === 12 && i === 6)) voice(root, when, st * 2.5, 0.16, 'triangle');
    else if (i % beat === 0) { voice(root * 2 * MAJOR3, when, st * 1.2, 0.035, 'square'); voice(root * 2 * FIFTH, when, st * 1.2, 0.035, 'square'); }
  }
  // Lead, plus an arpeggio under it if asked.
  if (sg.lead) for (const [at, note, len] of sg.lead[bar % sg.lead.length]) if (at === i) {
    voice(freq(note), when, st * len * 0.95, 0.07, sg.leadWave ?? 'square'); voice(freq(note) * 2.003, when, st * len * 0.9, 0.012, 'square');
  }
  if (sg.arp && i % 2 === 0) voice(root * 4 * [1, MAJOR3, FIFTH, 2][(i / 2) % 4], when, st * 1.6, 0.022, 'square');
  // Drums.
  if (sg.kick.includes(i)) kick(when);
  if (sg.snare.includes(i)) hiss(when, 0.12, 0.22, 1800, 0.7);
  if (sg.hat.includes(i)) hiss(when, 0.04, 0.07, 7000, 1.5);
  if (sg.whoosh && i === 0 && bar % 2 === 1) hiss(when, st * 8, 0.07, 500, 4, 6);   // the scanner sweeping across
}

/** Start a song by name (a key of SONGS), or stop with null. Notes are booked a little ahead so timing stays tight. */
export function music(name) {
  if (name === songName && timer) return;
  clearInterval(timer); timer = null; song = SONGS[name] ?? null; songName = song ? name : null; wobble = 0;
  if (!song) return;
  stepN = 0; nextT = 0;
  timer = setInterval(() => {
    if (!ac || !on || document.hidden) { nextT = 0; return; }
    const st = 60 / song.bpm / 4;
    if (nextT < ac.currentTime) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.12) {
      const late = song.swing && stepN % 2 ? song.swing * st : 0;   // swung off-beats
      playStep(song, stepN++, nextT + late, st); nextT += st;
    }
  }, 25);
}

// Wall of Sound plays its own beat (the notes must line up with the game), so its bass follows the game's beats.
const WALL_CHORDS = ['A1', 'F1', 'C2', 'G1'];
export function wallBeat(beatN) {
  if (!ac || !on) return;
  const when = ac.currentTime, root = freq(WALL_CHORDS[Math.floor(beatN / 4) % WALL_CHORDS.length]);
  voice(root, when, 0.22, 0.15, 'triangle');
  if (beatN % 2) { voice(root * 2 * MINOR3, when, 0.12, 0.03, 'square'); voice(root * 2 * FIFTH, when, 0.12, 0.03, 'square'); }
}
