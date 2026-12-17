---
title: MCP search by name, starter library and community library (stub)
status: Planned
created: 2026-12-17
owner: Matt
area: cross-cutting
tags: [feature]
---

# MCP search by name, starter library and community library (stub)

![Status: Planned](https://img.shields.io/badge/status-Planned-blue)

> Context only. Run the `planner` skill on each slice before implementing.

**Follow-up to:** `plans/2026-12-17-website-redesign.md`. The homepage prototype advertises these features, but they don't exist. The redesign launches without them, and each one adds its homepage section back when it ships.

The three slices are independent and can ship in this order.

## Slice A — Find captures by name over MCP (small)

**Goal:** "build my signup form" finds the right capture.

- The extension already sends `title` and `folderId` when it syncs (`sync-capture.ts`), and the server stores them in `captures.metadata_json`.
- `listCaptures` returns only id, source URL, date and status, so an AI can't match a name today.
- Return the title (and possibly the folder) from `server/src/services/mcp-capture.ts`, through `internal-mcp.ts`, to `mcp-server/src/tools/captures.ts`.
- Add an optional `query` filter on `listCaptures`, instead of a separate search tool.
- Folder names may exist only in the extension. Check before promising folder search.

**Unlocks on the homepage:** "Ask for a component by name", and "your AI finds the right one by name".

## Slice B — Starter library (medium)

**Goal:** a new account can ask its AI for ready-made components before capturing anything.

**Recommended shape:** one shared, read-only set served through MCP, not copied into each account. Copies would use up the Free limit of 25 saved items, push out real captures, and need a backfill for existing users.

- Content must be original work. `website/data/examples.ts` is a possible starting point.
- Content is served from one source to both MCP and the website.

**Questions for the plan:**
- Does fetching a starter component use the Free plan's 10 MCP requests a month? If so, the first landing page could use most of them.
- Do starters also appear in the extension library, or only through MCP?
- Which components are in the first set?

**Unlocks on the homepage:** the "No site in mind? Start with ours." section (`#starter-kit` in the prototype).

## Slice C — Community library (large)

**Goal:** people publish captures, and others browse and copy them.

This needs its own full plan. It involves public user content, so it must settle:

- **Copyright:** captures usually come from other people's sites. Publishing them raises a different risk from saving them privately. Needs terms, a takedown process, and probably legal advice.
- **Safety:** sanitise and sandbox published HTML and CSS; moderation and reporting.
- **Privacy:** captures can contain personal or signed-in page content. Require a preview and explicit confirmation.
- **Search:** user pages start as `noindex`, because of thin and spam content risk.
- **Product:** profiles, credit, and whether Free accounts get a monthly publishing limit. The prototype's "[5]" is a placeholder.
- A feature flag approach; none has been confirmed in the repo.

**Unlocks on the homepage:** the `#community` section and a "Components" nav link.

## Docs to update when planned

`plan-features.md` (limits and enforcement), the MCP setup docs, and website copy.
