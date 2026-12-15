/**
 * All sound is synthesised with WebAudio: no audio files to ship.
 *  - Ambience: wind (filtered noise), birds by day, crickets by night, water near streams.
 *  - Music: a slow generative piano-and-pad piece; user can mute or set volume.
 *  - SFX: soft chimes for discoveries, UI taps.
 * Starts only after a user gesture (browser autoplay rules).
 */

type AmbienceKind = 'meadow' | 'brook' | 'forest' | 'indoor' | 'night' | 'none';

const CHORDS: number[][] = [
  // F maj9, A min7, D min9, Bb maj7(#11) -> gentle, unresolved, dreamlike
  [53, 57, 60, 64, 67],
  [57, 60, 64, 67, 71],
  [50, 57, 60, 64, 65],
  [46, 53, 57, 62, 64],
];
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

class AudioManager {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private ambBus!: GainNode;
  private sfxBus!: GainNode;
  private reverb!: ConvolverNode;
  private wind?: { gain: GainNode; filter: BiquadFilterNode };
  private water?: GainNode;
  private musicTimer: number | null = null;
  private ambTimer: number | null = null;
  private chordIndex = 0;
  private hour = 12;
  private ambience: AmbienceKind = 'meadow';
  musicOn = true;
  ambienceOn = true;
  musicVolume = 0.5;
  sfxVolume = 0.7;

  get started() {
    return this.ctx !== null;
  }

  /** Call from a click/tap handler. Safe to call repeatedly. */
  start() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(ctx.destination);
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(3.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.45;
    this.reverb.connect(wet).connect(this.master);
    this.musicBus = ctx.createGain();
    this.ambBus = ctx.createGain();
    this.sfxBus = ctx.createGain();
    this.musicBus.connect(this.master);
    this.musicBus.connect(this.reverb);
    this.ambBus.connect(this.master);
    this.sfxBus.connect(this.master);
    this.sfxBus.connect(this.reverb);
    this.applyLevels();
    this.buildWind();
    this.buildWater();
    this.scheduleMusic();
    this.scheduleAmbience();
  }

  private impulse(seconds: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    return buf;
  }

