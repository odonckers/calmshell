// Browser tests run against the built docs site, so they test the toolkit the way a site uses it.
import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT || 4173);

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://127.0.0.1:${port}/` },
  // CHROMIUM_PATH runs a browser already on the machine instead of the one this Playwright version expects.
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } } }],
  webServer: { command: "node site/serve.mjs", port, reuseExistingServer: !process.env.CI },
});
