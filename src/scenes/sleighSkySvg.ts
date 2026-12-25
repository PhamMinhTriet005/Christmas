/**
 * References to interactive/animated nodes inside Act III's midnight sleigh SVG scene.
 */
export interface SleighSceneRefs {
  readonly svg: SVGSVGElement;
  readonly sleighGroup: SVGGElement;
  readonly sleighArc: SVGPathElement;
  readonly constellationPaths: readonly SVGPathElement[];
}

const STARS: ReadonlyArray<readonly [number, number, number, string]> = [
  [120, 74, 1.3, '3.2s'],
  [210, 146, 0.9, '4.5s'],
  [308, 62, 1.5, '2.8s'],
  [448, 128, 1.1, '5.1s'],
  [562, 84, 1.0, '3.7s'],
  [650, 168, 1.4, '4.2s'],
  [794, 96, 1.1, '3.4s'],
  [902, 144, 1.6, '4.9s'],
  [1044, 68, 1.2, '2.9s'],
  [1188, 118, 1.5, '3.9s'],
  [1284, 72, 1.0, '4.6s'],
  [1362, 152, 1.3, '3.5s'],
  [164, 240, 0.9, '4.1s'],
  [392, 224, 1.1, '3.3s'],
  [538, 250, 0.8, '5.3s'],
  [842, 244, 1.0, '3.8s'],
  [1112, 232, 0.9, '4.7s'],
  [1318, 248, 1.1, '3.1s'],
];

/**
 * Renders the Act III celestial night sky with crescent moon, twinkling stars,
 * winter constellation lines (for DrawSVGPlugin), flight arc, and Santa's sleigh + reindeer.
 */
