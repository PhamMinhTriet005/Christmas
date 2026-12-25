const LYDIAN_SCALE_HZ = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66] as const;

/**
 * Generates a gentle looping pink-noise AudioBuffer using Paul Kellet's 7-pole approximation.
 */
function createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
    b6 = white * 0.115926;
  }

  return buffer;
}

/**
 * Generates a sparse crackle impulse buffer resembling distant wood embers.
 */
function createCrackleBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i += 1) {
    if (Math.random() < 0.00065) {
      const peak = (Math.random() * 0.65 + 0.35) * (Math.random() < 0.5 ? 1 : -1);
      data[i] = peak;
      const tail = Math.min(28, length - i);
      for (let j = 1; j < tail; j += 1) {
        data[i + j] = peak * Math.exp(-j / 5.5) * (Math.random() * 0.4 + 0.6);
      }
    }
  }

  return buffer;
}

/**
 * Generates a soft synthetic stereo reverb impulse response for celesta chimes.
 */
function createReverbImpulse(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch += 1) {
    const channel = buffer.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      const decay = Math.pow(1 - i / length, 2.8);
      channel[i] = (Math.random() * 2 - 1) * decay;
    }
  }

  return buffer;
}

/**
 * Opt-in procedural Web Audio winter soundscape:
 * LFO-swept pink-noise alpine wind, soft hearth embers, and D-Lydian celesta chimes.
 * Muted by default and initialized strictly upon user gesture (zero external audio files).
 */
export class WinterAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private enabled = false;

  /**
   * Returns whether the ambient winter soundscape is currently active.
   */
  public isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Toggles the ambient soundscape smoothly over 0.8s to avoid audio clicks.
   */
  public async toggle(): Promise<boolean> {
    if (!this.ctx) {
      this.initializeGraph();
    }
    if (!this.ctx || !this.masterGain) {
      return false;
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.enabled = !this.enabled;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.enabled ? 0.55 : 0.0001, now, 0.24);

    if (this.enabled) {
      this.playChime(3);
    }
    return this.enabled;
  }

  /**
   * Plays a delicate celesta chime note if audio has been enabled by the visitor.
   */
  public playChime(noteIndex = 0): void {
    if (!this.enabled || !this.ctx || !this.reverbNode || this.ctx.state !== 'running') {
      return;
    }

    const now = this.ctx.currentTime;
    const freq =
      LYDIAN_SCALE_HZ[
        ((noteIndex % LYDIAN_SCALE_HZ.length) + LYDIAN_SCALE_HZ.length) % LYDIAN_SCALE_HZ.length
      ];

    const partials: ReadonlyArray<readonly [number, number]> = [
      [1, 0.16],
      [2.76, 0.032],
      [4.02, 0.048],
    ];

    for (const [ratio, gainAmount] of partials) {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainAmount, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.15 / Math.sqrt(ratio));

      osc.connect(env);
      env.connect(this.reverbNode);

      osc.start(now);
      osc.stop(now + 2.25);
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
   * Closes the underlying AudioContext if created.
   */
  public destroy(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.masterGain = null;
    this.reverbNode = null;
    this.enabled = false;
  }

  private initializeGraph(): void {
    const audioContextCtor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!audioContextCtor) {
      return;
    }

    const ctx = new audioContextCtor();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);

    // Layer 1: Gentle LFO-swept pink-noise alpine wind
    const windBuffer = createPinkNoiseBuffer(ctx, 5);
    const windSource = ctx.createBufferSource();
    windSource.buffer = windBuffer;
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 360;
    windFilter.Q.value = 2.6;

    const windLfo = ctx.createOscillator();
    const windLfoGain = ctx.createGain();
    windLfo.frequency.value = 0.14;
    windLfoGain.gain.value = 185;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);

    const windGain = ctx.createGain();
    windGain.gain.value = 0.36;

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);

    windSource.start();
    windLfo.start();

    // Layer 2: Soft lowpass hearth warmth + sparse ember crackle
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = windBuffer;
    rumbleSource.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 135;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.24;

    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(masterGain);
    rumbleSource.start();

    const crackleSource = ctx.createBufferSource();
    crackleSource.buffer = createCrackleBuffer(ctx, 6);
    crackleSource.loop = true;

    const crackleBand = ctx.createBiquadFilter();
    crackleBand.type = 'bandpass';
    crackleBand.frequency.value = 2200;
    crackleBand.Q.value = 1.1;

    const crackleGain = ctx.createGain();
    crackleGain.gain.value = 0.14;

    crackleSource.connect(crackleBand);
    crackleBand.connect(crackleGain);
    crackleGain.connect(masterGain);
    crackleSource.start();

    // Shared reverb bus for celesta chimes
    const reverbNode = ctx.createConvolver();
    reverbNode.buffer = createReverbImpulse(ctx, 1.85);
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.58;
    reverbNode.connect(reverbGain);
    reverbGain.connect(masterGain);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.reverbNode = reverbNode;
  }
}