  private noiseBuffer(seconds = 4, brown = true) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      } else d[i] = w;
    }
    return buf;
  }

  private buildWind() {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(6);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(this.ambBus);
    src.start();
    this.wind = { gain, filter };
  }

  private buildWater() {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(5, false);
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400;
    bp.Q.value = 0.6;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(bp).connect(g).connect(this.ambBus);
    src.start();
    this.water = g;
  }

  private applyLevels() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.musicBus.gain.setTargetAtTime(this.musicOn ? this.musicVolume * 1.5 : 0, t, 0.4);
    this.ambBus.gain.setTargetAtTime(this.ambienceOn ? 1.1 : 0, t, 0.4);
    this.sfxBus.gain.setTargetAtTime(this.sfxVolume * 1.2, t, 0.1);
  }

  setLevels(o: { musicOn?: boolean; ambienceOn?: boolean; musicVolume?: number; sfxVolume?: number }) {
    Object.assign(this, o);
    this.applyLevels();
  }

  setAmbience(kind: AmbienceKind) {
    this.ambience = kind;
    this.updateAmbienceMix();
  }

  setHour(h: number) {
    this.hour = h;
    this.updateAmbienceMix();
  }

  private get isNight() {
    return this.hour >= 20.5 || this.hour < 5.2;
  }

  private updateAmbienceMix() {
    if (!this.ctx || !this.wind || !this.water) return;
    const t = this.ctx.currentTime;
    const outdoor = this.ambience !== 'indoor' && this.ambience !== 'none';
    this.wind.gain.gain.setTargetAtTime(outdoor ? (this.isNight ? 0.22 : 0.34) : 0.05, t, 1.5);
    this.water.gain.setTargetAtTime(this.ambience === 'brook' ? 0.09 : 0, t, 1.5);
  }

  /** Random birds by day, crickets at night; wind breathes slowly. */
  private scheduleAmbience() {
    const tick = () => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      if (this.wind) this.wind.filter.frequency.setTargetAtTime(380 + Math.random() * 420, t, 2);
      const outdoor = this.ambience !== 'indoor' && this.ambience !== 'none';
      if (outdoor && this.ambienceOn) {
        if (this.isNight) {
          if (Math.random() < 0.8) this.cricket();
        } else if (Math.random() < 0.55) this.bird();
      }
      this.ambTimer = window.setTimeout(tick, 900 + Math.random() * 2200);
    };
    tick();
  }

  private bird() {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + 0.05;
    const base = 2200 + Math.random() * 1800;
    const notes = 2 + Math.floor(Math.random() * 4);
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    pan.connect(this.ambBus);
    for (let i = 0; i < notes; i++) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const s = t0 + i * (0.09 + Math.random() * 0.06);
      o.type = 'sine';
      o.frequency.setValueAtTime(base * (1 + Math.random() * 0.2), s);
      o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.4), s + 0.06);
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.025, s + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.09);
      o.connect(g).connect(pan);
      o.start(s);
      o.stop(s + 0.12);
    }
  }

  private cricket() {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + 0.05;
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    pan.connect(this.ambBus);
    for (let i = 0; i < 3; i++) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const s = t0 + i * 0.07;
      o.frequency.value = 4300 + Math.random() * 200;
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.008, s + 0.01);
      g.gain.linearRampToValueAtTime(0, s + 0.045);
      o.connect(g).connect(pan);
      o.start(s);
      o.stop(s + 0.06);
    }
  }

  private note(freq: number, when: number, dur: number, vol: number, type: OscillatorType = 'sine', bus?: GainNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o2.type = 'sine';
    o.frequency.value = freq;
    o2.frequency.value = freq * 2.001;
    const g2 = ctx.createGain();
    g2.gain.value = 0.18;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g);
    o2.connect(g2).connect(g);
    g.connect(bus ?? this.musicBus);
    o.start(when);
    o2.start(when);
    o.stop(when + dur + 0.05);
    o2.stop(when + dur + 0.05);
  }

  private pad(freqs: number[], when: number, dur: number) {
    const ctx = this.ctx!;
    for (const f of freqs) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      o.type = 'triangle';
      o.frequency.value = f;
      o.detune.value = Math.random() * 8 - 4;
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(0.04, when + dur * 0.35);
      g.gain.linearRampToValueAtTime(0, when + dur);
      o.connect(lp).connect(g).connect(this.musicBus);
      o.start(when);
      o.stop(when + dur + 0.1);
    }
  }

  /** One chord every ~6.4 s with a few sparse melody notes on top. */
  private scheduleMusic() {
    const bar = 6.4;
    const play = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime + 0.1;
      if (this.musicOn) {
        const chord = CHORDS[this.chordIndex % CHORDS.length];
        this.chordIndex++;
        this.pad(chord.slice(0, 3).map((n) => midi(n - 12)), now, bar + 1.5);
        const steps = [0, 1.6, 2.4, 4.0, 4.8];
        for (const s of steps) {
          if (Math.random() < 0.35) continue;
          const n = chord[Math.floor(Math.random() * chord.length)] + (Math.random() < 0.4 ? 12 : 0);
          this.note(midi(n), now + s + Math.random() * 0.05, 3.2, 0.11 + Math.random() * 0.05);
        }
      }
      this.musicTimer = window.setTimeout(play, bar * 1000);
    };
    play();
  }

  chime() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.02;
    [76, 79, 83, 88].forEach((n, i) => this.note(midi(n), t + i * 0.09, 2.2, 0.06, 'sine', this.sfxBus));
  }

  tap() {
    if (!this.ctx) return;
    this.note(midi(84), this.ctx.currentTime + 0.01, 0.35, 0.03, 'sine', this.sfxBus);
  }

  stopAll() {
    if (this.musicTimer) window.clearTimeout(this.musicTimer);
    if (this.ambTimer) window.clearTimeout(this.ambTimer);
    void this.ctx?.close();
    this.ctx = null;
  }
}

export const audio = new AudioManager();
