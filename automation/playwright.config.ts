import { defineConfig, devices } from "@playwright/test";
import { join } from "node:path";

const reportDir = join(import.meta.dirname, "..", "playwright-report");
const seoNoJs = process.env["SEO_NO_JS"] === "1";

/**
 * Playwright configuration for Mr. White web automation.
 */
export default defineConfig({
  testDir: "./runner",
  testMatch: "register.ts",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  ...(seoNoJs ? { grep: /@seo\b/u } : {}),
  reporter: [["html", { open: "never", outputFolder: reportDir }]],
  use: {
    baseURL: "http://127.0.0.1:8081",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    javaScriptEnabled: !seoNoJs,
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],
  webServer: {
    command: "pnpm exec expo serve --port 8081 ../dist",
    cwd: import.meta.dirname,
    url: "http://127.0.0.1:8081",
    reuseExistingServer: false,
    timeout: 120000,
  },
});
