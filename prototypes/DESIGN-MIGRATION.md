# Pickup: move the prototype design onto the real website

Written 2026-12-15. Read `PICKUP.md` first if you need to run the prototypes.

## Goal

Rebuild `website/` in the prototype design: the homepage, the component/guide pages, and every other page. Build it from one set of reusable React components so the 600+ component and guide pages, and everything after them, stay consistent without any page-by-page styling.

The next session should turn this into a real plan with the `planner` skill (architect and SEO reviews included). This doc gives that plan its inputs. It is not the plan.

## Sources of truth

| What | Where |
|---|---|
| Homepage design | `prototypes/homepage-flow.html` (all CSS is in its `<style>` block) |
| Component/guide page design | `prototypes/components-pricing-card.html`, built by `prototypes/gen-component-page.py` from `assets/components/pricing-card/run-data.json` |
| Shared visual rules | root `CLAUDE.md` → Shared Visual Baseline. The black CTA rule was added there on 2026-12-15 |
| Review history | `prototypes/.preview-comments/*.json`: three homepage rounds and two component-page rounds |
| Component page plan | `plans/active/2026-12-14-component-pages.md` (approx. 600 pages, cohort rollout) |
| Guides plan | `plans/2026-12-12-guides-pilot.md`, `plans/2026-12-12-capture-factory.md` |
| In-flight code | worktree `~/Documents/copy-element-capture-factory`, branch `feat/guides-routes`. It already has `/components/[type]/[framework]`, `/guides/[tool]/[task]`, `components/ComponentPage/*` and `components/Guide/*`, plus **uncommitted** capture-factory changes |

## Where the live site is today

- **The theme is dark.** `website/styles/tokens.css` is "Screen Studio–inspired": `--bg:#000`, white text and a small type scale. The new design is light, so this is a full theme flip, not a restyle.
- **`app/globals.css`** still holds the Next.js starter: Arial and a `prefers-color-scheme: dark` swap. Delete it or replace it.
- **35 routes** (`find website/app -name page.tsx`): home, product, features, pricing, 6 `compare/*`, 3 BOFU capture pages, `examples/*`, `topics/*` (four levels), blog, changelog, roadmap, account, billing and sign-in, legal pages, tools, uninstall and support.
- **About 40 components** in `website/components/*`, each with a co-located plain `.css` file (no CSS modules, no Less). There are **186 hardcoded colour values across 26 CSS files**. Those break the token rule and will fight a theme flip.
- **Tests:** only `tests/bofu-output.test.mts`, plus the indexability check in `npm run build`. Nothing visual.

## Design decisions already made (do not reopen)

- **Buttons:** primary CTA is `#111827` with white text and hover `#0a0a0a`. The secondary is white with a 1.5px `#111827` border. Large buttons use the 12px radius, and the nav CTA is a pill.
- **Blue `#3b82f6` is the accent only:** capture/selection highlights, focus rings, links, icons and doodles. Never a button fill.
- **One underline style:** a straight blue bar under highlighted title words. No squiggles anywhere. Nav hover/active uses a straight 2px black underline.
- **Nav (Tally-style):** logo and wordmark on the left (the wordmark **does not** collapse on scroll, which was tried and rejected), links centred, "Log in" plus a black pill on the right. The active link follows the section you're scrolling through, and on other pages it's set statically.
- **Titles:** h1 is `clamp(40px, 6vw, 76px)`/1.04 and h2 is `clamp(32px, 4vw, 48px)`/1.1, weight 800, with tight tracking.
- **Doodles:** a hand-drawn SVG sprite (bubble, bot, cursor, star, box, dash). Stars twinkle and the others bob. Animation is off under `prefers-reduced-motion`.
- **Example content:** demos capture a **signup form**, not a pricing card, because a pricing card read as our own prices.
- **Tools row:** a scrolling marquee with faded edges that pauses on hover and wraps statically when motion is reduced. It includes MCP.
- **FAQ:** a `<details>` list with a circled +/× icon, the **first item open by default**, all answers in the HTML (crawlable), and the same component on every page.
- **Final CTA:** centred h2 with an underline, a sub line, a black large button and a hint link, with doodles around it. It's the same component everywhere, and only the words change per page.
- **Inline CTA:** a tally box on a light surface with a 1.5px ink border and a star on the corner.
- **Component pages:** the prompt card sits full-width under the steps, not inside a step. The code viewer is visible with file tabs, a copy button for the current file and "Show all lines". The comparison has three views: side by side, overlay and differences. Copy leads with the result ("87.5% identical") and then gives the two checks honestly.
- **Community library:** not built. Ship it behind a feature flag.

## Target: the component library

Build these once and use them everywhere. Pages hold content and composition only, with no page-level CSS overrides for component internals (`website/CLAUDE.md`). The prototype classes in brackets show where each one comes from.

**Foundations**
- `styles/tokens.css`: rewrite it as primitives → semantics → component aliases. The prototype `:root` already follows this (L1 `--ink-*`, `--blue-*`, `--line-*`; L2 `--text`, `--cta`, `--accent`, `--surface*`). Add the type scale, spacing `4…32`, radius `4…16` and motion `120–200ms`.
- Fonts: the prototype uses **Inter + Caveat** (the handwritten notes) from Google Fonts, and the component page adds a **serif reading face** for long text. Root `CLAUDE.md` says "system sans stack", so decide this and update `CLAUDE.md` first. If they're adopted, self-host with `next/font`.
- `base.css`: the reset, focus ring (3px accent), `.wrap`, section rhythm (140px) and reduced-motion rule.

