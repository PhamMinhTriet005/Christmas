/**
 * Atmospheric snowfall mode controlled by the masthead toggle.
 */
export type SnowMode = 'gentle' | 'flurry' | 'still';

interface SnowParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  layer: 0 | 1 | 2;
  phase: number;
  spin: number;
  angle: number;
  crystalline: boolean;
}

interface EphemeralParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  life: number;
  kind: 'smoke' | 'stardust';
}

interface SpriteBank {
  readonly dust: HTMLCanvasElement;
  readonly flake: HTMLCanvasElement;
  readonly bokeh: HTMLCanvasElement;
  readonly star: HTMLCanvasElement;
  readonly goldSpark: HTMLCanvasElement;
  readonly smoke: HTMLCanvasElement;
}

const MAX_DPR = 2;
const MAX_DT_SECONDS = 0.05;
const POINTER_RADIUS = 140;
const POINTER_RADIUS_SQ = POINTER_RADIUS * POINTER_RADIUS;
const LAYER_PARALLAX = [0.15, 0.4, 0.85] as const;

function createOffscreenCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function buildSprites(): SpriteBank {
  // 1. Far frost dust
  const dust = createOffscreenCanvas(12);
  const dustCtx = dust.getContext('2d');
  if (dustCtx) {
    dustCtx.fillStyle = '#f2ece1';
    dustCtx.beginPath();
    dustCtx.arc(6, 6, 3.2, 0, Math.PI * 2);
    dustCtx.fill();
  }

  // 2. Soft mid-layer flake
  const flake = createOffscreenCanvas(24);
  const flakeCtx = flake.getContext('2d');
  if (flakeCtx) {
    const grad = flakeCtx.createRadialGradient(12, 12, 1, 12, 12, 10);
    grad.addColorStop(0, 'rgba(248, 244, 236, 1)');
    grad.addColorStop(0.5, 'rgba(235, 240, 238, 0.68)');
    grad.addColorStop(1, 'rgba(235, 240, 238, 0)');
    flakeCtx.fillStyle = grad;
    flakeCtx.fillRect(0, 0, 24, 24);
  }

  // 3. Near blurred bokeh disc
  const bokeh = createOffscreenCanvas(48);
  const bokehCtx = bokeh.getContext('2d');
  if (bokehCtx) {
    const grad = bokehCtx.createRadialGradient(24, 24, 2, 24, 24, 22);
    grad.addColorStop(0, 'rgba(248, 244, 236, 0.62)');
    grad.addColorStop(0.62, 'rgba(220, 230, 226, 0.24)');
    grad.addColorStop(1, 'rgba(220, 230, 226, 0)');
    bokehCtx.fillStyle = grad;
    bokehCtx.fillRect(0, 0, 48, 48);
  }

  // 4. Delicate 6-ray crystalline frost flake
  const star = createOffscreenCanvas(36);
  const starCtx = star.getContext('2d');
  if (starCtx) {
    starCtx.translate(18, 18);
    starCtx.strokeStyle = 'rgba(244, 240, 232, 0.85)';
    starCtx.lineCap = 'round';
    for (let i = 0; i < 6; i += 1) {
      starCtx.save();
      starCtx.rotate((Math.PI / 3) * i);
      starCtx.lineWidth = 1.2;
      starCtx.beginPath();
      starCtx.moveTo(0, 0);
      starCtx.lineTo(0, -13);
      starCtx.moveTo(0, -7);
      starCtx.lineTo(-3.5, -10.5);
      starCtx.moveTo(0, -7);
      starCtx.lineTo(3.5, -10.5);
      starCtx.stroke();
      starCtx.restore();
    }
  }

  // 5. Champagne gold stardust spark
  const goldSpark = createOffscreenCanvas(28);
  const goldCtx = goldSpark.getContext('2d');
  if (goldCtx) {
    const grad = goldCtx.createRadialGradient(14, 14, 0, 14, 14, 12);
    grad.addColorStop(0, 'rgba(255, 244, 214, 1)');
    grad.addColorStop(0.38, 'rgba(223, 199, 154, 0.72)');
    grad.addColorStop(1, 'rgba(198, 164, 104, 0)');
    goldCtx.fillStyle = grad;
    goldCtx.fillRect(0, 0, 28, 28);
  }

  // 6. Soft rising chimney smoke wisp
  const smoke = createOffscreenCanvas(44);
  const smokeCtx = smoke.getContext('2d');
  if (smokeCtx) {
    const grad = smokeCtx.createRadialGradient(22, 22, 2, 22, 22, 20);
    grad.addColorStop(0, 'rgba(205, 216, 210, 0.34)');
    grad.addColorStop(0.55, 'rgba(182, 198, 190, 0.14)');
    grad.addColorStop(1, 'rgba(182, 198, 190, 0)');
    smokeCtx.fillStyle = grad;
    smokeCtx.fillRect(0, 0, 44, 44);
  }

  return { dust, flake, bokeh, star, goldSpark, smoke };
}

