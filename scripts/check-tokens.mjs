#!/usr/bin/env node
// Fails when the CSS reads a custom property nobody declares, or when a token in css/tokens.css is never read.
// A var() with a fallback may name an undeclared property: that is how a component takes an optional input.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL("..", import.meta.url));
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : d.name.endsWith(".css") ? [join(dir, d.name)] : []));

export function audit(files) {
  const text = files.map((f) => readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "")).join("\n");
  const declared = new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const read = [...text.matchAll(/var\(\s*(--[\w-]+)\s*(,)?/g)];
  const missing = [...new Set(read.filter((m) => !m[2] && !declared.has(m[1])).map((m) => m[1]))];
  const used = new Set(read.map((m) => m[1]));
  const tokens = readFileSync(join(here, "css/tokens.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const unused = [...tokens.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]).filter((t) => !used.has(t) && !t.startsWith("--d-"));
  return { missing, unused };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { missing, unused } = audit(walk(join(here, "css")));
  for (const m of missing) console.log(`undeclared: ${m}`);
  for (const u of unused) console.log(`never read: ${u}`);
  process.exit(missing.length || unused.length ? 1 : 0);
}
