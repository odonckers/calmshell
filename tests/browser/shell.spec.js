import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("");
});

test("j and k move between sections and the corner shows the position", async ({ page }) => {
  await expect(page.locator("[data-pct]")).toHaveText("Top");
  await page.keyboard.press("j");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
  await expect(page.locator("[data-file-name]")).toHaveText("rules.md");
  await page.keyboard.press("G");
  await expect(page.locator("[data-pct]")).toHaveText("Bot");
  await page.keyboard.press("g");
  await page.keyboard.press("g");
  await expect(page.locator("[data-pct]")).toHaveText("Top");
});

test(": opens the command line and :e opens a page by prefix", async ({ page }) => {
  await page.keyboard.press(":");
  const input = page.locator("dialog.cmdline input");
  await expect(input).toBeFocused();
  await input.fill("e tok");
  await expect(page.locator(".cmdline .matches li").first()).toContainText("e tokens");
  await input.press("Enter");
  await expect(page).toHaveURL(/tokens\.html$/);
});

test("Tab completes and arrows pick a match", async ({ page }) => {
  await page.keyboard.press("Control+k");
  const input = page.locator("dialog.cmdline input");
  await input.fill("comp");
  await input.press("Tab");
  await expect(input).toHaveValue("components");
  await input.fill("e t");
  await input.press("ArrowDown");
  await input.press("ArrowDown");
  await expect(page.locator(".cmdline .matches [aria-selected=true]")).toHaveText(/e (tokens|theming|tools)/);
});

test(":q answers, Escape closes, and unknown commands say so", async ({ page }) => {
  await page.keyboard.press(":");
  await page.keyboard.type("q");
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-msg]")).toContainText("docs page");
  await page.locator("[data-open-cmd]").click();
  await page.keyboard.type("nope");
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-msg]")).toContainText("E492");
  await page.keyboard.press(":");
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog.cmdline")).not.toHaveAttribute("open", "");
});

test(":theme dark sets and keeps the scheme", async ({ page }) => {
  await page.keyboard.press(":");
  await page.keyboard.type("theme dark");
  await page.keyboard.press("Enter");
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await expect.poll(bg).toBe("rgb(22, 22, 22)");
  await page.reload();
  await expect.poll(bg).toBe("rgb(22, 22, 22)");
});

test("keys don't fire while typing in a field", async ({ page }) => {
  await page.goto("components.html");
  await page.locator("#f-name").fill("jjjj");
  await expect(page.locator("#f-name")).toHaveValue("jjjj");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  const y = await page.evaluate(() => scrollY);
  await page.locator("#f-name").press("k");
  expect(await page.evaluate(() => scrollY)).toBe(y);
});

test("on a phone the rail opens from the corner and Escape closes it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("");
  const rail = page.locator("#rail");
  await expect(rail).toBeHidden();
  await page.locator("[data-rail-toggle]").click();
  await expect(rail).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(rail).toBeHidden();
});
