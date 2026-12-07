export type Command = (arg: string, shell: Shell) => string | void;

export interface Options {
  /** Names the command line can open with `:name` or `:e name`, mapped to URLs. Merged over a `#targets` JSON block. */
  targets?: Record<string, string>;
  /** Your own commands. Return a string to show it above the corner. */
  commands?: Record<string, Command>;
  /** Commands shown as tips under the input. */
  hints?: string[];
  /** What `:q` says. */
  quit?: string;
  /** Which elements count as sections for j and k, and name the statusline. Default `[data-file]`. */
  sections?: string;
  /** Where `:help` and `?` go: an element id such as `#keys`. Default `#keys`. */
  help?: string;
}

export interface Shell {
  say(text: string): void;
  go(href: string): void;
  run(line: string): void;
  open(): void;
  close(): void;
  jump(dir: 1 | -1): void;
  /** Removes every listener the shell added. */
  destroy(): void;
}

/** Starts the keys, the corner and the command line. Adds the corner and the command line if the page has none. */
export function startShell(options?: Options): Shell;
/** Applies light, dark or auto (follow the system), or the scheme saved by `:theme`. */
export function applyScheme(scheme?: "light" | "dark" | "auto" | string): string;
