import {DefeatEffectType} from '../types/game';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private unlocked = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext})
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (!this.unlocked) {
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
        this.unlocked = true;
      } catch {
        // Ignore unlock errors on restricted browsers
      }
    }
  }

  public playTap(enabled: boolean, count: number): void {
    if (!enabled) return;
    this.unlock();
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // Crisp mechanical click
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      const baseFreq = 160 + Math.min(count, 40) * 1.6;
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(baseFreq, now);
      clickOsc.frequency.exponentialRampToValueAtTime(52, now + 0.055);

      clickGain.gain.setValueAtTime(0.24, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      clickOsc.connect(clickGain);
      clickGain.connect(ctx.destination);
      clickOsc.start(now);
      clickOsc.stop(now + 0.065);

      // Subtle high transient tick
      const tickOsc = ctx.createOscillator();
      const tickGain = ctx.createGain();
      tickOsc.type = 'sine';
      tickOsc.frequency.setValueAtTime(1100, now);
      tickOsc.frequency.exponentialRampToValueAtTime(320, now + 0.018);

      tickGain.gain.setValueAtTime(0.08, now);
      tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

      tickOsc.connect(tickGain);
      tickGain.connect(ctx.destination);
      tickOsc.start(now);
      tickOsc.stop(now + 0.025);
    } catch {
      // Fail silently if audio context cannot schedule
    }
  }

  public playFakeoutWarning(enabled: boolean): void {
    if (!enabled) return;
    this.unlock();
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const pulses = [0, 0.14];

      pulses.forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(760, now + offset);
        osc.frequency.setValueAtTime(540, now + offset + 0.055);

        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.22, now + offset + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.12);
      });
    } catch {
      // Fail silently
    }
  }

  public playDefeat(enabled: boolean, effect: DefeatEffectType): void {
    if (!enabled) return;
    this.unlock();
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      switch (effect) {
        case 'EXPLOSION':
          this.synthExplosion(ctx);
          break;
        case 'ALARM':
          this.synthAlarm(ctx);
          break;
        case 'HEART ATTACK':
          this.synthHeartAttack(ctx);
          break;
        case 'SCREAM':
          this.synthScream(ctx);
          break;
        case 'DEATH':
          this.synthDeathBell(ctx);
          break;
      }
    } catch {
      // Fail silently
    }
  }

  private synthExplosion(ctx: AudioContext): void {
    const now = ctx.currentTime;

    // Deep sub-bass drop
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(140, now);
    subOsc.frequency.exponentialRampToValueAtTime(22, now + 1.3);
    subGain.gain.setValueAtTime(0.75, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 1.5);

    // Filtered noise blast
    const sampleCount = Math.floor(ctx.sampleRate * 1.6);
    const noiseBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.42));
    }
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(140, now + 1.4);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.75, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);

    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseSource.start(now);
  }

  private synthAlarm(ctx: AudioContext): void {
    const now = ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      const start = now + i * 0.34;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(920, start);
      osc.frequency.linearRampToValueAtTime(620, start + 0.16);
      osc.frequency.linearRampToValueAtTime(920, start + 0.3);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.32, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.31);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.32);
    }
  }

  private synthHeartAttack(ctx: AudioContext): void {
    const now = ctx.currentTime;
    // Accelerating erratic heart monitor beeps -> flatline
    const beatOffsets = [0, 0.22, 0.39, 0.52];
    beatOffsets.forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1046.5, now + offset);
      gain.gain.setValueAtTime(0.32, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.09);
    });

    // Chilling continuous flatline
    const flatStart = now + 0.68;
    const flatOsc = ctx.createOscillator();
    const flatGain = ctx.createGain();
    flatOsc.type = 'sine';
    flatOsc.frequency.setValueAtTime(1046.5, flatStart);
    flatGain.gain.setValueAtTime(0.001, flatStart);
    flatGain.gain.linearRampToValueAtTime(0.35, flatStart + 0.04);
    flatGain.gain.setValueAtTime(0.35, flatStart + 1.2);
    flatGain.gain.exponentialRampToValueAtTime(0.001, flatStart + 1.8);
    flatOsc.connect(flatGain);
    flatGain.connect(ctx.destination);
    flatOsc.start(flatStart);
    flatOsc.stop(flatStart + 1.85);
  }

  private synthScream(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const freqs = [980, 1045, 1320];

    freqs.forEach((base, idx) => {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const mainGain = ctx.createGain();

      osc.type = idx === 1 ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 0.38, now + 1.45);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(22 + idx * 5, now);
      lfoGain.gain.setValueAtTime(48, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      mainGain.gain.setValueAtTime(0.001, now);
      mainGain.gain.linearRampToValueAtTime(0.18, now + 0.05);
      mainGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

      osc.connect(mainGain);
      mainGain.connect(ctx.destination);

      lfo.start(now);
      osc.start(now);
      lfo.stop(now + 1.55);
      osc.stop(now + 1.55);
    });
  }

  private synthDeathBell(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const partials = [
      {freq: 110, gain: 0.45, decay: 2.2},
      {freq: 220, gain: 0.25, decay: 1.8},
      {freq: 277.18, gain: 0.18, decay: 1.4},
      {freq: 329.63, gain: 0.15, decay: 1.2},
      {freq: 55, gain: 0.55, decay: 2.3},
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = p.freq < 100 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      gain.gain.setValueAtTime(p.gain, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + p.decay);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });
  }
}

export const soundEngine = new SoundEngine();
