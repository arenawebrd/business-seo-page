# CLAUDE.md — Instructions for working with this project

This file is the source of truth for how to work with the SEO_brief Astro project. Read it before any content generation or code task.

## Project overview

This is a static Astro site demonstrating the SEO workflow for a fictional Melbourne plumber (Plumbing Co). Six versions show progressive SEO implementation from scaffold to full technical SEO.

- **Stack:** Astro 7, TypeScript, Tailwind CSS 4
- **Verify changes with:** `npm run check` (astro check — must be 0 errors) and `npm run build`
- **Output:** Static site to `dist/`
- **Content:** Markdown files in `src/content/blog/` and `src/content/services/`, managed via Content Collections
- **Data:** TypeScript files in `src/data/` for structured content (business info, service data)
- **Components:** Astro components in `src/components/`

## Before writing content

Read these files FIRST:

1. `src/references/voice.md` — Marco's writing style
2. `src/references/humour.md` — Joke frequency and anti-patterns
3. `src/references/stats.md` — Canonical numbers (don't invent your own)
4. `src/references/stories.md` — Recurring anecdotes (use sparingly)
5. `src/references/opinions.md` — Industry opinions

These define the voice layer. Content that doesn't match these is wrong.

## Content structure

### Blog posts

Blog posts live in `src/content/blog/` as `.md` files. Each post has frontmatter matching the blog collection schema in `src/content.config.ts`:

```yaml
---
title: "Post title"
description: "Meta description"
slug: "post-slug"
publishedAt: "2024-01-15"
updatedAt: "2024-01-15" # optional — only set when actually updated
closingNote: "Optional closing paragraphs rendered in the Still stuck CTA section"
readingMinutes: 6
primaryKeyword: "primary keyword"
keywordCluster: ["related", "keywords"]
author:
  name: "Marco Reyes"
  role: "Licensed Plumber"
  licence: "VIC-PL-48217"
  years: 14
  bio: "Bio here"
heroImageAlt: "Alt text"
images:
  hero:
    query: "search query"
    alt: "alt text"
tldr: "One sentence summary"
faqs:
  - q: "Question"
    a: "Answer"
---
```

Body content follows frontmatter. Use standard markdown with headings (##, ###), paragraphs, lists, bold/italic as needed. Do NOT add `## Frequently asked` or `## Still stuck` sections to the body — FAQs live in frontmatter (`faqs`) and the closing CTA text in `closingNote`. Section images are inserted automatically before H2s (see Tech SEO below).

### Services

Services live in `src/content/services/` as `.md` files. Frontmatter matches the services collection schema:

```yaml
---
title: "Service title"
slug: "service-slug"
tagline: "Short tagline"
priceFrom: "$149"
emergency: false
hero:
  heading: "Hero heading"
  sub: "Hero subheading"
trust:
  - "Licence VIC-PL-48217"
  - "12-month workmanship warranty"
  - "No call-out fee"
problems:
  - "Problem 1"
  - "Problem 2"
included:
  - "Included item 1"
pricing:
  - what: "Service option"
    price: "$149 all-in"
faqs:
  - q: "Question"
    a: "Answer"
testimonials:
  - quote: "Customer quote"
    author: "Name"
    suburb: "Suburb"
---
```

### Collections config

The Content Collections schema is defined in `src/content.config.ts`. Don't change the schema without understanding the impact on all existing content. The schema validates frontmatter on build.

## Data files

- `src/data/business.ts` — Business info (name, address, phone, hours, service areas, socials, review). This is the single source of truth for business data. Import it where needed. (The canonical domain is NOT here — it lives in `astro.config.mjs` via `SITE_URL`; read it with `Astro.site`.)
- `src/data/locations.ts` — Service-area suburbs used by `/locations/`.
- `src/data/landing-baldwin-park.ts` — Demo-only data for the v4 landing page.
- Service pages are driven purely by `src/content/services/*.md` frontmatter — there is no parallel TS data file. Don't add one.

## Components

### Home components (`src/components/home/`)

- `Hero.astro` — Homepage hero with call to action
- `FeatureGrid.astro` — Service feature grid (links to service pages; hrefs are props so the v4 demo can override them)
- `HowItWorks.astro` — 3-step process section
- `Testimonials.astro` — 3 customer testimonials
- `ServiceAreas.astro` — Service areas list
- `FinalCta.astro` — Final call to action section

### Blog components (`src/components/blog/`)

- `AuthorCard.astro` — Author bio card with initials avatar
- `BackToTop.astro` — Back-to-top anchor link at the foot of an article
- `BlogArticle.astro` — The one article renderer. Used by `/blog/[slug]` (variant `standard`) and the v2/v3/v5/v6 demos (variants `bare`/`voiced`/`onpage`/`technical`). Renders the collection entry with Astro's `render()` — never hand-parse Markdown.
- `Breadcrumbs.astro` — Breadcrumb navigation
- `FAQ.astro` — FAQ section (definition list) with optional `id` anchor
- `SectionImage.astro` — Optimized image (`astro:assets`) with Pexels attribution caption
- `TableOfContents.astro` — "On this page" nav (links to heading IDs from `render()`)
- `VersionBanner.astro` — Small version/chapter label (v1 demo)

### SEO components (`src/components/seo/`)

- `BlogJsonLd.astro` — JSON-LD structured data for blog posts
- `LocalBusinessJsonLd.astro` — JSON-LD for LocalBusiness schema
- `OrganizationJsonLd.astro` — JSON-LD for Organization schema
- `TechSeoScorecard.astro` — Technical SEO scorecard display (used by the v6 demo)

### Site components (`src/components/site/`)

- `Header.astro` — Sticky header with desktop nav, call button, and a JS-free mobile menu (`<details>`)
- `Footer.astro` — Footer with links and business info (service links come from the services collection)
- `Logo.astro` — SVG logo mark + name
- `WhatsApp.astro` — Floating WhatsApp button, only rendered when `business.whatsappNumber` is a mobile number

## Pages

### Content pages

- `src/pages/index.astro` — Homepage (six-version demo + real site structure)
- `src/pages/about/index.astro` — About page
- `src/pages/contact/index.astro` — Contact page (static form opens the visitor's email app via `mailto:` — there is no email backend)
- `src/pages/services/index.astro` — Services listing (from the services collection)
- `src/pages/services/[slug].astro` — Individual service page
- `src/pages/blog/index.astro` — Blog listing
- `src/pages/blog/[slug].astro` — Individual blog post (thin wrapper around `BlogArticle`)
- `src/pages/locations/index.astro` — Service areas listing
- `src/pages/locations/[suburb]/index.astro` — Individual location page
- `src/pages/404.astro` — Not-found page (noindex)
- `src/pages/robots.txt.ts` — Build-time robots.txt generated from `Astro.site`

### Demo version pages

Demo pages (`/v1/`–`/v6/`) render the same collection posts as `/blog/` through `BlogArticle` variants, plus the v1 explainer and the v4 Baldwin Park landing. They are `noindex` (BaseLayout `noindex` prop) and excluded from the sitemap in `astro.config.mjs` — keep it that way.

- `src/pages/v1/index.astro` — Scaffolded site demo
- `src/pages/v2/index.astro` — AI blog slop demo
- `src/pages/v3/index.astro` — Voice-injected demo
- `src/pages/v4/index.astro` — Service landing page demo (Baldwin Park)
- `src/pages/v5/index.astro` — On-page SEO demo
- `src/pages/v6/index.astro` — Technical SEO demo

## Tech SEO

- Sitemap is generated automatically by `@astrojs/sitemap` based on `site` in `astro.config.mjs` (env `SITE_URL`); demo routes `/v1/`–`/v6/` are filtered out
- Robots.txt is generated at build time by `src/pages/robots.txt.ts` from `Astro.site` — there is no `public/robots.txt`
- OG image (`public/og/default.png`, 1200×630) and favicon (`public/favicon.svg`) are in `public/` — keep them real, the layout references them on every page
- Fonts are self-hosted via Fontsource variable packages (imported in `BaseLayout`) — no Google Fonts
- Blog section images live in `src/assets/blog/<post-slug>/` and are inserted before H2s by the `sectionImages` remark plugin (`src/lib/remark-section-images.mjs`, wired via `unified()` in `astro.config.mjs`); attribution/metadata lives in `src/content/pexels.json`, refreshed by `node scripts/fetch-pexels.mjs`
- JSON-LD structured data is in the SEO components — include relevant ones on each page

## When in doubt

1. Check if a similar component or page already exists
2. Read the relevant reference file in `src/references/`
3. Check `src/data/business.ts` for canonical business data
4. Import from `src/data/` rather than hardcoding business info in components
5. Use the Content Collections schema to validate new content

## File conventions

- Astro components use `.astro` extension
- Markdown content uses `.md` extension
- TypeScript data files use `.ts` extension
- Components are named with PascalCase (e.g., `AuthorCard.astro`)
- Pages use kebab-case for slugs (e.g., `why-your-toilet-keeps-running`)
- Directory structure mirrors the routes that render them
