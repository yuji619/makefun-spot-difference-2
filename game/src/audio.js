// Tiny WebAudio synth: no audio files, everything is oscillators.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5];

export const sfx = {
  found(combo) {
    const base = SCALE[Math.min(combo, SCALE.length - 1)];
    tone(base, 0, 0.22, 'sine', 0.2);
    tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
    tone(base * 2, 0.14, 0.34, 'triangle', 0.1);
  },
  wrong() {
    tone(196, 0, 0.22, 'sawtooth', 0.07, 130);
    tone(147, 0.05, 0.26, 'square', 0.05, 98);
  },
  hint() {
    tone(1318.5, 0, 0.16, 'sine', 0.12);
    tone(1568, 0.12, 0.2, 'sine', 0.12);
    tone(2093, 0.24, 0.3, 'sine', 0.1);
  },
  click() { tone(880, 0, 0.08, 'triangle', 0.08); },
  tick() { tone(1174.7, 0, 0.07, 'square', 0.045); },
  win() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      tone(f, i * 0.13, 0.42, 'triangle', 0.17));
    tone(261.63, 0, 0.9, 'sine', 0.08);
    tone(392, 0.26, 0.8, 'sine', 0.08);
  },
  lose() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.18, 0.4, 'triangle', 0.14));
  },
};
