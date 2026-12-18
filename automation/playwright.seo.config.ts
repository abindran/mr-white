import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright configuration for SEO checks with JavaScript disabled.
 */
export default defineConfig({
  testDir: "./runner",
  testMatch: "register.ts",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  grep: /@seo\b/u,
  reporter: [["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL: "http://127.0.0.1:8081",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    javaScriptEnabled: false,
  },
  projects: [
    {
      name: "chromium",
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
