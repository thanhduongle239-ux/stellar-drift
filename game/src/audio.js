// audio.js — tiny WebAudio synth: beeps, chimes and a scan sweep. No files.
// One file, one job: every sound the game makes.

export function createAudio() {
  return { ctx: null, muted: false, enabled: false };
}

export function ensureAudio(audio) {
  if (audio.enabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audio.ctx = new Ctx();
    audio.enabled = true;
  } catch {
    audio.enabled = false;
  }
}

function tone(audio, freq, dur, type, vol, slideTo) {
  if (!audio.enabled || audio.muted || !audio.ctx) return;
  try {
    const ctx = audio.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch { /* sound is garnish; never break the game */ }
}

export function playScan(audio) { tone(audio, 220, 0.7, 'sine', 0.07, 880); }
export function playDiscover(audio) {
  tone(audio, 523, 0.18, 'triangle', 0.1);
  setTimeout(() => tone(audio, 784, 0.3, 'triangle', 0.1), 140);
}
export function playMine(audio) { tone(audio, 140, 0.08, 'square', 0.045, 90); }
export function playDock(audio) { tone(audio, 392, 0.25, 'sine', 0.09, 523); }
export function playBuy(audio) { tone(audio, 880, 0.12, 'triangle', 0.09); tone(audio, 1175, 0.2, 'triangle', 0.08); }
export function playThud(audio) { tone(audio, 90, 0.2, 'sawtooth', 0.09, 55); }
export function playWin(audio) {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(audio, f, 0.35, 'triangle', 0.1), i * 160));
}
export function toggleMute(audio) { audio.muted = !audio.muted; return audio.muted; }
