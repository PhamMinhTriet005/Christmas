# NOËL — An Illustrated Winter Almanac

A bespoke static Christmas landing page crafted like a 19th-century European winter almanac. Every visual element is sourced from verified **Public Domain** and **CC0** primary archives, paired with handcrafted inline SVG scenes, a 3-layer HTML5 Canvas snowfall and stardust engine, scroll-choreographed GSAP motion, and an opt-in procedural Web Audio winter soundscape.

**Craft Principles:** Zero AI-generated imagery, zero emoji or generic UI icon libraries, zero framework runtime bloat, and zero stock marketing copy. All editorial prose draws on historical engraving provenance, meteorological notes, and public-domain verse.

---

## Experience & Interactive Features

The page alternates between **nocturnal snowy exterior chapters** (`#0C1A16` / `#142822`) and **warm candlelit parchment spreads** (`#F5F0E6`), unified by a subtle inline SVG `<feTurbulence>` print-stock grain overlay.

| Section      | Act / Chapter                  | Key Visual & Interactive Elements                                                                                                                                                                                                                                                                                                                                                                |
| ------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Masthead** | Fixed Almanac Bar              | Live `tabular-nums` countdown (automatically aware of Christmas Day and the Twelve Days of Christmas), snowfall intensity cycle (`Gentle` / `Flurry` / `Still`), opt-in ambient sound toggle (`Off` / `On`), and a `1px` brass scroll-progress bar.                                                                                                                                              |
| **Act I**    | Nocturnal Overture             | Full-bleed winter Hallstatt backdrop beneath an architectural brass arch, `SplitText` display reveal, classical _Cul-de-lampe_ fleuron, and a handcrafted multi-plane SVG Alpine village with staggered flickering candlelit windows and subtle Canvas chimney smoke wisps.                                                                                                                      |
| **Act II**   | Heritage & Engraving           | Asymmetric 60/40 parchment spreads pairing Thomas Nast's _Merry Old Santa Claus_ (1881), Jenny Nyström's _God Jul!_ (_Jultomte_ & Yule goat), and Arthur Rackham's _The Night Before Christmas_ (1915) beside excerpted 1823 stanzas by Clement Clarke Moore with an oxblood drop cap.                                                                                                           |
| **Act III**  | Midnight Sleigh Interlude      | Full-bleed nocturnal evergreen horizon with a crescent moon, `DrawSVGPlugin`-traced winter constellations, and a scroll-scrubbed `MotionPathPlugin` silhouette of Santa's sleigh and reindeer team emitting golden champagne stardust into the live Canvas.                                                                                                                                      |
| **Act IV-A** | The Snow Crystal Cabinet       | Interactive 4-specimen viewer of Wilson A. Bentley's 1890–1902 snow crystal photomicrographs (`screen` blend for black-velvet plates, archival vellum framing for mounted cards), complete with keyboard arrow navigation and subtle desktop pointer tilt.                                                                                                                                       |
| **Act IV-B** | Winter Botanical Herbarium     | Three museum-framed plates from Otto Wilhelm Thomé's _Flora von Deutschland_ (1885) — _Ilex aquifolium_ (holly), _Viscum album_ (mistletoe), and _Picea abies_ (Norway spruce) — blended onto parchment with `mix-blend-mode: multiply`.                                                                                                                                                         |
| **Act V**    | Candlelit Hearth & Snow Globe  | **Four Advent Tapers:** Clickable brass candelabra (`Stillness`, `Warmth`, `Kinship`, `Wonder`) whose lit state progressively warms `--hearth-warmth` (`0` → `1`) across the chamber while sounding celesta notes. **Alpine Snow Globe:** Dedicated Canvas particle physics inside an SVG glass dome with drag-to-swirl vortex energy and a spring-shake trigger.                                |
| **Act VI**   | Winter Table & North Pole Post | Staggered CC0 photography triptych followed by an interactive cotton-paper postcard studio. Choose from three bespoke engraved SVG postage stamps (_Polar Star_, _Alpine Stag_, _Spruce Bough_), compose a message, and press **Seal & Postmark** to trigger an oxblood wax-seal drop, `DrawSVGPlugin` emblem trace, stardust burst, celesta arpeggio, and a shareable `#card=<base64url>` link. |
| **Act VII**  | Solstice Colophon              | Closing _Cul-de-lampe_ tailpiece, solstice coordinates (`66°33′N · 25°50′E`), expandable archival provenance ledger, and a smooth **Return to First Snow** action.                                                                                                                                                                                                                               |

