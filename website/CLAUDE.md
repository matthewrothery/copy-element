# Website – Rules

Shared design and coding standards are in the root `CLAUDE.md`. This file defines website-specific constraints.

---

## Website Design Rules

Treat the root `CLAUDE.md` as the default source of truth for: token architecture, core palette and typography, spacing and radius scales, interaction timing and feedback, accessibility baseline, and parity checklist.

Do not duplicate those rules here unless a website-specific exception is required.

### Primary Chrome CTA

Default label for Chrome Web Store links in header, hero, `CTABlock`, and footer top CTA: **`Add to Chrome - It's Free`** with **Free** bold — implement via `components/ChromeStoreCtaLabel`. See `website/.cursor/rules/about.mdc` for full copy rules.

### WebsiteConstraint: Marketing and Page-Layout Specific Guidance

These rules are specific to the website and do not apply to the extension popup UI.

**Hero and Marketing Surfaces:**
- Preserve strong visual hierarchy for headline, supporting line, and primary CTA
- Keep copy concise and developer-focused
- Avoid visual clutter that dilutes the core promise

**Content Layout:**
- Prioritize readable sections with clear vertical rhythm
- Use deliberate spacing between section blocks
- Keep section composition consistent across landing pages

**Web-Native Interaction Expectations:**
- Support responsive layouts across desktop, tablet, and mobile breakpoints
- Ensure keyboard and focus states are obvious in navigation and CTAs
- Use subtle motion only to reinforce hierarchy and affordance

### Website Component Guidance

- Keep component styles self-contained near component implementation
- Define component-level tokens in component roots, mapped from shared semantics
- Avoid page-level global overrides for component internals

If a component requires different behavior from shared rules, annotate with: `WebsiteConstraint: <reason>`

### Shared Components

Use these before writing a new one:

| Need | Component |
|---|---|
| Page top with an install button / without | `Hero` / `PageHero`, directly inside `<main>` |
| Section spacing and width | `Section` (`narrow` for text and forms) |
| Section title | `SectionHeading` |
| Any button or button-looking link | `Button`, or `ChromeStoreCtaButton` for installs (it tracks clicks) |
| Install prompt at the end of a page / inside an article | `CTABlock` / `InlineCta` |
| Questions | `FAQ` (`compact` in articles). JSON-LD stays in the page |
| Feature table, with or without a competitor | `ComparisonTable` |
| "Element Armory vs X" page | `ComparePage` plus a file in `data/comparisons` |
| Form fields, messages, submit | `components/Form` and `lib/formError.ts` |
| "Copied" notice | `Toast` |
| Browser frame, underline, sketches | `WindowFrame`, `Highlight`, `Doodle` |
| Animated product demo | `components/Demo` with `useDemoTimeline` |

Each page renders `<Header />`, `<main id="main">`, `<Footer />` as siblings. The skip link targets `#main`.

### Checks

`npm run build` fails on raw colours and undefined tokens in CSS. Allow a brand colour with `/* raw-color: reason */` on the same line. `README.md` lists the SEO and page checks to run after a UI change.

### Local Dev Server

Whenever you run the site locally (development, preview or testing), start `npm run comments` alongside `npm run dev`, so the user can pin review comments (press `C`). Before handing over a preview, check that `/__comments/comments.js` returns 200. Read their notes from `website/.preview-comments/`, following the agent workflow in `prototypes/README.md`.

### Maintenance

- Update shared conventions in root `CLAUDE.md` first
- Keep this file focused on website-only layout and marketing behavior
- Remove duplicated guidance if it becomes shared policy

---

## Task Workflow

Read `tasks.todo` before starting work and follow its tasks.

Only include tasks in the plan that are present in `tasks.todo`.

Workflow for each task:
1. Take one task (or related tasks) at a time
2. Ask the user clarifying questions
3. Make a plan and present it
4. Ask the user to approve the plan
5. Implement the task
6. Update `tasks.todo` to reflect progress

If issues are found along the way, add them to `debt.todo` (create the file if it doesn't exist).

---

## Context Persistence

This project maintains a `MEMORY.md` file in the directory root for cross-session context.

Read `MEMORY.md` before beginning any task. It contains: project overview, current implementation status, technical decisions, notes from previous sessions, and open questions.

Update `MEMORY.md` when: completing a task or phase, making architectural decisions, discovering important insights, encountering blockers, or changing project direction. Update the "Last updated" date and move completed items from "In Progress" to "Completed".

`MEMORY.md` sections: Project Overview, Project Structure, Tech Stack, Competitors Analysis Summary, CSS Property Whitelist, Implementation Status, Key Insights, Design System, Performance Targets, Notes for Next Session, Questions to Resolve.

---

## Lessons Learned

### Rule: Full-Bleed Carousel Pattern

When creating a carousel that needs to bleed to viewport edges while staying inside a max-width container, use negative margins on the **track**, not the wrapper.

**Why:** Using `position: relative` with `left: 50%; margin-left: -50vw` on the wrapper breaks centering and causes layout issues.

```css
.carousel {
  --carousel-edge: max(var(--gutter), calc((100vw - var(--content-max-width)) / 2 + var(--gutter)));
  /* NO position, left, right, margin or max-width here */
}

.carousel-track {
  margin-inline: calc(-1 * var(--carousel-edge));
  padding-inline: var(--carousel-edge);
  overflow-x: auto;
}
```

Parent requirements: `overflow: visible` on the parent, standard section padding.

---

### Rule: Let Section Own Vertical Space

`Section` adds `--section-y` above and below its content, and `PageHero` and `Hero` bring their own spacing. Put heroes straight into `<main>`, never inside a `Section`, and don't add margins between sections.

**Why:** Spacing used to come from `gap` on the parent, which put huge gaps between a heading and its text. Nesting a hero in a `Section` doubles the space the same way.

```tsx
<main id="main">
  <PageHero title="Privacy Policy" subtitle="How we handle your data." />
  <Section narrow>…</Section>
</main>
```

---

### Rule: Alias Component Heading Sizes to Global Tokens

For component heading/subtitle size variables, do not hardcode pixel values. Define the component variable as an alias to global typography tokens in `styles/tokens.css`.

**Why:** Hardcoded per-component sizes drift over time and create inconsistent responsive behavior.

```css
/* Good */
.my-section {
  --my-section-title-size: var(--typo-headline);
  --my-section-subtitle-size: var(--typo-headline-subtitle);
}

/* Avoid */
.my-section {
  --my-section-title-size: 62px;
  --my-section-subtitle-size: 24px;
}
```

---

## Continuous Improvement

If a recurring issue, pattern, or correction is discovered, add it to the Lessons Learned section above.

Add an entry when:
- The same mistake occurs more than once
- The user corrects an implementation, assumption, or approach
- A new project convention or pattern becomes clear
- A better architectural or structural approach is discovered
- A workaround or fix was required to resolve an issue
- A tool, framework, or library behaves in a non-obvious way

Format each entry as:

### Rule: [name]
[clear rule]

**Why:** [brief explanation]

```[code example if applicable]```

Check if an existing rule covers the issue before adding a new one - update instead of duplicating.

Also record important project knowledge in the `/docs` directory: architecture decisions, naming conventions, folder structure expectations, design system rules, build tool quirks, performance constraints.
