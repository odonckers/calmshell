import { startShell } from "../js/shell.js";

startShell({
  hints: ["help", "e tokens", "e components", "theme dark", "q"],
  quit: "You can’t quit a docs page. Go build the calm one.",
});

// The dialog demo on the components page.
document.querySelectorAll("[data-show-dialog]").forEach((b) =>
  b.addEventListener("click", () => document.getElementById(b.getAttribute("data-show-dialog"))?.showModal()),
);
