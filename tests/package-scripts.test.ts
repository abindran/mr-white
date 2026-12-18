import { readFileSync } from "node:fs";
import { join } from "node:path";

test("[REQ-HRN-003] typecheck script runs tsc --noEmit and tsconfig enables noUncheckedIndexedAccess", () => {
  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8"),
  ) as { scripts?: { typecheck?: string } };
  const tsconfig = JSON.parse(
    readFileSync(join(process.cwd(), "tsconfig.json"), "utf8"),
  ) as {
    compilerOptions?: { noUncheckedIndexedAccess?: boolean };
    exclude?: string[];
  };
  expect(manifest.scripts?.typecheck).toContain("tsc --noEmit");
  expect(tsconfig.compilerOptions?.noUncheckedIndexedAccess).toBe(true);
  expect(tsconfig.exclude).toEqual(
    expect.arrayContaining([
      "node_modules",
      "dist",
      "coverage",
      "docs/api",
      "playwright-report",
    ]),
  );
});

const REQUIRED_COMMANDS = [
  "install:check",
  "lint",
  "format:check",
  "typecheck",
  "test",
  "test:e2e",
  "test:seo",
  "traceability",
  "docs",
  "export:web",
  "determinism",
  "check",
  "build:android",
  "build:ios",
] as const;

test("[REQ-HRN-017] package.json defines every required command", () => {
  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8"),
  ) as { scripts?: Record<string, string> };
  for (const name of REQUIRED_COMMANDS) {
    expect(manifest.scripts?.[name]).toBeDefined();
  }
});

test("[REQ-HRN-017] pnpm check runs checks in the required order", () => {
  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8"),
  ) as { scripts?: { check?: string } };
  const check = manifest.scripts?.check ?? "";
  const order = [
    "pnpm install:check",
    "pnpm lint",
    "pnpm format:check",
    "pnpm typecheck",
    "pnpm test",
    "pnpm export:web",
    "pnpm determinism",
    "pnpm test:e2e",
    "pnpm test:seo",
    "pnpm traceability",
    "pnpm run docs",
  ];
  let cursor = 0;
  for (const command of order) {
    const index = check.indexOf(command, cursor);
    expect(index).toBeGreaterThanOrEqual(0);
    cursor = index + command.length;
  }
  expect(check).not.toContain("build:android");
  expect(check).not.toContain("build:ios");
  expect(check).not.toContain("host-build");
});
