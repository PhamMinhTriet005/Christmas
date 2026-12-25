/**
 * Normalized chimney anchor coordinate relative to the alpine village SVG box.
 */
export interface ChimneyAnchor {
  readonly xRatio: number;
  readonly yRatio: number;
}

const CHIMNEY_ANCHORS: readonly ChimneyAnchor[] = [
  { xRatio: 266 / 1440, yRatio: 244 / 360 },
  { xRatio: 718 / 1440, yRatio: 222 / 360 },
  { xRatio: 1148 / 1440, yRatio: 238 / 360 },
];

/**
 * Generates deterministic pine tree silhouette paths along a ridge baseline.
 */
function buildPineCluster(trees: ReadonlyArray<readonly [number, number, number]>): string {
  return trees
    .map(([x, baseY, height]) => {
      const w = height * 0.34;
      const top = baseY - height;
      const t1 = baseY - height * 0.68;
      const t2 = baseY - height * 0.4;
      return `M${x} ${top} L${x - w * 0.48} ${t1} L${x - w * 0.22} ${t1} L${x - w * 0.78} ${t2} L${x - w * 0.38} ${t2} L${x - w} ${baseY} L${x + w} ${baseY} L${x + w * 0.38} ${t2} L${x + w * 0.78} ${t2} L${x + w * 0.22} ${t1} L${x + w * 0.48} ${t1} Z`;
    })
    .join(' ');
}

/**
 * Renders the multi-plane handcrafted Alpine village SVG silhouette into the hero horizon
 * and returns chimney positions for the subtle Canvas smoke wisp emitter.
 */
