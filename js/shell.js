// The shell: Neovim keys, the corner capsule and the command line.
// Everything here is extra. With scripting off the page reads and every link works.
//
//   import { startShell } from "calmshell/shell";
//   startShell({ targets: { home: "/", journal: "/journal/" } });

const QUIT = "You can’t quit a web page. You can close the laptop, though. Go talk to someone.";
const SCHEMES = ["light", "dark", "auto"];
const STORE = "calmshell:scheme";

/**
 * @typedef {(arg: string, shell: Shell) => string | void} Command
 * @typedef {{
 *   targets?: Record<string, string>,
 *   commands?: Record<string, Command>,
 *   hints?: string[],
 *   quit?: string,
 *   sections?: string,
 *   help?: string,
 * }} Options
 * @typedef {{ say: (text: string) => void, go: (href: string) => void, run: (line: string) => void, open: () => void, close: () => void, jump: (dir: 1 | -1) => void, destroy: () => void }} Shell
 */

/** Reads targets from a `<script type="application/json" id="targets">` block, if the page has one. */
function pageTargets() {
  const el = document.getElementById("targets");
  if (!el) return {};
  try { return JSON.parse(el.textContent || "{}"); } catch { return {}; }
}

/** @param {string} html */
function fromHTML(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return /** @type {HTMLElement} */ (t.content.firstElementChild);
}

/** Adds the corner and the command line when the page doesn't carry its own. */
function ensureChrome(hints) {
  let corner = document.querySelector(".corner");
  if (!corner) {
    const menu = document.querySelector(".rail[id]")
      ? `<button class="menu" type="button" aria-controls="${document.querySelector(".rail[id]").id}" aria-expanded="false" data-rail-toggle><span class="visually-hidden">Open the menu</span><i aria-hidden="true"></i></button>`
      : "";
    corner = fromHTML(`<div class="corner">${menu}<div class="statusline" role="status" aria-live="polite"><span class="mode visually-hidden" data-mode>NORMAL</span><span class="file visually-hidden" data-file-name></span><span class="msg" data-msg></span><span class="pct" data-pct title="How far down the page you are">Top</span><button type="button" data-open-cmd aria-label="Open the command line" title="Command line ( : or ⌘K )"><kbd>:</kbd></button></div></div>`);
    document.body.append(corner);
  }
  let dialog = document.querySelector("dialog.cmdline");
  if (!dialog) {
    const tips = hints.map((h) => `<code>${h}</code>`).join(", ");
    dialog = fromHTML(`<dialog class="cmdline" aria-label="Command line"><form method="dialog"><label for="cs-cmd">:</label><input id="cs-cmd" name="cmd" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="cs-matches" aria-autocomplete="list" /></form><ul class="matches" id="cs-matches" role="listbox" aria-label="Matches"></ul><p class="complete">Try ${tips}. Tab completes.</p></dialog>`);
    document.body.append(dialog);
  }
  return { corner, dialog: /** @type {HTMLDialogElement} */ (dialog) };
}

/** Applies a saved colour scheme: light, dark or auto (follow the system). */
export function applyScheme(scheme = localStorage.getItem(STORE) || "auto") {
  const root = document.documentElement;
  if (scheme === "auto") root.style.removeProperty("color-scheme");
  else root.style.colorScheme = scheme;
  root.dataset.scheme = scheme;
  return scheme;
}

