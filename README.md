# SEO — live demo site & reusable Astro template

Two things in one repo:

1. **A commercial demo** — six routes that show the SEO workflow for a fictional Melbourne plumber (Plumbing Co), from a blank scaffold to full technical SEO.
2. **A reusable template** — a fully static Astro 7 site (home, services, locations, blog, JSON-LD, sitemap, robots, OG) that can be rebranded for another local-service business by editing a handful of files.

Everything is pre-rendered at build time — view-source on any route shows finished HTML. All business data (name, NAP, licence, reviews, phone) is fictional demo content.

## Quick start

```bash
npm install
npm run dev       # http://localhost:4321
npm run validate  # astro check + production build (must pass before shipping)
```

Deploy it once with `SITE_URL=https://your-demo-domain.com` and you have a shareable sales demo.

---

## Using it as a sales demo

### The six versions

| Route | Stage | What it demonstrates |
|---|---|---|
| `/` | Finished site | The full site structure the demos build up to (home, services, locations, blog, contact) |
| `/v1` | Scaffolded site | Homepage built from a one-line prompt |
| `/v2` | AI blog slop | Generic AI-written blog post with no voice files |
| `/v3` | Voice-injected | Same post rewritten using `src/references/` (voice, humour, stats, stories, opinions) |
| `/v4` | Landing page | City+service landing page (`plumber baldwin park ca`), homepage silhouette, local NAP schema |
| `/v5` | On-page SEO | v3's post run through the 15-category, 80+ item `on-page-seo.md` checklist |
| `/v6` | Technical SEO | v5 + sitemap, robots.txt, OG image, favicon, Organization schema, scorecard |

Demo routes (`/v1/`–`/v6/`) are `noindex` and excluded from the sitemap — keep it that way if you leave them deployed.

**Alternate homepages:**
- `/home-v2/` — lighter layout: split hero with photo, compact 3-column services, dark "why us" panel, locations + map, latest blog guides.
- `/home-v3/` — editorial layout: hero with "What's going wrong?" service picker, stats bar, 3-step process, dark coverage band with map, blog + FAQ in two columns.
- `/home-v4/` — full-bleed cover hero: full-viewport background photo with transparent overlay header, headline, CTAs and stats; then compact services, coverage map and latest guides.

Both are `noindex`, excluded from the sitemap and listed under the **Home** submenu. If you prefer one over `/`, copy its sections into `src/pages/index.astro` (or point the root there) and remove the others.

### Suggested 5-minute walkthrough

1. **Open `/v2` then `/v3` side by side.** Same topic, same facts — one reads like generic AI copy, the other sounds like a real plumber. This is the "voice layer" pitch.
2. **Open `/v5`.** Point at title, meta, H1/H2 keyword coverage, internal links, image alt text, FAQ + Breadcrumb + Article schema, TL;DR, author card.
3. **Open `/v6`.** Show the scorecard, then view-source: canonical, OG/Twitter tags, JSON-LD, and check `/robots.txt` + `/sitemap-index.xml`.
4. **Open `/v4`.** Show how the same system produces a local city+service landing page with its own NAP and `Plumber` schema.
5. **Open `/`.** Close on the real site: services with pricing, location pages, blog, working template for a client site.

Supporting files for the story: `prompts.md` (example prompt per version), `keywords.csv` / `Service-keywords.csv` (keyword research), `on-page-seo.md` (the checklist), `src/references/` (voice layer), `CLAUDE.md` (content generation instructions).

---

## Reusing it for another business

Work through this checklist top to bottom. After each step run `npm run validate`.

### 1. Business identity & NAP — `src/data/business.ts`
Single source of truth for `name`, `legalName`, `tagline`, `description`, `city`, `region`, `locale` / `ogLocale`, `founded`, `jobsCompleted`, `licenseNumber`, `abn`, address, `geo` (HQ lat/lng used by maps and JSON-LD), phone, email, hours, `serviceAreas`, socials, review, and optional `whatsappNumber` (set a mobile number to show the floating WhatsApp button; empty hides it).

Map models supported out of the box:
- **Single location / service area:** keep `branches: []` and set `serviceArea.radiusKm` (drawn as a circle around HQ) and/or `serviceArea.polygon` (`[[lat, lng], …]` for an irregular boundary).
- **Multiple branches:** add entries to `branches` (`{ name, address, geo: { lat, lng }, phone? }`) — each one gets its own pin. HQ stays in `address` + `geo`.

Metadata, header/footer, logo, contact page, JSON-LD and copy all read from this file.