export function renderAlpineVillage(container: HTMLElement): readonly ChimneyAnchor[] {
  const farPines = buildPineCluster([
    [54, 304, 62],
    [102, 308, 76],
    [164, 314, 58],
    [392, 308, 68],
    [442, 304, 84],
    [496, 312, 62],
    [556, 316, 54],
    [886, 306, 78],
    [940, 310, 66],
    [998, 304, 88],
    [1054, 314, 58],
    [1288, 306, 74],
    [1342, 312, 60],
    [1392, 302, 82],
  ]);

  const nearPines = buildPineCluster([
    [24, 360, 118],
    [82, 360, 92],
    [192, 360, 82],
    [352, 360, 96],
    [594, 360, 86],
    [824, 360, 92],
    [1036, 360, 108],
    [1246, 360, 88],
    [1366, 360, 126],
    [1422, 360, 98],
  ]);

  container.innerHTML = `
    <svg viewBox="0 0 1440 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="village-window-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fff0c4" stop-opacity="0.95" />
          <stop offset="45%" stop-color="#e9b86c" stop-opacity="0.48" />
          <stop offset="100%" stop-color="#e9b86c" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="peak-frost" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c9d6d0" stop-opacity="0.22" />
          <stop offset="100%" stop-color="#0c1a16" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="snow-bank" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#203831" />
          <stop offset="100%" stop-color="#0c1a16" />
        </linearGradient>
      </defs>

      <!-- Distant misty Alpine peaks -->
      <path d="M-20 360 L110 218 L242 292 L396 184 L568 278 L718 164 L896 276 L1068 176 L1246 272 L1388 198 L1460 258 L1460 360 Z" fill="#10221d" />
      <path d="M396 184 L452 216 L414 226 L380 212 Z M718 164 L782 204 L738 214 L694 198 Z M1068 176 L1128 212 L1082 220 L1042 202 Z" fill="url(#peak-frost)" />

      <!-- Midground evergreen ridge -->
      <path d="M-20 360 Q210 286 460 302 T980 298 T1460 290 L1460 360 Z" fill="#0d1e19" />
      <path d="${farPines}" fill="#0d1e19" />

      <!-- Warm chalet window halos (radial gradients, zero blur filter repaints) -->
      <g>
        <circle cx="290" cy="296" r="28" fill="url(#village-window-glow)" style="animation: candle-flicker-a 3.4s ease-in-out infinite" />
        <circle cx="318" cy="296" r="24" fill="url(#village-window-glow)" style="animation: candle-flicker-b 4.1s ease-in-out infinite" />
        <circle cx="678" cy="282" r="34" fill="url(#village-window-glow)" style="animation: candle-flicker-c 2.9s ease-in-out infinite" />
        <circle cx="718" cy="282" r="38" fill="url(#village-window-glow)" style="animation: candle-flicker-a 5.3s ease-in-out infinite" />
        <circle cx="758" cy="282" r="30" fill="url(#village-window-glow)" style="animation: candle-flicker-b 3.7s ease-in-out infinite" />
        <circle cx="1116" cy="296" r="28" fill="url(#village-window-glow)" style="animation: candle-flicker-c 4.7s ease-in-out infinite" />
        <circle cx="1162" cy="296" r="26" fill="url(#village-window-glow)" style="animation: candle-flicker-a 3.1s ease-in-out infinite" />
      </g>

      <!-- Left timber chalet -->
      <g transform="translate(238, 250)">
        <rect x="24" y="-6" width="9" height="24" fill="#091511" />
        <polygon points="0,32 56,0 112,32" fill="#091511" />
        <path d="M-5 32 L56 -2 L117 32 L110 35 L56 5 L2 35 Z" fill="#c9d5ce" fill-opacity="0.34" />
        <rect x="10" y="31" width="92" height="72" fill="#091511" />
        <rect x="44" y="38" width="16" height="18" rx="1" fill="#f3c97c" style="animation: candle-flicker-a 3.4s ease-in-out infinite" />
        <rect x="72" y="38" width="14" height="18" rx="1" fill="#e9b86c" style="animation: candle-flicker-b 4.1s ease-in-out infinite" />
        <path d="M44 47 H60 M52 38 V56" stroke="#091511" stroke-width="1.6" />
      </g>

      <!-- Center Alpine chapel & lodge -->
      <g transform="translate(642, 224)">
        <rect x="72" y="-2" width="10" height="28" fill="#081310" />
        <polygon points="0,38 78,-10 156,38" fill="#081310" />
        <path d="M-6 38 L78 -12 L162 38 L153 41 L78 -5 L3 41 Z" fill="#dce5e0" fill-opacity="0.38" />
        <rect x="12" y="36" width="132" height="100" fill="#081310" />
        <!-- Spire behind lodge -->
        <polygon points="-24,40 -10,-32 4,40" fill="#0a1713" />
        <line x1="-10" y1="-44" x2="-10" y2="-32" stroke="#c6a468" stroke-width="1.6" />
        <line x1="-15" y1="-39" x2="-5" y2="-39" stroke="#c6a468" stroke-width="1.4" />
        <!-- Arched glowing panes -->
        <path d="M29 66 V52 A7 7 0 0 1 43 52 V66 Z" fill="#f2c678" style="animation: candle-flicker-c 2.9s ease-in-out infinite" />
        <path d="M68 72 V50 A9 9 0 0 1 86 50 V72 Z" fill="#fff0c4" style="animation: candle-flicker-a 5.3s ease-in-out infinite" />
        <path d="M111 66 V52 A7 7 0 0 1 125 52 V66 Z" fill="#e9b86c" style="animation: candle-flicker-b 3.7s ease-in-out infinite" />
        <path d="M68 60 H86 M77 41 V72" stroke="#081310" stroke-width="1.8" />
      </g>

      <!-- Right gabled chalet -->
      <g transform="translate(1082, 246)">
        <rect x="61" y="-8" width="9" height="24" fill="#091511" />
        <polygon points="0,34 62,-2 124,34" fill="#091511" />
        <path d="M-5 34 L62 -4 L129 34 L121 37 L62 3 L3 37 Z" fill="#cdd9d3" fill-opacity="0.34" />
        <rect x="12" y="33" width="100" height="80" fill="#091511" />
        <rect x="26" y="42" width="16" height="19" rx="1" fill="#f4cb80" style="animation: candle-flicker-c 4.7s ease-in-out infinite" />
        <rect x="72" y="42" width="16" height="19" rx="1" fill="#e9b86c" style="animation: candle-flicker-a 3.1s ease-in-out infinite" />
        <path d="M26 51 H42 M34 42 V61 M72 51 H88 M80 42 V61" stroke="#091511" stroke-width="1.6" />
      </g>

      <!-- Foreground pines & snowdrift floor joining Act II cleanly -->
      <path d="${nearPines}" fill="#081310" />
      <path d="M-20 360 Q280 318 680 338 T1460 326 L1460 360 Z" fill="url(#snow-bank)" />
      <path d="M-20 342 Q320 314 700 336 T1460 326 L1460 360 L-20 360 Z" fill="#0c1a16" />
    </svg>
  `;

  return CHIMNEY_ANCHORS;
}