/** @param {Options} [options] */
export function startShell(options = {}) {
  const root = document.documentElement;
  root.classList.add("js");
  const targets = { ...pageTargets(), ...(options.targets || {}) };
  const custom = options.commands || {};
  const builtins = ["help", "theme", "top", "bottom", "quit"];
  const names = [...new Set([...Object.keys(targets), ...Object.keys(custom), ...builtins])];
  const hints = options.hints || ["help", ...Object.keys(targets).slice(0, 2).map((t) => `e ${t}`), "q"];
  const { dialog } = ensureChrome(hints);
  const input = /** @type {HTMLInputElement} */ (dialog.querySelector("input"));
  const matches = dialog.querySelector(".matches");
  const $ = (sel) => /** @type {HTMLElement | null} */ (document.querySelector(sel));
  const mode = $("[data-mode]");
  const fileName = $("[data-file-name]");
  const msg = $("[data-msg]");
  const pct = $("[data-pct]");
  const sectionSel = options.sections || "[data-file]";
  const smooth = matchMedia("(prefers-reduced-motion: no-preference)").matches ? "smooth" : "auto";
  const ac = new AbortController();
  const on = { signal: ac.signal };
  applyScheme();

  // Leaf sections only: an outer element can carry a fallback name but hold sections of its own.
  const sections = () =>
    [...document.querySelectorAll(sectionSel)].filter((s) => !s.querySelector(sectionSel) && s.getClientRects().length > 0);
  const pad = () => parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  const say = (text) => { if (msg) msg.textContent = text; };
  const go = (href) => { location.href = href; };
  const toEnd = (end) => scrollTo({ top: end ? root.scrollHeight : 0, behavior: smooth });

  // The statusline: how far down the reader is, and which section is under them.
  const onScroll = () => {
    const max = root.scrollHeight - innerHeight;
    const y = scrollY;
    if (pct) pct.textContent = y <= 2 || max <= 0 ? "Top" : y >= max - 2 ? "Bot" : `${Math.round((y / max) * 100)}%`;
    let current;
    for (const s of sections()) if (s.getBoundingClientRect().top <= innerHeight * 0.35) current = s;
    if (fileName) fileName.textContent = (current || $("main"))?.dataset.file || "";
  };
  let ticking = false;
  addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); }
  }, { passive: true, signal: ac.signal });
  onScroll();

  /** @param {1 | -1} dir */
  const jump = (dir) => {
    const list = sections();
    const top = (el) => el.getBoundingClientRect().top;
    const edge = pad();
    const target = dir === 1 ? list.find((s) => top(s) > edge + 8) : [...list].reverse().find((s) => top(s) < edge - 8);
    if (target) target.scrollIntoView({ behavior: smooth, block: "start" });
    else toEnd(dir === 1);
  };

  // Matches: targets and commands that start with, then contain, what has been typed.
  let picked = -1;
  const found = () => {
    const raw = input.value.trim().replace(/^:/, "");
    const [head = "", ...rest] = raw.split(/\s+/);
    const arg = rest.join(" ");
    const pool = head === "e" || head === "edit" ? Object.keys(targets).map((k) => ({ label: `e ${k}`, key: k, q: arg })) : names.map((k) => ({ label: k, key: k, q: head }));
    if (!raw) return [];
    const q = pool[0]?.q ?? "";
    return [...pool.filter((p) => p.key.startsWith(q)), ...pool.filter((p) => !p.key.startsWith(q) && p.key.includes(q))].slice(0, 8);
  };
  const paint = () => {
    if (!matches) return;
    const list = found();
    if (picked >= list.length) picked = list.length - 1;
    matches.replaceChildren(...list.map((m, i) => {
      const li = document.createElement("li");
      li.id = `cs-match-${i}`;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(i === picked));
      li.textContent = m.label;
      if (targets[m.key]) { const s = document.createElement("span"); s.textContent = targets[m.key]; li.append(s); }
      li.addEventListener("mousedown", (e) => { e.preventDefault(); input.value = m.label; submit(); });
      return li;
    }));
    input.setAttribute("aria-expanded", String(list.length > 0));
    if (picked >= 0) input.setAttribute("aria-activedescendant", `cs-match-${picked}`);
    else input.removeAttribute("aria-activedescendant");
  };

  const open = () => {
    say("");
    if (mode) mode.textContent = "COMMAND";
    input.value = "";
    picked = -1;
    paint();
    dialog.show();
    input.focus();
  };
  const close = () => { dialog.close(); if (mode) mode.textContent = "NORMAL"; };

  /** @param {string} line */
  const run = (line) => {
    const cmd = line.trim().replace(/^:/, "");
    if (!cmd) return;
    const [head, ...rest] = cmd.split(/\s+/);
    const arg = rest.join(" ");
    if (custom[head]) { const out = custom[head](arg, shell); if (typeof out === "string") say(out); return; }
    if (/^(q|q!|qa|qa!|wq|x|quit)$/.test(head)) return say(options.quit || QUIT);
    if (head === "w") return say("Nothing to write.");
    if (head === "h" || head === "help") {
      const help = options.help || "#keys";
      const el = help.startsWith("#") ? document.querySelector(help) : null;
      return el ? el.scrollIntoView({ behavior: smooth }) : targets.help ? go(targets.help) : say("Keys: j and k move, gg and G jump, : opens this line.");
    }
    if (head === "theme" || head === "set") {
      const want = arg.replace(/^background=/, "");
      if (!SCHEMES.includes(want)) return say(`Theme is ${root.dataset.scheme}. Try theme light, theme dark or theme auto.`);
      localStorage.setItem(STORE, want);
      applyScheme(want);
      return say(`Theme: ${want}.`);
    }
    if (head === "top" || /^\d+$/.test(head) || head === "gg") return toEnd(false);
    if (head === "$" || head === "bottom") return toEnd(true);
    if ((head === "e" || head === "edit") && arg) {
      const key = Object.keys(targets).find((k) => k === arg) ?? Object.keys(targets).find((k) => k.startsWith(arg));
      return key ? go(targets[key]) : say(`E492: No such file: ${arg}`);
    }
    if (targets[head]) return go(targets[head]);
    say(`E492: Not an editor command: ${cmd}`);
  };

  const submit = () => {
    const list = found();
    const value = picked >= 0 && list[picked] ? list[picked].label : input.value;
    close();
    run(value);
  };

  dialog.querySelector("form")?.addEventListener("submit", (e) => { e.preventDefault(); submit(); }, on);
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); }, on);
  input.addEventListener("input", () => { picked = -1; paint(); }, on);
  input.addEventListener("blur", () => setTimeout(() => { if (dialog.open && !dialog.contains(document.activeElement)) close(); }, 0), on);
  input.addEventListener("keydown", (e) => {
    const list = found();
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      // Cycle through the matches and back to the typed line (-1).
      const n = list.length + 1;
      if (list.length) picked = ((picked + 1 + (e.key === "ArrowDown" ? 1 : -1) + n) % n) - 1;
      paint();
    } else if (e.key === "Tab") {
      e.preventDefault();
      const hit = list[picked >= 0 ? picked : 0];
      if (hit) { input.value = hit.label; picked = -1; paint(); }
    }
  }, on);
  document.querySelectorAll("[data-open-cmd]").forEach((b) => b.addEventListener("click", open, on));

  // On a phone the rail opens from the corner; a link or Escape closes it.
  const toggle = /** @type {HTMLButtonElement | null} */ ($("[data-rail-toggle]"));
  const rail = toggle ? document.getElementById(toggle.getAttribute("aria-controls") || "") : null;
  const setRail = (openRail) => {
    root.classList.toggle("rail-open", openRail);
    toggle?.setAttribute("aria-expanded", String(openRail));
    if (openRail) rail?.querySelector("a")?.focus();
  };
  toggle?.addEventListener("click", () => setRail(!root.classList.contains("rail-open")), on);
  rail?.addEventListener("click", (e) => { if (/** @type {HTMLElement} */ (e.target).closest("a")) setRail(false); }, on);

  let pending = "";
  addEventListener("keydown", (e) => {
    if (e.defaultPrevented) return;
    if (e.key === "Escape" && root.classList.contains("rail-open")) { setRail(false); toggle?.focus(); return; }
    // ⌘K or Ctrl+K opens the command line too, the way a search field opens on a Mac.
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !dialog.open) { e.preventDefault(); return open(); }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = /** @type {HTMLElement} */ (e.target);
    if (dialog.open || t.closest("input, textarea, select, [contenteditable], dialog[open]")) return;
    const k = e.key;
    if (k === ":") { e.preventDefault(); return open(); }
    if (k === "j") return jump(1);
    if (k === "k") return jump(-1);
    if (k === "G") return toEnd(true);
    if (k === "?") return run("help");
    if (k === "g") {
      if (pending === "g") { pending = ""; return toEnd(false); }
      pending = "g";
      setTimeout(() => { pending = ""; }, 600);
      return;
    }
    if (k === "Escape") say("");
  }, on);

  /** @type {Shell} */
  const shell = { say, go, run, open, close, jump, destroy: () => ac.abort() };
  return shell;
}
