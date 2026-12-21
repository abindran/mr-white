import type { Config } from "jest";

/**
 * Jest configuration for unit and component tests.
 */
export default {
  preset: "jest-expo",
  testMatch: ["**/tests/**/*.test.ts", "**/tests/**/*.test.tsx"],
  collectCoverageFrom: ["src/**/*.{ts,tsx}", "!src/**/*.d.ts"],
  coverageDirectory: "coverage",
  coverageReporters: ["json", "text"],
  clearMocks: true,
  setupFilesAfterEnv: ["<rootDir>/tests/jest-setup.ts"],
  modulePathIgnorePatterns: ["<rootDir>/dist/"],
} satisfies Config;