/**
 * High-efficiency 3-layer HTML5 Canvas snowfall, chimney smoke, and sleigh stardust engine.
 * Pre-bakes offscreen sprites to keep frame cost well under 4ms at 60/120fps.
 */
export class SnowEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly sprites: SpriteBank;
  private readonly particles: SnowParticle[] = [];
  private readonly ephemerals: EphemeralParticle[] = [];
  private readonly reducedMotion: boolean;

  private width = 0;
  private height = 0;
  private dpr = 1;
  private mode: SnowMode = 'gentle';
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsed = 0;

  private windCurrent = 8;
  private windTarget = 12;
  private nextGustAt = 4.5;
  private scrollVelocity = 0;

  private pointerX = -9999;
  private pointerY = -9999;
  private pointerVx = 0;
  private pointerVy = 0;
  private lastPointerTime = 0;

  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sprites = buildSprites();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.handleResize();
    this.seedParticles();

    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(document.documentElement);
    } else {
      window.addEventListener('resize', this.handleResize, { passive: true });
    }
  }

  /**
   * Starts the animation loop (or renders a single quiet frame if reduced motion is preferred).
   */
  public start(): void {
    if (!this.ctx) {
      return;
    }
    if (this.reducedMotion) {
      this.renderFrame(0);
      return;
    }
    if (this.rafId !== null) {
      return;
    }
    this.lastTimestamp = performance.now();
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  /**
   * Stops the animation loop cleanly.
   */
  public stop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * Updates snowfall intensity mode (`gentle`, `flurry`, or `still`).
   */
  public setMode(mode: SnowMode): void {
    this.mode = mode;
    if (this.reducedMotion) {
      this.renderFrame(0);
    }
  }

  /**
   * Feeds Lenis scroll velocity into the particle parallax shift.
   */
  public setScrollVelocity(velocity: number): void {
    this.scrollVelocity = velocity;
  }

  /**
   * Emits a subtle curling chimney smoke wisp at the given viewport coordinate.
   */
  public emitSmoke(x: number, y: number): void {
    if (this.reducedMotion || this.ephemerals.length > 140) {
      return;
    }
    this.ephemerals.push({
      x: x + (Math.random() - 0.5) * 4,
      y,
      vx: 6 + Math.random() * 8,
      vy: -16 - Math.random() * 10,
      size: 16 + Math.random() * 10,
      age: 0,
      life: 2.8 + Math.random() * 1.4,
      kind: 'smoke',
    });
  }

  /**
   * Emits golden champagne stardust sparks (used by Santa's sleigh and the wax seal).
   */
  public emitStardust(x: number, y: number, count = 2): void {
    if (this.reducedMotion) {
      return;
    }
    for (let i = 0; i < count; i += 1) {
      if (this.ephemerals.length > 220) {
        this.ephemerals.shift();
      }
      const angle = Math.random() * Math.PI * 2;
      const speed = 12 + Math.random() * 44;
      this.ephemerals.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed * 0.55 - 8,
        vy: Math.sin(angle) * speed * 0.55 + 10,
        size: 8 + Math.random() * 12,
        age: 0,
        life: 0.9 + Math.random() * 0.9,
        kind: 'stardust',
      });
    }
  }

  /**
   * Cleans up observers, listeners, and the requestAnimationFrame loop.
   */
  public destroy(): void {
    this.stop();
    window.removeEventListener('pointermove', this.onPointerMove);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    window.removeEventListener('resize', this.handleResize);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    const now = performance.now();
    const dt = Math.max((now - this.lastPointerTime) / 1000, 0.016);
    if (this.lastPointerTime > 0 && dt < 0.2) {
      this.pointerVx = (event.clientX - this.pointerX) / dt;
      this.pointerVy = (event.clientY - this.pointerY) / dt;
    }
    this.pointerX = event.clientX;
    this.pointerY = event.clientY;
    this.lastPointerTime = now;
  };

  private readonly onVisibilityChange = (): void => {
    if (document.hidden) {
      this.stop();
    } else if (!this.reducedMotion) {
      this.lastTimestamp = performance.now();
      this.start();
    }
  };

  private readonly handleResize = (): void => {
    this.dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    this.seedParticles();
  };

  private seedParticles(): void {
    const areaRatio = Math.min(Math.max((this.width * this.height) / (1440 * 900), 0.48), 1.3);
    const totalCount = Math.round(170 * areaRatio);
    this.particles.length = 0;

    for (let i = 0; i < totalCount; i += 1) {
      const roll = Math.random();
      const layer: 0 | 1 | 2 = roll < 0.46 ? 0 : roll < 0.85 ? 1 : 2;
      this.particles.push(this.createParticle(layer, Math.random() * this.height));
    }
  }

  private createParticle(layer: 0 | 1 | 2, initialY: number): SnowParticle {
    if (layer === 0) {
      return {
        x: Math.random() * this.width,
        y: initialY,
        vx: 0,
        vy: 14 + Math.random() * 14,
        radius: 1.5 + Math.random() * 1.4,
        alpha: 0.25 + Math.random() * 0.25,
        layer,
        phase: Math.random() * Math.PI * 2,
        spin: 0,
        angle: 0,
        crystalline: false,
      };
    }

    if (layer === 1) {
      return {
        x: Math.random() * this.width,
        y: initialY,
        vx: 0,
        vy: 28 + Math.random() * 24,
        radius: 4.5 + Math.random() * 3.8,
        alpha: 0.45 + Math.random() * 0.3,
        layer,
        phase: Math.random() * Math.PI * 2,
        spin: 0,
        angle: 0,
        crystalline: false,
      };
    }

    const crystalline = Math.random() < 0.28;
    return {
      x: Math.random() * this.width,
      y: initialY,
      vx: 0,
      vy: 56 + Math.random() * 36,
      radius: crystalline ? 11 + Math.random() * 6 : 9 + Math.random() * 8,
      alpha: crystalline ? 0.35 + Math.random() * 0.28 : 0.22 + Math.random() * 0.22,
      layer,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.42,
      angle: Math.random() * Math.PI * 2,
      crystalline,
    };
  }

  private readonly tick = (timestamp: number): void => {
    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, MAX_DT_SECONDS);
    this.lastTimestamp = timestamp;
    this.renderFrame(dt);
    this.rafId = window.requestAnimationFrame(this.tick);
  };

  private renderFrame(dt: number): void {
    const ctx = this.ctx;
    if (!ctx) {
      return;
    }

    this.elapsed += dt;
    ctx.clearRect(0, 0, this.width, this.height);

    // Smooth wind gusts every 4.5–8.5 seconds
    if (this.elapsed >= this.nextGustAt) {
      this.windTarget = (Math.random() - 0.35) * (this.mode === 'flurry' ? 68 : 26);
      this.nextGustAt = this.elapsed + 4.5 + Math.random() * 4;
    }
    this.windCurrent += (this.windTarget - this.windCurrent) * dt * 0.55;
    const baseBreeze = Math.sin(this.elapsed * 0.28) * (this.mode === 'flurry' ? 22 : 9);

    const speedMultiplier = this.mode === 'flurry' ? 1.55 : this.mode === 'still' ? 0.14 : 1;
    const globalAlphaScale = this.mode === 'still' ? 0.32 : this.mode === 'flurry' ? 1.15 : 1;

    // Gentle decay of pointer wake velocity
    this.pointerVx *= 0.92;
    this.pointerVy *= 0.92;

    for (const p of this.particles) {
      const parallax = LAYER_PARALLAX[p.layer];

      if (dt > 0) {
        const driftX = (this.windCurrent + baseBreeze) * (0.45 + parallax * 0.85);
        const swayX = Math.sin(this.elapsed * (0.7 + p.layer * 0.22) + p.phase) * (8 + p.layer * 6);

        // Quadratic pointer swirl wake (mid & near layers only)
        if (p.layer > 0) {
          const dx = p.x - this.pointerX;
          const dy = p.y - this.pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq < POINTER_RADIUS_SQ && distSq > 4) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / POINTER_RADIUS;
            const force = falloff * falloff * 1.1;
            p.vx += (dx / dist) * force * 38 + this.pointerVx * force * 0.03;
            p.vy += (dy / dist) * force * 18 + this.pointerVy * force * 0.015;
          }
        }

        p.vx *= 0.94;
        p.x += (driftX + swayX + p.vx) * dt * (this.mode === 'still' ? 0.2 : 1);
        p.y += (p.vy * speedMultiplier - this.scrollVelocity * parallax * 0.55) * dt;
        p.angle += p.spin * dt;

        // Wrap across viewport boundaries
        if (p.y > this.height + 28) {
          p.y = -24;
          p.x = Math.random() * this.width;
          p.vx = 0;
        } else if (p.y < -32) {
          p.y = this.height + 22;
          p.x = Math.random() * this.width;
        }
        if (p.x > this.width + 28) {
          p.x = -24;
        } else if (p.x < -28) {
          p.x = this.width + 24;
        }
      }

      ctx.globalAlpha = Math.min(p.alpha * globalAlphaScale, 0.95);
      const drawSize = p.radius * 2;
      if (p.layer === 0) {
        ctx.drawImage(this.sprites.dust, p.x - p.radius, p.y - p.radius, drawSize, drawSize);
      } else if (p.layer === 1) {
        ctx.drawImage(this.sprites.flake, p.x - p.radius, p.y - p.radius, drawSize, drawSize);
      } else if (p.crystalline) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.drawImage(this.sprites.star, -p.radius, -p.radius, drawSize, drawSize);
        ctx.restore();
      } else {
        ctx.drawImage(this.sprites.bokeh, p.x - p.radius, p.y - p.radius, drawSize, drawSize);
      }
    }

    // Ephemeral chimney smoke & sleigh/wax-seal stardust
    for (let i = this.ephemerals.length - 1; i >= 0; i -= 1) {
      const e = this.ephemerals[i];
      e.age += dt;
      if (e.age >= e.life) {
        this.ephemerals.splice(i, 1);
        continue;
      }

      const progress = e.age / e.life;
      if (e.kind === 'smoke') {
        e.x += (e.vx + this.windCurrent * 0.35 + Math.sin(e.age * 2.2) * 8) * dt;
        e.y += e.vy * dt;
        const size = e.size * (1 + progress * 1.45);
        ctx.globalAlpha = (1 - progress) * 0.42;
        ctx.drawImage(this.sprites.smoke, e.x - size / 2, e.y - size / 2, size, size);
      } else {
        e.x += e.vx * dt;
        e.y += (e.vy + 14 * progress) * dt;
        e.vx *= 0.96;
        const twinkle = 0.65 + Math.sin(e.age * 16) * 0.35;
        const size = e.size * (1 - progress * 0.5);
        ctx.globalAlpha = (1 - progress) * twinkle;
        ctx.drawImage(this.sprites.goldSpark, e.x - size / 2, e.y - size / 2, size, size);
      }
    }

    ctx.globalAlpha = 1;
    this.scrollVelocity *= 0.86;
  }
}
