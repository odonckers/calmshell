// Tables for the tokens page, read straight from css/tokens.css so the docs can't drift from the code.
import { declarations, resolve, hex } from "../../scripts/lib/colour.mjs";
import { check } from "../../scripts/contrast.mjs";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** Each token with the comment written after it. */
function documented(css) {
  const rows = [];
  for (const line of css.split("\n")) {
    const m = line.match(/^\s*(--[\w-]+)\s*:\s*([^;]+);\s*(?:\/\*\s*(.*?)\s*\*\/)?/);
    if (m) rows.push({ name: m[1], value: m[2].trim(), note: m[3] || "" });
  }
  return rows;
}

const swatch = (map, name, scheme) => {
  try {
    const c = resolve(map, name, scheme);
    const a = c[3] < 1 ? ` / ${Math.round(c[3] * 100)}%` : "";
    return `<span class="swatch" style="--sw: rgb(${c.slice(0, 3).map(Math.round).join(" ")} / ${c[3]})"></span>${hex(c)}${a}`;
  } catch { return ""; }
};

export function tokenTables(css) {
  const map = declarations(css);
  const rows = documented(css);
  const colour = rows.filter((r) => r.name.startsWith("--color-"));
  const rest = rows.filter((r) => /^--(text|space|radius|ease|dur|font|wrap|measure|gutter|rail|tap)/.test(r.name));
  const colourRows = colour
    .map((r) => `<tr><th><code>${r.name}</code></th><td class="mono">${swatch(map, r.name, "light")}</td><td class="mono">${swatch(map, r.name, "dark")}</td><td>${esc(r.note)}</td></tr>`)
    .join("");
  const restRows = rest.map((r) => `<tr><th><code>${r.name}</code></th><td class="mono">${esc(r.value)}</td><td>${esc(r.note)}</td></tr>`).join("");
  return `<h2 id="colour">Colour</h2>
<div class="table-scroll block"><table class="table"><thead><tr><th>Token</th><th>Light</th><th>Dark</th><th>Role</th></tr></thead><tbody>${colourRows}</tbody></table></div>
<h2 id="scales">Type, space, radius and motion</h2>
<div class="table-scroll block"><table class="table"><thead><tr><th>Token</th><th>Value</th><th>Role</th></tr></thead><tbody>${restRows}</tbody></table></div>`;
}

export function contrastTable(css) {
  const rows = check(css);
  const body = rows
    .map((r) => `<tr><td class="mono">${r.scheme}</td><td><code>${r.ink}</code></td><td><code>${r.ground}</code></td><td class="num mono">${r.ratio.toFixed(2)}:1</td><td class="num mono">${r.min}:1</td></tr>`)
    .join("");
  const pass = rows.filter((r) => r.ok).length;
  return `<p class="aside">${pass} of ${rows.length} pairs pass, measured when this page was built.</p>
<div class="table-scroll block"><table class="table"><thead><tr><th>Scheme</th><th>Ink</th><th>Ground</th><th class="num">Ratio</th><th class="num">Needs</th></tr></thead><tbody>${body}</tbody></table></div>`;
}
