// Tiny synthesized soundscape: no audio files, just oscillators and noise.
// Water laps, the reel clicks, a hooked fish sings against the line.
let ctx = null, master = null, reelOsc = null, reelGain = null;

export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    lapLoop();
  } catch { ctx = null; }
}

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}

function noiseBurst(dur, gain, freq, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}

function lapLoop() {
  if (!ctx) return;
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = last * 3; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 480;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13;
  const lfoG = ctx.createGain(); lfoG.gain.value = 0.025;
  lfo.connect(lfoG); lfoG.connect(g.gain);
  src.connect(f); f.connect(g); g.connect(master); src.start(); lfo.start();
}

export const sfx = {
  cast: () => noiseBurst(0.35, 0.12, 1400),
  splash: (big = false) => { noiseBurst(big ? 0.5 : 0.25, big ? 0.3 : 0.15, 700); tone(big ? 220 : 330, 0.18, 'sine', 0.08, 90); },
  nibble: () => tone(880, 0.07, 'sine', 0.06),
  bite: () => { tone(1175, 0.12, 'triangle', 0.16); tone(1568, 0.16, 'triangle', 0.14, null, 0.07); },
  hook: () => { noiseBurst(0.2, 0.2, 900); tone(523, 0.2, 'triangle', 0.14, 784); },
  snap: () => { noiseBurst(0.12, 0.3, 2600); tone(1400, 0.3, 'sawtooth', 0.05, 200); },
  coin: () => { tone(1568, 0.09, 'square', 0.05); tone(2093, 0.22, 'square', 0.05, null, 0.08); },
  buy: () => { tone(784, 0.1, 'triangle', 0.12); tone(1047, 0.14, 'triangle', 0.12, null, 0.09); tone(1319, 0.24, 'triangle', 0.12, null, 0.18); },
  denied: () => tone(196, 0.22, 'square', 0.07, 147),
  fanfare: (rare) => {
    const base = rare >= 3 ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
    base.forEach((f, i) => tone(f, 0.32, 'triangle', 0.14, null, i * 0.11));
  },
  reel(tension, active) {
    if (!ctx) return;
    if (active && !reelOsc) {
      reelOsc = ctx.createOscillator(); reelOsc.type = 'sawtooth';
      reelGain = ctx.createGain(); reelGain.gain.value = 0;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 6;
      reelOsc.connect(f); f.connect(reelGain); reelGain.connect(master); reelOsc.start();
    }
    if (reelOsc) {
      reelOsc.frequency.value = 60 + tension * 190;
      reelGain.gain.setTargetAtTime(active ? 0.015 + tension * 0.05 : 0, ctx.currentTime, 0.05);
    }
  },
};
