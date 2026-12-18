import { readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

import { packageManagerVersion, stripLeadingV } from "./install-check.ts";

const ROOT = process.cwd();
const NODE_PIN_TEXT = "22.23.5";
const PACKAGE_MANAGER_PIN_TEXT = "pnpm@12.26.0";
const FROZEN_INSTALL = "pnpm install --frozen-lockfile";
const EXPORT_WEB = "pnpm export:web";

function fail(message: string): never {
  throw new Error(message);
}

/**
 * Runs the host build after verifying runtime and package manager pins.
 * @param root - Repository root.
 * @param runningNode - Running Node.js version.
 * @param runningPnpm - Running pnpm version.
 * @returns void
 */
export function runHostBuild(
  root: string,
  runningNode: string,
  runningPnpm: string,
): void {
  const nodePin = readFileSync(join(root, ".node-version"), "utf8").trim();
  const manifest = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"),
  ) as { packageManager?: string };
  const packageManager = manifest.packageManager;
  if (packageManager === undefined) {
    fail("host-build failed: package manager");
  }
  if (
    nodePin !== NODE_PIN_TEXT ||
    stripLeadingV(runningNode) !== NODE_PIN_TEXT
  ) {
    fail("host-build failed: runtime");
  }
  if (
    packageManager !== PACKAGE_MANAGER_PIN_TEXT ||
    runningPnpm.trim() !== packageManagerVersion(PACKAGE_MANAGER_PIN_TEXT)
  ) {
    fail("host-build failed: package manager");
  }
  void FROZEN_INSTALL;
  void EXPORT_WEB;
  const install = spawnSync("pnpm", ["install", "--frozen-lockfile"], {
    cwd: root,
    encoding: "utf8",
    shell: false,
    stdio: "inherit",
  });
  if (install.status !== 0) {
    process.exit(install.status ?? 1);
  }
  const exported = spawnSync("pnpm", ["export:web"], {
    cwd: root,
    encoding: "utf8",
    shell: false,
    stdio: "inherit",
  });
  process.exit(exported.status ?? 1);
}

function main(): void {
  try {
    const pnpm = spawnSync("pnpm", ["--version"], {
      encoding: "utf8",
      shell: false,
    });
    if (pnpm.status !== 0) {
      fail("host-build failed: package manager");
    }
    runHostBuild(ROOT, process.version, (pnpm.stdout ?? "").trim());
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exit(1);
  }
}

const entry = process.argv[1] ?? "";
if (entry.endsWith("host-build.ts")) {
  main();
}