**Primitives**
- `Button`: primary, secondary and pill variants in sm/md/lg. Wraps `ChromeStoreCtaLabel` for the Chrome CTA. (`.btn`, `.btn--sm/lg/pill`, `.pill`)
- `TextLink`, `Highlight` (straight underline, `.ul`)
- `Doodle` plus one sprite, with `bob`/`twinkle` props
- `Tabs`: accessible tablist with arrow keys, roving tabindex and `aria-controls`. Used by prompt tabs, the code viewer and community filters. (`.stack-tabs`, `.cv-tabs`, `.tabs`)
- `CopyButton` (exists in `ComponentPage/CopyButton.tsx`, so promote it to shared): copied/failed feedback.
- `SegmentedControl` (`.cmp-modes`)

**Layout and sections**
- `SiteNav`: replaces `Header`. Sticky, with a hairline on scroll, scroll-spy and a mobile `<details>` menu.
- `SiteFooter`: replaces `Footer`.
- `Section` + `SectionHead`: h2 with highlight, sub line and optional doodle art (`.head`, `.head-art`). The existing `Section` and `SectionHeading` should be merged into it.
- `Card`, `WindowFrame` (`.win`, `.win-bar`)
- `FAQ`: replaces the existing `FAQ` and `FaqSchema` pair. Emits the JSON-LD and opens the first item.
- `FinalCta`, `InlineCta`: replace `CTABlock`.
- `LogoMarquee`, `StepList` (numbered), `FeatureGrid` (icon + bold lead), `Quote`, `StatRow`

**Demo and guide blocks** (from the component page, needed for all guides and examples)
- `CodeViewer` (file tabs, copy current file, expand), `PromptCard`, `CompareViewer` (three views), `LivePreview`/`LiveDemo`, `QuickAnswer`, `Byline`, `Breadcrumbs`, `RelatedGrid` (`.next-grid`)
- `useInViewAnimation`: one hook for the homepage step-timeline demos. It plays when scrolled into view, replays on hover, and shows the end state when motion is reduced. It's the `demos{}` and `run()` pattern at the bottom of `homepage-flow.html`.

Several of these already exist in `feat/guides-routes` (`ComponentPage/*`, `Guide/*`). Restyle and promote them rather than writing them again.

## Suggested order

1. **Plan.** Run `planner` on this doc and resolve the open questions below first.
2. **Settle the branch.** Merge or rebase `feat/guides-routes` first (including its uncommitted factory work), so the library is built once and not on two branches.
3. **Foundations.** Write the new `tokens.css`, fonts and `base.css`, and delete the starter `globals.css`. Map the old token names onto the new ones so nothing renders broken in the meantime.
4. **Library.** Build the components above, each with its own CSS file using component tokens only. Add one gallery page (`/dev/ui`, noindex, excluded from the sitemap) to check every variant in one place.
5. **Shell.** Swap in `SiteNav`, `SiteFooter` and `FinalCta` in `layout.tsx`. Every page then has the new shell straight away.
6. **Pages, in groups.** Each group goes out as one PR with before/after screenshots:
   - Home (from `homepage-flow.html`)
   - `/components/*` and `/guides/*` (from the component page)
   - Product, features, pricing and the three BOFU capture pages
   - `compare/*` (6) and `examples/*`
   - `topics/*` (four levels) and the blog
   - Changelog, roadmap, support, uninstall and legal
   - Account, billing and sign-in (app-like pages: check that forms still work)
7. **Clean up.** Delete the old components, fix the 186 hardcoded colours as each file is touched, and rewrite the "Screen Studio" token comment.
8. **Scale content.** The guides and examples factory now only produces data (`run-data.json`-style), and the templates render it. Every new guide uses the library, with no per-page CSS.

## Guardrails

- **Copy:** use `Element Armory – Capture UI Elements` and the tagline exactly. Read `copywriter.md`. Don't claim JSX export or Tailwind output.
- **Accessibility:** contrast above 4.5 (white on `#111827` is about 17:1), hit targets of at least 32px (the prototypes use 36–44px), keyboard access for tabs, segmented controls and the marquee, and labels on icon-only buttons.
- **SEO:**
  - Keep URLs, titles, canonicals and JSON-LD unchanged during the redesign.
  - FAQ answers and hidden tab panels stay in the HTML.
  - Component pages keep the plan's quality gate: noindex until the cohort passes.
- **Performance:** limit font weights and self-host. Animations use transform and opacity only, and run in view only.
- **Verification per group:** `npm run build` (includes the indexability check), lint and type-check, plus desktop and mobile screenshots of each page type. Consider adding Playwright visual snapshots, since there are no visual tests today.

## Open questions for the plan

1. **Fonts:** Inter + Caveat + a serif, or stay on the system stack? This changes root `CLAUDE.md`.
2. **Big bang or gradual:** flip the whole theme at once (faster, but every page changes on one day), or migrate page groups behind the old shell (slower, mixed look for a while)?
3. **Logo:** keep it for now (recommended), or rebrand later once the new homepage is live?
4. **Extension and Figma plugin:** move to black CTAs in the same project, or a separate one? Shared rules already require it.
5. **Pricing in the nav:** it jumps to the FAQ in the prototype. Should the redesign include a real pricing block or page?
6. **Community library:** which feature flag system, if any exists yet?
7. **Homepage placeholders:** the founder quote (a DRAFT example right now), the founder's name, the [25]/[10]/[5] limits and the footer social URLs.
