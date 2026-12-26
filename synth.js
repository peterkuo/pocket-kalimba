'use strict';

// Standard 17-key C-major kalimba tine layout (left to right, alternating around center C4).
// Frequencies use equal temperament with A4 = 440 Hz.
const KALIMBA_KEYS = [
  { note: 'D6', freq: 1174.66, jianpu: '2', oct: 2, key: 'w', marked: false, len: 0.42 },
  { note: 'B5', freq: 987.77,  jianpu: '7', oct: 1, key: 'j', marked: true,  len: 0.48 },
  { note: 'G5', freq: 783.99,  jianpu: '5', oct: 1, key: 'g', marked: false, len: 0.54 },
  { note: 'E5', freq: 659.25,  jianpu: '3', oct: 1, key: 'd', marked: false, len: 0.60 },
  { note: 'C5', freq: 523.25,  jianpu: '1', oct: 1, key: 'a', marked: true,  len: 0.67 },
  { note: 'A4', freq: 440.00,  jianpu: '6', oct: 0, key: 'n', marked: false, len: 0.74 },
  { note: 'F4', freq: 349.23,  jianpu: '4', oct: 0, key: 'v', marked: false, len: 0.82 },
  { note: 'D4', freq: 293.66,  jianpu: '2', oct: 0, key: 'x', marked: false, len: 0.91 },
  { note: 'C4', freq: 261.63,  jianpu: '1', oct: 0, key: 'z', marked: true,  len: 1.00 },
  { note: 'E4', freq: 329.63,  jianpu: '3', oct: 0, key: 'c', marked: false, len: 0.86 },
  { note: 'G4', freq: 392.00,  jianpu: '5', oct: 0, key: 'b', marked: false, len: 0.78 },
  { note: 'B4', freq: 493.88,  jianpu: '7', oct: 0, key: 'm', marked: true,  len: 0.70 },
  { note: 'D5', freq: 587.33,  jianpu: '2', oct: 1, key: 's', marked: false, len: 0.63 },
  { note: 'F5', freq: 698.46,  jianpu: '4', oct: 1, key: 'f', marked: false, len: 0.57 },
  { note: 'A5', freq: 880.00,  jianpu: '6', oct: 1, key: 'h', marked: true,  len: 0.51 },
  { note: 'C6', freq: 1046.50, jianpu: '1', oct: 2, key: 'q', marked: false, len: 0.45 },
  { note: 'E6', freq: 1318.51, jianpu: '3', oct: 2, key: 'e', marked: false, len: 0.39 }
];

// Four public-domain melodies playable comfortably on C-major 17-key kalimba.
// Each step is [noteName, beats].
const KALIMBA_SONGS = [
  {
    id: 'twinkle',
    labelKey: 'songTwinkle',
    bpm: 108,
    steps: [
      ['C4', 1], ['C4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['A4', 1], ['G4', 2],
      ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 1], ['D4', 1], ['C4', 2],
      ['G4', 1], ['G4', 1], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 2],
      ['G4', 1], ['G4', 1], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 2],
      ['C4', 1], ['C4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['A4', 1], ['G4', 2],
      ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 1], ['D4', 1], ['C4', 2]
    ]
  },
  {
    id: 'ode',
    labelKey: 'songOde',
    bpm: 118,
    steps: [
      ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
      ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['E4', 1.5], ['D4', 0.5], ['D4', 2],
      ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
      ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['D4', 1.5], ['C4', 0.5], ['C4', 2],
      ['D4', 1], ['D4', 1], ['E4', 1], ['C4', 1], ['D4', 1], ['E4', 0.5], ['F4', 0.5], ['E4', 1], ['C4', 1],
      ['D4', 1], ['E4', 0.5], ['F4', 0.5], ['E4', 1], ['D4', 1], ['C4', 1], ['D4', 1], ['G4', 2],
      ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
      ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['D4', 1.5], ['C4', 0.5], ['C4', 2]
    ]
  },
  {
    id: 'bee',
    labelKey: 'songBee',
    bpm: 120,
    steps: [
      ['G4', 1], ['E4', 1], ['E4', 2], ['F4', 1], ['D4', 1], ['D4', 2],
      ['C4', 1], ['D4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['G4', 2],
      ['G4', 1], ['E4', 1], ['E4', 2], ['F4', 1], ['D4', 1], ['D4', 2],
      ['C4', 1], ['E4', 1], ['G4', 1], ['G4', 1], ['C4', 4],
      ['D4', 1], ['D4', 1], ['D4', 1], ['D4', 1], ['D4', 1], ['E4', 1], ['F4', 2],
      ['E4', 1], ['E4', 1], ['E4', 1], ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 2],
      ['G4', 1], ['E4', 1], ['E4', 2], ['F4', 1], ['D4', 1], ['D4', 2],
      ['C4', 1], ['E4', 1], ['G4', 1], ['G4', 1], ['C4', 4]
    ]
  },
  {
    id: 'canon',
    labelKey: 'songCanon',
    bpm: 104,
    steps: [
      ['E5', 2], ['D5', 2], ['C5', 2], ['B4', 2],
      ['A4', 2], ['G4', 2], ['A4', 2], ['B4', 2],
      ['E6', 2], ['D6', 2], ['C6', 2], ['B5', 2],
      ['A5', 2], ['G5', 2], ['A5', 2], ['B5', 2],
      ['C6', 1], ['G5', 1], ['E5', 1], ['G5', 1], ['B5', 1], ['G5', 1], ['D5', 1], ['G5', 1],
      ['A5', 1], ['E5', 1], ['C5', 1], ['E5', 1], ['G5', 1], ['D5', 1], ['B4', 1], ['D5', 1],
      ['F5', 1], ['C5', 1], ['A4', 1], ['C5', 1], ['E5', 1], ['C5', 1], ['G4', 1], ['C5', 1],
      ['F5', 1], ['A5', 1], ['G5', 1], ['F5', 1], ['G5', 1], ['B5', 1], ['D6', 1], ['B5', 1],
      ['C6', 4]
    ]
  }
];

