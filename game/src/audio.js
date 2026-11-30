// Sound for Ember vs Frost, synthesized with WebAudio only: no audio files,
// no network, nothing to load. Sounds stay silent until a player presses a
// key or clicks, because browsers block audio before the first gesture.

let audioCtx = null;

/** Create the shared audio context on the first user gesture; safe to call often. */
function ensureAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioCtx = new Ctor();
  return audioCtx;
}

/** One short oscillator blip: frequency slides from `from` to `to` over `seconds`. */
function blip(from, to, seconds, type, gain) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), ctx.currentTime + seconds);
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

/** A burst of filtered noise, for impacts. */
function noiseBurst(seconds, gain, cutoff) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  source.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  source.start();
}

function sfxJab() { noiseBurst(0.08, 0.25, 900); blip(220, 90, 0.08, 'sine', 0.3); }
function sfxKick() { noiseBurst(0.14, 0.4, 500); blip(160, 45, 0.16, 'sine', 0.45); }
function sfxBlock() { blip(1400, 900, 0.06, 'square', 0.12); }
function sfxJump() { blip(300, 520, 0.12, 'sine', 0.12); }
function sfxBell() { blip(880, 880, 0.5, 'sine', 0.25); blip(1320, 1320, 0.5, 'sine', 0.12); }
function sfxKo() { blip(400, 60, 0.7, 'sawtooth', 0.3); noiseBurst(0.4, 0.35, 300); }
function sfxSelect() { blip(520, 780, 0.09, 'sine', 0.18); }
