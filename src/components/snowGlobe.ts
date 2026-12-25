import gsap from 'gsap';
import type { WinterAudio } from '../audio/winterAudio';

interface GlobeFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  settled: boolean;
}

const GLOBE_SIZE = 260;
const GLOBE_CENTER = GLOBE_SIZE / 2;
const GLOBE_RADIUS = 122;
const FLAKE_COUNT = 165;

/**
 * Renders and wires Act V's interactive Alpine Snow Globe:
 * dedicated Canvas particle physics clipped inside a handcrafted SVG glass dome
 * with specular highlights, glowing chalet miniature, drag-to-swirl, and shake impulse.
 */
export function initSnowGlobe(container: HTMLElement, winterAudio: WinterAudio): () => void {
  container.innerHTML = `
    <p class="eyebrow">Keepsake Glass Dome</p>
    <h3 class="hearth-panel__title">The Alpine Snow Globe</h3>
    <div class="snowglobe-wrap" id="snowglobe-trigger" role="button" tabindex="0" aria-label="Shake or swirl the Alpine snow globe">
      <div class="snowglobe-dome" id="snowglobe-dome">
        <svg class="snowglobe-scene-svg" viewBox="0 0 260 260" aria-hidden="true">
          <defs>
            <radialGradient id="globe-chalet-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fff0c4" stop-opacity="0.85" />
              <stop offset="55%" stop-color="#e9b86c" stop-opacity="0.28" />
              <stop offset="100%" stop-color="#e9b86c" stop-opacity="0" />
            </radialGradient>
          </defs>
          <!-- Quiet crescent moon inside globe -->
          <path d="M178 48 A18 18 0 1 0 198 74 A14 14 0 1 1 178 48 Z" fill="#f2ece1" opacity="0.85" />
          <!-- Tiny stars -->
          <circle cx="72" cy="70" r="1.2" fill="#dfc79a" opacity="0.8" />
          <circle cx="106" cy="48" r="1" fill="#f2ece1" opacity="0.7" />
          <circle cx="144" cy="64" r="1.3" fill="#f2ece1" opacity="0.65" />
          <circle cx="64" cy="112" r="1" fill="#f2ece1" opacity="0.55" />
          <!-- Snow-dusted distant peak -->
          <path d="M14 196 L78 118 L138 176 L186 128 L246 196 Z" fill="#173029" />
          <!-- Miniature pines -->
          <polygon points="58,196 72,140 86,196" fill="#0d221c" />
          <polygon points="78,196 90,152 102,196" fill="#102922" />
          <polygon points="172,198 186,144 200,198" fill="#0d221c" />
          <polygon points="190,198 202,158 214,198" fill="#112b24" />
          <!-- Glowing chalet window halo -->
          <circle cx="130" cy="180" r="34" fill="url(#globe-chalet-glow)" />
          <!-- Miniature Alpine chalet -->
          <rect x="108" y="166" width="44" height="32" fill="#0a1512" />
          <polygon points="100,168 130,142 160,168" fill="#0a1512" />
          <path d="M97 168 L130 140 L163 168 L158 171 L130 146 L102 171 Z" fill="#e9e2d4" opacity="0.88" />
          <rect x="122" y="175" width="16" height="14" rx="1" fill="#fff0c4" />
          <path d="M130 175 V189 M122 182 H138" stroke="#0a1512" stroke-width="1.3" />
          <!-- Snowbank ground inside dome -->
          <path d="M0 198 Q70 184 130 192 T260 194 V260 H0 Z" fill="#e4ddd0" />
          <path d="M0 206 Q90 196 150 204 T260 198 V260 H0 Z" fill="#cdc5b6" />
        </svg>
        <canvas class="snowglobe-canvas" id="snowglobe-canvas" aria-hidden="true"></canvas>
        <svg class="snowglobe-svg" viewBox="0 0 260 260" aria-hidden="true">
          <!-- Crisp glass specular highlights -->
          <path d="M56 76 A92 92 0 0 1 118 32" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="6" stroke-linecap="round" />
          <path d="M44 102 A96 96 0 0 1 50 86" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="4" stroke-linecap="round" />
          <path d="M188 212 A94 94 0 0 0 218 158" fill="none" stroke="rgba(223,199,154,0.22)" stroke-width="2.5" stroke-linecap="round" />
        </svg>
      </div>
      <!-- Turned walnut & brass plinth -->
      <svg class="snowglobe-plinth" viewBox="0 0 224 72" aria-hidden="true">
        <defs>
          <linearGradient id="walnut-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#221712" />
            <stop offset="48%" stop-color="#473126" />
            <stop offset="100%" stop-color="#1b120e" />
          </linearGradient>
        </defs>
        <rect x="34" y="0" width="156" height="8" rx="3" fill="#c6a468" />
        <path d="M32 8 H192 L206 58 Q112 72 18 58 Z" fill="url(#walnut-grad)" />
        <rect x="78" y="25" width="68" height="18" rx="2" fill="none" stroke="#c6a468" stroke-width="1" stroke-opacity="0.72" />
        <text x="112" y="37" text-anchor="middle" fill="#dfc79a" font-family="IBM Plex Mono, monospace" font-size="8" letter-spacing="2">NOËL · 25</text>
      </svg>
    </div>
    <p class="body-copy" style="color: var(--frost-mist); font-size: 0.9rem">
      Drag across the glass to swirl the storm, or shake the globe to rouse fresh snow.
    </p>
    <button type="button" class="btn-almanac" id="shake-globe-btn">Shake the Globe</button>
  `;

  const trigger = container.querySelector<HTMLElement>('#snowglobe-trigger');
  const dome = container.querySelector<HTMLElement>('#snowglobe-dome');
  const canvas = container.querySelector<HTMLCanvasElement>('#snowglobe-canvas');
  const shakeBtn = container.querySelector<HTMLButtonElement>('#shake-globe-btn');
  const ctx = canvas?.getContext('2d') ?? null;

  if (!trigger || !dome || !canvas || !ctx) {
    return () => undefined;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = GLOBE_SIZE * dpr;
  canvas.height = GLOBE_SIZE * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const flakes: GlobeFlake[] = Array.from({ length: FLAKE_COUNT }, () => {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()) * (GLOBE_RADIUS - 14);
    return {
      x: GLOBE_CENTER + Math.cos(angle) * dist,
      y: GLOBE_CENTER + Math.sin(angle) * dist * 0.85,
      vx: (Math.random() - 0.5) * 14,
      vy: 14 + Math.random() * 20,
      r: 1.1 + Math.random() * 2.2,
      alpha: 0.52 + Math.random() * 0.44,
      settled: false,
    };
  });

  let swirlEnergy = 0.65;
  let rafId: number | null = null;
  let lastTime = performance.now();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const floorYAt = (x: number): number => {
    const dx = x - GLOBE_CENTER;
    const arch = Math.sqrt(Math.max(GLOBE_RADIUS * GLOBE_RADIUS - dx * dx, 0));
    return Math.min(198 + Math.sin((x / GLOBE_SIZE) * Math.PI) * 5, GLOBE_CENTER + arch - 6);
  };

  const stir = (strength = 1): void => {
    swirlEnergy = Math.min(swirlEnergy + strength * 1.45, 2.8);
    for (const f of flakes) {
      f.settled = false;
      const angle = Math.random() * Math.PI * 2;
      const speed = (38 + Math.random() * 120) * strength;
      f.vx += Math.cos(angle) * speed;
      f.vy -= (40 + Math.random() * 120) * strength;
    }

    if (!reducedMotion) {
      gsap.fromTo(
        dome,
        { rotation: -4.5 },
        {
          rotation: 0,
          duration: 0.85,
          ease: 'elastic.out(1.2, 0.32)',
        },
      );
    }
    winterAudio.playChime(5);
  };

  const drawFrame = (dt: number): void => {
    ctx.clearRect(0, 0, GLOBE_SIZE, GLOBE_SIZE);
    ctx.save();
    ctx.beginPath();
    ctx.arc(GLOBE_CENTER, GLOBE_CENTER, GLOBE_RADIUS, 0, Math.PI * 2);
    ctx.clip();

    swirlEnergy *= Math.pow(0.65, dt);

    for (const f of flakes) {
      if (dt > 0 && !f.settled) {
        const dx = f.x - GLOBE_CENTER;
        const dy = f.y - GLOBE_CENTER;
        // Subtle tangential vortex while swirl energy lingers
        f.vx += (-dy * 0.45 * swirlEnergy + Math.sin(lastTime * 0.001 + f.r * 5) * 8) * dt;
        f.vy += (28 + swirlEnergy * 10 - dx * 0.08 * swirlEnergy) * dt;

        f.vx *= Math.pow(0.45, dt);
        f.vy *= Math.pow(0.55, dt);
        f.x += f.vx * dt;
        f.y += f.vy * dt;

        const dist = Math.hypot(f.x - GLOBE_CENTER, f.y - GLOBE_CENTER);
        if (dist > GLOBE_RADIUS - 4) {
          const nx = (f.x - GLOBE_CENTER) / dist;
          const ny = (f.y - GLOBE_CENTER) / dist;
          f.x = GLOBE_CENTER + nx * (GLOBE_RADIUS - 4);
          f.y = GLOBE_CENTER + ny * (GLOBE_RADIUS - 4);
          f.vx *= -0.35;
          f.vy *= -0.35;
        }

        const floorY = floorYAt(f.x);
        if (f.y >= floorY && Math.abs(f.vy) < 22 && swirlEnergy < 0.25) {
          f.y = floorY;
          f.vx = 0;
          f.vy = 0;
          f.settled = true;
        }
      }

      ctx.globalAlpha = f.alpha;
      ctx.fillStyle = '#f5f0e6';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.globalAlpha = 1;
  };

  const loop = (now: number): void => {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    drawFrame(dt);
    rafId = window.requestAnimationFrame(loop);
  };

  if (reducedMotion) {
    drawFrame(0);
  } else {
    rafId = window.requestAnimationFrame(loop);
  }

  let isDragging = false;
  let lastPx = 0;
  let lastPy = 0;

  const onPointerDown = (event: PointerEvent): void => {
    isDragging = true;
    lastPx = event.clientX;
    lastPy = event.clientY;
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!isDragging) {
      return;
    }
    const dx = event.clientX - lastPx;
    const dy = event.clientY - lastPy;
    lastPx = event.clientX;
    lastPy = event.clientY;
    const impulse = Math.min(Math.hypot(dx, dy) * 0.015, 0.45);
    if (impulse > 0.04) {
      swirlEnergy = Math.min(swirlEnergy + impulse, 2.5);
      for (const f of flakes) {
        f.settled = false;
        f.vx += dx * 2.1;
        f.vy += dy * 1.8 - 12;
      }
    }
  };

  const onPointerUp = (): void => {
    isDragging = false;
  };

  const onShakeClick = (): void => stir(1.1);
  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      stir(1.1);
    }
  };

  trigger.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  trigger.addEventListener('click', onShakeClick);
  trigger.addEventListener('keydown', onKeyDown);
  shakeBtn?.addEventListener('click', onShakeClick);

  return () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
    }
    trigger.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    trigger.removeEventListener('click', onShakeClick);
    trigger.removeEventListener('keydown', onKeyDown);
    shakeBtn?.removeEventListener('click', onShakeClick);
  };
}
