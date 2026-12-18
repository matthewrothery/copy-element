# Element Armory – Marketing Website

Static Next.js site for Element Armory – Capture UI Elements. Light design with Inter, hand-drawn accents and live product demos. Plain CSS on design tokens.

## Setup

```bash
cd website
npm install
```

## Develop

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build (static export)

```bash
npm run build
```

Output is in `out/`. Serve with any static host.

## Checks

| Command | What it does |
|---|---|
| `npm run check:tokens` | Fails on raw colours and undefined tokens in CSS. Runs first in `npm run build` |
| `npm run test:unit` | Unit tests for the scripts and the demo timeline |
| `npm run seo:check` | Compares `out/` with `tests/seo-baseline.json`: titles, canonicals, H1s, JSON-LD, links, sitemap |
| `npm run seo:update` | Rewrites that baseline after a planned change. Review the git diff |
| `npm run test:pages` | Opens one URL per page type at 4 widths. Checks errors, overflow, accessibility and empty form submits, and saves screenshots to `test-results/screenshots/` |

Run `npm run build` first. `test:pages` also needs `npx playwright install chromium` once. It isn't part of the deploy build.

## Environment (optional)

- `NEXT_PUBLIC_SITE_URL` – Canonical URL (metadata, sitemap, robots). Default: `https://elementcapture.example.com`
- `NEXT_PUBLIC_CHROME_STORE_URL` – Chrome Web Store link for “Add to Chrome”. Default: official Element Armory Chrome Web Store URL

## Tech

- Next.js 16 (App Router), TypeScript, React
- CSS only: tokens and base styles in `styles/`, each component's CSS beside it
- Fonts: Inter and Caveat from Google Fonts, self-hosted Charter for articles (`lib/fonts.ts`)
- Static export (`output: 'export'`)

## Review comments (dev only)

Pin notes on any page while `npm run dev` runs. In a second terminal:

```bash
npm run comments   # comment server on 127.0.0.1:4322, notes saved in website/.preview-comments/ (gitignored)
```

Press `C` on any page to enter comment mode. The tool is `prototypes/comments/` (see `prototypes/README.md` for usage and the agent workflow). It loads only when `NODE_ENV=development`, so production builds don't include it. Page ids are the URL path, e.g. `compare/divmagic`.
