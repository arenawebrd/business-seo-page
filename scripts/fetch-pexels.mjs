// fetch-pexels.mjs — download hero + section images from Pexels.
// Plain JavaScript (no TypeScript syntax); reads PEXEL_API from .env or the environment.
//
// For every blog post it reads the `images:` map in the Markdown frontmatter
// ({ section: { query, alt } }), downloads one landscape photo per section to
// src/assets/blog/<post-slug>/<section>.jpg, and writes photographer
// attribution to src/content/pexels.json (consumed by src/lib/images.ts and
// the section-image remark plugin).
//
// Usage:  node tools/fetch-pexels.mjs [--force]
//   --force   re-download even if the file already exists

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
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

// ── Parse the images map out of a post's frontmatter ─────────────────────────
function parseImagesBlock(markdown) {
  const frontmatter = markdown.split(/^---$/m)[1] ?? '';
  const slug = frontmatter.match(/^slug:\s*"?([^"\n]+)"?\s*$/m)?.[1]?.trim();
  const images = {};
  let inImages = false;
  let current = null;
  for (const line of frontmatter.split('\n')) {
    if (/^images:\s*$/.test(line)) { inImages = true; continue; }
    if (inImages && /^[^\s]/.test(line)) break;
    if (!inImages) continue;
    const section = line.match(/^  ([\w-]+):\s*$/);
    if (section) { current = section[1]; images[current] = {}; continue; }
    const field = line.match(/^    (query|alt):\s*(.+?)\s*$/);
    if (current && field) images[current][field[1]] = field[2].replace(/^"|"$/g, '');
  }
  return { slug, images };
}

function imageSlugFor(slug) {
  if (/^plumber-for-low-water-pressure(-v[23])?$/.test(slug)) return 'plumber-for-low-water-pressure';
  return slug.replace(/-v[23]$/, '');
}

// ── Pexels API ────────────────────────────────────────────────────────────────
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

// ── Main ──────────────────────────────────────────────────────────────────────
const blogDir = join(root, 'src/content/blog');
const pexelsPath = join(root, 'src/content/pexels.json');
const pexels = existsSync(pexelsPath) ? JSON.parse(readFileSync(pexelsPath, 'utf8')) : {};

let downloaded = 0;
let skipped = 0;
let missing = 0;

for (const file of readdirSync(blogDir)) {
  if (!file.endsWith('.md')) continue;
  const { slug, images } = parseImagesBlock(readFileSync(join(blogDir, file), 'utf8'));
  if (!slug || Object.keys(images).length === 0) continue;
  const imageSlug = imageSlugFor(slug);
  pexels[imageSlug] ??= {};

  for (const [section, { query, alt }] of Object.entries(images)) {
    const dest = join(root, 'src/assets/blog', imageSlug, `${section}.jpg`);
    const haveFile = existsSync(dest);
    const haveAttribution = Boolean(pexels[imageSlug][section]?.photographer);

    if (!PEXEL_API) {
      if (haveFile && haveAttribution) { skipped++; continue; }
      console.warn(`! No PEXEL_API and no usable local image for ${imageSlug}/${section} — set PEXEL_API in .env`);
      missing++;
      continue;
    }
    if (haveFile && haveAttribution && !force) { skipped++; continue; }

    const photos = await searchPexels(query ?? alt ?? section);
    if (photos.length === 0) { console.warn(`! No Pexels results for "${query}" (${section})`); missing++; continue; }
    const photo = photos[0];

    if (!haveFile || force) {
      mkdirSync(dirname(dest), { recursive: true });
      await downloadImage(photo.src.large2x ?? photo.src.large, dest);
      downloaded++;
      console.log(`✓ ${imageSlug}/${section}.jpg`);
    }
    pexels[imageSlug][section] = {
      alt: alt ?? photo.alt ?? section,
      photographer: photo.photographer,
      photographerUrl: photo.photographer_url,
      pexelsUrl: photo.url,
      width: photo.width,
      height: photo.height,
    };
  }
}

writeFileSync(pexelsPath, JSON.stringify(pexels, null, 2) + '\n');
console.log(`\nDone. Downloaded: ${downloaded}, already present: ${skipped}, missing: ${missing}.`);
if (missing > 0) process.exit(1);
