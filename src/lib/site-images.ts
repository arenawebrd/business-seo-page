import type { ImageMetadata } from 'astro';
import siteImagesData from '../content/site-images.json';

export interface SiteImageData {
  src: ImageMetadata;
  alt: string;
  photographer?: string;
  photographerUrl?: string;
  pexelsUrl?: string;
}

interface SiteImageMeta {
  alt?: string;
  photographer?: string;
  photographerUrl?: string;
  pexelsUrl?: string;
}

const attribution = siteImagesData as Record<string, SiteImageMeta>;

const assets = import.meta.glob('/src/assets/site/**/*.jpg', {
  eager: true,
}) as Record<string, { default: ImageMetadata }>;

/** Site-wide photo by key, e.g. "home-plumber", "service-toilet-repair". */
export function getSiteImage(key: string): SiteImageData | undefined {
  const src = assets[`/src/assets/site/${key}.jpg`]?.default;
  if (!src) return undefined;
  const meta = attribution[key];
  return {
    src,
    alt: meta?.alt ?? key.replaceAll('-', ' '),
    photographer: meta?.photographer,
    photographerUrl: meta?.photographerUrl,
    pexelsUrl: meta?.pexelsUrl,
  };
}

/** Hero photo for a service page, keyed by service slug (src/assets/site/service-<slug>.jpg). */
export function getServiceImage(slug: string): SiteImageData | undefined {
  return getSiteImage(`service-${slug}`);
}