// Deterministic tiny PRNG so cached Karplus-Strong plucks stay consistent and click-free.
function seededNoise(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
}

// Pure Web Audio physical synthesizer:
// Combines a Karplus-Strong damped waveguide core with cantilever tine overtones
// and a synthetic walnut chamber resonance impulse response. Zero audio files.
class KalimbaSynth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bodyLow = null;
    this.bodyMid = null;
    this.convolver = null;
    this.wetGain = null;
    this.dryGain = null;
    this.compressor = null;
    this.bufferCache = new Map();
    this.warmupTimer = null;
    this.volume = 0.8;
    this.tone = 'warm';
    this.sustain = 'standard';
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx({ latencyHint: 'interactive' });

    const dry = ctx.createGain();
    dry.gain.value = 0.86;

    const wet = ctx.createGain();
    wet.gain.value = 0.24;

    // Walnut soundbox formant resonances (warm hollow chamber around 195 Hz and 430 Hz)
    const bodyLow = ctx.createBiquadFilter();
    bodyLow.type = 'peaking';
    bodyLow.frequency.value = 195;
    bodyLow.Q.value = 1.6;
    bodyLow.gain.value = 2.6;

    const bodyMid = ctx.createBiquadFilter();
    bodyMid.type = 'peaking';
    bodyMid.frequency.value = 435;
    bodyMid.Q.value = 1.25;
    bodyMid.gain.value = 1.8;

    const highTame = ctx.createBiquadFilter();
    highTame.type = 'lowpass';
    highTame.frequency.value = 5400;
    highTame.Q.value = 0.7;

    const convolver = ctx.createConvolver();
    convolver.buffer = this.createChamberIR(ctx);

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 4.5;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.16;

    const master = ctx.createGain();
    master.gain.value = this.volume * 0.78;

    dry.connect(bodyLow);
    bodyLow.connect(bodyMid);
    bodyMid.connect(highTame);
    highTame.connect(compressor);

    convolver.connect(wet);
    wet.connect(compressor);

    dry.connect(convolver);
    compressor.connect(master);
    master.connect(ctx.destination);

    this.ctx = ctx;
    this.dryGain = dry;
    this.wetGain = wet;
    this.bodyLow = bodyLow;
    this.bodyMid = bodyMid;
    this.highTame = highTame;
    this.convolver = convolver;
    this.compressor = compressor;
    this.master = master;
    this.applyToneFilter();
    this.scheduleWarmup();
    return ctx;
  }

  cancelWarmup() {
    if (this.warmupTimer !== null) {
      clearTimeout(this.warmupTimer);
      this.warmupTimer = null;
    }
  }

  scheduleWarmup() {
    this.cancelWarmup();
    if (!this.ctx) return;
    const tone = this.tone;
    const sustain = this.sustain;
    let cursor = 0;
    const step = () => {
      this.warmupTimer = null;
      if (!this.ctx || this.tone !== tone || this.sustain !== sustain) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      while (cursor < KALIMBA_KEYS.length) {
        const freq = KALIMBA_KEYS[cursor].freq;
        cursor += 1;
        const key = freq.toFixed(2) + ':' + tone + ':' + sustain;
        if (!this.bufferCache.has(key)) {
          this.getBuffer(freq, tone, sustain);
          break;
        }
      }
      if (cursor < KALIMBA_KEYS.length) {
        this.warmupTimer = setTimeout(step, 18);
      }
    };
    this.warmupTimer = setTimeout(step, 40);
  }

  createChamberIR(ctx) {
    const sr = ctx.sampleRate;
    const length = Math.floor(sr * 1.15);
    const ir = ctx.createBuffer(2, length, sr);
    const rand = seededNoise(20261225);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        const env = Math.exp(-t * 4.4) * (1 - Math.exp(-t * 110));
        // Gentle early wood reflections
        const n = rand();
        lp = lp * 0.62 + n * 0.38;
        data[i] = lp * env * 0.42;
      }
      // Subtle early chamber taps
      const taps = ch === 0 ? [0.007, 0.015, 0.026] : [0.009, 0.018, 0.031];
      for (let k = 0; k < taps.length; k++) {
        const idx = Math.min(length - 1, Math.floor(taps[k] * sr));
        data[idx] += (k % 2 === 0 ? 0.16 : -0.11) * (1 - k * 0.22);
      }
    }
    return ir;
  }

  setVolume(val) {
    const v = Math.max(0, Math.min(1, Number(val)));
    this.volume = Number.isFinite(v) ? v : 0.8;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume * 0.78, this.ctx.currentTime, 0.02);
    }
  }

  setTone(tone) {
    if (tone !== 'warm' && tone !== 'bright' && tone !== 'soft') return;
    this.tone = tone;
    this.applyToneFilter();
    if (this.ctx) this.scheduleWarmup();
  }

  setSustain(sustain) {
    if (sustain !== 'standard' && sustain !== 'long') return;
    this.sustain = sustain;
    if (this.ctx) this.scheduleWarmup();
  }

  applyToneFilter() {
    if (!this.highTame || !this.bodyLow || !this.wetGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.tone === 'bright') {
      this.highTame.frequency.setTargetAtTime(8600, now, 0.03);
      this.bodyLow.gain.setTargetAtTime(1.2, now, 0.03);
      this.wetGain.gain.setTargetAtTime(0.28, now, 0.03);
    } else if (this.tone === 'soft') {
      this.highTame.frequency.setTargetAtTime(2400, now, 0.03);
      this.bodyLow.gain.setTargetAtTime(3.2, now, 0.03);
      this.wetGain.gain.setTargetAtTime(0.20, now, 0.03);
    } else {
      this.highTame.frequency.setTargetAtTime(5200, now, 0.03);
      this.bodyLow.gain.setTargetAtTime(2.6, now, 0.03);
      this.wetGain.gain.setTargetAtTime(0.25, now, 0.03);
    }
  }

  getBuffer(freq, tone, sustain) {
    const cacheKey = freq.toFixed(2) + ':' + tone + ':' + sustain;
    if (this.bufferCache.has(cacheKey)) return this.bufferCache.get(cacheKey);

    const sr = this.ctx.sampleRate;
    const pitchNorm = Math.max(0, Math.min(1, Math.log2(freq / 261.63) / 2.35));
    const baseDur = sustain === 'long'
      ? 3.8 - pitchNorm * 1.45
      : 2.55 - pitchNorm * 1.05;
    const length = Math.floor(sr * baseDur);
    const buf = this.ctx.createBuffer(1, length, sr);
    const out = buf.getChannelData(0);

    // Karplus-Strong fractional delay line with mild one-pole damping
    const exactDelay = sr / freq;
    const intDelay = Math.max(2, Math.floor(exactDelay - 0.5));
    const frac = Math.max(0, Math.min(1, (exactDelay - 0.5) - intDelay));
    const ring = new Float32Array(intDelay + 2);
    const rand = seededNoise(Math.round(freq * 100));

    // Soft thumb-nail excitation pulse blended with shaped noise burst
    const ksBrightness = tone === 'bright' ? 0.52 : tone === 'soft' ? 0.22 : 0.34;
    let excLp = 0;
    for (let i = 0; i < intDelay; i++) {
      const ph = i / intDelay;
      const sineKick = Math.sin(2 * Math.PI * ph) * 0.58;
      const rawNoise = rand();
      excLp = excLp * (1 - ksBrightness) + rawNoise * ksBrightness;
      ring[i] = sineKick + excLp * (tone === 'bright' ? 0.52 : 0.30);
    }

    const decayRate = sustain === 'long'
      ? (0.9968 - pitchNorm * 0.0022)
      : (0.9948 - pitchNorm * 0.0028);
    const damp = tone === 'bright' ? 0.24 : tone === 'soft' ? 0.54 : 0.38;
    let idx = 0;
    let prev = 0;
    let maxAbs = 1e-6;

    // Cantilever steel tine modal overtones (Euler-Bernoulli beam: ~1 : 2.756 : 5.404 / 6.27)
    // Plus subtle warm 2nd harmonic coupling from the walnut soundbox.
    const twoPi = Math.PI * 2;
    const w1 = twoPi * freq / sr;
    const w2 = twoPi * (freq * 2.0) / sr;
    const wBeam1 = twoPi * (freq * 2.756) / sr;
    const wBeam2 = twoPi * (freq * 6.267) / sr;
    const modalMix = tone === 'bright' ? 0.54 : tone === 'soft' ? 0.26 : 0.38;
    const ksMix = 1 - modalMix;
    const beam1Gain = tone === 'bright' ? 0.17 : tone === 'soft' ? 0.035 : 0.095;
    const beam2Gain = tone === 'bright' ? 0.068 : tone === 'soft' ? 0.008 : 0.028;
    const secondGain = tone === 'soft' ? 0.11 : 0.14;
    const tau1 = sustain === 'long' ? (1.42 - pitchNorm * 0.58) : (0.98 - pitchNorm * 0.42);
    const tau2 = tau1 * 0.36;
    const tauBeam1 = 0.078 - pitchNorm * 0.028;
    const tauBeam2 = 0.024 - pitchNorm * 0.008;

    const fadeStart = Math.floor(length * 0.86);
    const fadeSpan = Math.max(1, length - fadeStart);

    for (let i = 0; i < length; i++) {
      // Read interpolated Karplus-Strong tap
      const a = ring[idx];
      const nextIdx = (idx + 1) % intDelay;
      const b = ring[nextIdx];
      const filtered = (a * (1 - damp) + prev * damp) * decayRate;
      prev = filtered;
      ring[idx] = filtered;
      idx = nextIdx;
      const ksVal = a * (1 - frac) + b * frac;

      // Modal harmonic + gentle metallic transient
      const t = i / sr;
      const attack = 1 - Math.exp(-t * 540);
      const modalVal =
        Math.sin(w1 * i) * Math.exp(-t / tau1) * 0.82 +
        Math.sin(w2 * i) * Math.exp(-t / tau2) * secondGain +
        Math.sin(wBeam1 * i) * Math.exp(-t / tauBeam1) * beam1Gain +
        (freq * 6.267 < sr * 0.46 ? Math.sin(wBeam2 * i) * Math.exp(-t / tauBeam2) * beam2Gain : 0);

      // Tiny soft thumb-tip click in first 6ms for tactile realism
      const click = i < sr * 0.008 ? Math.sin(twoPi * (freq * 3.1 + 140) * t) * Math.exp(-t * 480) * (tone === 'bright' ? 0.09 : 0.045) : 0;

      let sample = (ksVal * ksMix + modalVal * modalMix + click) * attack;
      if (i > fadeStart) {
        sample *= Math.cos(((i - fadeStart) / fadeSpan) * (Math.PI / 2));
      }
      out[i] = sample;
      const ab = Math.abs(sample);
      if (ab > maxAbs) maxAbs = ab;
    }

    // Normalize gently with soft ceiling for consistent polyphonic level across all 17 keys
    const norm = 0.72 / maxAbs;
    for (let i = 0; i < length; i++) out[i] *= norm;

    this.bufferCache.set(cacheKey, buf);
    return buf;
  }

  play(freq, velocity = 1) {
    if (this.volume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const voice = ctx.createBufferSource();
    voice.buffer = this.getBuffer(freq, this.tone, this.sustain);

    const vGain = ctx.createGain();
    const vel = Math.max(0.25, Math.min(1.15, velocity));
    vGain.gain.value = 0.75 * vel;

    voice.connect(vGain);
    vGain.connect(this.dryGain);
    voice.start(ctx.currentTime);
  }

  suspend() {
    this.cancelWarmup();
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }
}

if (typeof module !== 'undefined') {
  module.exports = { KALIMBA_KEYS, KALIMBA_SONGS, KalimbaSynth };
}
