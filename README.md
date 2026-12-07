# Calmshell

A design system for sites that read like a calm product page and drive like an editor. Bright grounds, soft tiles and one accent on top; file paths, a block cursor, Neovim keys and a `:` prompt underneath.

Docs, with every component live: **https://calmshell.odonckers.dev**

It started as the design of [odonckers.dev](https://odonckers.dev) and moved here so other projects can use it.

## What's in it

| Path | What |
| --- | --- |
| `css/` | Tokens, base, layout and components, in `calmshell.*` cascade layers so your CSS always wins. No build. |
| `js/shell.js` | The shell: `j`/`k` between sections, `gg`/`G`, a Spotlight-style command line with matches and Tab completion, `:theme`, the corner capsule and the phone menu. |
| `scripts/` | `calmshell-theme` turns a pair of terminal themes into tokens; `calmshell-contrast` checks every ink on every ground in light and dark. |
| `og/` | Link-preview cards (1200×630 PNG) drawn at build time with Satori and resvg. |
| `icons/` | The icon set and the favicon. Rules in the docs. |
| `docs/` | The system in short (`calmshell.md`) and the edge lines every layout sits on. |
| `skills/calmshell/` | A skill that teaches a coding agent to build in Calmshell. |
| `taste/apple-developer/` | The measured canvas of Apple's look the system came from. |

## Use it

```sh
npm install github:odonckers/calmshell
npm install @fontsource-variable/inter @fontsource/commit-mono
```

```js
import "calmshell";
import "calmshell/css/fonts.css";
import { startShell } from "calmshell/shell";

startShell({ targets: { home: "/", journal: "/journal/" } });
```

Mark each section with `data-file="name.md"` and put the rail before `main`. The [start page](https://calmshell.odonckers.dev/start.html) has the full skeleton.

## Work on it

```sh
npm ci
npm run build      # the docs site into _site/
npm run serve      # http://127.0.0.1:4173/
npm test           # contrast, tokens, types, unit tests, build, browser tests
```

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. Inter and Commit Mono are under the SIL Open Font License and install separately.
