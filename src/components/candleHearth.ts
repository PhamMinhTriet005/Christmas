import type { WinterAudio } from '../audio/winterAudio';

interface TaperDefinition {
  readonly label: string;
  readonly x: number;
  readonly height: number;
  readonly blessing: string;
}

const TAPERS: readonly TaperDefinition[] = [
  {
    label: 'Stillness',
    x: 84,
    height: 112,
    blessing: 'May the quiet of fresh snow hush every hurried hour.',
  },
  {
    label: 'Warmth',
    x: 154,
    height: 132,
    blessing: 'May the hearth burn steady with cedar, clove, and amber light.',
  },
  {
    label: 'Kinship',
    x: 226,
    height: 132,
    blessing: 'May familiar voices gather close around a winter table.',
  },
  {
    label: 'Wonder',
    x: 296,
    height: 112,
    blessing: 'May the returning sun find hope waiting in every window.',
  },
];

/**
 * Renders and wires Act V's interactive 4-candle brass candelabra.
 * Lighting tapers progressively warms `--hearth-warmth` (0 -> 1) across the chamber
 * and reveals each seasonal blessing accompanied by a soft celesta chime.
 */
export function initCandleHearth(container: HTMLElement, winterAudio: WinterAudio): void {
  const hearthSection = document.getElementById('hearth');
  const litState: boolean[] = [false, true, false, false];

  const candleMarkup = TAPERS.map((taper, idx) => {
    const baseY = 216;
    const topY = baseY - taper.height;
    return `
      <g class="taper-btn" data-taper-index="${idx}" data-lit="${litState[idx]}" role="button" tabindex="0" aria-label="Toggle ${taper.label} candle" aria-pressed="${litState[idx]}">
        <defs>
          <radialGradient id="taper-halo-${idx}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff4d6" stop-opacity="0.72" />
            <stop offset="40%" stop-color="#e9b86c" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#e9b86c" stop-opacity="0" />
          </radialGradient>
        </defs>
        <circle class="taper-halo" cx="${taper.x}" cy="${topY - 22}" r="46" fill="url(#taper-halo-${idx})" pointer-events="none" />
        <!-- Brass drip cup -->
        <path d="M${taper.x - 16} ${baseY} Q${taper.x} ${baseY + 8} ${taper.x + 16} ${baseY} Z" fill="#c6a468" />
        <!-- Beeswax taper -->
        <rect x="${taper.x - 9}" y="${topY}" width="18" height="${taper.height}" rx="2" fill="#e8dcc1" />
        <rect x="${taper.x - 9}" y="${topY}" width="6" height="${taper.height}" rx="2" fill="#f5efe0" opacity="0.55" />
        <!-- Subtle melted wax drip -->
        <path d="M${taper.x - 4} ${topY + 2} V${topY + 18} C${taper.x - 4} ${topY + 21} ${taper.x - 1} ${topY + 21} ${taper.x - 1} ${topY + 18} V${topY + 2}" fill="#f5efe0" opacity="0.78" />
        <!-- Wick -->
        <line x1="${taper.x}" y1="${topY}" x2="${taper.x}" y2="${topY - 8}" stroke="#2d2621" stroke-width="1.5" />
        <!-- Animated flame -->
        <g class="taper-flame">
          <path d="M${taper.x} ${topY - 36} C${taper.x + 11} ${topY - 19} ${taper.x + 8} ${topY - 7} ${taper.x} ${topY - 7} C${taper.x - 8} ${topY - 7} ${taper.x - 11} ${topY - 19} ${taper.x} ${topY - 36} Z" fill="#e9a246" />
          <path d="M${taper.x} ${topY - 26} C${taper.x + 5.5} ${topY - 16} ${taper.x + 4} ${topY - 9} ${taper.x} ${topY - 9} C${taper.x - 4} ${topY - 9} ${taper.x - 5.5} ${topY - 16} ${taper.x} ${topY - 26} Z" fill="#fff6db" />
        </g>
        <!-- Invisible generous hit target -->
        <rect x="${taper.x - 24}" y="${topY - 46}" width="48" height="${taper.height + 54}" fill="transparent" />
      </g>
    `;
  }).join('');

  container.innerHTML = `
    <p class="eyebrow">The Advent Tapers</p>
    <h3 class="hearth-panel__title">Four Candles of the Season</h3>
    <div class="candelabra-wrap">
      <svg viewBox="0 0 380 278" role="group" aria-label="Interactive brass candelabra with four beeswax candles">
        ${candleMarkup}
        <!-- Handcrafted brass candelabra base & crossbar -->
        <path d="M68 220 H312" stroke="#c6a468" stroke-width="4" stroke-linecap="round" />
        <path d="M190 220 V252" stroke="#c6a468" stroke-width="5" />
        <path d="M132 262 Q190 244 248 262 L254 268 H126 Z" fill="#a8884f" />
        <circle cx="84" cy="220" r="4" fill="#dfc79a" />
        <circle cx="154" cy="220" r="4" fill="#dfc79a" />
        <circle cx="226" cy="220" r="4" fill="#dfc79a" />
        <circle cx="296" cy="220" r="4" fill="#dfc79a" />
      </svg>
    </div>
    <div class="taper-labels" id="taper-pills"></div>
    <p class="hearth-blessing" id="hearth-blessing" aria-live="polite"></p>
    <button type="button" class="btn-almanac" id="toggle-all-candles">Light All Four</button>
  `;

  const blessingEl = container.querySelector<HTMLElement>('#hearth-blessing');
  const toggleAllBtn = container.querySelector<HTMLButtonElement>('#toggle-all-candles');
  const pillsWrap = container.querySelector<HTMLElement>('#taper-pills');
  const taperNodes = Array.from(container.querySelectorAll<SVGGElement>('.taper-btn'));
  const pillButtons: HTMLButtonElement[] = [];

  const syncUi = (lastTouchedIndex: number): void => {
    const litCount = litState.filter(Boolean).length;
    if (hearthSection) {
      hearthSection.style.setProperty('--hearth-warmth', (litCount / TAPERS.length).toFixed(2));
    }

    taperNodes.forEach((node, idx) => {
      const lit = litState[idx];
      node.dataset.lit = String(lit);
      node.setAttribute('aria-pressed', String(lit));
    });

    pillButtons.forEach((btn, idx) => {
      btn.setAttribute('aria-pressed', String(litState[idx]));
    });

    if (blessingEl) {
      if (litCount === 0) {
        blessingEl.textContent = 'Select any beeswax taper to kindle the room.';
      } else if (litCount === TAPERS.length) {
        blessingEl.textContent =
          'All four tapers glow—peace, warmth, kinship, and wonder fill the winter night.';
      } else {
        const taper = TAPERS[lastTouchedIndex];
        blessingEl.textContent = litState[lastTouchedIndex]
          ? taper.blessing
          : `${litCount} of 4 tapers lit. Select another to warm the hearth.`;
      }
    }

    if (toggleAllBtn) {
      toggleAllBtn.textContent = litCount === TAPERS.length ? 'Extinguish All' : 'Light All Four';
    }
  };

  const toggleCandle = (idx: number): void => {
    litState[idx] = !litState[idx];
    if (litState[idx]) {
      winterAudio.playChime(idx);
    }
    syncUi(idx);
  };

  TAPERS.forEach((taper, idx) => {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'taper-pill';
    pill.textContent = taper.label;
    pill.setAttribute('aria-pressed', String(litState[idx]));
    pill.addEventListener('click', () => toggleCandle(idx));
    pillsWrap?.appendChild(pill);
    pillButtons.push(pill);

    const node = taperNodes[idx];
    if (node) {
      node.addEventListener('click', () => toggleCandle(idx));
      node.addEventListener('keydown', (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggleCandle(idx);
        }
      });
    }
  });

  toggleAllBtn?.addEventListener('click', () => {
    const shouldLight = litState.some((v) => !v);
    for (let i = 0; i < litState.length; i += 1) {
      litState[i] = shouldLight;
    }
    if (shouldLight) {
      winterAudio.playArpeggio();
    }
    syncUi(1);
  });

  syncUi(1);
}
