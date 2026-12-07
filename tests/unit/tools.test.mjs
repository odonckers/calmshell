import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseColour, contrast } from "../../scripts/lib/colour.mjs";
import { check } from "../../scripts/contrast.mjs";
import { css as themeCss } from "../../scripts/theme.mjs";
import { examples } from "../../site/build.mjs";

const tokens = readFileSync(new URL("../../css/tokens.css", import.meta.url), "utf8");

test("contrast matches known WCAG ratios", () => {
  assert.equal(contrast(parseColour("#000"), parseColour("#fff")).toFixed(2), "21.00");
  assert.equal(contrast(parseColour("#767676"), parseColour("#fff")).toFixed(2), "4.54");
});

test("translucent colours are blended over their ground first", () => {
  const half = contrast(parseColour("rgb(0 0 0 / 0.5)"), parseColour("#ffffff"));
  assert.ok(half > 3 && half < 4.5, String(half));
});

test("the default tokens pass every pair in both schemes", () => {
  const bad = check(tokens).filter((r) => !r.ok);
  assert.deepEqual(bad, []);
});

test("a too-light ink fails the check", () => {
  const bad = check(`${tokens}\n:root { --color-ink-3: light-dark(#aaaaaa, #8f8c88); }`).filter((r) => !r.ok);
  assert.ok(bad.some((r) => r.ink === "--color-ink-3" && r.scheme === "light"));
});

test("the default theme JSON round-trips to passing tokens", () => {
  const theme = JSON.parse(readFileSync(new URL("../../themes/newsprint-fog-charcoal-atelier.json", import.meta.url), "utf8"));
  const out = themeCss(theme);
  assert.match(out, /--color-paper: light-dark\(#f2f2f0, #161616\);/);
  assert.deepEqual(check(tokens + out).filter((r) => !r.ok), []);
});

test("examples render live and show their own markup", () => {
  const html = examples('<div class="example">\n  <a class="btn" href="#">Go</a>\n</div><!-- /example -->');
  assert.match(html, /<div class="live">\s*<a class="btn" href="#">Go<\/a>/);
  assert.match(html, /<pre tabindex="0"><code>&lt;a class="btn" href="#"&gt;Go&lt;\/a&gt;<\/code><\/pre>/);
});