### 2. Locations — `src/data/locations.ts`
One entry per suburb/city page under `/locations/[suburb]/`: `slug`, `suburb`, `lat`, `lng` (used to frame the map), `tagline`, `description`, `distance`, `services`, `highlight`.

`services` labels should match the `title` of your service pages — the location page links them via the `serviceHref` map at the top of `src/pages/locations/[suburb]/index.astro`.

### 3. Services — `src/content/services/*.md`
One Markdown file per service (frontmatter schema in `src/content.config.ts`: hero, trust bullets, problems, included items, pricing table, FAQs, testimonials). The listing, detail pages, footer and JSON-LD are driven by this collection — don't add a parallel TS data file.

### 4. Blog posts — `src/content/blog/*.md`
Frontmatter: title, description, slug, dates, author, primary keyword + cluster, TL;DR, FAQs, `closingNote`, and the `images` map (hero + one entry per H2 heading, used to fetch section images). The body should not contain `## Frequently asked` or a `## Still stuck` section — FAQs come from frontmatter and the CTA text from `closingNote`.

Delete the demo posts and start fresh, or keep one as a formatting reference.

### 5. Voice layer — `src/references/`
`voice.md`, `humour.md`, `stats.md`, `stories.md`, `opinions.md`, `used-keywords.md`. These define the client's tone and canonical numbers for AI content generation and are read first per `CLAUDE.md`. Replace with the client's real voice and facts.

### 6. Non-data-driven copy
A few blocks are written as brand copy rather than pulled from data:

- Homepage hero headline and badges — `src/components/home/Hero.astro`
- Homepage testimonials — `src/components/home/Testimonials.astro`
- About page story — `src/pages/about/index.astro`
- v4 landing copy/NAP — `src/data/landing-baldwin-park.ts`

Search for `Plumbing` / `Melbourne` / `Prahran` before launch to catch anything left over.

### 7. Demo-only files (remove for a client site)
- `src/pages/v1/` … `src/pages/v6/`
- `src/data/landing-baldwin-park.ts`
- Demo blog variants (`src/content/blog/plumber-for-low-water-pressure-v2.md`, `…-v3.md`)
- Optional: the `DEMO_ROUTE` filter in `astro.config.mjs` (harmless once the routes are gone)
- Root research artefacts (`keywords.csv`, `Service-keywords.csv`, `on-page-seo.md`, `prompts.md`) are reference material, not used at build time.

### 8. Assets
- **OG image:** replace `public/og/default.png` (1200×630)
- **Favicon:** replace `public/favicon.svg`
- **Site photos** (home, services, about, locations hero): `src/assets/site/<key>.jpg` with alt/attribution in `src/content/site-images.json`. Keys are shown in `scripts/site-images.json` — service photos use `service-<service-slug>.jpg`.
- **Blog images:** `src/assets/blog/<post-slug>/<section>.jpg`, attribution in `src/content/pexels.json` (see Pexels section below)
- **Maps:** coordinates live in `src/data/business.ts` (`geo`, `branches`, `serviceArea`) and `src/data/locations.ts` (`lat`/`lng`). `ServiceMap.astro` renders a Leaflet map with OpenStreetMap tiles — pins come from `src/lib/maps.ts` (`hqPin()`, `branchPins()`, `suburbPins()`). To switch tile provider, edit `TILE_URL` / `TILE_ATTRIBUTION` in `ServiceMap.astro`.

### 9. Canonical domain
Set `SITE_URL=https://client-domain.com` at build time (see `.env.example`). `robots.txt`, the sitemap, canonical/OG URLs and JSON-LD all derive from it. The fallback placeholder is `https://plumbing-co.example.com` (`astro.config.mjs`, `src/lib/site.ts`).

### 10. Contact form
See the Contact form section below — the template ships with a static `mailto:` form, not a lead backend.

---

## Stack & technical SEO

