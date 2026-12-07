# Design skills

The same seven design skills as [odonckers/dev](https://github.com/odonckers/dev), copied in so every agent that works on this repo has them. Six are MIT and `draw-icons` is Apache 2.0. Each folder keeps its upstream `LICENSE`.

| Skill | Upstream | Commit |
| --- | --- | --- |
| `hallmark` | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) `skills/hallmark` | `04977e1` |
| `taste-skill` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) `skills/taste-skill` | `952435f` |
| `gridlines` | [pritamux/gridlines](https://github.com/pritamux/gridlines) `skills/gridlines` | `ae39319` |
| `diagram-design` | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) `skills/diagram-design` | `d493a68` |
| `draw-icons` | [ronykax/skills](https://github.com/ronykax/skills) `skills/draw-icons` | `2f51ef3` |
| `extract-taste` | [ibelick/skills](https://github.com/ibelick/skills) `skills/extract-taste` | `aa3806d` |
| `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) `.claude/skills/ui-ux-pro-max` | `6bebbb9` |

Checks to run before a design change ships:

```sh
for f in css/*.css css/components/*.css; do node .claude/skills/hallmark/scripts/sloplint.mjs "$f"; done
npm run build && node .claude/skills/taste-skill/scripts/copy-lint.mjs _site/index.html --kind service
# with `npm run serve` running: draw the edge lines and list every item off them
node .claude/skills/gridlines/audit.mjs http://127.0.0.1:4173/ .gridlines 1440
node .claude/skills/gridlines/audit.mjs http://127.0.0.1:4173/ .gridlines 390
```

The edge lines are in `docs/edge-lines.md`. Gridlines reads them as the target.

`draw-icons` draws the icons in `icons/`. The rules are on the docs site's tools page. Render a sheet with `npm install --prefix .claude/skills/draw-icons/scripts` once, then `node .claude/skills/draw-icons/scripts/sheet.mjs /tmp/sheet.png 16 icons/*.svg`.

`extract-taste` made the canvas at `taste/apple-developer/` from Apple's developer pages. Before UI work, read its `:root` values and the pieces the work needs. `measure.mjs` needs a Chromium; in a cloud session run it with `CHROME_PATH=/opt/pw-browsers/chromium`.

`diagram-design` is skinned with Calmshell's colours and faces. The skin lives in `docs/diagram-style-guide.md`, and the update script copies it back after every update.

To update, run `scripts/update-skills.sh`, read the diff, and commit it as `chore(skills): update design skills`.
