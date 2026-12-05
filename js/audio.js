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
    case 'kick': tone(120, 0.14, 0.45, 'sine', 0.35); break;
    case 'snare': noise(0.1, 0.25, 2500, 0.8); break;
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

// A cheesy synth loop under the menus and most games: bass and an arpeggio, made up here.
let loopTimer = null, step = 0;
const PROG = [[0, 4, 7], [5, 9, 12], [3, 7, 10], [7, 11, 14]];   // semitone offsets from A
export function music(play, tempo = 112) {
  clearInterval(loopTimer); loopTimer = null; step = 0;
  if (!play) return;
  const sixteenth = 60 / tempo / 4 * 1000;
  loopTimer = setInterval(() => {
    if (!ac || !on || document.hidden) return;
    const chord = PROG[Math.floor(step / 16) % PROG.length], base = 110;
    if (step % 4 === 0) tone(base * 2 ** (chord[0] / 12) / 2, 0.22, 0.12, 'triangle');
    if (step % 2 === 0) tone(base * 4 * 2 ** (chord[(step / 2) % 3] / 12), 0.09, 0.035, 'square');
    step++;
  }, sixteenth);
}
