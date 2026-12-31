import type { ImageMetadata } from 'astro';
import pexelsData from '../content/pexels.json';

export interface PexelsAttribution {
  alt: string;
  photographer: string;
  photographerUrl: string;
  pexelsUrl: string;
  width: number;
  height: number;
}

const attribution = pexelsData as Record<string, Record<string, PexelsAttribution>>;

const assets = import.meta.glob('/src/assets/blog/**/*.jpg', {
  eager: true,
}) as Record<string, { default: ImageMetadata }>;

const assetFor = (imageSlug: string, section: string): ImageMetadata | undefined =>
  assets[`/src/assets/blog/${imageSlug}/${section}.jpg`]?.default;

/** Post slugs can carry demo suffixes (-v2/-v3); Pexels folders do not. */
export function imageSlugFor(postSlug: string): string {
  if (postSlug === 'plumber-for-low-water-pressure' || /^plumber-for-low-water-pressure-v[23]$/.test(postSlug)) {
    return 'plumber-for-low-water-pressure';
  }
  if (postSlug === 'plumber-for-running-toilet' || postSlug === 'plumber-running-toilet') {
    return 'plumber-for-running-toilet';
  }
  return postSlug.replace(/-v[23]$/, '');
}

export interface BlogImage {
  src: ImageMetadata;
  alt: string;
  photographer?: string;
  photographerUrl?: string;
  pexelsUrl?: string;
}

/** Optimized hero/section image for a post, with Pexels attribution when available. */
export function getBlogImage(postSlug: string, section = 'hero'): BlogImage | undefined {
  const imageSlug = imageSlugFor(postSlug);
  const src = assetFor(imageSlug, section);
  if (!src) return undefined;
  const meta = attribution[imageSlug]?.[section];
  return {
    src,
    alt: meta?.alt ?? `Photo for ${section.replaceAll('-', ' ')}`,
    photographer: meta?.photographer,
    photographerUrl: meta?.photographerUrl,
    pexelsUrl: meta?.pexelsUrl,
  };
}