### Procedural Web Audio Soundscape

Muted by default and initialized strictly on user interaction (zero external MP3/OGG files):

- **Alpine Wind:** Looping 5-second pink-noise buffer (Paul Kellet's 7-pole approximation) shaped by an LFO-swept bandpass filter (`360 Hz`, `Q: 2.6`).
- **Distant Hearth:** Lowpass rumble (`135 Hz`) blended with a sparse procedural ember-crackle impulse buffer (`2200 Hz` bandpass).
- **Celesta Chimes:** Additive-synthesis bell tones (fundamental + `2.76×` and `4.02×` partials) tuned to a D-Lydian pentatonic scale through a synthetic stereo `ConvolverNode` reverb tail.

---

## Tech Stack & Performance

- **Build Tool:** [Vite 8](https://vite.dev/) (`base: './'` static output in `dist/`)
- **Language:** TypeScript 5 (`strict: true`, zero framework runtime overhead)
- **Styling:** Handcrafted modular CSS with custom properties, `isolation: isolate` blend layers, and responsive breakpoints (`1024px`, `680px`)
- **Motion:** [GSAP 3.15](https://gsap.com/) (`ScrollTrigger`, `SplitText`, `DrawSVGPlugin`, `MotionPathPlugin` — standard no-charge license) synchronized with [Lenis 1.3](https://lenis.darkroom.engineering/) via `gsap.ticker`
- **Graphics & Audio:** Pre-baked offscreen sprite HTML5 Canvas (`dpr` capped at `2`), inline handcrafted SVGs, and native Web Audio API

Measured production build output (`npm run build`):

- `dist/index.html`: `22.96 kB` (`5.88 kB` gzipped)
- `dist/assets/index-*.css`: `25.41 kB` (`6.39 kB` gzipped)
- `dist/assets/index-*.js`: `225.88 kB` (`82.74 kB` gzipped — includes GSAP, plugins, Lenis, Canvas physics, and Web Audio)

---

## Architecture & Directory Layout

```text
Christmas/
├── index.html                    # Semantic HTML5 document & Google Fonts preconnect
├── vite.config.ts                # Static relative-base build config (base: './')
├── tsconfig.json                 # Strict ES2022 TypeScript configuration
├── eslint.config.js              # ESLint 9 flat config (Google TS Style rules)
├── .prettierrc.json              # Prettier formatting config
├── .editorconfig                 # Editor whitespace & newline defaults
├── CREDITS.md                    # Full provenance table for all 16 primary assets
├── scripts/
│   └── fetch-assets.mjs          # Polite Wikimedia Commons downloader with retries
├── public/
│   └── assets/
│       ├── images/               # 14 locally cached archival & CC0 photographs
│       └── ornaments/            # 2 classical historical SVG fleurons
└── src/
    ├── main.ts                   # Application bootstrap & masthead control wiring
    ├── audio/
    │   └── winterAudio.ts        # Opt-in procedural Web Audio wind, hearth & chimes
    ├── canvas/
    │   └── snowEngine.ts         # 3-layer sprite Canvas snowfall, smoke & stardust
    ├── components/
    │   ├── candleHearth.ts       # Interactive 4-candle brass Advent candelabra
    │   ├── countdown.ts          # Calendar-aware Christmas / Twelfth Night countdown
    │   ├── postcardStudio.ts     # North Pole postcard & wax-seal composer (#card=)
    │   ├── snowGlobe.ts          # Canvas-inside-SVG glass dome snow globe physics
    │   └── specimenCabinet.ts    # Wilson Bentley 1890–1902 plate cabinet
    ├── motion/
    │   └── scrollChoreography.ts # Lenis + GSAP ScrollTrigger/SplitText/MotionPath
    ├── scenes/
    │   ├── alpineVillageSvg.ts   # Multi-plane hero chalet silhouette & chimneys
    │   ├── sleighSkySvg.ts       # Crescent moon, constellations & Santa sleigh arc
    │   └── stampsAndSealsSvg.ts  # 3 engraved postage stamps & oxblood wax seal SVGs
    └── styles/
        ├── tokens.css            # Palette, typography, spacing & motion variables
        ├── base.css              # Reset, [hidden] rule, grain overlay & shared motifs
        └── sections.css          # Act I–VII layouts, blend rules & breakpoints
```

---

## Design System

### Color Palette — _Alpine Nocturne & Antique Parchment_

| Token           | Hex       | Usage                                                               |
| --------------- | --------- | ------------------------------------------------------------------- |
| `--spruce-deep` | `#0C1A16` | Primary nocturnal canvas (Hero, Sleigh Interlude, Hearth, Colophon) |
| `--spruce-mid`  | `#142822` | Elevated dark cabinet ground (Wilson Bentley snow crystals)         |
| `--parchment`   | `#F5F0E6` | Warm interior editorial folio ground                                |
| `--vellum`      | `#FAF7F0` | Postcard cotton stock & archival plate mats                         |
| `--ink-dark`    | `#1E2421` | Primary prose ink on parchment                                      |
| `--frost-ivory` | `#F2ECE1` | Primary display ink on nocturnal spruce                             |
| `--brass`       | `#C6A468` | Hairline `1px` architectural frames, stars, and rules               |
| `--oxblood`     | `#7A1F24` | Wax seals, drop caps, postmark ink, and primary seal action         |

### Typography (Google Fonts)

- **Display Serif:** `Cormorant Garamond` (300–600, upright & italic) — editorial headlines pairing upright and sweeping italic words.
- **Calligraphic Accent:** `Pinyon Script` (400) — reserved sparingly for the postcard salutation.
- **Body & UI Sans:** `DM Sans` (300–500) — clean narrative legibility.
- **Almanac Telemetry Mono:** `IBM Plex Mono` (300–400) — `tabular-nums` countdowns, plate numbers, solstice coordinates, and postmarks.

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20`
- **npm** `>= 10`

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Re-fetch archival assets from Wikimedia Commons
#    All 16 verified assets are already committed inside public/assets/.
npm run fetch-assets

# 3. Start the Vite dev server
npm run dev
```

### Available Scripts

| Command                | Description                                                                         |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `npm run dev`          | Starts local Vite dev server with hot reload                                        |
| `npm run build`        | Builds static production bundle into `dist/`                                        |
| `npm run preview`      | Serves the production `dist/` build locally                                         |
| `npm run fetch-assets` | Downloads any missing assets into `public/assets/` (pass `-- --force` to overwrite) |
| `npm run typecheck`    | Runs strict TypeScript checking (`tsc --noEmit`)                                    |
| `npm run lint`         | Runs ESLint 9 with Google TypeScript Style Guide rules                              |
| `npm run format`       | Formats repository files with Prettier                                              |
| `npm run format:check` | Checks formatting without modifying files                                           |
| `npm run verify`       | Runs `typecheck`, `lint`, `format:check`, and `build` in sequence                   |

---

## Static Deployment

Because `vite.config.ts` sets `base: './'` and all primary assets are stored locally under `public/assets/`, the compiled `dist/` directory deploys cleanly to any static host — including root domains and repository subpaths:

- **GitHub Pages:** Publish the `dist/` folder via GitHub Actions (`actions/upload-pages-artifact` + `actions/deploy-pages`).
- **Cloudflare Pages / Netlify / Vercel:** Set build command to `npm run build` and output directory to `dist`.

---

## Engineering Standards, Accessibility & Security

- **Style Enforcement:** Follows the Google TypeScript Style Guide (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, explicit return types on exported functions, `naming-convention`, `2-space` indent, single quotes, trailing commas) enforced by `npm run verify`.
- **Commit Convention:** Repository history uses [Conventional Commits](https://www.conventionalcommits.org/) (`chore(...)`, `feat(...)`, `fix(...)`, `docs(...)`).
- **Motion & Performance Hygiene:** All GSAP choreography runs inside `gsap.matchMedia()` so `(prefers-reduced-motion: reduce)` cleanly disables smooth scroll, loops, and scrub effects while rendering composed static states. The Canvas engine pauses automatically when the browser tab is hidden (`visibilitychange`) and clamps delta time (`<= 0.05s`).
- **Accessibility:** Includes a skip-to-content link, semantic `<header>`/`<main>`/`<section>`/`<footer>` landmarks, keyboard arrow support on the specimen cabinet tablist, focus-visible brass outlines, and `aria-live` updates on interactive controls.
- **Postcard Hash Safety:** Incoming `#card=<base64url>` payloads are length-clamped, validated against an allowlist of stamp IDs, and inserted strictly via `.textContent` — never `innerHTML` — preventing XSS.

---

## Archival Provenance & License

- **Assets & Verse:** Full attribution, dates, licenses, and Wikimedia Commons source links for all 16 primary works are listed in [CREDITS.md](./CREDITS.md).
- **Source Code:** Licensed under the [MIT License](./LICENSE) — Copyright (c) 2026 Pham Minh Triet.
