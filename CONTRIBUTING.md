# Contributing

Thanks for helping. Calmshell is small on purpose, so the bar for a new component is that a real page needs it.

## Before you change anything

Read [docs/calmshell.md](docs/calmshell.md). The seven rules there decide most questions. If a change breaks one, say so in the pull request and why.

## Set up

```sh
npm ci
npm test
```

`npm test` runs the design lint, the contrast check, the token audit, the type check, the unit tests, the docs build, and Playwright with axe in Chromium. If Playwright can't download its browser, set `CHROMIUM_PATH` to a Chromium already on your machine.

## Making a change

- **Tokens.** Add to `css/tokens.css` with a comment that names the role. If the token is a colour that text sits on, add its pairs to `scripts/lib/pairs.mjs`.
- **Components.** Add CSS to the right file in `css/components/`, inside `@layer calmshell.components`. Read tokens only. Add a live example to `site/pages/components.html`; its markup is shown under it automatically.
- **The shell.** Keep it a single module with no dependencies. Add a test to `tests/browser/shell.spec.js` for any new key or command.
- **Docs.** Plain words, short sentences, active voice.

Check visual changes at 1440 and 390 wide, in light and dark, and say what you checked in the pull request.

## Commits and pull requests

- [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), lowercase: `feat(shell): open the help target from ?`. Types: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert.
- We squash-merge, so the pull request title becomes the commit on `main`. CI lints it.
- `CHANGELOG.md` is generated from commits with git-cliff when a release is cut. Don't edit it in a pull request.
