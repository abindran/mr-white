import type { Config } from "jest";

/**
 * Jest configuration for unit and component tests.
 */
const config: Config = {
  preset: "jest-expo",
  testMatch: ["**/tests/**/*.test.ts", "**/tests/**/*.test.tsx"],
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/**/*.d.ts",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["json", "text"],
  clearMocks: true,
  modulePathIgnorePatterns: ["<rootDir>/dist/"],
};

export default config;
