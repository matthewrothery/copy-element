---
title: Component page template in the new design (stub)
status: Planned
created: 2026-12-17
owner: Matt
area: website
tags: [design, seo, feature]
---

# Component page template in the new design (stub)

![Status: Planned](https://img.shields.io/badge/status-Planned-blue)

> Context only. Run the `planner` skill on this file before implementing.

**Depends on:** `plans/2026-12-17-website-redesign.md` Phase 3 (tokens, fonts and shared components).
**Split from it because** this adds new public pages with their own indexing risk, while the redesign only restyles existing ones.

## Goal

Rebuild the `/components` template from `prototypes/components-pricing-card.html` using the shared components.

## Already decided

- One page per component (`/components/pricing-card`), with frameworks as tabs. See `prototypes/PICKUP.md`.
- A framework gets its own URL only when Search Console shows demand and a real run supports it.
- Pages stay `noindex` until reviewed, and roll out in cohorts.

## What the full plan must resolve

- `plans/active/2026-12-14-component-pages.md` still specifies one page per component × framework, about 600 URLs. Its AD-001, REQ-001, REQ-002, cohort sizes and indexing gate need rewriting.
- `feat/guides-routes` holds the current template **uncommitted** in `~/Documents/copy-element-capture-factory`. Commit it before any other work there.
- Components to build: tabs, code viewer, prompt card, compare viewer, copy button, byline, related grid. Promote `components/ComponentPage/*` from that branch where possible.
- Plain-language content fields, replacing the technical `page.md` front matter.
- How a page detects that the extension is installed. This needs an extension change, so coordinate with plan 3.
- The remaining component page items in `prototypes/PICKUP.md`: OG image, author page, mobile pass, placeholder figures.
