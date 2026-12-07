# Calmshell

Calmshell is the design system behind [odonckers.dev](https://odonckers.dev), now its own toolkit. The name joins two ideas. The calm comes from Apple's product pages: bright grounds, soft tiles, one accent and a lot of air. The shell is the terminal that runs underneath: monospaced file paths, a block cursor, keyboard commands and a `:` prompt. The page reads as a calm product page first. The terminal shows only where the machine is part of the story.

This file is the short form of the system: the rules and the values. The code is in `css/` and `js/`, and the docs site at https://calmshell.odonckers.dev shows every component live. The measurements of Apple's look are in the extract-taste canvas at `taste/apple-developer/`. The edge lines are in `docs/edge-lines.md`.

## Rules

1. Use one accent colour. Links, the filled button and the cursor all use it, and nothing else does.
2. Use one sans and one mono. The sans carries every headline and paragraph. The mono marks the terminal layer only: file-path eyebrows, keys, meta lines, the scroll position and the command line.
3. Show content on tiles, not boxes. A tile has a fill and a large radius and no border. A hairline shadow stands in for a border where two tiles touch.
4. Leave out top and bottom bars. Navigation sits on a rail centred down the left. The scroll position and the command line sit in the bottom-left corner.
5. Every page works from the keyboard. `j` and `k` move, `:` and ⌘K open the command line, and `:q` gives a reply.
6. Use one entrance on each page. The hero fades up a few pixels, line by line. The cursor blinks five times and stops. Reduced motion turns both off.
7. Draw no fake window chrome, such as traffic-light dots or title bars.

## Colour

Calmshell takes its colours from a pair of terminal themes, one light and one dark. The site uses Newsprint Fog by day and Charcoal Atelier by night, both from the Rex terminal. Another project can swap in any light and dark pair. Map the theme's own roles to these tokens, and every component follows.

| Token | Role | Light | Dark |
| --- | --- | --- | --- |
| `--color-paper` | page ground (theme background) | `#f2f2f0` | `#161616` |
| `--color-paper-2` | alternate section band (theme sidebar) | `#e8e8e6` | `#1d1d1d` |
| `--color-tile` | tile fill (theme raised surface) | `#e8e8e6` | `#262626` |
| `--color-tile-band` | tile fill on a band | `#f7f7f5` | `#262626` |
| `--color-ink` | text (theme foreground) | `#333331` | `#d6d2cc` |
| `--color-ink-2` | lead paragraphs | `#4f4f4d` | `#b5b1ab` |
| `--color-ink-3` | meta and eyebrows (theme secondary text) | `#656563` | `#93908c` |
| `--color-hair` | hairlines and hover fills | ink at 7 to 9% | ink at 7 to 9% |
| `--color-accent` | links (theme accent) | `#b13e2c` | `#ea6947` |
| `--color-action` | filled button, cursor (theme cursor) | `#b3402e` | `#e05d3a` |
| `--color-glass` | rail and corner, with a 20px blur | paper at 80% | paper at 80% |
| `--color-select` | text selection (theme selection) | `#ddddd6` | `#3a3835` |

Write colours once with `light-dark()` and set `color-scheme: light dark` on the root. Check every ink against every ground it sits on, hover fills included: `npm run check:contrast` does it. Body text and links need a contrast ratio of at least 4.5 to 1. The Rex values for secondary text and the accent missed that on hover tiles by a hair, so `ink-3` and `accent` are nudged two steps from the theme.

The full token list, with the deep ground, glass, feedback washes and the diagram skin, is in `css/tokens.css`.

## Type

| Role | Face | Size | Weight and tracking |
| --- | --- | --- | --- |
| Display (hero) | Inter Variable, optical sizes | `clamp(2.75rem, 1.2rem + 5.4vw, 5.5rem)` | 650, -0.035em, line height 1.02 |
| Section heading | Inter | `clamp(2.25rem, 1.5rem + 2.6vw, 3.5rem)` | 600, -0.03em |
| Lead | Inter | `clamp(1.1875rem, 1.05rem + 0.5vw, 1.3125rem)` | 400, line height 1.38 |
| Body | Inter | 1.0625rem | 400, -0.011em |
| Eyebrow, meta, keys | Commit Mono | 0.75 to 0.875rem | 400, no tracking |

Load Inter with its optical-size axis (`@fontsource-variable/inter/opsz.css`). The axis tightens the display sizes the same way Apple's display face does. Keep headlines to about 16 characters a line and leads to about 36 to 48.

## Space, radius and motion

- Space steps: 0.25, 0.5, 0.75, 1, 1.5, 2.5, 4, 6.5 and 9rem. Sections get 6.5rem above and below. A heading sits closer to what it labels than to what came before it.
- Radius: tiles 18px, small boxes such as code and fields 10px, buttons and the corner capsule fully round.
- Easing: `cubic-bezier(0.4, 0, 0.6, 1)` for state changes and `cubic-bezier(0.28, 0.11, 0.32, 1)` for things that arrive. State changes take 150 to 320ms, and the entrance takes 600ms.

## Layout

- **The rail.** A glass panel, 10.5rem wide, fixed 1.5rem from the left edge and centred top to bottom. From top to bottom it holds the owner's photo, shown whole and square, the name in mono with an accent underscore, the site's pages with 16px icons, and the off-site links as marks after a hairline.
- **The column.** Content centres in the room between the rail's trailing edge and the window's right edge. There is no right-hand margin to mirror the rail. The gap on either side of the column comes out equal.
- **The corner.** A glass capsule in the bottom-left corner shows how far down the page the reader is and holds a round `:` button that opens the command line.
- **Phones.** Below 60rem the rail hides behind a menu button in the corner and opens above it as a sheet. The home link, the photo with the name under it, leaves the rail and sits in the page flow above the first heading, the photo 4rem square: centred over centred heads, on the column's edge over an article. The menu then holds only the pages. The column takes the full width.
- **The home page.** Each section fills one screen, so `j` and `k` move one screen at a time. Bands alternate between `paper` and `paper-2`.

## Components

- **Eyebrow.** A mono file path over each section, such as `~/journal/`. It tells the reader where they are, the way a shell prompt does.
- **Buttons.** One filled capsule for the main action on a screen. Other actions are text links with a `›` that moves 3px on hover.
- **Tiles.** Cards, sheets and grouped lists share one recipe: fill, 18px radius and 1.5rem padding. Grouped lists separate rows with hairlines and end each row with a `›`.
- **Keys.** `kbd` elements look like keycaps: mono, a hairline edge and a 1px shadow below.
- **The command line.** A Spotlight-style panel 18% down the screen, on a sheet at 95% opacity. It has a `:` prompt, Tab completion and a line of hints.
- **The cursor.** A block in the action colour, after the hero headline and after the owner's name.
- **The favicon.** A `>` prompt in ink and a block cursor in the accent, on no tile. An SVG media query swaps both to the dark theme when the system is dark.

## Use it in another project

1. Install it: `npm install github:odonckers/calmshell`, then import `calmshell` and `calmshell/css/fonts.css`.
2. Replace the colours with your own pair of terminal themes, role for role (`npx calmshell-theme themes.json`), and check contrast again.
3. Keep the two faces, the radius scale and the easing.
4. Build the rail, the corner and the command line before any page, because every page hangs off them. `startShell()` from `calmshell/shell` runs the keys and adds the corner and the command line if the page has none.
5. Run hallmark's `sloplint` on your stylesheet. Floor 47a rejects fake window chrome.