- **Astro 7** (`output: 'static'`, full SSG), **TypeScript**, **Tailwind CSS 4**
- **Self-hosted fonts** via Fontsource variable packages (Inter + Bricolage Grotesque) — no Google Fonts
- **Content Collections** for services and blog posts; schema in `src/content.config.ts`
- **Sitemap** auto-generated by `@astrojs/sitemap` from `site` (`SITE_URL`); demo routes filtered out in `astro.config.mjs`
- **Robots.txt** generated at build time by `src/pages/robots.txt.ts` from `Astro.site` (there is no static `public/robots.txt`)
- **JSON-LD** components in `src/components/seo/`: `OrganizationJsonLd`, `LocalBusinessJsonLd` (loaded site-wide in `BaseLayout`), `BlogJsonLd`, plus page-level Service, FAQ, Breadcrumb, Article and v4 `Plumber` schema
- **Images** via `astro:assets` (optimized to WebP at build); section images inserted before H2s by the remark plugin `src/lib/remark-section-images.mjs` (wired via `unified()` in `astro.config.mjs`); site-wide photos resolved by `src/lib/site-images.ts` and rendered through `src/components/site/SiteImage.astro`
- **Maps** via `src/components/site/ServiceMap.astro` — Leaflet + OpenStreetMap tiles, no API key, no WebGL. Plots HQ, extra branches (`business.branches`), coverage radius/polygon (`business.serviceArea`), and suburb pins from `locations.ts` (active suburb highlighted on its page); includes a "Get directions" link
- **`src/lib/site.ts`** resolves the canonical site URL with one shared fallback

## Contact form

The site is fully static — there is no email backend. The form on `/contact/` opens the visitor's email app via `mailto:` with the message pre-filled (the button says so honestly). To collect leads properly in production, point the form at a real endpoint: an Astro API route with an SSR adapter, or a form service (Formspree, Web3Forms, a Cloudflare Worker, …).

## Pexels images

Set `PEXEL_API` in `.env` and run:

```bash
node scripts/fetch-pexels.mjs          # add --force to re-download
```

This reads the `images:` map from each post's frontmatter, downloads a hero + one image per H2 heading into `src/assets/blog/<post-slug>/<section>.jpg`, and writes photographer attribution to `src/content/pexels.json`. The remark plugin then inserts section images before H2s automatically. To use your own photos, drop files into the same folders with matching names and update `pexels.json` (or skip the script entirely).

For the non-blog photos (home "How it works", services list/detail, about, locations hero) there is a separate script:

```bash
node scripts/fetch-site-images.mjs   # add --force to re-download
```

It reads `scripts/site-images.json` (`{ key: { query, alt } }`), downloads to `src/assets/site/<key>.jpg` and writes `src/content/site-images.json`. Add or rename keys in the manifest to get different photos; `service-<slug>.jpg` keys pair automatically with service pages.

## Deployment

Any static host works: run `npm run build` with `SITE_URL` set, publish `dist/`. Built with Node 22+ (developed on Node 24). After deploying, verify `/robots.txt`, `/sitemap-index.xml`, `/og/default.png` and the canonical URLs.

## Project structure (key paths)

```
src/
  components/
    blog/        BlogArticle (single renderer), FAQ, SectionImage, TOC, Breadcrumbs, …
    home/        Hero, FeatureGrid, HowItWorks, Testimonials, ServiceAreas, FinalCta
    seo/         OrganizationJsonLd, LocalBusinessJsonLd, BlogJsonLd, TechSeoScorecard
    site/        Header, Footer, Logo, WhatsApp, ServiceMap, SiteImage
  content/
    blog/            Markdown posts (collection)
    services/        Markdown services (collection)
    pexels.json      Blog image attributions
    site-images.json Site image attributions
  data/
    business.ts  Business identity / NAP / geo (edit first when reusing)
    locations.ts Suburb pages data + coords
    landing-baldwin-park.ts  Demo-only v4 data
  layouts/BaseLayout.astro
  lib/           images.ts, site-images.ts, maps.ts, remark-section-images.mjs, site.ts, utils.ts
  pages/         Content pages + robots.txt.ts + v1…v6 demo routes
  references/    Voice layer files
  assets/blog/   Optimized blog images
  assets/site/   Site-wide photos (home, services, about, locations)
public/          favicon.svg, og/default.png
scripts/         fetch-pexels.mjs, fetch-site-images.mjs, site-images.json
```

## Limitations / things to know before a client launch

- All business data, reviews, licences, prices and testimonials are fictional demo content — replace them with truthful, verifiable details.
- `SITE_URL` defaults to a placeholder domain; always set it in production.
- Contact form is `mailto:` only — connect a real lead endpoint if the client expects enquiries.
- The `src/references/` files and `project_specs.md` describe the fictional demo persona; update or remove them when rebranding.
- Maps use public OpenStreetMap tile servers via Leaflet — fine for demos/small sites, but check the OSM tile usage policy or switch `TILE_URL` to a dedicated provider (MapTiler, Mapbox, Stadia, …) for production traffic. Coordinates, radius and branches are demo values — set real ones in `business.ts` / `locations.ts`.

---

Built with [Claude Code](https://claude.com/claude-code).
