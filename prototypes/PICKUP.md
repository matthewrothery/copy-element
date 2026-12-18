# Pickup: homepage + component page prototypes

Last session: 2026-12-15. Read this first, then open the pages.

**The homepage design now lives in `website/`** (since 2026-12-18, plan `plans/active/2026-12-17-website-redesign.md`). Change the real components there, not `homepage-flow.html`. The component page below is still a prototype.

## Run

```bash
node prototypes/serve.mjs   # http://127.0.0.1:4321
```

- Homepage: http://127.0.0.1:4321/homepage-flow.html
- Component page: http://127.0.0.1:4321/components-pricing-card.html
- Press `C` on either page to leave review comments. They save to `prototypes/.preview-comments/` (gitignored).

## Files

| File | What it is |
|---|---|
| `homepage-flow.html` | **Current homepage prototype.** Tally look + Arclet messaging flow, Hero B, animated demos. |
| `homepage-tally.html` | v1, superseded. Keep for reference or delete. |
| `components-pricing-card.html` | **Component/SEO page prototype.** Generated: don't hand-edit. |
| `gen-component-page.py` | Builds the component page. Reuses nav, footer, doodles and tokens from `homepage-flow.html`. |
| `assets/components/pricing-card/run-data.json` | Run data exported from the capture-factory worktree (page.md, spec.md, run.json, Component.tsx, theme.css, capture.txt). |
| `assets/components/pricing-card/{original,preview}.png` | Original card and Claude Code result images (340×309 vs 340×324). |
| `assets/logo.png`, `assets/logos/*.svg` | Real logo + Simple Icons logos (Claude, Cursor, OpenAI, Windsurf, VS Code). |
| `comments/`, `serve.mjs` | Review-comments tool ported from Arclet. |

Regenerate the component page after editing the generator:

```bash
cd prototypes && python3 gen-component-page.py assets/components/pricing-card/run-data.json
```

Source of the real pages: `/Users/matt/Documents/copy-element-capture-factory` (branch `feat/guides-routes`), content in `website/content/components/`, routes in `website/app/components/`. Local Next build was served at http://127.0.0.1:3002/components/pricing-card/react.

## Component page: decisions made

- **One page per component**, not per framework. URL `/components/pricing-card`, React + Tailwind as the default tab, other frameworks as tabs (no "tested" badge; all equal). Split a framework into its own URL only when Search Console shows demand for it and there's a real run behind it.
- **Scale along components, not frameworks.** Each page must carry its own run data (anti scaled-content / doorway risk). Roll out in cohorts with noindex until reviewed.
- **Medium-style reading layout**: 760px serif column (Charter stack, marked `WebsiteConstraint`), 980px figures, plain language, benefit-led H1 with keyword.
- **Hero**: H1 "Pricing card component: copy any design into React, Vue or HTML in a minute", quick answer as subtitle, author "Matt · Element Armory" (real person, no fake bylines, no "Reviewed by").
- **On-page capture**: live HTML card, every part hoverable like the extension (outline + selector tag). Click → "Element captured" toast → modal "That's it. You just captured a component." + install button. With extension installed → library panel with 1/10 meter. Prototype-only toggle bottom-right.
- **Removed**: framework pills, facts grid, TOC sidebar, research/WCAG list, mistakes/variants lists, summary, test history, "How we made this page", copy counts, "4 min read", "tested" badge, chat-style FAQ.
- **Remix prompts** aren't in the HTML: copied from a JSON blob on click (no boilerplate repeated across pages).
- **SEO**: canonical, OG/Twitter tags, JSON-LD (TechArticle, BreadcrumbList, SoftwareSourceCode, FAQPage). Tags link to hub pages and sit above the FAQ.

## Open items

Component page:
- [ ] Bracketed placeholders: `@[creator]` on community cards, report "[50] components with [4] AI tools … [11] others", author slug in JSON-LD.
- [ ] OG image `/og/components/pricing-card.png` doesn't exist yet.
- [ ] Real extension detection: extension needs to expose that it's installed (e.g. a DOM attribute) so the page can switch flows.
- [ ] Copy counts: only add back once tracked and above ~50; needs a daily rebuild of the static pages.
- [ ] Content model: the real `page.md` front matter is in the technical voice. Pages need plain-language fields (title, dek, two checks, FAQ) for this layout.
- [ ] React leaning left on purpose: "React components" tag and the first FAQ question. Confirm or neutralise.
- [ ] Mobile pass not done (desktop checked in Chrome only).
- [ ] Go/no-go on building the real template in the capture-factory repo from this prototype.

Homepage (`homepage-flow.html`):
- [ ] Real Arclet testimonial quote for `#quote-1`. A DRAFT example quote is in place (2026-12-15); the founder's name and approved words are still needed.
- [ ] Community library (`#community`) is not built. Ship it behind a feature flag.
- [ ] Lovable and Bolt aren't in the tools marquee (no simple-icons logo). Add them if logos are sourced.
- [ ] Black CTA (`#111827`) is now the shared rule in `CLAUDE.md`. Migrate `website/styles/tokens.css`, the extension and the Figma plugin.
- [ ] Real social URLs in the footer (X / GitHub / YouTube are placeholders).
- [ ] Confirm bracketed limits [25] / [10] / [5].
- [ ] Decide if starter components and 3-capture onboarding become real features.
- [ ] Optional Free vs Pro pricing block (nav "Pricing" currently jumps to FAQ).

## Review rounds so far

Comment batches in `.preview-comments/` all have replies. The component-page batches are tied to the old page id `components-pricing-card-react` (file was renamed), so their pins won't show on the new page.
