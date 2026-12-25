/**
 * Identifier union for the three engraved North Pole postage stamps.
 */
export type StampId = 'polar-star' | 'alpine-stag' | 'spruce-bough';

/**
 * Definition of a vintage perforated SVG postage stamp.
 */
export interface StampDefinition {
  readonly id: StampId;
  readonly label: string;
  readonly denomination: string;
  readonly bgHex: string;
  readonly motifSvg: string;
}

const STAMP_EMBLEMS: Readonly<Record<StampId, string>> = {
  'polar-star': `
    <path class="seal-emblem" d="M40 16 L43 34 L62 40 L43 46 L40 64 L37 46 L18 40 L37 34 Z" fill="none" stroke="#dfc79a" stroke-width="1.8" stroke-linejoin="round" />
    <circle class="seal-emblem" cx="40" cy="40" r="3" fill="#dfc79a" />
  `,
  'alpine-stag': `
    <path class="seal-emblem" d="M32 58 L35 42 L40 38 L45 42 L48 58" fill="none" stroke="#dfc79a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
    <path class="seal-emblem" d="M40 38 C38 28 31 24 26 20 M33 27 L31 20 M31 24 L25 26" fill="none" stroke="#dfc79a" stroke-width="1.6" stroke-linecap="round" />
    <path class="seal-emblem" d="M40 38 C42 28 49 24 54 20 M47 27 L49 20 M49 24 L55 26" fill="none" stroke="#dfc79a" stroke-width="1.6" stroke-linecap="round" />
  `,
  'spruce-bough': `
    <path class="seal-emblem" d="M40 18 V62" fill="none" stroke="#dfc79a" stroke-width="1.6" stroke-linecap="round" />
    <path class="seal-emblem" d="M40 24 L28 36 M40 24 L52 36 M40 35 L24 49 M40 35 L56 49 M40 46 L26 58 M40 46 L54 58" fill="none" stroke="#dfc79a" stroke-width="1.6" stroke-linecap="round" />
  `,
};

/**
 * Curated engraved postage stamps for the North Pole Postcard Studio.
 */
export const STAMPS: readonly StampDefinition[] = [
  {
    id: 'polar-star',
    label: 'Polar Star',
    denomination: '25¢',
    bgHex: '#0c1a16',
    motifSvg: `
      <circle cx="38" cy="40" r="19" fill="none" stroke="#c6a468" stroke-width="0.9" stroke-dasharray="2 3" />
      <path d="M38 17 L41 36 L60 40 L41 44 L38 63 L35 44 L16 40 L35 36 Z" fill="#dfc79a" />
      <circle cx="38" cy="40" r="3" fill="#0c1a16" />
    `,
  },
  {
    id: 'alpine-stag',
    label: 'Alpine Stag',
    denomination: '25¢',
    bgHex: '#7a1f24',
    motifSvg: `
      <path d="M30 60 L33 44 L38 39 L43 44 L46 60" fill="none" stroke="#f5f0e6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M38 39 C36 28 29 24 22 20 M31 27 L29 19 M29 23 L22 26" fill="none" stroke="#f5f0e6" stroke-width="1.5" stroke-linecap="round" />
      <path d="M38 39 C40 28 47 24 54 20 M45 27 L47 19 M47 23 L54 26" fill="none" stroke="#f5f0e6" stroke-width="1.5" stroke-linecap="round" />
    `,
  },
  {
    id: 'spruce-bough',
    label: 'Spruce Bough',
    denomination: '25¢',
    bgHex: '#1c3a32',
    motifSvg: `
      <path d="M38 18 V62" fill="none" stroke="#dfc79a" stroke-width="1.6" stroke-linecap="round" />
      <path d="M38 22 L27 33 M38 22 L49 33 M38 33 L22 46 M38 33 L54 46 M38 45 L24 57 M38 45 L52 57" fill="none" stroke="#dfc79a" stroke-width="1.6" stroke-linecap="round" />
      <circle cx="38" cy="18" r="2.2" fill="#f5f0e6" />
    `,
  },
];

/**
 * Generates perforated SVG markup for the given North Pole postage stamp.
 */
export function renderStampSvg(stamp: StampDefinition): string {
  return `
    <svg viewBox="0 0 76 94" width="76" height="94" role="img" aria-label="${stamp.label} postage stamp">
      <rect x="2" y="2" width="72" height="90" fill="#faf7f0" stroke="#c8bda7" stroke-width="1" stroke-dasharray="3 3" />
      <rect x="7" y="7" width="62" height="80" fill="${stamp.bgHex}" />
      <rect x="10" y="10" width="56" height="74" fill="none" stroke="#c6a468" stroke-width="0.7" stroke-opacity="0.72" />
      <g transform="translate(0, 4)">${stamp.motifSvg}</g>
      <text x="38" y="80" text-anchor="middle" fill="#dfc79a" font-family="IBM Plex Mono, monospace" font-size="5.2" letter-spacing="0.85">N. POLE · ${stamp.denomination}</text>
    </svg>
  `;
}

/**
 * Generates the sculpted oxblood wax seal SVG containing the matching embossed brass motif.
 */
export function createWaxSealSvg(stampId: StampId): string {
  const emblem = STAMP_EMBLEMS[stampId];
  return `
    <svg viewBox="0 0 80 80" width="98" height="98" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="wax-grad-${stampId}" cx="36%" cy="32%" r="68%">
          <stop offset="0%" stop-color="#9e2a31" />
          <stop offset="56%" stop-color="#7a1f24" />
          <stop offset="100%" stop-color="#4e1014" />
        </radialGradient>
      </defs>
      <path
        d="M40 3 C51 2 62 7 69 16 C76 25 79 38 75 50 C72 62 63 72 51 76 C39 80 25 77 16 69 C7 60 2 47 5 34 C8 20 17 10 29 5 C33 4 36 3 40 3 Z"
        fill="url(#wax-grad-${stampId})"
      />
      <circle cx="40" cy="40" r="28" fill="none" stroke="#531317" stroke-width="2" stroke-opacity="0.68" />
      <circle cx="40" cy="40" r="25" fill="none" stroke="#c6a468" stroke-width="0.9" stroke-opacity="0.58" />
      ${emblem}
    </svg>
  `;
}
