#!/usr/bin/env node
// Runs hallmark's sloplint on Calmshell as one stylesheet, the way a page loads it: css/calmshell.css with its
// @imports inlined, then the docs site's own CSS. Linting the files one at a time would flag rules that live in a
// sibling file (focus rings in base.css, say) as missing.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

function inline(file) {
  return readFileSync(file, "utf8").replace(/@import url\("(\.[^"]+)"\);\n?/g, (_, rel) => inline(join(dirname(file), rel)));
}

const css = `${inline(join(root, "css/calmshell.css"))}\n${readFileSync(join(root, "site/assets/site.css"), "utf8")}`;
const out = join(mkdtempSync(join(tmpdir(), "calmshell-")), "calmshell.bundle.css");
writeFileSync(out, css);
const lint = spawnSync(process.execPath, [join(root, ".claude/skills/hallmark/scripts/sloplint.mjs"), out, ...process.argv.slice(2)], { stdio: "inherit" });
process.exit(lint.status ?? 1);
