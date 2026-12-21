// audio.js — procedural WebAudio: soft plucked-string ambience and gentle
// feedback sounds. Nothing plays until the player asks for sound.

let ctx = null;
let master = null;
let ambienceTimer = null;
export let soundOn = false;

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

function ensureContext() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return true;
}

function pluck(freq, when, length, gain) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  env.gain.setValueAtTime(0, when);
  env.gain.linearRampToValueAtTime(gain, when + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, when + length);
  osc.connect(env).connect(master);
  osc.start(when);
  osc.stop(when + length + 0.05);
}

function scheduleAmbience() {
  if (!soundOn || !ctx) return;
  const now = ctx.currentTime + 0.05;
  const base = SCALE[Math.floor(Math.random() * 4)];
  pluck(base, now, 2.4, 0.05);
  pluck(base * 1.5, now + 0.42, 2.0, 0.035);
  if (Math.random() < 0.6) pluck(SCALE[4 + Math.floor(Math.random() * 4)], now + 0.9, 1.8, 0.03);
  ambienceTimer = setTimeout(scheduleAmbience, 2600 + Math.random() * 1800);
}

export function toggleSound() {
  if (!ensureContext()) return false;
  soundOn = !soundOn;
  if (soundOn) {
    ctx.resume();
    scheduleAmbience();
  } else if (ambienceTimer) {
    clearTimeout(ambienceTimer);
    ambienceTimer = null;
  }
  return soundOn;
}

export function playPickUp() {
  if (!soundOn || !ctx) return;
  const t = ctx.currentTime;
  pluck(659.25, t, 0.5, 0.09);
  pluck(987.77, t + 0.09, 0.7, 0.07);
}

export function playClick() {
  if (!soundOn || !ctx) return;
  pluck(440, ctx.currentTime, 0.18, 0.05);
}

export function playLockOpen() {
  if (!soundOn || !ctx) return;
  const t = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => pluck(f, t + i * 0.11, 1.1, 0.09));
}

export function playGentleNo() {
  if (!soundOn || !ctx) return;
  const t = ctx.currentTime;
  pluck(329.63, t, 0.4, 0.06);
  pluck(293.66, t + 0.14, 0.5, 0.06);
}

export function playCrane() {
  if (!soundOn || !ctx) return;
  const t = ctx.currentTime;
  pluck(1318.5, t, 0.6, 0.06);
  pluck(1567.98, t + 0.08, 0.8, 0.05);
}
