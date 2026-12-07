// Every ink Calmshell sets on every ground it can sit on, and the ratio each needs.
// Text needs 4.5:1 (WCAG 2.2 SC 1.4.3). The focus ring and switch track need 3:1 (SC 1.4.11).

const TEXT = 4.5;
const MARK = 3;

const grounds = ["--color-paper", "--color-paper-2", "--color-tile", "--color-tile-band", "--color-tile-2"];
const inks = ["--color-ink", "--color-ink-2", "--color-ink-3", "--color-accent"];

export const pairs = [
  ...inks.flatMap((ink) => grounds.map((ground) => ({ ink, ground, min: TEXT }))),
  { ink: "--color-ink", ground: "--color-select", min: TEXT },
  { ink: "--color-action-ink", ground: "--color-action", min: TEXT },
  { ink: "--color-action-ink", ground: "--color-action-hover", min: TEXT },
  { ink: "--color-accent", ground: "--color-sheet", min: TEXT },
  { ink: "--color-ink-3", ground: "--color-sheet", min: TEXT },
  { ink: "--color-field-ink", ground: "--color-field", min: TEXT },
  { ink: "--color-field-ink-2", ground: "--color-field", min: TEXT },
  { ink: "--color-deep-ink", ground: "--color-deep", min: TEXT },
  { ink: "--color-deep-ink-2", ground: "--color-deep", min: TEXT },
  { ink: "--color-deep-ink-3", ground: "--color-deep", min: TEXT },
  { ink: "--color-deep-accent", ground: "--color-deep", min: TEXT },
  { ink: "--color-deep-ink-3", ground: "--color-deep-2", min: TEXT },
  { ink: "--color-ok", ground: "--color-ok-wash", min: TEXT },
  { ink: "--color-warn", ground: "--color-warn-wash", min: TEXT },
  { ink: "--color-danger", ground: "--color-danger-wash", min: TEXT },
  { ink: "--color-ink", ground: "--color-ok-wash", min: TEXT },
  { ink: "--color-ink", ground: "--color-warn-wash", min: TEXT },
  { ink: "--color-ink", ground: "--color-danger-wash", min: TEXT },
  { ink: "--color-danger", ground: "--color-paper", min: TEXT },
  { ink: "--color-paper", ground: "--color-ink", min: TEXT },
  { ink: "--color-focus", ground: "--color-paper", min: MARK },
  { ink: "--color-focus", ground: "--color-tile", min: MARK },
  { ink: "--color-action", ground: "--color-paper", min: MARK },
];
