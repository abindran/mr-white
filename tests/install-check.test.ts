import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { isExactVersion, runInstallCheck } from "../scripts/install-check.ts";

function writeManifest(
  root: string,
  overrides: {
    nodeVersion?: string;
    enginesNode?: string;
    packageManager?: string;
    dependencies?: Record<string, string>;
  } = {},
): void {
  writeFileSync(
    join(root, ".node-version"),
    `${overrides.nodeVersion ?? "22.23.5"}\n`,
  );
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify({
      name: "fixture",
      private: true,
      engines: { node: overrides.enginesNode ?? "22.23.5" },
      packageManager: overrides.packageManager ?? "pnpm@12.26.0",
      dependencies: overrides.dependencies ?? { zod: "4.6.7" },
    }),
  );
}

test("[REQ-HRN-002] isExactVersion accepts exact versions and rejects ranges", () => {
  expect(isExactVersion("4.6.7")).toBe(true);
  expect(isExactVersion("1.2.3-experimental")).toBe(false);
  expect(isExactVersion("^4.6.7")).toBe(false);
  expect(isExactVersion("~4.6.7")).toBe(false);
  expect(isExactVersion("latest")).toBe(false);
});

test("[REQ-HRN-002] install check passes for matching runtime package manager and exact deps", () => {
  const root = mkdtempSync(join(tmpdir(), "install-check-ok-"));
  writeManifest(root);
  expect(() => {
    runInstallCheck(root, "v22.23.5", "12.26.0");
  }).not.toThrow();
});

test("[REQ-HRN-002] install check fails and names runtime on running mismatch", () => {
  const root = mkdtempSync(join(tmpdir(), "install-check-runtime-"));
  writeManifest(root);
  expect(() => {
    runInstallCheck(root, "v20.0.0", "12.26.0");
  }).toThrow(/runtime/u);
});

test("[REQ-HRN-002] install check fails and names package manager on mismatch", () => {
  const root = mkdtempSync(join(tmpdir(), "install-check-pm-"));
  writeManifest(root);
  expect(() => {
    runInstallCheck(root, "v22.23.5", "9.0.0");
  }).toThrow(/package manager/u);
});

test("[REQ-HRN-002] install check fails and names runtime when pin fields differ", () => {
  const root = mkdtempSync(join(tmpdir(), "install-check-pins-"));
  writeManifest(root, { nodeVersion: "22.23.5", enginesNode: "20.0.0" });
  expect(() => {
    runInstallCheck(root, "v22.23.5", "12.26.0");
  }).toThrow(/runtime/u);
});

test("[REQ-HRN-002] install check fails and names the entry for a range dependency", () => {
  const root = mkdtempSync(join(tmpdir(), "install-check-range-"));
  writeManifest(root, { dependencies: { zod: "^4.6.7" } });
  expect(() => {
    runInstallCheck(root, "v22.23.5", "12.26.0");
  }).toThrow(/dependencies\.zod/u);
});
