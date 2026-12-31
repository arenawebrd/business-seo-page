import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import sectionImages from './src/lib/remark-section-images.mjs';

// Single source of truth for the canonical domain. Override in CI/deploy
// with SITE_URL=https://your-real-domain.com — robots.txt and the sitemap
// both derive from this.
const site = process.env.SITE_URL ?? 'https://plumbing-co.example.com';

// Demo routes (/v1/…/v6/, /home-v2/…/home-v4/) are preview/showcase pages:
// they are noindex (see BaseLayout prop) and excluded from the sitemap.
const DEMO_ROUTE = /^\/(v[1-6]|home-v[234])\/$/;

export default defineConfig({
  site,
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    processor: unified({ remarkPlugins: [sectionImages] }),
  },
  integrations: [
    sitemap({
      filter: (page) => !DEMO_ROUTE.test(new URL(page).pathname),
    }),
  ],
});
