<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
  <img src="assets/logo-light.svg" alt="Calmshell" width="112" height="112">
</picture>

# Calmshell

Calm pages, with a terminal underneath.

[![CI](https://img.shields.io/github/actions/workflow/status/odonckers/calmshell/ci.yml?branch=main&style=flat-square&label=ci)](https://github.com/odonckers/calmshell/actions/workflows/ci.yml)
[![Pages](https://img.shields.io/github/actions/workflow/status/odonckers/calmshell/pages.yml?branch=main&style=flat-square&label=docs)](https://calmshell.odonckers.dev)
[![License](https://img.shields.io/github/license/odonckers/calmshell?style=flat-square)](LICENSE)

[Docs](https://calmshell.odonckers.dev) · [Install](#install) · [Components](#components) · [Contributing](CONTRIBUTING.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/screenshot-dark.png">
  <img src="assets/screenshot-light.png" alt="The Calmshell docs: a glass rail of pages down the left, a page of tiles, and the command line open over it with matches for :e t" width="800">
</picture>

</div>

## Why Calmshell exists

Most sites pick a side. A product page is calm and bright but slow to move around. A terminal is fast but hard to read. Calmshell is a design system for sites that want both: they read like a calm product page and drive like an editor.

The calm comes from Apple's product pages: bright grounds, soft tiles, one accent and a lot of air. The shell is the terminal underneath: file-path eyebrows, a block cursor, Neovim keys and a `:` prompt. The page reads as a product page first. The terminal shows only where the machine is part of the story.

It started as the design of [odonckers.dev](https://odonckers.dev) and moved here so other projects can use it.

**Not for you if**

- You're building a dense app: dashboards, data tables all day, many panels. Try [domestic-ui](https://github.com/odonckers/domestic-ui).
- You want a component library for a framework. Calmshell is plain HTML classes, one stylesheet and one script.

## Features

- **Plain CSS, no build.** Link one stylesheet. Everything sits in `calmshell.*` cascade layers, so your own CSS always wins without a fight over specificity.
- **Light and dark from a pair of terminal themes.** Every colour is written once with `light-dark()`. Map any light and dark theme onto the tokens with `calmshell-theme`.
- **Contrast you can prove.** `calmshell-contrast` checks every ink on every ground it can sit on, hover fills included, in both schemes. Text clears 4.5:1.
- **Drives like the editor.** `j` and `k` move between sections, `gg` and `G` jump, `:` and ⌘K open a command line with matches and Tab completion, and `:theme dark` sticks. With scripting off, every page still reads and every link works.
- **No top or bottom bars.** A glass rail holds the pages down the left, and a capsule in the corner shows how far down you are. On a phone the rail opens from the corner.
- **Link-preview cards.** `calmshell/og` draws a 1200×630 PNG in the same look at build time, with no browser.
- **Tested in a browser.** Every docs page passes axe at WCAG 2.2 AA in light and dark, nothing overflows at 320px, and every key and command has a test.

## Status

Early. The API follows what [odonckers.dev](https://odonckers.dev) needs, and class names may change before 1.0. There's no npm release yet, so install from GitHub.

## Install

```sh
npm install github:odonckers/calmshell
npm install @fontsource-variable/inter @fontsource/commit-mono
```

No npm? Copy `css/` and `js/` into your site. Nothing needs a build.

## Quick start

```js
import "calmshell";                   // css/calmshell.css
import "calmshell/css/fonts.css";     // Inter with optical sizes, and Commit Mono
import { startShell } from "calmshell/shell";

startShell({ targets: { home: "/", journal: "/journal/" } });
```

```html
<body>
  <a class="skip" href="#main">Skip to main content</a>
  <nav class="rail" id="rail" aria-label="Main">…</nav>
  <main id="main" tabindex="-1" data-file="README.md">
    <section class="hero" data-file="README.md">
      <div class="wrap enter">
        <p class="eyebrow">~/</p>
        <h1>Fewer hours at screens<span class="cursor" aria-hidden="true"></span></h1>
      </div>
    </section>
  </main>
</body>
```

Each section names itself with `data-file`; that's what `j` and `k` move between. The shell adds the corner and the command line. The [start page](https://calmshell.odonckers.dev/start.html) has the full skeleton and notes for frameworks.

## Components

| Group | Component | API | Docs |
| --- | --- | --- | --- |
| Shell | Rail | `nav.rail#rail`, `a.rail-name`, `aria-current="page"`, `.elsewhere` | [Rail](https://calmshell.odonckers.dev/shell.html#rail) |
| Shell | Corner | `.corner > .statusline`, added by `startShell()` when missing | [Corner](https://calmshell.odonckers.dev/shell.html#corner) |
| Shell | Command line | `dialog.cmdline`, `.matches`, `.complete`, added by `startShell()` | [Command line](https://calmshell.odonckers.dev/shell.html#cmdline) |
| Layout | Column | `.wrap`, `.reading`, `.reading.wide`, `.writeup` | [Column](https://calmshell.odonckers.dev/layout.html#column) |
| Layout | Sections | `.section`, `.bands`, `.band`, `.screen`, `.centred`, `.block` | [Sections](https://calmshell.odonckers.dev/layout.html#sections) |
| Layout | Hero and heads | `.hero`, `.pagetop`, `.pagehead`, `.me` | [Hero](https://calmshell.odonckers.dev/layout.html#hero) |
| Layout | Close | `footer.quit`, `.cmd`, `.colophon` | [Layout](https://calmshell.odonckers.dev/layout.html) |
| Text | Eyebrow, cursor, entrance | `.eyebrow`, `.cursor`, `.prompt`, `.enter` with `--i` | [Eyebrow](https://calmshell.odonckers.dev/components.html#eyebrow) |
| Text | Prose | `.prose`, `.lead`, `.meta`, `.tag`, `.lineno` | [Prose](https://calmshell.odonckers.dev/components.html#pager) |
| Actions | Buttons and links | `.btn` (`.ghost`, `.quiet`, `.small`), `.more`, `.actions` | [Buttons](https://calmshell.odonckers.dev/components.html#buttons) |
| Actions | Chips, states, keys | `.chips`, `.state` (`.lit`, `.done`, `.ok`, `.warn`, `.danger`), `kbd` | [Chips](https://calmshell.odonckers.dev/components.html#chips) |
| Actions | Segmented control | `fieldset.segmented` with radio inputs | [Segmented](https://calmshell.odonckers.dev/components.html#segmented) |
| Tiles | Tiles and cards | `.tile`, `.cards` (`.lead`), `.card > .body` | [Tiles](https://calmshell.odonckers.dev/components.html#tiles) |
| Tiles | Sheets | `.bench > .sheet` (`.wide`, `.full`), `.deep` | [Sheets](https://calmshell.odonckers.dev/components.html#sheets) |
| Tiles | Grouped lists | `.list` (`.split`), `.row` for rows that aren't links | [Lists](https://calmshell.odonckers.dev/components.html#lists) |
| Tiles | Numbered tiles, steps | `ol.numbered` (`.two`), `ol.steps`, `.gate` | [Steps](https://calmshell.odonckers.dev/components.html#numbered) |
| Tiles | Callouts | `.callout` (`.ok`, `.warn`, `.danger`), `.label` | [Callouts](https://calmshell.odonckers.dev/components.html#callouts) |
| Tiles | Tables and keys | `.table-scroll > table.table`, `.num`, `table.keys` | [Tables](https://calmshell.odonckers.dev/components.html#tables) |
| Tiles | Pager | `.pager`, `.next`, `.dir`, `.title` | [Pager](https://calmshell.odonckers.dev/components.html#pager) |
| Tiles | Diagram, avatar | `.diagram` (`.drawn`), `.avatar` with `--size` | [Tools](https://calmshell.odonckers.dev/tools.html#diagrams) |
| Forms | Fields | `.form`, `.field`, `.input`, `.select`, `.textarea`, `.help`, `.error`, `aria-invalid` | [Forms](https://calmshell.odonckers.dev/components.html#forms) |
| Forms | Choices | `.check`, `.switch` with `role="switch"`, `.search` | [Forms](https://calmshell.odonckers.dev/components.html#forms) |
| Overlays | Disclosure, dialog | `details.disclosure`, `dialog.sheet-dialog` | [Disclosure](https://calmshell.odonckers.dev/components.html#disclosure) |
| Overlays | Menu | `[popover].menu-list` | [Menus](https://calmshell.odonckers.dev/components.html#menus) |

## Keys

| Key | Does |
| --- | --- |
| `j` `k` | Next and previous section |
| `gg` `G` | Top and bottom |
| `:` or ⌘K | Open the command line |
| `:e name`, `:name` | Open a target by name or prefix |
| `:theme light\|dark\|auto` | Set the scheme and keep it |
| `?`, `:help` | Go to the keys |
| `:q` | Try it |

Add your own with `startShell({ commands })`. See [the shell API](https://calmshell.odonckers.dev/shell.html#api).

## Tools

| Tool | What it does |
| --- | --- |
| `npx calmshell-theme themes.json > theme.css` | Turns a pair of terminal themes into tokens, and fails if contrast falls short. [Theming](https://calmshell.odonckers.dev/theming.html) |
| `npx calmshell-contrast tokens.css theme.css` | Checks every ink on every ground, both schemes. |
| `import { renderCard } from "calmshell/og"` | Draws a link-preview card at build time. [Cards](https://calmshell.odonckers.dev/tools.html#og) |
| `icons/` | The icon set and favicon, with the rules for drawing more. [Icons](https://calmshell.odonckers.dev/tools.html#icons) |
| `skills/calmshell/` | A skill that teaches a coding agent to build in Calmshell. |

## Docs

The [docs site](https://calmshell.odonckers.dev) is built with Calmshell, and shows every component live with its markup. [docs/calmshell.md](docs/calmshell.md) has the rules and values in short, and [docs/edge-lines.md](docs/edge-lines.md) the lines every layout sits on. The measured canvas of Apple's look the system came from is in [taste/apple-developer/](taste/apple-developer/).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). `npm ci`, then `npm test` runs every check: the design lint, contrast, the token audit, types, unit tests, the docs build, and Playwright with axe.

## Credits

Set in [Inter](https://rsms.me/inter/) by Rasmus Andersson and [Commit Mono](https://commitmono.com) by Eigil Nikolajsen. Colours from the Newsprint Fog and Charcoal Atelier themes of the Rex terminal. The look is measured from Apple's developer pages; the keys come from Neovim.

## License

[MIT](LICENSE). Inter and Commit Mono are under the SIL Open Font License and install separately.
