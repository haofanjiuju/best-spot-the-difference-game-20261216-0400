// WebAudio chimes, synthesized live: no audio files, no network.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, startIn, dur, type = 'sine', gain = 0.16) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + startIn;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFind(combo = 0) {
  const lift = Math.min(combo, 6) * 40;
  tone(880 + lift, 0, 0.22, 'sine', 0.18);
  tone(1318 + lift, 0.07, 0.3, 'sine', 0.16);
  tone(1760 + lift, 0.14, 0.34, 'triangle', 0.1);
}

export function playWrong() {
  tone(196, 0, 0.22, 'square', 0.07);
  tone(147, 0.1, 0.3, 'square', 0.07);
}

export function playHint() {
  tone(1046, 0, 0.18, 'triangle', 0.12);
  tone(1568, 0.12, 0.26, 'triangle', 0.12);
}

export function playClick() {
  tone(660, 0, 0.08, 'triangle', 0.08);
}

export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.16));
  tone(1568, 0.7, 0.7, 'sine', 0.14);
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.4, 'triangle', 0.13));
}
