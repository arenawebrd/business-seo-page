// Canonical site URL from astro.config.mjs (SITE_URL env), with trailing slash removed.
// The fallback is only used if Astro.site is missing; always set SITE_URL in production.
export const FALLBACK_SITE_URL = 'https://plumbing-co.example.com';

export function siteUrl(site: URL | undefined): string {
  return (site ?? new URL(FALLBACK_SITE_URL)).toString().replace(/\/$/, '');
}
