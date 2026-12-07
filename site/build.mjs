#!/usr/bin/env node
// Builds the docs site into _site/ with no dependencies beyond the toolkit itself. The site is built with
// Calmshell, so every page is also a test of it.
//
// A page is site/pages/<name>.html. Its first line is a comment with its settings:
//   <!-- title: Tokens · file: tokens.md · icon: tiles · summary: One line for search and link previews -->
// An element with class "example" renders live, and its own markup is shown under it as code.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tokenTables, contrastTable } from "./lib/tokens.mjs";
import { page } from "./lib/layout.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = join(root, "_site");
const require = createRequire(import.meta.url);
const pkgDir = (name) => dirname(require.resolve(`${name}/package.json`));

export const NAV = [
  { slug: "start", label: "start", icon: "page" },
  { slug: "tokens", label: "tokens", icon: "tiles" },
  { slug: "components", label: "components", icon: "layers" },
  { slug: "shell", label: "shell", icon: "notebook" },
  { slug: "layout", label: "layout", icon: "tiles" },
  { slug: "theming", label: "theming", icon: "clock" },
  { slug: "tools", label: "tools", icon: "page" },
];

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Removes the common indent so shown markup starts at the left edge. */
function dedent(s) {
  const lines = s.replace(/^\n+|\s+$/g, "").split("\n");
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(indent)).join("\n");
}

/** Turns each `<div class="example" ...>…</div><!-- /example -->` into a live preview with its code under it. */
export function examples(html) {
  return html.replace(/<div class="example"([^>]*)>([\s\S]*?)<\/div><!-- \/example -->/g, (_, attrs, body) =>
    `<figure class="example"${attrs}><div class="live">${body}</div><pre tabindex="0"><code>${escape(dedent(body.replace(/\{\{icon:[\w-]+\}\}/g, '<span class="icon" aria-hidden="true"><svg>…</svg></span>')))}</code></pre></figure>`);
}

function settings(src) {
  const m = src.match(/^<!--([\s\S]*?)-->/);
  if (!m) throw new Error("page has no settings comment");
  const s = Object.fromEntries(m[1].split("·").map((p) => p.trim().split(/:\s*/)).map(([k, ...v]) => [k, v.join(": ")]));
  return { ...s, body: src.slice(m[0].length) };
}

function copyFonts() {
  const fonts = join(out, "fonts");
  const take = (pkg, css, dest) => {
    const from = pkgDir(pkg);
    mkdirSync(join(fonts, dest, "files"), { recursive: true });
    for (const c of css) cpSync(join(from, c), join(fonts, dest, c));
    for (const f of readdirSync(join(from, "files"))) if (/latin-(ext-)?.*\.woff2$/.test(f) && !/cyrillic|greek|vietnamese/.test(f)) cpSync(join(from, "files", f), join(fonts, dest, "files", f));
  };
  take("@fontsource-variable/inter", ["opsz.css"], "inter");
  take("@fontsource/commit-mono", ["400.css", "700.css"], "commit-mono");
}

export async function build({ og = true } = {}) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const dir of ["css", "js", "icons", "themes"]) cpSync(join(root, dir), join(out, dir), { recursive: true });
  cpSync(join(root, "site/assets"), join(out, "assets"), { recursive: true });
  cpSync(join(root, "icons/favicon.svg"), join(out, "favicon.svg"));
  copyFonts();

  const tokens = readFileSync(join(root, "css/tokens.css"), "utf8");
  const generated = { "{{tokens}}": tokenTables(tokens), "{{contrast}}": contrastTable(tokens) };
  const icons = Object.fromEntries(readdirSync(join(root, "icons")).filter((f) => f !== "favicon.svg").map((f) => [f.replace(/\.svg$/, ""), readFileSync(join(root, "icons", f), "utf8")]));
  const targets = Object.fromEntries([["home", "./"], ...NAV.map((n) => [n.slug, `${n.slug}.html`])]);

  const pages = readdirSync(join(root, "site/pages")).filter((f) => f.endsWith(".html"));
  for (const f of pages) {
    const slug = f.replace(/\.html$/, "");
    const s = settings(readFileSync(join(root, "site/pages", f), "utf8"));
    // Code blocks scroll sideways on a phone, so each takes focus for keyboard scrolling.
    let body = examples(s.body).replaceAll("<pre>", '<pre tabindex="0">').replaceAll('<pre class=', '<pre tabindex="0" class=');
    for (const [k, v] of Object.entries(generated)) body = body.replaceAll(k, v);
    body = body.replace(/\{\{icon:([\w-]+)\}\}/g, (_, n) => `<span class="icon" aria-hidden="true">${icons[n]}</span>`);
    const html = page({ slug, title: s.title, file: s.file, summary: s.summary, body, nav: NAV, icons, targets });
    writeFileSync(join(out, slug === "index" ? "index.html" : `${slug}.html`), html);
  }

  if (og) {
    try {
      const { renderCard } = await import("../og/card.mjs");
      const png = await renderCard({ eyebrow: "~/calmshell/", title: "Calm pages, a terminal underneath", description: "Tokens, CSS, a keyboard shell and tools for sites that read like a product page and drive like an editor." }, { site: "calmshell.odonckers.dev", owner: "calmshell" });
      writeFileSync(join(out, "og.png"), png);
    } catch (e) {
      console.warn(`skipped og.png: ${e.message}`);
    }
  }
  return pages.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = await build();
  console.log(`built ${n} pages into _site/`);
}
