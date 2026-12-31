import type { APIRoute } from 'astro';
import { siteUrl } from '../lib/site';

// Generated at build time from Astro.site (astro.config.mjs / SITE_URL env),
// so the sitemap URL can never drift from the canonical domain.
export const GET: APIRoute = ({ site }) => {
  const base = siteUrl(site);
  const body = `User-agent: *
Allow: /

Sitemap: ${base}/sitemap-index.xml
`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
