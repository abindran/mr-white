import { defineConfig, devices } from "@playwright/test";
import { join } from "node:path";

const reportDir = join(import.meta.dirname, "..", "playwright-report");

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
  reporter: [["html", { open: "never", outputFolder: reportDir }]],
  use: {
    baseURL: "http://127.0.0.1:8081",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        javaScriptEnabled: true,
      },
    },
    {
      name: "chromium-seo",
      grep: /@seo\b/u,
      use: {
        ...devices["Desktop Chrome"],
        javaScriptEnabled: false,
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
