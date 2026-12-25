import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, '..');
const PUBLIC_ASSETS_DIR = path.join(ROOT_DIR, 'public', 'assets');

const USER_AGENT =
  'NoelAlmanacBuilder/1.0 (https://github.com/PhamMinhTriet005/Christmas; contact: github)';
const REQUEST_DELAY_MS = 450;
const MAX_RETRIES = 3;
const MIN_VALID_BYTES = 1024;
const FORCE_DOWNLOAD = process.argv.includes('--force');

/**
 * Curated & visually verified real primary assets from Wikimedia Commons & The Met
 * (100% CC0 / Public Domain — zero watermarks, zero AI-generated imagery).
 * @type {Array<{ output: string; title: string; width?: number }>}
 */
const ASSETS = [
  {
    output: 'images/hero-hallstatt.jpg',
    title: 'File:Winter_town_(Unsplash).jpg',
    width: 1920,
  },
  {
    output: 'images/forest-nocturne.jpg',
    title: 'File:Winter_evergreen_forest_(Unsplash).jpg',
    width: 1600,
  },
  {
    output: 'images/santa-nast-1881.jpg',
    title: 'File:Merry_Old_Santa_Claus,_by_Thomas_Nast,_1881.jpg',
    width: 1000,
  },
  {
    output: 'images/jultomte-god-jul.jpg',
    title: 'File:Nystrom_God-Jul_10.jpg',
  },
  {
    output: 'images/night-before-1915.jpg',
    title: 'File:The_Night_Before_Christmas-1915-024.jpg',
    width: 1100,
  },
  {
    output: 'images/bentley-met.jpg',
    title: 'File:-Snow_Crystal-_MET_DP351879.jpg',
    width: 1200,
  },
  {
    output: 'images/bentley-78.jpg',
    title: 'File:,Snow_crystal_with_broad_branches_78.jpg',
    width: 1000,
  },
  {
    output: 'images/bentley-419.jpg',
    title: 'File:,Snow_crystal_with_sectorlike_branches_419.jpg',
    width: 1000,
  },
  {
    output: 'images/bentley-plate-1902.jpg',
    title: 'File:SnowflakesWilsonBentley.jpg',
    width: 1100,
  },
  {
    output: 'images/botanical-holly.jpg',
    title: 'File:Illustration_Ilex_aquifolium0.jpg',
    width: 1000,
  },
  {
    output: 'images/botanical-mistletoe.jpg',
    title: 'File:Illustration_Viscum_album0.jpg',
    width: 1000,
  },
  {
    output: 'images/botanical-spruce.jpg',
    title: 'File:Illustration_Picea_abies0.jpg',
    width: 1000,
  },
  {
    output: 'images/hearth-wreath.jpg',
    title: 'File:Christmas_Wreath_(Unsplash).jpg',
    width: 1400,
  },
  {
    output: 'images/christmas-bells.jpg',
    title: 'File:Christmas_(Unsplash).jpg',
    width: 1400,
  },
  {
    output: 'ornaments/aldus-leaf.svg',
    title: 'File:Aldus_leaf.svg',
  },
  {
    output: 'ornaments/cul-de-lampe.svg',
    title: 'File:CulDeLampe_Fleuron.svg',
  },
  {
    output: 'audio/silent-night.mp3',
    title: 'File:Silent_Night_(Kevin_MacLeod)_(ISRC_USUAN1100075).oga',
    audioDerivative: 'audio/mpeg',
  },
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, attempt = 1) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: '*/*',
    },
  });

  if ((response.status === 429 || response.status === 503) && attempt <= MAX_RETRIES) {
    const backoffMs = attempt * 1800;
    console.warn(
      `  [retry ${attempt}/${MAX_RETRIES}] HTTP ${response.status} — waiting ${backoffMs}ms`,
    );
    await sleep(backoffMs);
    return fetchWithRetry(url, attempt + 1);
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText} for ${url}`);
  }

  return response;
}

async function fileExistsAndValid(filePath) {
  try {
    const info = await stat(filePath);
    return info.isFile() && info.size > MIN_VALID_BYTES;
  } catch {
    return false;
  }
}

async function resolveDownloadUrl(title, width, audioDerivative) {
  if (audioDerivative) {
    const params = new URLSearchParams({
      action: 'query',
      titles: title,
      prop: 'videoinfo',
      viprop: 'derivatives',
      format: 'json',
    });
    const apiUrl = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
    const response = await fetchWithRetry(apiUrl);
    const payload = await response.json();
    const pages = Object.values(payload?.query?.pages ?? {});
    const derivatives = pages[0]?.videoinfo?.[0]?.derivatives ?? [];
    const match = derivatives.find((item) => item?.type === audioDerivative);
    if (!match?.src) {
      throw new Error(`No ${audioDerivative} derivative returned for ${title}`);
    }
    return match.src;
  }

  const params = new URLSearchParams({
    action: 'query',
    titles: title,
    prop: 'imageinfo',
    iiprop: 'url|size',
    format: 'json',
  });
  if (width) {
    params.set('iiurlwidth', String(width));
  }

  const apiUrl = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const response = await fetchWithRetry(apiUrl);
  const payload = await response.json();
  const pages = Object.values(payload?.query?.pages ?? {});
  const page = pages[0];
  const info = page?.imageinfo?.[0];

  if (!info) {
    throw new Error(`No imageinfo returned for ${title}`);
  }

  if (width && info.thumburl && info.width > width) {
    return info.thumburl;
  }
  return info.url;
}

async function main() {
  console.log(`Fetching ${ASSETS.length} verified archival assets into public/assets/...`);
  let downloaded = 0;
  let skipped = 0;
  const failures = [];

  for (const asset of ASSETS) {
    const targetPath = path.join(PUBLIC_ASSETS_DIR, asset.output);
    await mkdir(path.dirname(targetPath), { recursive: true });

    if (!FORCE_DOWNLOAD && (await fileExistsAndValid(targetPath))) {
      skipped += 1;
      console.log(`  [skip] ${asset.output}`);
      continue;
    }

    try {
      const downloadUrl = await resolveDownloadUrl(asset.title, asset.width, asset.audioDerivative);
      await sleep(REQUEST_DELAY_MS);
      const fileResponse = await fetchWithRetry(downloadUrl);
      const buffer = Buffer.from(await fileResponse.arrayBuffer());

      if (buffer.length < 256) {
        throw new Error(`Downloaded payload too small (${buffer.length} bytes)`);
      }

      await writeFile(targetPath, buffer);
      downloaded += 1;
      console.log(`  [ok]   ${asset.output} (${(buffer.length / 1024).toFixed(1)} KB)`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push({ asset: asset.output, message });
      console.error(`  [fail] ${asset.output}: ${message}`);
    }

    await sleep(REQUEST_DELAY_MS);
  }

  console.log(`\nDone: ${downloaded} downloaded, ${skipped} skipped, ${failures.length} failed.`);
  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

await main();
