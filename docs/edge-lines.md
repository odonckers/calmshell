# Edge lines

The lines every Calmshell layout sits on. A gridlines pass reads this file as its target. Change a line only with Owen's yes, and date it here.

Set 2026-12-05 by Claude, at Owen's request, in the alignment pass on odonckers/dev PR 7.

## Containers

| Container | Text line | Box line | Trailing line |
| --- | --- | --- | --- |
| `.wrap` (home sections, page heads, footer) | 0, the wrap's edge | 0 | the wrap's far edge |
| `.reading` and `.writeup` (essays, write-ups, project pages) | 0, the column's edge | 0 | the column's far edge |
| `.card`, `.sheet`, `.pager a`, `.numbered li`, `.steps li`, `.list` | `--space-lg` in from the tile's edge | — | `--space-lg` in from the border |

## Rules

- Boxes that hold content (images, diagrams, cards, the pager, code blocks) start on the box line, the same as the text. They do not hang out into the gutter: on a phone the gutter is too narrow.
- Buttons stand on the box line. A button's label is centred in it, with `--space-xs` above and below so a label that wraps never touches the border.
- Rows of buttons start on the box line and wrap. Below 40rem they stack and share one width.
- Back and forward sit in a two-column pager: back in the left half, forward always in the right half, aligned to the trailing line. Below 40rem they stack and both start on the text line.
- Tiles (cards, sheets, grouped lists, the pager) use `--radius-lg` (18px), small boxes (code, fields) `--radius` (10px), and buttons and the corner capsule are fully round (`--radius-pill`). Changed 2026-12-06 in the Apple-meets-terminal redesign, at Owen's request; was `--radius` everywhere and no pills.

## Vertical rhythm

Set 2026-12-06 by Claude, at Owen's request, in the spacing audit.

- A heading sits closer to what it labels than to what came before it. Section and group headings (a month on `/journal/`, a project's Journal) take `--space-lg` under them and at least `--space-xl` over them. Prose headings take `--space-md` under, `--space-2xl` over, whatever follows: text, a diagram or a picture.
- Styles for a page head (`.reading > header .summary`, `.meta`) stay scoped to the head, so cards inside the column keep their own sizes.

## Measured and accepted

Ragged-right text and the second column of two-column grids (`.numbered`, `.list.split`, `.keys`) show as leading or trailing misses in the probe. Both are intended: the second column has its own line at the grid's column start.
- The rail's name sits about 2px left of the item text, and its icons about 1px off the label's centre. Both are glyph side-bearings, not padding. Measured 2026-12-07.
- Centred sections (the home page) centre their intro and their action; a code tile or key list inside one stays left-aligned and caps at 44rem.

## Calmshell docs site, 2026-12-07

- Every rail icon, the GitHub link included, shares one centre line (52px at 1440 wide). The links row lost its side padding to get there.
- Docs pages: the title starts 100px down, the column is 832px wide at 1440, sections sit 64px apart, and every block inside a section sits 16px below the one before. Same on all seven pages.
- Numbered tiles take `.four` when there are seven, so the home rules read four then three instead of three, three, one. In two columns a lone last tile takes the full row.