export function renderSleighSky(container: HTMLElement): SleighSceneRefs {
  const starCircles = STARS.map(
    ([cx, cy, r, dur], i) =>
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f2ece1" style="animation: star-twinkle ${dur} ease-in-out ${(i * 0.27).toFixed(2)}s infinite" />`,
  ).join('');

  container.innerHTML = `
    <svg viewBox="0 0 1440 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="moon-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f2ece1" stop-opacity="0.34" />
          <stop offset="38%" stop-color="#dfc79a" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#0c1a16" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="brass-sleigh" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#c6a468" />
          <stop offset="55%" stop-color="#f2e4c2" />
          <stop offset="100%" stop-color="#dfc79a" />
        </linearGradient>
      </defs>

      <!-- Twinkling winter starfield -->
      <g>${starCircles}</g>

      <!-- Delicate geometric winter constellations traced by DrawSVGPlugin -->
      <g fill="none" stroke="rgba(223, 199, 154, 0.42)" stroke-width="0.9">
        <path class="constellation-line" d="M168 128 L224 94 L298 118 L342 74 L398 102" />
        <path class="constellation-line" d="M982 94 L1038 142 L1096 112 L1144 164 L1212 126" />
        <path class="constellation-line" d="M594 114 L646 86 L704 128 L762 96" />
      </g>

      <!-- Constellation anchor stars -->
      <g fill="#dfc79a">
        <circle cx="168" cy="128" r="2.2" />
        <circle cx="224" cy="94" r="2" />
        <circle cx="298" cy="118" r="2.6" />
        <circle cx="342" cy="74" r="1.9" />
        <circle cx="398" cy="102" r="2.2" />
        <circle cx="982" cy="94" r="2.3" />
        <circle cx="1038" cy="142" r="2" />
        <circle cx="1096" cy="112" r="2.5" />
        <circle cx="1144" cy="164" r="2" />
        <circle cx="1212" cy="126" r="2.2" />
        <circle cx="594" cy="114" r="1.9" />
        <circle cx="646" cy="86" r="2.6" />
        <circle cx="704" cy="128" r="2.1" />
        <circle cx="762" cy="96" r="1.9" />
      </g>

      <!-- Luminous crescent moon -->
      <g transform="translate(1090, 148)">
        <circle cx="0" cy="0" r="150" fill="url(#moon-halo)" />
        <path d="M-10 -46 A48 48 0 1 0 38 30 A38 38 0 1 1 -10 -46 Z" fill="#f5efe2" />
      </g>

      <!-- Arched sky trajectory for MotionPathPlugin -->
      <path
        id="sleigh-arc"
        d="M -160 392 Q 710 68 1600 288"
        fill="none"
        stroke="rgba(223, 199, 154, 0.14)"
        stroke-width="1"
        stroke-dasharray="3 8"
      />

      <!-- Handcrafted gilded silhouette of Santa's sleigh & leading reindeer team -->
      <g id="santa-sleigh" transform="translate(360, 260)" fill="url(#brass-sleigh)">
        <!-- Reins connecting sleigh to reindeer -->
        <path
          d="M-38 -2 Q-8 -10 22 -8 L66 -12 L106 -14"
          fill="none"
          stroke="#dfc79a"
          stroke-width="0.95"
          stroke-opacity="0.72"
        />

        <!-- Curved sleigh runner -->
        <path
          d="M-112 8 C-102 18 -62 18 -42 12 C-34 9 -30 3 -26 -2"
          fill="none"
          stroke="#dfc79a"
          stroke-width="2.2"
          stroke-linecap="round"
        />
        <line x1="-94" y1="6" x2="-92" y2="14" stroke="#dfc79a" stroke-width="1.6" />
        <line x1="-58" y1="4" x2="-58" y2="13" stroke="#dfc79a" stroke-width="1.6" />

        <!-- Sleigh body & gift sack -->
        <path d="M-108 -10 C-104 -18 -94 -20 -88 -12 L-84 4 L-44 6 C-36 6 -30 0 -28 -8 C-34 -12 -46 -10 -50 -2 L-72 -2 C-74 -14 -92 -20 -108 -10 Z" />
        <!-- Sack & Santa silhouette -->
        <ellipse cx="-82" cy="-12" rx="11" ry="9" />
        <path d="M-66 -4 C-66 -18 -56 -24 -48 -18 C-46 -14 -46 -6 -48 2 L-64 2 Z" />
        <circle cx="-54" cy="-21" r="5" />
        <path d="M-62 -25 L-52 -24 L-58 -31 Z" />

        <!-- Reindeer 1 (wheel) -->
        <g transform="translate(8, -8)">
          <ellipse cx="0" cy="0" rx="11" ry="4.5" />
          <path d="M7 -2 L13 -11 L19 -9 L16 -5 L11 -1 Z" />
          <path d="M13 -11 L12 -18 M13 -14 L17 -17 M14 -12 L10 -15" stroke="#dfc79a" stroke-width="1.1" fill="none" stroke-linecap="round" />
          <path d="M-8 3 L-13 13 M-3 3 L-1 14 M5 3 L9 12 M8 2 L15 9" stroke="#dfc79a" stroke-width="1.6" stroke-linecap="round" />
        </g>

        <!-- Reindeer 2 (swing) -->
        <g transform="translate(52, -11)">
          <ellipse cx="0" cy="0" rx="11" ry="4.5" />
          <path d="M7 -2 L13 -12 L19 -10 L16 -6 L11 -1 Z" />
          <path d="M13 -12 L12 -19 M13 -15 L17 -18 M14 -13 L10 -16" stroke="#dfc79a" stroke-width="1.1" fill="none" stroke-linecap="round" />
          <path d="M-8 3 L-14 12 M-2 3 L0 13 M5 3 L10 11 M8 2 L15 8" stroke="#dfc79a" stroke-width="1.6" stroke-linecap="round" />
        </g>

        <!-- Reindeer 3 (lead) -->
        <g transform="translate(96, -15)">
          <ellipse cx="0" cy="0" rx="11.5" ry="4.6" />
          <path d="M7 -2 L13 -12 L20 -10 L17 -6 L11 -1 Z" />
          <path d="M13 -12 L12 -20 M13 -15 L18 -19 M14 -13 L9 -17" stroke="#dfc79a" stroke-width="1.15" fill="none" stroke-linecap="round" />
          <path d="M-8 3 L-15 11 M-2 3 L-1 13 M6 3 L11 10 M9 2 L16 8" stroke="#dfc79a" stroke-width="1.6" stroke-linecap="round" />
          <circle cx="20.5" cy="-9.2" r="1.4" fill="#c94b45" />
        </g>
      </g>
    </svg>
  `;

  const svg = container.querySelector('svg');
  const sleighGroup = container.querySelector<SVGGElement>('#santa-sleigh');
  const sleighArc = container.querySelector<SVGPathElement>('#sleigh-arc');
  const constellationPaths = Array.from(
    container.querySelectorAll<SVGPathElement>('.constellation-line'),
  );

  if (!svg || !sleighGroup || !sleighArc) {
    throw new Error('Failed to initialize sleigh sky SVG scene.');
  }

  return { svg, sleighGroup, sleighArc, constellationPaths };
}
