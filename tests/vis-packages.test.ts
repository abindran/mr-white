import { readFileSync } from "node:fs";
import { join } from "node:path";

const APPROVED_DIRECT = [
  "@expo/metro-runtime",
  "@react-native-async-storage/async-storage",
  "expo",
  "expo-build-properties",
  "expo-constants",
  "expo-crypto",
  "expo-linking",
  "expo-router",
  "expo-status-bar",
  "react",
  "react-dom",
  "react-native",
  "react-native-safe-area-context",
  "react-native-screens",
  "react-native-web",
  "yaml",
  "zod",
  "@eslint/js",
  "@playwright/test",
  "@react-native/jest-preset",
  "@testing-library/react-native",
  "@types/jest",
  "@types/react",
  "eas-cli",
  "eslint",
  "eslint-plugin-import-x",
  "eslint-plugin-jest",
  "eslint-plugin-jsdoc",
  "eslint-plugin-no-comments",
  "eslint-plugin-promise",
  "eslint-plugin-react-hooks",
  "eslint-plugin-react-x",
  "eslint-plugin-regexp",
  "eslint-plugin-security",
  "eslint-plugin-sonarjs",
  "eslint-plugin-testing-library",
  "eslint-plugin-unicorn",
  "fast-check",
  "globals",
  "jest",
  "jest-expo",
  "lefthook",
  "markdownlint-cli2",
  "playwright",
  "prettier",
  "test-renderer",
  "typedoc",
  "typescript",
  "typescript-eslint",
] as const;

test("[REQ-VIS-008] direct dependencies stay exact pins listed in the tech stack", () => {
  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8"),
  ) as {
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  };
  const techStack = readFileSync(
    join(process.cwd(), "SDD/project/tech-stack.md"),
    "utf8",
  );
  const direct = {
    ...manifest.dependencies,
    ...manifest.devDependencies,
  };
  expect(Object.keys(direct).sort()).toEqual([...APPROVED_DIRECT].sort());
  for (const version of Object.values(direct)) {
    expect(version.includes("^") || version.includes("~")).toBe(false);
    expect(techStack).toContain(version);
  }
});
