import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';

import { WinterAudio } from './audio/winterAudio';
import { SnowEngine, type SnowMode } from './canvas/snowEngine';
import { initCandleHearth } from './components/candleHearth';
import { initCountdown } from './components/countdown';
import { initPostcardStudio } from './components/postcardStudio';
import { initSnowGlobe } from './components/snowGlobe';
import { initSpecimenCabinet } from './components/specimenCabinet';
import { initScrollChoreography } from './motion/scrollChoreography';
import { renderAlpineVillage } from './scenes/alpineVillageSvg';
import { renderSleighSky } from './scenes/sleighSkySvg';

const SNOW_MODE_ORDER: readonly SnowMode[] = ['gentle', 'flurry', 'still'];
const SNOW_MODE_LABELS: Readonly<Record<SnowMode, string>> = {
  gentle: 'Snow · Gentle',
  flurry: 'Snow · Flurry',
  still: 'Snow · Still',
};

/**
 * Bootstraps NOËL — An Illustrated Winter Almanac.
 */
export function initAlmanac(): void {
  const snowCanvas = document.getElementById('snow-canvas') as HTMLCanvasElement | null;
  const villageMount = document.getElementById('alpine-village-mount');
  const sleighMount = document.getElementById('sleigh-sky-mount');
  const countdownEl = document.getElementById('almanac-countdown');
  const hearthMount = document.getElementById('candle-hearth-mount');
  const globeMount = document.getElementById('snow-globe-mount');
  const postcardMount = document.getElementById('postcard-studio-mount');

  if (!snowCanvas || !villageMount || !sleighMount) {
    return;
  }

  // 1. Handcrafted SVG scenes
  const chimneys = renderAlpineVillage(villageMount);
  const sleighRefs = renderSleighSky(sleighMount);

  // 2. 3-layer Canvas snowfall & stardust engine
  const snowEngine = new SnowEngine(snowCanvas);
  snowEngine.start();

  // 3. Opt-in procedural Web Audio winter soundscape (muted by default)
  const winterAudio = new WinterAudio();

  // 4. GSAP + Lenis scroll choreography
  const scrollController = initScrollChoreography(snowEngine, villageMount, chimneys, sleighRefs);

  // 5. Interactive keepsakes
  if (countdownEl) {
    initCountdown(countdownEl);
  }
  initSpecimenCabinet();
  if (hearthMount) {
    initCandleHearth(hearthMount, winterAudio);
  }
  if (globeMount) {
    initSnowGlobe(globeMount, winterAudio);
  }
  const hasIncomingCard = postcardMount
    ? initPostcardStudio(postcardMount, snowEngine, winterAudio)
    : false;

  // 6. Masthead controls
  const snowToggle = document.getElementById('snow-toggle');
  const snowToggleLabel = document.getElementById('snow-toggle-label');
  let snowModeIndex = 0;

  snowToggle?.addEventListener('click', () => {
    snowModeIndex = (snowModeIndex + 1) % SNOW_MODE_ORDER.length;
    const mode = SNOW_MODE_ORDER[snowModeIndex];
    snowEngine.setMode(mode);
    if (snowToggleLabel) {
      snowToggleLabel.textContent = SNOW_MODE_LABELS[mode];
    }
    snowToggle.setAttribute('aria-pressed', String(mode !== 'still'));
    winterAudio.playChime(snowModeIndex + 1);
  });

  const soundToggle = document.getElementById('sound-toggle');
  const soundToggleLabel = document.getElementById('sound-toggle-label');
  soundToggle?.addEventListener('click', () => {
    void winterAudio.toggle().then((isOn) => {
      soundToggle.setAttribute('aria-pressed', String(isOn));
      if (soundToggleLabel) {
        soundToggleLabel.textContent = isOn ? 'Sound · On' : 'Sound · Off';
      }
    });
  });

  const returnTopBtn = document.getElementById('return-top-btn');
  returnTopBtn?.addEventListener('click', () => {
    scrollController.scrollToTop();
  });

  if (hasIncomingCard) {
    window.setTimeout(() => scrollController.scrollToSelector('#dispatch'), 500);
  }

  document.documentElement.dataset.almanacReady = 'true';
}

initAlmanac();
