// fetch-site-images.mjs — download non-blog site images from Pexels.
// Plain JavaScript (no TypeScript syntax); reads PEXEL_API from .env or the environment.
//
// Reads the manifest in scripts/site-images.json ({ key: { query, alt } }),
// downloads one landscape photo per key to src/assets/site/<key>.jpg, and writes
// photographer attribution to src/content/site-images.json (consumed by
// src/lib/site-images.ts).
//
// Usage:  node scripts/fetch-site-images.mjs [--force]
//   --force   re-download even if the file already exists

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const force = process.argv.includes('--force');

// ── Tiny .env loader (no dependency) ─────────────────────────────────────────
function loadEnv() {
  const envPath = join(root, '.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match && !line.trim().startsWith('#')) {
      const [, key, value] = match;
      if (!(key in process.env)) process.env[key] = (value ?? '').replace(/^["']|["']$/g, '');
    }
  }
}
loadEnv();
const PEXEL_API = process.env.PEXEL_API;

const manifestPath = join(root, 'scripts/site-images.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

const outDir = join(root, 'src/assets/site');
const attributionPath = join(root, 'src/content/site-images.json');
const attribution = existsSync(attributionPath)
  ? JSON.parse(readFileSync(attributionPath, 'utf8'))
  : {};

async function searchPexels(query) {
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=3&orientation=landscape`;
  const response = await fetch(url, { headers: { Authorization: PEXEL_API } });
  if (!response.ok) throw new Error(`Pexels API error: ${response.status} for "${query}"`);
  const data = await response.json();
  return data.photos ?? [];
}

async function downloadImage(url, dest) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to download: ${url}`);
  writeFileSync(dest, Buffer.from(await response.arrayBuffer()));
}

let downloaded = 0;
let skipped = 0;
let missing = 0;

for (const [key, { query, alt }] of Object.entries(manifest)) {
  const dest = join(outDir, `${key}.jpg`);
  const haveFile = existsSync(dest);
  const haveAttribution = Boolean(attribution[key]?.photographer);

  if (!PEXEL_API) {
    if (haveFile && haveAttribution) {
      skipped++;
      continue;
    }
    console.warn(`! No PEXEL_API and no usable local image for site/${key} — set PEXEL_API in .env`);
    missing++;
    continue;
  }
  if (haveFile && haveAttribution && !force) {
    skipped++;
    continue;
  }

  try {
    const photos = await searchPexels(query ?? alt ?? key);
    if (photos.length === 0) {
      console.warn(`! No Pexels results for "${query}" (${key})`);
      missing++;
      continue;
    }
    const photo = photos[0];
    if (!haveFile || force) {
      mkdirSync(outDir, { recursive: true });
      await downloadImage(photo.src.large2x ?? photo.src.large, dest);
      downloaded++;
      console.log(`✓ site/${key}.jpg`);
    }
    attribution[key] = {
      alt: alt ?? photo.alt ?? key,
      photographer: photo.photographer,
      photographerUrl: photo.photographer_url,
      pexelsUrl: photo.url,
      width: photo.width,
      height: photo.height,
    };
  } catch (err) {
    console.warn(`! Failed for ${key}: ${err.message}`);
    missing++;
  }
}

writeFileSync(attributionPath, JSON.stringify(attribution, null, 2) + '\n');
console.log(`\nDone. Downloaded: ${downloaded}, already present: ${skipped}, missing: ${missing}.`);
if (missing > 0) process.exit(1);
