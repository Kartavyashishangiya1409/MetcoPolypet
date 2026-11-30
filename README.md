# Metco Polypet website

Production site for Metco Polypet, an Indian manufacturer of PET preforms. Built from the
approved design in `Metco Polypet Website.dc.html`.

**Stack:** Next.js 15 (App Router, static export) · TypeScript · SCSS Modules · GSAP +
ScrollTrigger · Lenis · Three.js (hero only) · Zod.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in values (see below)
npm run dev                  # http://localhost:3000
npm run build                # static export → out/
```

| Script                                                  | What it does                            |
| ------------------------------------------------------- | --------------------------------------- |
| `npm run dev`                                           | Dev server                              |
| `npm run build`                                         | Static export to `out/`                 |
| `npm run lint` · `npm run typecheck` · `npm run format` | ESLint · `tsc --noEmit` · Prettier      |
| `npm run render:preforms`                               | Regenerate the static 3D preform images |
| `npm run compress:glb`                                  | Re-compress the hero GLB model          |

`npm start` is not used for static export; preview the built site with `npx serve out`.

Requires Node 18.18+ for Next.js. The render script imports TypeScript content files directly,
which needs Node 22.18+ or 23.6+ (developed on Node 24).

## Environment variables

| Variable               | Required   | Purpose                                                                                                          |
| ---------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | yes (prod) | Canonical origin, e.g. `https://www.metcopolypet.com`. Used for canonical URLs, sitemap, Open Graph and JSON-LD. |

The enquiry form needs no environment variables or backend: it validates in the browser and
opens WhatsApp with the message prefilled.

## Editing content

All copy and data live in typed files under `content/` — no CMS.

- `site.ts` — name, address, phone, emails, hours, socials, map coordinates (single source of NAP)
- `products.ts` — the 13 preforms, catalogue filters, spec-sheet links, custom-development steps
- `home.ts`, `about.ts`, `faqs.ts`, `contact.ts` — page content

Values in `[square brackets]` are placeholders; see **TODO.md** for the full list.

Adding a product: add an entry to `RAW` in `content/products.ts` (unique `slug` and `id`), then
run `npm run render:preforms` to create its card and macro images. Its page, sitemap entry,
JSON-LD, form option and `/llms.txt` row are generated automatically.

## Static preform images (`render:preforms`)

The card, rail, banner and story images are **pre-rendered**, not drawn in the browser.

- `content/preform-images.ts` lists every image slot with the exact `layout` / `items` / `bg` /
  `pad` values from the design file.
