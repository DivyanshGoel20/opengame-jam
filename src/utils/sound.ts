class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volume = 0.8;
  private musicTimer: number | null = null;

  private getContext(): AudioContext | null {
    if (this.muted || this.volume <= 0 || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusicLoop();
    }
  }

  setVolume(volPercent: number) {
    this.volume = Math.max(0, Math.min(1, volPercent / 100));
    if (this.volume === 0) {
      this.stopMusicLoop();
    }
  }

  isMuted() {
    return this.muted || this.volume === 0;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    baseVolume = 0.06,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const scaledVol = Math.max(0.0001, baseVolume * this.volume);
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(scaledVol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(680, 0.04, 'triangle', 0.03);
  }

  playKeyTick() {
    this.playTone(420 + Math.random() * 140, 0.025, 'sine', 0.02);
  }

  playWindowOpen() {
    this.playTone(340, 0.09, 'sine', 0.04, 0);
    this.playTone(520, 0.11, 'sine', 0.04, 0.04);
  }

  playWindowClose() {
    this.playTone(460, 0.07, 'sine', 0.035, 0);
    this.playTone(280, 0.09, 'sine', 0.03, 0.03);
  }

  playNotification() {
    this.playTone(587.33, 0.14, 'sine', 0.055, 0);
    this.playTone(880, 0.22, 'sine', 0.055, 0.09);
  }

  playUnlock() {
    this.playTone(440, 0.1, 'sine', 0.05, 0);
    this.playTone(554.37, 0.1, 'sine', 0.05, 0.07);
    this.playTone(659.25, 0.18, 'sine', 0.06, 0.14);
  }

  playError() {
    this.playTone(190, 0.14, 'sawtooth', 0.045, 0);
    this.playTone(150, 0.18, 'sawtooth', 0.045, 0.09);
  }

  /** Realistic two-syllable crow "Caww! Caww!" */
  playCrowCaw() {
    const ctx = this.getContext();
    if (!ctx) return;

    const triggerCaw = (offset: number, dur: number) => {
      const now = ctx.currentTime + offset;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'square';

      osc1.frequency.setValueAtTime(640, now);
      osc1.frequency.linearRampToValueAtTime(760, now + dur * 0.25);
      osc1.frequency.exponentialRampToValueAtTime(420, now + dur);

      osc2.frequency.setValueAtTime(325, now);
      osc2.frequency.exponentialRampToValueAtTime(215, now + dur);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150, now);
      filter.Q.setValueAtTime(2.4, now);

      const peak = Math.max(0.001, 0.14 * this.volume);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.025);
      gain.gain.setValueAtTime(peak * 0.85, now + dur * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.02);
      osc2.stop(now + dur + 0.02);
    };

    triggerCaw(0, 0.24);
    triggerCaw(0.32, 0.28);
  }

  startMusicLoop(bpm: number, baseFreq: number) {
    this.stopMusicLoop();
    if (this.muted || this.volume <= 0) return;

    const stepMs = Math.round((60 / bpm) * 1000);
    const scale = [1, 1.125, 1.25, 1.5, 1.667, 2];
    let step = 0;

    const tick = () => {
      if (this.muted || this.volume <= 0) return;
      const ratio = scale[step % scale.length];
      this.playTone(baseFreq * ratio, 0.35, 'sine', 0.028);
      if (step % 2 === 0) {
        this.playTone(baseFreq * 0.5, 0.45, 'triangle', 0.02);
      }
      step++;
    };

    tick();
    this.musicTimer = window.setInterval(tick, stepMs);
  }

  stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sound = new SoundEngine();
