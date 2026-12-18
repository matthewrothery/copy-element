---
title: Move the live website onto the light prototype design
status: In progress
created: 2026-12-17
owner: Matt
area: website
tags: [design, refactor, seo, a11y, perf]
---

# Move the live website onto the light prototype design

![Status: In progress](https://img.shields.io/badge/status-In%20progress-yellow)

> Status colours: `Planned` blue, `In progress` yellow, `Completed` brightgreen, `On hold` orange, `Deprecated` red. Update the badge alongside the front-matter `status` field.

## Context

The live site is dark (`website/styles/tokens.css`: `--bg:#000`, "Screen Studio–inspired"). An approved light design exists as static prototypes in `prototypes/`. This plan moves every existing page onto that design using one set of shared components, then launches everything at once.

This is plan 1 of 4:

1. **This plan:** tokens, fonts, shared components, all existing pages.
2. `plans/2026-12-17-component-page-template.md` (stub): the component page template, built on this plan's components.
3. `plans/2026-12-17-extension-token-migration.md` (stub): the extension adopts the settled tokens.
4. `plans/2026-12-17-starter-and-community-library.md` (stub): features the prototype shows that aren't built yet. Each restores its homepage section when it ships.

## Requirements & constraints

- **REQ-001** Every public route renders in the light design, with no dark remnants.
- **REQ-002** The homepage follows `prototypes/homepage-flow.html`, with the content corrections in "Homepage content" below.
- **REQ-003** Shared components own their styling. Pages hold content and composition only.
- **REQ-004** Existing behaviour survives: sign-in, account, billing, extension callback, support and uninstall forms, HTML to React tool, pricing toggle, and all `track()` and `GoalTrack` events.
- **REQ-005** Fonts are Inter (UI), Caveat (handwritten notes) and a serif for long reading text, self-hosted through `next/font`.
- **CON-001** Nothing half-finished reaches `master`. A push to `master` touching `website/**` deploys to production (`.github/workflows/deploy-website.yml`).
- **CON-002** Work starts from `origin/master` (`aec0f64` on 2026-12-17) in its own worktree. Local `master` holds unrelated unpushed commits and an unfinished landing-page release whose build check fails without its card proof (`STATUS.md`).
- **CON-003** Design decisions listed in `prototypes/DESIGN-MIGRATION.md` are settled. The only changes to them are the ones recorded in this plan.
- **CON-004** `output: "export"`: no server runtime, and images are unoptimised.
- **GUD-001** Root `CLAUDE.md`: three token layers, black CTA `#111827`, blue as accent only, plain CSS or Less, files under 300 lines, no `any`.
- **GUD-002** Product name, tagline and `Add to Chrome - It's Free` are used exactly. JSX export and Tailwind output are never claimed.
- **PAT-001** Components keep their CSS beside them, as plain class names.
- **PAT-002** Checks are Node scripts or `node:test` files chained into `npm run build`. Playwright is the exception: it needs a browser and a running server, so it runs as a separate `npm run test:pages`, not in the deploy build.
- **A11Y-001** WCAG 2.1 AA. Detail below.
- **PERF-001** LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms on mobile.
- **TIER-001** Any limit shown matches `plan-features.md`: guest 10 saved; Free 25 saved, 20 captures a month, 10 MCP requests a month; Pro unlimited.

## References

- Design: `prototypes/homepage-flow.html`, `prototypes/components-pricing-card.html`, `prototypes/DESIGN-MIGRATION.md`, `prototypes/PICKUP.md`
- Rules: root `CLAUDE.md`, `website/CLAUDE.md`, `plan-features.md`
- `copywriter.md` currently describes Demoly, a different product. Use the voice rules in root `CLAUDE.md` instead.
- `ARCHITECTURE.md` is referenced by root `CLAUDE.md` but does not exist in the repo.
- External: [next/font](https://nextjs.org/docs/app/getting-started/fonts), [WCAG 2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG21/Understanding/pause-stop-hide.html)

## Active plans affected

- **`plans/active/2026-10-12-bofu-capture-landing-pages.md`:** ships separately. It adds a `--capture-*` token block and `.capture-landing` overrides of `Header` and `Footer` internals, which will conflict with this work. Whichever lands second removes both and uses the shared components. If it ships first, its three routes join Phase 4. It also edits `Footer.tsx`, `lib/seo/routes.ts` and `package.json` (including the `build` chain), and adds `website/tests/`, so keep both sides when merging.
- **`plans/active/2026-12-14-component-pages.md`:** no blocker. Only one website file on `feat/guides-routes` is committed; its page template is uncommitted. It is restyled in plan 2.
- **`plans/active/2026-06-09-topics-seo-and-ux-improvement-plan.md`:** shares the topic templates. Content and links stay unchanged here.

## Docs to update on completion

- Root `CLAUDE.md`: typography (website fonts as a `WebsiteConstraint`; extension and Figma stay on the system stack), the accent-text colour, and the ambient-motion exception. The black CTA edit is still uncommitted in the main checkout, so carry it over.
- `website/CLAUDE.md`: the `PageHero` lesson describes the old 256px section gap; rewrite it. Add a short list of shared components.
- `website/README.md`: remove the Screen Studio reference; document the new checks.
- `tasks.todo`: register these phases, because `website/CLAUDE.md` only runs listed tasks.
- `STATUS.md`, `MEMORY.md`, `prototypes/PICKUP.md`: point to the live implementation.

## Design & UX requirements

### Tokens

Layer 1 and layer 2 values come from the prototype `:root`.

- **New spacing names must not reuse `--space-N`.** Today `--space-3` is 16px and `--space-4` is 24px, so reusing the names would silently shift every page. Use pixel-named tokens: `--spacing-4/8/12/16/24/32`.
- **Old names stay as aliases** (`--bg`, `--surface`, `--text`, `--text-muted`, `--border`, `--accent`, `--typo-*`, `--space-*`) until Phase 5, mapped to light values.
- **Separate CTA tokens:** `--cta`, `--cta-hover`, `--cta-text`. Today `--accent` fills buttons and also colours links.
- **`--accent-text: #1d4ed8`** for blue text. `#3b82f6` on white is about 3.7:1, below the 4.5:1 target, so it is limited to fills, outlines, icons and underlines. The prototype FAQ hover colour needs this fix.
- `--section-y: 140px` (smaller on mobile) is a `WebsiteConstraint` outside the spacing scale.

### Fonts

- Inter variable and Caveat 700, through `next/font/google`.
- The prototype serif is a system stack led by Charter, so most Windows visitors would see a fallback. Self-host Charter through `next/font/local`, with its licence file committed. If the licence check fails, use Source Serif 4.
- Serif applies to article bodies (`ArticleBody`) only. Preload Inter only.

### Shared components

Replace internals and keep names where a component already exists. `Header` and `Footer` are each imported by 31 files, so this avoids editing every page.

| Component | Work |
|---|---|
| `Header` | Rebuild in place as the prototype nav: links centred, "Log in", black pill, `<details>` mobile menu. The wordmark does not collapse. |
| `Footer` | Rebuild in place, with the horizon doodle. Keep every existing link. |
| `FAQ` | Rebuild in place as a server component using `<details>`, first item open. `TopicFaq` becomes a use of it. |
| `CTABlock` | Rebuild in place as the final CTA. Page-specific copy props stay. |
| `TopicCta`, `ArticleCTA` | Share one new `InlineCta`. |
| `Section`, `SectionHeading`, `PageHero` | Restyle in place. Section spacing moves from the `main` gap to the section itself. |
| `ChromeStoreCtaButton` | Restyle in place: black, `pill` and `lg` options. Keep its tracking. |
| `Button`, `Highlight`, `Doodle`, `WindowFrame`, `LogoMarquee` | New, each used on more than one surface or by plan 2. |
| `Demo*` | New homepage demos, with one `useDemoTimeline` hook. |

Not built here: tabs, code viewer, compare viewer, prompt card, byline. Only component pages need them, so they belong to plan 2.

Delete unused code first: `Breadcrumb`, `FeatureList`, `PricingComparisonSnippet`, `SectionTrack`, `app/globals.css`, `app/page.module.css`. Nothing imports these (checked with both quote styles), and `PricingComparisonSnippet` has the most hardcoded colours of any component. Keep `FeatureTable`, used by `/features`, and `app/billing/page.module.css`.

### Homepage content

Order: hero, works with, comparison, how it works, benefits, MCP, examples, guides, final CTA, FAQ.

| Prototype content | On the live page | Reason |
|---|---|---|
| Starter library ("Every account comes with…") | Left out for now | Not built; returns with plan 4, slice B |
| Community library, "[5] a month" | Replaced by the existing examples showcase, restyled and linked to `/examples/*` | Not built; returns with plan 4, slice C. Call these examples, not captures: `data/examples.ts` is hand-written |
| Founder quote | Removed | It is a draft, and a quote from the owner can't read as an independent customer |
| `get_snippet`, `search "starter/landing"` | `getCaptureById` | The prototype names aren't real MCP tools (`mcp-server/src/tools/captures.ts`) |
| "Ask for a component by name", "finds the right one by name" | Describe picking from your recent captures | `listCaptures` returns no titles; returns with plan 4, slice A |
| "reads every computed style" | Describe HTML and the styles that apply | Confirm against the capture code before writing the line |
| "Exact match" | A softer, true claim | The recorded pricing-card run was 87.5% identical |
| Popup meter "2 / 10" beside an MCP demo | "2 / 25" | 10 is the guest limit, and MCP needs an account |
| [25] / [10] limits | 25 saved, 20 captures, 10 MCP requests | `plan-features.md` |
| Placeholder social links | Removed until real URLs exist | |
| No guide links | Keep `FeaturedContent`, restyled | Preserves homepage links to guides and blog posts |

Check each remaining benefit (asset replacement, folders, sync, capture modes) against the extension before it ships.

**Navigation:** How it works (`/#how`), MCP for AI (`/#mcp`), Pricing (`/pricing`), Guides (`/topics`). `/product` and `/features` move to the footer so they keep a sitewide link. "Log in" goes to `/sign-in`.

### States, responsive, motion

- Every interactive component covers default, hover, focus-visible and active. Forms also cover disabled, loading and error.
- Check at 360, 768, 1024 and 1440px. Doodles hide below 1100px, as in the prototype.
- Interface transitions take 120–200ms, up to 300ms for movement.
- Ambient loops (marquee, doodles, demos) are a documented `WebsiteConstraint`. Doodles play once, for under 5 seconds. The marquee and hero demo loop only with a visible pause button. This slightly changes the prototype, where pausing needs a mouse.

## Accessibility requirements

- Tab order: skip link, logo, nav, log in, CTA, main content. Escape closes the mobile menu and returns focus to its button.
- `Footer` sits outside `<main>`. About 22 page files currently put it inside, so move it as each page is migrated.
- FAQ questions stay headings inside `<summary>`.
- Demos and doodles are hidden from screen readers, with one text description per demo.
- Contrast: 4.5:1 for text, 3:1 for large text and controls. Focus ring: 3px accent, checked on light and black surfaces.
- Hit targets ≥ 32px. Copy and form results are announced.
- `prefers-reduced-motion` shows each demo's end state and a static logo row.

## SEO & performance

- URLs, titles, descriptions, canonicals, robots, sitemap entries and JSON-LD stay the same. A before-and-after check enforces this. H1 text changes only on the homepage, if at all.
- JSON-LD stays where pages already emit it. `FAQ` does not emit its own, which would duplicate it.
- All FAQ answers and body text are in the static HTML.
- If homepage FAQ wording changes, the visible text and schema keep sharing `DEFAULT_FAQ_ITEMS`.
- `/product` and `/features` keep sitewide footer links; `/examples/*` and guide links stay on the homepage.
- The hero becomes text plus HTML, replacing `elementarmory.gif` as the likely LCP element. Demos reserve their height, so they cause no layout shift.
- Components stay server-rendered, apart from demos, the header scroll state, forms and tracked buttons.
- No page dates or `lastmod` values are changed to look fresh.

## Architecture decisions

- **AD-001 One launch from a long-lived branch.** Rejected: releasing page groups to production, which leaves a half-dark, half-light site. Cost: the branch must merge `origin/master` regularly. Auto-blogger publishing is paused, so content churn is low.
- **AD-002 Replace component internals in place.** Rejected: new `SiteNav` and `SiteFooter` in `layout.tsx`, as the migration doc suggested. It would touch 31 files and force the shell onto pages such as the extension callback that may not want it.
- **AD-003 Temporary token aliases, deleted in Phase 5.** Rejected: renaming every use at the start, which is one unreviewable change.
- **AD-004 Automated page checks without committed screenshot baselines.** Every page changes on purpose, so pixel baselines have no value until after launch.

## Phases

### Phase 1 — Branch, baseline and checks
**Goal (GOAL-001):** an isolated branch with a record of today's SEO output to compare against.

| Task | Description | Done | Date |
|---|---|---|---|
| TASK-001 | Create worktree `../copy-element-site-redesign`, branch `feat/site-redesign`, from `origin/master`. Bring over the prototypes commit (`76b5e5c`), the root `CLAUDE.md` CTA edit and these plan files | ✅ | 2026-12-17 |
| TASK-002 | Add the phases to `tasks.todo` | ✅ | 2026-12-17 |
| TASK-003 | `website/scripts/seo-snapshot.mts`: read `out/`, write URL, title, description, canonical, robots, H1, JSON-LD types and internal link targets to JSON, with a compare mode. Include `sitemap.xml` (URLs, not build-time dates) and `robots.txt`. Save the baseline from `origin/master` | ✅ | 2026-12-17 |
| TASK-004 | Add `@playwright/test` and `@axe-core/playwright`. `website/tests/pages.spec.ts` visits one URL per page type at 4 widths, checks axe serious/critical, horizontal overflow and console errors, and saves screenshots to the ignored `test-results/` | ✅ | 2026-12-17 |
| TASK-005 | Save "before" screenshots and record existing lint, type and axe failures | ✅ | 2026-12-17 |
| TASK-006 | Delete the unused components and files listed above, in their own commit. Search for each name again right before deleting | ✅ | 2026-12-17 |

**Tests added:** the snapshot compare fails when a canonical changes; `pages.spec.ts`.

**Baseline recorded 2026-12-17** (dark site, `origin/master` `aec0f64`):

- Build and types pass. Lint has 2 errors and 4 warnings. 325 pages are in the SEO baseline.
- `test:pages`: 18 of 104 checks pass. Contrast fails on 25 of 26 page types.
- Other failures: sideways overflow at 768px on `/` and `/product` (55px) and at 360px on the example editor (119px); code blocks that can't be scrolled by keyboard (4 page types); nested controls on `/` and `/product`; list markup on `/uninstall`; a label mismatch on `/sign-in`; dead links on `/sign-in` and `/url-sitemap`.
- Existing problems outside this plan are in `debt.todo`.

**Verify:** `npm run build`, `npx tsc --noEmit` and `npm run lint` in `website/` show no new failures; the snapshot compare shows no differences after the deletions.

### Phase 2 — Tokens, fonts and primitives
**Goal (GOAL-002):** the whole site is light and readable, even before components are rebuilt.

| Task | Description | Done | Date |
|---|---|---|---|
| TASK-007 | Update root `CLAUDE.md` first: website fonts, accent-text, ambient motion | ✅ | 2026-12-18 |
| TASK-008 | Rewrite `styles/tokens.css` in three layers, with legacy aliases in a marked block | ✅ | 2026-12-18 |
| TASK-009 | `website/lib/fonts.ts` and `app/layout.tsx`: Inter, Caveat and the serif as CSS variables. Confirm the Charter licence | ✅ | 2026-12-18 |
| TASK-010 | `styles/base.css`: body, focus ring, skip link, reduced motion, section spacing | ✅ | 2026-12-18 |
| TASK-011 | Build `Button`, `Highlight`, `Doodle` and `WindowFrame`; restyle `ChromeStoreCtaButton` | ✅ | 2026-12-18 |
| TASK-012 | Add `scripts/check-css-tokens.mjs`. It lists raw colours in component and page CSS, and fails on undefined `var()` names. Report-only for raw colours until Phase 5 | ✅ | 2026-12-18 |
| TASK-012a | Use its list to fix every light-on-dark colour that becomes unreadable, site-wide. Include page CSS files under `app/` | ✅ | 2026-12-18 |

**Tests added:** `check-css-tokens.mjs` reports a raw colour and fails on an undefined token, using fixtures.
**Verify:** `pages.spec.ts` reports no new contrast failures; the built CSS makes no requests to `fonts.googleapis.com`; fonts use `display: swap`, and CLS stays ≤ 0.1 while they load.

### Phase 3 — Shared shell and homepage
**Goal (GOAL-003):** every page has the new shell, and the homepage matches the corrected prototype.

| Task | Description | Done | Date |
|---|---|---|---|
| TASK-013 | Rebuild `Header` and `Footer` in place. `Header` keeps a small client part for the scroll state | ✅ | 2026-12-18 |
| TASK-014 | Rebuild `Section`, `SectionHeading`, `PageHero`, `FAQ` and `CTABlock` in place; build `InlineCta` | ✅ | 2026-12-18 |
| TASK-015 | `useDemoTimeline` and the hero, comparison, library and inspector demos, each in its own file | ✅ | 2026-12-18 |
| TASK-016 | `LogoMarquee` with its pause button, using logos from `prototypes/assets/logos/` | ✅ | 2026-12-18 |
| TASK-017 | Compose `app/page.tsx` from the content table. Verify every product claim against the code | ✅ | 2026-12-18 |
| TASK-018 | Restyle `ElementsShowcase`, `FeaturedContent` and `Carousel` | ✅ | 2026-12-18 |
| TASK-019 | **Owner review** of the homepage, desktop and mobile | | |

**Tests added:** demo timeline reaches its end state, clears timers on unmount and skips to the end with reduced motion. The built homepage contains none of: `[creator]`, `[Founder name]`, `get_snippet`, `starter library`.
**Verify:**
- `npm run build`; snapshot differences limited to the planned homepage, header and footer links
- Keyboard-only pass through the header, mobile menu, FAQ and pause buttons
- **Verify (human):** visual match to the prototype is a design judgement

### Phase 4 — All remaining pages
**Goal (GOAL-004):** every route uses the shared components and passes the page checks.

| Task | Description | Done | Date |
|---|---|---|---|
| TASK-020 | Product, features and pricing: `FeatureSection`, `FeatureGrid`, `FeatureTable`, `SnippetHero`, `PipelineDiagram`, `Hero`, `PricingCards` | ✅ | 2026-12-18 |
| TASK-021 | Compare pages (6) and their four shared blocks | ✅ | 2026-12-18 |
| TASK-022 | Examples index, detail and editor; HTML to React tool | ✅ | 2026-12-18 |
| TASK-023 | Topics (4 levels) and blog: `ArticleBody` serif, article header, cards, breadcrumb, `TopicFaq` and CTAs through the shared components | ✅ | 2026-12-18 |
| TASK-024 | Changelog, roadmap, support, uninstall, legal, URL sitemap, not-found | ✅ | 2026-12-18 |
| TASK-025 | Sign-in, account, billing, extension callback | ✅ | 2026-12-18 |
| TASK-026 | **Owner review** by group, using before and after screenshots | | |

**Tests added:** extend `pages.spec.ts` to submit each form empty and check that the error is announced.
**Verify:**
- `pages.spec.ts` passes on every page type, and the SEO snapshot compare passes
- **Verify (human):** real Google and magic-link sign-in, extension callback, and opening billing checkout. These depend on third parties and real accounts

### Phase 5 — Clean up and launch
**Goal (GOAL-005):** one clean release, with a tested way back.

| Task | Description | Done | Date |
|---|---|---|---|
| TASK-027 | Remove the legacy token aliases and leftover hardcoded colours. Brand logo colours stay, with a comment. Delete replaced components and unused images | ✅ | 2026-12-18 |
| TASK-028 | Make `check-css-tokens.mjs` fail on raw colours, and chain it into `npm run build` | ✅ | 2026-12-18 |
| TASK-029 | Lighthouse mobile on home, one article, pricing and one compare page, against PERF-001 | ✅ | 2026-12-18 |
| TASK-030 | `code-reviewer`, accessibility and SEO reviews; update the docs listed above | ✅ | 2026-12-18 |
| TASK-031 | Merge `origin/master` in, check its changes to `Header` and `Footer` since the branch began, open one PR to `master`, and get explicit owner approval. Merging deploys | | |
| TASK-032 | After deploy: check key URLs, canonicals, sitemap, sign-in and a store-click event. Watch Search Console and store clicks for 2 weeks | | |

**Rollback:** revert the merge commit on `master`; the same workflow redeploys the old site.
**Tests added:** the raw-colour fixture now fails the check.
**Verify:** `npm run build`, `npm run lint`, `npx tsc --noEmit` and `pages.spec.ts` pass; live URLs return 200.

## Alternatives considered

- **ALT-001** Keep the dark theme and only restyle the homepage: leaves two designs to maintain.
- **ALT-002** Merge `feat/guides-routes` first, as the migration doc suggested: its website work is nearly all new files, so it would delay this for no benefit.
- **ALT-003** Use CSS `@layer` or a theme switch to run both themes: extra machinery for a state we don't want in production.

## Dependencies

- **DEP-001** `next` 16.1.6, `react` 19.2.3 (installed)
- **DEP-002** `@playwright/test`, `@axe-core/playwright` (new, development only; pin on install)
- **DEP-003** Charter font files with a redistribution licence, or Source Serif 4

## Testing strategy

- **Unit:** `node:test` for the demo timeline logic, SEO snapshot compare and CSS token check.
- **Page checks:** Playwright against the static build.
- **Verify (human):** design match and third-party sign-in or payment flows.

## Risks & assumptions

- **RISK-001** Every page changes on one day, which makes any ranking change harder to attribute. Mitigation: unchanged URLs, metadata and content, plus the snapshot check.
- **RISK-002** The branch drifts from `master`. Mitigation: merge `origin/master` at the start of each phase.
- **RISK-003** Overriding token names breaks spacing silently. Mitigation: new spacing names, and the undefined-token check.
- **RISK-004** Product screenshots show the extension's blue buttons until plan 3 ships. Accepted; replace them after plan 3.
- **RISK-005** Header links to `/product` and `/features` move to the footer. Accepted; watch both in Search Console.
- **ASSUMPTION-001** Auto-blogger publishing stays paused until launch. If it resumes, its output uses the existing article template and needs no extra work.

## Out of scope

- Component page template, and the tabs, code and comparison viewers (plan 2)
- Extension changes (plan 3) and the Figma plugin
- Community library, starter library and MCP search by name (plan 4)
- Logo rebrand and pricing changes
- New SEO content or changes to article text

## Changes made while building

- `--typo-*`, `--radius*`, `--font-weight-*`, `--text*`, `--border`, `--surface` and `--accent` stay as permanent semantic tokens. Only `--bg`, `--space-N` and `--accent-hover/active` were aliases, and they are gone.
- `FeatureTable` became `ComparisonTable` without a competitor column. `SnippetHero` became a heading above the pipeline diagram. The six compare routes share one `ComparePage`.
- The example previews on `/`, `/product` and `/examples` use one `ExampleCard`.

## Results

Lighthouse mobile, local static build with gzip, simulated throttling. Before is `origin/master`, after is this branch.

| Page | LCP before | LCP after | CLS before | CLS after |
|---|---|---|---|---|
| Home | 7.3 s | 2.9 s | 0 | 0 |
| Compare (DivMagic) | 2.6 s | 2.7 s | 0 | 0 |
| Pricing | 2.3 s | 2.4 s | 0 | 0 |
| Article (capture-ui-for-claude) | 9.2 s | 9.6 s | 0.119 | 0 |

Home and compare miss the 2.5 s target by a few hundred ms, and the time goes on render delay after the first paint. CSS is now inlined (`experimental.inlineCss`). The article is limited by its 1.6 MB PNG cover, which is logged in `debt.todo`.

Code, accessibility and SEO reviews ran on 2026-12-18. Fixed from them: dropped image alt text, three overstated homepage lines, the toast timer, repeat form errors not announced, `aria-invalid` on sign-in and uninstall, carousel buttons losing focus at the ends, busy buttons losing focus, and the mobile menu staying open after focus leaves.

## Architect notes

Reviewed 2026-12-17. Verdict: fix the blocking item, then ship.

- **Blocking, fixed:** `FeatureTable` was wrongly listed as unused.
- **Warnings, fixed:** the colour check moved to Phase 2, Playwright stays out of the deploy build, and more landing-page merge points are listed.
- **Still open, handled in TASK-017:** whether capture reads computed styles. Confirm before writing that line.
- The review ran on a cheaper model than the agent's default, under the owner's sub-agent rule.

SEO gate (`seo-audit`), 2026-12-17: **PASS**, no blocking items. No new routes or generated pages; page text stays in static HTML; unbuilt features are excluded.
