// Draws a link-preview card (1200×630 PNG) in Calmshell's look: a file-path eyebrow, a big title that ends in
// the block cursor, a lead, and a footer with the owner's name and site. Satori lays it out and turns text into
// paths; resvg paints it. Both run in Node at build time, so no browser is needed.
//
//   import { renderCard } from "calmshell/og";
//   const png = await renderCard({ eyebrow: "~/journal/", title: "Hello", description: "…" },
//     { owner: "owen donckers", site: "odonckers.dev", photo: "public/owen.jpg" });
//
// Needs the optional peer dependencies satori and @resvg/resvg-js.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

export const WIDTH = 1200;
export const HEIGHT = 630;
const INNER = WIDTH - 2 * 72;

/** The same values as css/tokens.css. Pass your own with `colours` when you change the theme. */
export const THEMES = {
  light: { paper: "#f2f2f0", ink: "#222222", ink2: "#4f4f4d", ink3: "#656563", rule: "#cdcdcb", accent: "#b3402e" },
  dark: { paper: "#161616", ink: "#efece7", ink2: "#b5b1ab", ink3: "#93908c", rule: "#4b4a48", accent: "#e05d3a" },
};

const require = createRequire(import.meta.url);
const file = (pkg, name) => readFileSync(require.resolve(`${pkg}/files/${name}`));

/** Commit Mono carries an `ltag` table that trips Satori's font parser. Renaming it in the WOFF table directory
 *  makes the parser skip it; the table only names languages, so nothing drawn changes. */
export function withoutLtag(woff) {
  const tables = woff.readUInt16BE(12);
  for (let i = 0; i < tables; i++) {
    const at = 44 + i * 20;
    if (woff.toString("latin1", at, at + 4) === "ltag") woff.write("xtag", at, "latin1");
  }
  return woff;
}

let fonts;
const loadFonts = () =>
  (fonts ??= [
    { name: "Inter", data: file("@fontsource/inter", "inter-latin-500-normal.woff"), weight: 500, style: "normal" },
    { name: "Inter", data: file("@fontsource/inter", "inter-latin-700-normal.woff"), weight: 700, style: "normal" },
    { name: "Commit Mono", data: withoutLtag(file("@fontsource/commit-mono", "commit-mono-latin-400-normal.woff")), weight: 400, style: "normal" },
  ]);

const h = (type, style, ...children) => ({ type, props: { style: { display: "flex", ...style }, children: children.filter(Boolean) } });

/** Shorter titles set bigger, so one word never sits alone and a long one still fits in three lines. */
const titleSize = (t) => (t.length <= 24 ? 84 : t.length <= 44 ? 68 : 56);
const clip = (s, n) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n - 1))}…`);

function dataUri(photo) {
  if (!photo) return undefined;
  if (photo.startsWith("data:")) return photo;
  const type = /\.png$/i.test(photo) ? "png" : "jpeg";
  return `data:image/${type};base64,${readFileSync(photo).toString("base64")}`;
}

/**
 * @param {{ eyebrow: string, title: string, description?: string }} card
 * @param {{ theme?: "light" | "dark", portrait?: boolean, owner?: string, site?: string, photo?: string, colours?: typeof THEMES.light }} opts
 */
export function layout(card, opts = {}) {
  const c = opts.colours || THEMES[opts.theme || "light"];
  const photo = dataUri(opts.photo);
  const portrait = Boolean(photo) && opts.portrait !== false;
  const size = titleSize(card.title) * (portrait ? 0.86 : 1);
  const text = portrait ? INNER - 380 : INNER;
  return h(
    "div",
    { width: WIDTH, height: HEIGHT, boxSizing: "border-box", flexDirection: "column", padding: "56px 72px", background: c.paper, color: c.ink, fontFamily: "Inter" },
    h("div", { fontFamily: "Commit Mono", fontSize: 26, color: c.ink3 }, card.eyebrow),
    h(
      "div",
      { flexDirection: "column", gap: 22, width: text, marginTop: "auto", marginBottom: "auto" },
      // Satori has no inline flow, so the title wraps as a row of words and the block cursor rides after the last.
      h(
        "div",
        { flexWrap: "wrap", width: text, alignItems: "baseline", fontSize: size, fontWeight: 700, lineHeight: 1.06, letterSpacing: "-0.035em" },
        ...card.title.split("\n").flatMap((line, i) => [
          i > 0 && h("div", { width: "100%", height: 0 }),
          ...line.split(" ").map((word) => h("span", { marginRight: size * 0.24 }, word)),
        ]),
        h("span", { width: size * 0.42, height: size * 0.74, background: c.accent, alignSelf: "center", marginTop: size * 0.08 }),
      ),
      card.description && h("div", { fontSize: 28, fontWeight: 500, lineHeight: 1.4, color: c.ink2, maxWidth: Math.min(940, text) }, clip(card.description, 160)),
    ),
    (opts.owner || opts.site) &&
      h(
        "div",
        { alignItems: "center", justifyContent: "space-between", width: INNER, height: 84, borderTop: `1px solid ${c.rule}`, paddingTop: 28 },
        h(
          "div",
          { alignItems: "center", gap: 18 },
          photo && !portrait && { type: "img", props: { src: photo, width: 56, height: 56, style: { borderRadius: 12 } } },
          opts.owner && h("div", { fontFamily: "Commit Mono", fontSize: 26, color: c.ink }, opts.owner, h("span", { color: c.accent }, "_")),
        ),
        opts.site && h("div", { fontFamily: "Commit Mono", fontSize: 26, color: c.ink3 }, opts.site),
      ),
    portrait && { type: "img", props: { src: photo, width: 340, height: 340, style: { position: "absolute", top: 56, right: 72, borderRadius: 28 } } },
  );
}

/** Renders the card to a PNG buffer. */
export async function renderCard(card, opts = {}) {
  const [{ default: satori }, { Resvg }] = await Promise.all([import("satori"), import("@resvg/resvg-js")]);
  const svg = await satori(layout(card, opts), { width: WIDTH, height: HEIGHT, fonts: loadFonts() });
  return new Resvg(svg, { fitTo: { mode: "width", value: WIDTH } }).render().asPng();
}
