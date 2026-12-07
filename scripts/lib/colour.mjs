// Reads Calmshell's colour tokens out of a stylesheet and measures WCAG 2.x contrast between them.
// Plain parsing, no dependencies: tokens are hex, rgb() or var() references, each optionally in light-dark().

/** Splits the top-level arguments of a CSS function call. */
function args(body) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of body) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Every custom property declared in the CSS text, by name, with its raw value. Later declarations win. */
export function declarations(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const map = new Map();
  for (const m of clean.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) map.set(m[1], m[2].trim());
  return map;
}

/** Parses a colour literal into [r, g, b, a] with channels 0 to 255 and alpha 0 to 1. */
export function parseColour(text) {
  const t = text.trim().toLowerCase();
  let m = t.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join("");
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  m = t.match(/^rgba?\((.+)\)$/);
  if (m) {
    const parts = m[1].replace(/\s*\/\s*/, " / ").replace(/,/g, " ").split(/\s+/).filter(Boolean);
    const slash = parts.indexOf("/");
    const rgb = (slash === -1 ? parts.slice(0, 3) : parts.slice(0, slash)).map(Number);
    const alphaText = slash === -1 ? parts[3] : parts[slash + 1];
    const a = alphaText === undefined ? 1 : alphaText.endsWith("%") ? parseFloat(alphaText) / 100 : Number(alphaText);
    return [...rgb, a];
  }
  throw new Error(`can't read colour "${text}"`);
}

/** Resolves a token to its colour in one scheme, following var() and light-dark(). */
export function resolve(map, name, scheme, seen = new Set()) {
  if (seen.has(name)) throw new Error(`token ${name} refers to itself`);
  seen.add(name);
  const raw = map.get(name);
  if (raw === undefined) throw new Error(`no token ${name}`);
  return resolveValue(map, raw, scheme, seen);
}

function resolveValue(map, raw, scheme, seen) {
  const v = raw.trim();
  const ld = v.match(/^light-dark\(([\s\S]+)\)$/);
  if (ld) {
    const [light, dark] = args(ld[1]);
    return resolveValue(map, scheme === "light" ? light : dark, scheme, seen);
  }
  const ref = v.match(/^var\((--[\w-]+)\)$/);
  if (ref) return resolve(map, ref[1], scheme, seen);
  return parseColour(v);
}

/** Blends a colour with alpha over an opaque ground. */
export function over([r, g, b, a], [R, G, B]) {
  return [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a), 1];
}

function luminance([r, g, b]) {
  const lin = (c) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG 2.x contrast ratio of a foreground over a background. Translucent colours are composited first. */
export function contrast(fg, bg, page = [255, 255, 255, 1]) {
  const ground = bg[3] < 1 ? over(bg, page) : bg;
  const ink = fg[3] < 1 ? over(fg, ground) : fg;
  const [hi, lo] = [luminance(ink), luminance(ground)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export const hex = ([r, g, b]) => `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
