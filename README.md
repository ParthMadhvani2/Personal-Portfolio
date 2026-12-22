# Parth Madhvani · Portfolio

**Live:** [parthmadhvani2.vercel.app](https://parthmadhvani2.vercel.app)

From messy problem to working product. I take a product from the version
someone describes out loud to something in production: schema, API, interface,
mobile app, billing, and the marketing site it launches behind.

## Routes

| Route                    | What it is                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| `/`                      | Hero, product screens, an interactive map of the layers I own, live components, stack, timeline |
| `/work` · `/work/[slug]` | A build write-up per product, opening with a screenshot of the live site                        |
| `/crafts`                | Eighteen interaction components with their real source, read from disk at build time            |
| `/notes`                 | Numbered, tag-filtered observations from shipping                                               |
| `/colophon`              | Every design decision on the site, including the maths                                          |
| `/tech-i-know`           | The stack, grouped by depth rather than breadth                                                 |
| `/resume`                | One page, with a PDF that downloads                                                             |

## Products

- **[Embers](https://useembers.com)** · Finds buyers who are ready to talk, from public LinkedIn activity
- **[Hood Cleaning Report](https://hoodcleaningreport.com)** · Job photos turned into a branded report, certificate and sticker
- **[SnapCount](https://snapcount.app)** · One live count across a team's phones, on iPhone, Android and web
- **[Diam Jewels](https://diam-jewels.leadcatalyst.in)** · Inventory and accounting for jewellers
- **OutboundQA** · Cold email infrastructure QA. Shipped, launched, sunset.

Four launched on [Product Hunt](https://www.producthunt.com/@parth_madhvani)
between June and July 2026.

## `components/craft`

The interaction components this site is built from, kept portable on purpose.
React, `lucide-react`, and a two-line `cn` helper. No animation library.

See [components/craft/README.md](components/craft/README.md) for the full list,
the token contract, and how to adopt one.

## Design system

Colours are raw `R G B` channels in CSS custom properties so Tailwind's alpha
modifier resolves. Four type families, each with a job: Instrument Sans for headings,
Geist for body and interface, Geist Mono for code, labels and metadata, and
Literata for the signal figures and pull quotes. All self-hosted (Instrument
Sans and Literata through next/font at build time), latin subset.

Every decision is written up at [/colophon](https://parthmadhvani2.vercel.app/colophon).

## Link preview cards

Every route has its own card, drawn by `lib/og.tsx` at build time. The renderer
cannot read WebP, so a picture from `public/screens` or `public/panels` used on a
card also needs a JPEG copy, or the build stops:

```bash
sips -s format jpeg -s formatOptions 88 -Z 1280 public/screens/NAME.webp --out assets/og/NAME.jpg
```

## Running it

```bash
pnpm install
pnpm dev
```

`scripts/resume/build.sh` rebuilds the résumé PDF and preview.

`pnpm build` · `pnpm lint` · `npx tsc --noEmit`

## Responsive testing

`scripts/responsive-audit.js` loads every page in an iframe at twelve widths from
320 to 1920 and reports horizontal overflow, which is the failure that actually
breaks a layout.

```bash
pbcopy < scripts/responsive-audit.js
```

Paste it into the browser console on http://localhost:3000, then run
`await runAudit()`. An empty array is a pass.

## Machine-readable

| Path                          | What it is                                                                                                                                      |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `/notes/rss.xml`              | RSS 2.0 feed of the notes, generated from the same data the page renders from. Auto-discoverable from every page.                               |
| `/llms.txt`                   | Site structure and quotable facts for language models, per the [llmstxt.org](https://llmstxt.org) convention. Generated, so it cannot go stale. |
| `/sitemap.xml`, `/robots.txt` | Generated from the route and product data.                                                                                                      |

## Configuration

`NEXT_PUBLIC_SITE_URL` sets the canonical host for every canonical tag, OG URL,
JSON-LD `@id` and sitemap entry. It defaults to the Vercel URL. **Set it in
Vercel the moment a custom domain is connected**, or canonicals keep pointing at
the old host.

## Brand assets

Generated from this codebase rather than exported from a design tool, so they
cannot drift from the tokens.

- `/brand/linkedin.png` · 1584 × 396
- `/brand/x.png` · 1500 × 500
- `/media/mark.svg` · the mark, display cut: a P on squircle tiles, one slot open
- `/media/mark-small.svg` · the 16px cut, drawn on a real pixel grid
- `/media/mark-1024.png` · for uploads (GitHub, Peerlist, anywhere that wants a PNG)
- `app/favicon.ico` (16, 32, 48) · `app/apple-icon.png` (full bleed, iOS masks it) · `public/icons/` for the PWA manifest

The mark is generated, not drawn. `node scripts/mark.mjs` rewrites every SVG
plus `lib/mark-svg.ts`, the copy the OG cards bundle so no route reads
`public/` at runtime.

Downloadable from [/colophon](https://parthmadhvani2.vercel.app/colophon).

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind, fully token-driven, light and
dark · zero animation dependencies · OG cards generated at build with `next/og`

## Contact

[Email](mailto:madhvaniparth2@gmail.com) ·
[Book a call](https://cal.com/parth-madhvani-pjulld/30min) ·
[LinkedIn](https://www.linkedin.com/in/parthmadhvani2) ·
[X](https://x.com/parthmadhvani2) ·
[Peerlist](https://peerlist.io/parthmadhvani2) ·
[GitHub](https://github.com/ParthMadhvani2)
