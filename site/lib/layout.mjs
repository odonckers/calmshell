// The page shell every docs page shares: the rail, the main column, the close, and the targets the command line opens.
const esc = (s = "") => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const SITE = "https://calmshell.odonckers.dev/";

export function page({ slug, title, file, summary, body, nav, icons, targets }) {
  const home = slug === "index";
  const full = home ? "Calmshell: calm pages, a terminal underneath" : `${title} | Calmshell`;
  const url = home ? SITE : `${SITE}${slug}.html`;
  const links = nav
    .map((n) => `<li><a href="${n.slug}.html"${n.slug === slug ? ' aria-current="page"' : ""}><span class="icon" aria-hidden="true">${icons[n.icon]}</span><span>${n.label}</span></a></li>`)
    .join("");
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(full)}</title>
    <meta name="description" content="${esc(summary)}" />
    <meta property="og:title" content="${esc(full)}" />
    <meta property="og:description" content="${esc(summary)}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE}og.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="canonical" href="${url}" />
    <meta name="theme-color" content="#f2f2f0" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#161616" media="(prefers-color-scheme: dark)" />
    <script>document.documentElement.classList.add("js");</script>
    <link rel="icon" href="favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="fonts/inter/opsz.css" />
    <link rel="stylesheet" href="fonts/commit-mono/400.css" />
    <link rel="stylesheet" href="fonts/commit-mono/700.css" />
    <link rel="stylesheet" href="css/calmshell.css" />
    <link rel="stylesheet" href="assets/site.css" />
  </head>
  <body>
    <a class="skip" href="#main">Skip to main content</a>
    <nav class="rail" id="rail" aria-label="Main">
      <a class="rail-name" href="./"${home ? ' aria-current="page"' : ""}><img src="favicon.svg" alt="" width="160" height="160" /><span>calmshell</span></a>
      <ul>${links}</ul>
      <ul class="elsewhere" aria-label="Elsewhere">
        <li><a href="https://github.com/odonckers/calmshell" aria-label="Calmshell on GitHub" title="Calmshell on GitHub"><span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3"/></svg></span></a></li>
      </ul>
    </nav>
    <main id="main" tabindex="-1" data-file="${esc(file)}">
      ${home ? "" : '<div class="me reading"><a href="./"><img src="favicon.svg" alt="" width="64" height="64" /><span>calmshell</span></a></div>'}
${body}
    </main>
    <footer class="quit" data-file=":q">
      <div class="wrap">
        <p class="cmd" aria-hidden="true">:q</p>
        <h2 class="visually-hidden">The end</h2>
        <p>Build the calm page. Leave the terminal where the machine is part of the story.</p>
        <nav aria-label="More">
          <ul>
            <li><a href="https://github.com/odonckers/calmshell">github.com/odonckers/calmshell</a></li>
            <li><a href="https://odonckers.dev">odonckers.dev, built with it</a></li>
            <li><a href="https://github.com/odonckers/calmshell/blob/main/CHANGELOG.md">changelog</a></li>
          </ul>
        </nav>
        <p class="colophon">MIT licensed. Set in Inter and Commit Mono. <a href="https://github.com/odonckers/calmshell">Source on GitHub</a>.</p>
      </div>
    </footer>
    <script type="application/json" id="targets">${JSON.stringify(targets)}</script>
    <script type="module" src="assets/site.js"></script>
  </body>
</html>
`;
}