- `scripts/render-preforms.mjs` serves `scripts/render/preform-render.js` (a verbatim port of the
  design's `preform-img.js`) to headless Chromium via Playwright, renders each slot at 2×,
  trims "pad" layouts to the object, derives 1×, encodes **AVIF + WebP** with sharp into
  `public/images/preforms/`, and writes `content/preform-manifest.json`.
- `<PreformImage id="…" alt="…" />` reads the manifest and renders a `<picture>` with explicit
  dimensions. The object fills the same share of its slot as the design's camera framing, so
  images stay faithful at every breakpoint.
- The script also encodes the hero poster (`assets/hero-preform.png`) to AVIF/WebP and renders the
  PNG used by the Open Graph images.

```bash
npx playwright install chromium     # once
npm run render:preforms             # only renders missing images
npm run render:preforms -- --force  # re-render everything
npm run render:preforms -- --only card-n48-85,manufacturing
```

## Photography (`convert:photos`)

Catalogue, infrastructure and leadership photographs live in `assets/` as PNG masters.
`scripts/convert-photos.mjs` resizes each one to 480/960 px and writes AVIF + WebP pairs to
`public/images/photos/`; `<Photo>` (components/ui/Photo.tsx) serves them with a `sizes` srcset.

```bash
npm run convert:photos
```

## How motion works

- **On-load reveals** (first heading, above-the-fold fades, top banners) are CSS keyframes using
  GSAP's `expo.out` curve sampled into `linear()` (`styles/_motion.scss`). They start at first
  paint without waiting for JavaScript, which keeps LCP fast and avoids flashes.
- **Scroll effects** are GSAP + ScrollTrigger, ported from the design's `init()` into
  `components/motion/initMotion.ts`, driven by data attributes (`data-split`, `data-fade`,
  `data-wipe`, `data-parallax`, `data-story`, `data-rail`, `data-hero-obj`).
- **Page transitions**: `components/layout/PageTransition.tsx` (port of `go()`) wipes a black
  panel with the page label, swaps the route, resets scroll and re-initialises motion.
- **Lenis** is connected to the GSAP ticker (`SmoothScroll.tsx`).
- **Reduced motion**: Lenis, scroll animations, sticky story/rail scroll-jacking, parallax and
  the hero auto-spin are off; content renders in its final state.

## Enquiry form

The form is client-side only. The Zod schema in `lib/enquiry-schema.ts` validates the fields and
shows inline errors. When everything is valid, `lib/whatsapp.ts` builds a prefilled message and
the browser opens a `wa.me` chat with the company number. The visitor presses Send inside
WhatsApp to deliver the enquiry. Nothing is emailed, and no server action or API is involved. If
the browser blocks the popup, the form shows an "Open WhatsApp" link instead.

## SEO / AEO / GEO

- Metadata API on every page (unique title ≤ 60, description ≤ 155, canonical, Open Graph,
  Twitter); generated OG images per route (`opengraph-image.tsx`, `lib/og.tsx`).
- JSON-LD (`lib/schema.ts`): Organization + Manufacturer and WebSite on every page;
  BreadcrumbList on inner pages; AboutPage, ContactPage, CollectionPage + ItemList + FAQPage on
  `/products`; Product with `additionalProperty` on each product page.
- `app/sitemap.ts`, `app/robots.ts`, and `/llms.txt` (`app/llms.txt/route.ts`, generated from
  `content/` at build time so it never drifts from the site).
- All content is server-rendered HTML; FAQ answers are in the DOM while collapsed
  (`<details>`).

## Deploying on Hostinger (Single hosting)

The build is a plain static site. No Node.js process, database, Server Action or email service is
needed at runtime.

1. Set the production origin in `.env.production` (or export it in the shell):

   ```bash
   NEXT_PUBLIC_SITE_URL=https://www.metcopolypet.com
   ```

   It is baked into canonical URLs, JSON-LD, Open Graph, `sitemap.xml`, `robots.txt` and
   `llms.txt` at build time.

2. Build the site:

   ```bash
   npm ci
   npm run build
   ```

   Next.js writes the deployable files to `out/`.

3. In Hostinger hPanel open **Files → File Manager** (or connect over FTP/SFTP) and upload the
   **contents of `out/`** into `public_html/` — not the `out` folder itself. Keep the directory
   structure (`about/`, `products/`, `contact/`, `_next/`, `images/`, `models/`, etc.).

4. Show hidden files and make sure `public_html/.htaccess` is uploaded. It:
   - serves the extensionless Open Graph images with `image/png`,
   - maps `.glb` to `model/gltf-binary`,
   - points the 404 error to `404.html`,
   - caches images and models for one week with stale-while-revalidate.

5. Check `/`, `/about/`, `/products/`, `/contact/`, `/sitemap.xml`, `/robots.txt` and
   `/llms.txt`. Test the enquiry form: it should open WhatsApp with the message prefilled.

6. If hPanel asks for a custom error page, set it to `404.html`. The `.htaccess` already points
   404 responses there.

To update the site, rebuild and replace the contents of `public_html/` with the new `out/`.
Because `NEXT_PUBLIC_SITE_URL` is compiled in, rebuild whenever the production domain changes.
Nothing needs to keep running on the server; there is no server-side enquiry endpoint.

For a local preview of the exported files: `npx serve out`.

## Project layout

```
app/            routes (page.tsx per route,
                sitemap, robots, llms.txt, opengraph-image)
components/     layout/ (header, footer, transitions, Lenis) · motion/ · home/ · about/ ·
                products/ · contact/ · ui/
content/        all copy and data (typed)
lib/            seo, schema (JSON-LD), og, enquiry schema, whatsapp, lenis
public/         images, GLB model, icons, .htaccess (copied verbatim)
styles/         tokens, mixins, motion keyframes, globals
scripts/        render-preforms.mjs, convert-photos.mjs, compress-glb.mjs, render/
assets/         source files (GLB, hero PNG, photos, OG fonts) — not served
out/            generated static export, git-ignored — upload this to Hostinger
```

The design-tool files (`support.js`, `image-slot.js`, `preform-3d.js`, `screenshots/`,
`uploads/`) are not part of the site.
