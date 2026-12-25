const LYDIAN_SCALE_HZ = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66] as const;
const TRACK_URL = './assets/audio/silent-night.mp3';
const TARGET_VOLUME = 0.36;
const FADE_IN_MS = 900;
const FADE_OUT_MS = 500;

/**
 * Opt-in winter audio controller pairing a real archival instrumental recording of
 * *Silent Night* (Kevin MacLeod, CC BY 3.0) with pure, zero-static Web Audio celesta chimes.
 * Muted by default and initialized strictly upon user gesture.
 */
export class WinterAudio {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private chimeBus: GainNode | null = null;
  private fadeRafId: number | null = null;
  private enabled = false;

  /**
   * Returns whether audio playback is currently enabled.
   */
  public isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Toggles the instrumental *Silent Night* track with a smooth volume fade.
   */
  public async toggle(): Promise<boolean> {
    this.ensureAudioElement();
    this.ensureChimeContext();

    if (this.ctx?.state === 'suspended') {
      await this.ctx.resume().catch(() => undefined);
    }

    this.enabled = !this.enabled;
    const audio = this.audioEl;
    if (!audio) {
      return this.enabled;
    }

    if (this.enabled) {
      this.cancelFade();
      audio.volume = 0;
      try {
        await audio.play();
      } catch {
        this.enabled = false;
        return false;
      }
      this.fadeVolume(TARGET_VOLUME, FADE_IN_MS);
    } else {
      this.fadeVolume(0, FADE_OUT_MS, () => {
        audio.pause();
      });
    }

    return this.enabled;
  }

  /**
   * Plays a pure, warm celesta chime note if audio has been enabled by the visitor.
   * Uses clean sine harmonics only (zero noise buffers, zero static).
   */
  public playChime(noteIndex = 0): void {
    if (!this.enabled || !this.ctx || !this.chimeBus || this.ctx.state !== 'running') {
      return;
    }

    const now = this.ctx.currentTime;
    const freq =
      LYDIAN_SCALE_HZ[
        ((noteIndex % LYDIAN_SCALE_HZ.length) + LYDIAN_SCALE_HZ.length) % LYDIAN_SCALE_HZ.length
      ];

    const partials: ReadonlyArray<readonly [number, number]> = [
      [1, 0.075],
      [2, 0.018],
    ];

    for (const [ratio, peakGain] of partials) {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peakGain, now + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.6 / ratio);

      osc.connect(env);
      env.connect(this.chimeBus);

      osc.start(now);
      osc.stop(now + 1.65);
    }
  }

  /**
   * Plays a gentle three-note celesta arpeggio for celebratory moments (e.g. sealing a postcard).
   */
  public playArpeggio(): void {
    if (!this.enabled) {
      return;
    }
    this.playChime(0);
    window.setTimeout(() => this.playChime(2), 140);
    window.setTimeout(() => this.playChime(4), 290);
  }

  /**
   * Stops playback and releases audio resources cleanly.
   */
  public destroy(): void {
    this.cancelFade();
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.chimeBus = null;
    this.enabled = false;
  }

  private ensureAudioElement(): void {
    if (this.audioEl) {
      return;
    }
    const audio = new Audio(TRACK_URL);
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0;
    this.audioEl = audio;
  }

  private ensureChimeContext(): void {
    if (this.ctx) {
      return;
    }
    const audioContextCtor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!audioContextCtor) {
      return;
    }

    const ctx = new audioContextCtor();
    const chimeBus = ctx.createGain();
    chimeBus.gain.value = 0.85;
    chimeBus.connect(ctx.destination);

    this.ctx = ctx;
    this.chimeBus = chimeBus;
  }

  private cancelFade(): void {
    if (this.fadeRafId !== null) {
      window.cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
  }

  private fadeVolume(target: number, durationMs: number, onComplete?: () => void): void {
    const audio = this.audioEl;
    if (!audio) {
      return;
    }
    this.cancelFade();

    const startVolume = audio.volume;
    const startTime = performance.now();

    const step = (now: number): void => {
      const progress = Math.min(Math.max((now - startTime) / durationMs, 0), 1);
      // Smooth ease-in-out curve
      const eased = progress * progress * (3 - 2 * progress);
      audio.volume = Math.min(Math.max(startVolume + (target - startVolume) * eased, 0), 1);

      if (progress < 1) {
        this.fadeRafId = window.requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        onComplete?.();
      }
    };

    this.fadeRafId = window.requestAnimationFrame(step);
  }
}
