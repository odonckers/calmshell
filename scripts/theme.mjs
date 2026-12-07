#!/usr/bin/env node
// Turns a pair of terminal themes into Calmshell colour tokens, then checks their contrast.
//   node scripts/theme.mjs my-themes.json > css/theme.css
// The JSON holds a light and a dark theme, each with these roles (hex):
//   background, sidebar, raised, border, borderStrong, text, textSecondary, accent, cursor, selection
// sidebar, raised, border, borderStrong, cursor and selection are optional; they are derived when left out.
// Load the output after calmshell.css. It exits 1 and lists the pairs when contrast falls short.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseColour, hex } from "./lib/colour.mjs";
import { check } from "./contrast.mjs";

const mix = (a, b, t) => hex(parseColour(a).map((v, i) => (i < 3 ? v * (1 - t) + parseColour(b)[i] * t : 1)));
const rgba = (c, a) => { const [r, g, b] = parseColour(c); return `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)} / ${a})`; };

/** Fills in the roles a theme left out. */
function roles(t, scheme) {
  const lift = scheme === "light" ? "#000000" : "#ffffff";
  const raised = t.raised || mix(t.background, lift, 0.06);
  return {
    background: t.background,
    sidebar: t.sidebar || mix(t.background, lift, 0.04),
    raised,
    border: t.border || mix(raised, lift, 0.03),
    borderStrong: t.borderStrong || mix(t.background, t.text, 0.2),
    text: t.text,
    textSecondary: t.textSecondary || mix(t.text, t.background, 0.45),
    accent: t.accent,
    cursor: t.cursor || t.accent,
    selection: t.selection || mix(t.background, t.text, 0.12),
  };
}

/** @returns {Record<string, [string, string]>} each token's light and dark value */
export function tokens(theme) {
  const L = roles(theme.light, "light");
  const D = roles(theme.dark, "dark");
  const both = (f) => [f(L, "light"), f(D, "dark")];
  return {
    "--color-paper": both((t) => t.background),
    "--color-paper-2": both((t) => t.sidebar),
    "--color-tile": both((t) => t.raised),
    "--color-tile-band": both((t, s) => (s === "light" ? mix(t.background, "#ffffff", 0.4) : t.raised)),
    "--color-tile-2": both((t) => t.border),
    "--color-ink": both((t) => t.text),
    "--color-ink-2": both((t) => mix(t.text, t.textSecondary, 0.5)),
    "--color-ink-3": both((t) => t.textSecondary),
    "--color-rule": both((t) => t.borderStrong),
    "--color-hair": both((t, s) => rgba(t.text, s === "light" ? 0.087 : 0.072)),
    "--color-accent": both((t) => t.accent),
    "--color-action": both((t) => t.cursor),
    "--color-action-hover": both((t, s) => (s === "light" ? mix(t.cursor, "#000000", 0.13) : t.accent)),
    "--color-action-ink": both((t, s) => (s === "light" ? mix(t.background, "#ffffff", 0.8) : t.background)),
    "--color-focus": both((t) => t.cursor),
    "--color-select": both((t) => t.selection),
    "--color-field": both((t) => mix(t.background, t.accent, 0.12)),
    "--color-glass": both((t) => rgba(t.background, 0.8)),
    "--color-sheet": both((t, s) => rgba(s === "light" ? mix(t.background, "#ffffff", 0.4) : t.raised, 0.95)),
  };
}

export function css(theme) {
  const lines = Object.entries(tokens(theme)).map(([k, [l, d]]) => `    ${k}: light-dark(${l}, ${d});`);
  const name = theme.name ? ` · ${theme.name}` : "";
  return `/* Calmshell theme${name}. Made by scripts/theme.mjs; load it after calmshell.css. */\n@layer calmshell.tokens {\n  :root {\n${lines.join("\n")}\n  }\n}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) { console.error("usage: node scripts/theme.mjs themes.json > theme.css"); process.exit(2); }
  const theme = JSON.parse(readFileSync(file, "utf8"));
  const out = css(theme);
  const base = readFileSync(new URL("../css/tokens.css", import.meta.url), "utf8");
  const bad = check(base + out).filter((r) => !r.ok);
  process.stdout.write(out);
  for (const r of bad) console.error(`contrast: ${r.scheme} ${r.ink} on ${r.ground} is ${r.ratio.toFixed(2)}:1, needs ${r.min}:1`);
  process.exit(bad.length ? 1 : 0);
}
