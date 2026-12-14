class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicTimer: number | null = null;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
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

  isMuted() {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.06,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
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

  startMusicLoop(bpm: number, baseFreq: number) {
    this.stopMusicLoop();
    if (this.muted) return;

    const stepMs = Math.round((60 / bpm) * 1000);
    const scale = [1, 1.125, 1.25, 1.5, 1.667, 2];
    let step = 0;

    const tick = () => {
      if (this.muted) return;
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
