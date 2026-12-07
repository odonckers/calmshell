#!/usr/bin/env node
// Checks every ink against every ground it sits on, in light and dark. Exits 1 if any pair falls short.
//   node scripts/contrast.mjs [tokens.css ...]    later files override earlier ones, so a theme file can follow css/tokens.css
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { declarations, resolve, contrast, hex } from "./lib/colour.mjs";
import { pairs } from "./lib/pairs.mjs";

export function check(css) {
  const map = declarations(css);
  const rows = [];
  for (const scheme of ["light", "dark"]) {
    const page = resolve(map, "--color-paper", scheme);
    for (const { ink, ground, min } of pairs) {
      const fg = resolve(map, ink, scheme);
      const bg = resolve(map, ground, scheme);
      const ratio = contrast(fg, bg, page);
      rows.push({ scheme, ink, ground, min, ratio, fg: hex(fg), bg: hex(bg), ok: ratio >= min });
    }
  }
  return rows;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const css = (files.length ? files : [new URL("../css/tokens.css", import.meta.url)]).map((f) => readFileSync(f, "utf8")).join("\n");
  const rows = check(css);
  const bad = rows.filter((r) => !r.ok);
  for (const r of process.argv.includes("--all") ? rows : bad) {
    console.log(`${r.ok ? "ok  " : "FAIL"} ${r.scheme.padEnd(5)} ${r.ink} on ${r.ground}: ${r.ratio.toFixed(2)}:1 (needs ${r.min}:1)`);
  }
  console.log(`${rows.length - bad.length} of ${rows.length} pairs pass.`);
  process.exit(bad.length ? 1 : 0);
}
