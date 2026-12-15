// Tiny WebAudio blips, created lazily on the first user gesture.
// Every call is safe when audio is unavailable or still locked.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playFound(combo = 1) {
  const base = 523 * Math.pow(1.059, Math.min(combo - 1, 7));
  tone(base, 0, 0.16, 'triangle', 0.16);
  tone(base * 1.25, 0.07, 0.16, 'triangle', 0.16);
  tone(base * 1.5, 0.14, 0.24, 'triangle', 0.18);
}

export function playWrong() {
  tone(160, 0, 0.22, 'sawtooth', 0.07);
  tone(120, 0.05, 0.26, 'sawtooth', 0.07);
}

export function playHint() {
  tone(880, 0, 0.18, 'sine', 0.1);
  tone(1174, 0.1, 0.26, 'sine', 0.1);
}

export function playClear() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.16));
}

export function playFail() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.32, 'triangle', 0.12));
}

export function playClick() {
  tone(660, 0, 0.07, 'sine', 0.06);
}
