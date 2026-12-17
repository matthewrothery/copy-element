---
title: Extension adopts the settled design tokens (stub)
status: Planned
created: 2026-12-17
owner: Matt
area: chrome-extension
tags: [design, refactor]
---

# Extension adopts the settled design tokens (stub)

![Status: Planned](https://img.shields.io/badge/status-Planned-blue)

> Context only. Run the `planner` skill on this file before implementing.

**Depends on:** `plans/2026-12-17-website-redesign.md` Phase 3 owner review, when the tokens are settled.
**Split from it because** the extension has its own release process and Chrome Web Store review.

## Goal

Match the website's colours and black primary buttons without changing layout or behaviour. The owner may want a deeper extension redesign after seeing this, so keep the change small.

## What exists today

- Already light, with primitive and semantic token files in `chrome-extension/extension/src/styles/tokens/`.
- `--color-accent` fills primary buttons and also colours links, focus rings and selection. Changing it directly would turn all of them black.
- Button fills using it are in `src/popup/styles.css` and `src/app/styles.css`.
- Greys differ from the shared palette (`--gray-900: #181d27`, shared rule `#111827`).
- Page-context UI can't read CSS variables. Its values are copied in `src/shared/token-values.ts`.
- Some components hold hardcoded colours, including `SignInPromoModal.tsx` and `UpgradePromoModal.tsx`.

## Proposed approach

1. Add `--color-cta`, `--color-cta-hover` and `--color-cta-text`, then move only button fills to them.
2. Align the greys and border with the shared palette.
3. Keep blue for capture highlights, selection, focus and links. Use the darker accent-text colour for blue text.
4. Update `token-values.ts` to match.
5. Keep the system font (`ExtensionConstraint`: no font files in the popup).

## What the full plan must resolve

- Whether store listing and website screenshots are retaken in the same release.
- Whether to add the "extension installed" signal that plan 2 needs.

## Out of scope

Layout changes, new features, doodles, and the Figma plugin.
