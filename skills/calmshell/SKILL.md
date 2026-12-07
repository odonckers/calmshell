---
name: calmshell
description: Build or restyle pages in Calmshell, the calm product-page-over-a-terminal design system. Use when a project uses the calmshell package, or the user asks for a page in Calmshell or in the style of odonckers.dev.
---

# Calmshell

Pages read as a calm product page first. The terminal shows only where the machine is part of the story. Docs with every component live: https://calmshell.odonckers.dev. Rules in full: `docs/calmshell.md` in the package.

## The seven rules

1. One accent. Links, the filled button and the cursor use it; nothing else does.
2. One sans (Inter), one mono (Commit Mono). Mono only for the terminal layer: file-path eyebrows, keys, meta, the corner, the command line.
3. Tiles, not boxes: a fill and an 18px radius, no border.
4. No top or bottom bars. Pages sit on `.rail` down the left; the corner holds the scroll position and `:`.
5. Every page works from the keyboard: call `startShell()`.
6. One entrance per page (`.enter` on the hero), one cursor that blinks five times. Reduced motion turns both off.
7. No fake window chrome: no traffic-light dots, no title bars.

## Setup

```js
import "calmshell";
import "calmshell/css/fonts.css";
import { startShell } from "calmshell/shell";
startShell({ targets: { home: "/", journal: "/journal/" } });
```

Add `document.documentElement.classList.add("js")` in the head. Put a `.skip` link, the `.rail` (with `id`), then `main#main[data-file]`, then `footer.quit`. Every section gets `data-file="name.md"`.

## Pick the component

| Need | Use |
| --- | --- |
| Where am I | `.eyebrow` with a path, `~/journal/` |
| First screen | `section.hero > .wrap.enter`: eyebrow, `h1` ending in `.cursor`, `.lead`, `.actions` with one `.btn` and one `.more` |
| Home sections | `.bands > section.section.screen.centred > .wrap`; main block gets `.block` |
| Links to things | `.cards > .card > .body` (heading link covers the tile), or `.list` rows with chevrons |
| Projects | `.bench > .sheet` (`.wide`, `.full`, `.deep`) |
| Points or values | `ol.numbered` (`.two` for two across) |
| A process | `ol.steps`, `.gate` on the step that waits on a person |
| Status | `.state` (`.lit`, `.done`, `.ok`, `.warn`, `.danger`) |
| A note | `.callout` with a `.label` first |
| Data | `.table-scroll > table.table`, `.num` cells |
| Keys | `table.keys` with `kbd` |
| Forms | `.form > .field` with `label`, `.input`/`.select`/`.textarea`, `.help`/`.error`; `.check`, `.switch`, `.segmented`, `.search` |
| Overlays | `dialog.sheet-dialog`, `[popover].menu-list`, `details.disclosure` |
| Essays | `article.reading` (`.wide` or `.writeup` for pictures) with `.prose` |
| Back and forward | `.pager` with `.next` on the forward link |

## Before you finish

- Override tokens, not components. New colours: `npx calmshell-theme themes.json > theme.css`, then `npx calmshell-contrast`. Text needs 4.5:1 on every ground, hover fills included.
- Look at the page at 1440 and 390 wide, light and dark (`:theme dark`). Nothing overflows at 320px.
- Copy is plain: short sentences, active voice, no hype, no invented numbers.
