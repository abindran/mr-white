import { readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const FORBIDDEN = ["^", "~", "*", "x", "latest", ">", "<", "workspace:"];

type Manifest = {
  engines?: { node?: string };
  packageManager?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};

/**
 * Returns whether a version string is an exact pin.
 * @param version - Version string from the manifest.
 * @returns True when the version is exact.
 */
export function isExactVersion(version: string): boolean {
  if (FORBIDDEN.some((token) => version.includes(token))) {
    return false;
  }
  const dash = version.indexOf("-");
  const core = dash === -1 ? version : version.slice(0, dash);
  const preRelease = dash === -1 ? "" : version.slice(dash + 1);
  const coreParts = core.split(".");
  if (coreParts.length !== 3) {
    return false;
  }
  if (!coreParts.every((part) => /^\d+$/u.test(part) && part.length > 0)) {
    return false;
  }
  if (preRelease.length === 0) {
    return true;
  }
  return /^[0-9A-Za-z.]+$/u.test(preRelease);
}

/**
 * Strips one leading `v` from a runtime version string.
 * @param version - Runtime version such as `v22.23.5`.
 * @returns The version without a leading `v`.
 */
export function stripLeadingV(version: string): string {
  return version.startsWith("v") ? version.slice(1) : version;
}

/**
 * Reads the package manager version after the `pnpm@` prefix.
 * @param packageManager - Full `packageManager` field value.
 * @returns The version after `pnpm@`.
 */
export function packageManagerVersion(packageManager: string): string {
  const prefix = "pnpm@";
  if (!packageManager.startsWith(prefix)) {
    throw new Error(`package manager pin must start with ${prefix}`);
  }
  return packageManager.slice(prefix.length);
}

function fail(message: string): never {
  throw new Error(message);
}

function checkDependencyMap(
  name: string,
  map: Record<string, string> | undefined,
): void {
  if (map === undefined) {
    return;
  }
  for (const [entry, version] of Object.entries(map)) {
    if (!isExactVersion(version)) {
      fail(`install check failed: ${name}.${entry} is not an exact version`);
    }
  }
}

/**
 * Runs the install check for the repository at `root`.
 * @param root - Repository root path.
 * @param runningNode - Running Node.js version (`process.version`).
 * @param runningPnpm - Running pnpm version string.
 * @returns void
 */
export function runInstallCheck(
  root: string,
  runningNode: string,
  runningPnpm: string,
): void {
  const nodeVersion = readFileSync(join(root, ".node-version"), "utf8").trim();
  const manifest = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"),
  ) as Manifest;
  const enginesNode = manifest.engines?.node;
  if (enginesNode === undefined) {
    fail("install check failed: runtime engines.node is missing");
  }
  if (enginesNode !== nodeVersion) {
    fail("install check failed: runtime pin fields differ");
  }
  if (stripLeadingV(runningNode) !== nodeVersion) {
    fail("install check failed: runtime");
  }
  const packageManager = manifest.packageManager;
  if (packageManager === undefined) {
    fail("install check failed: package manager pin is missing");
  }
  const pinnedPnpm = packageManagerVersion(packageManager);
  if (runningPnpm.trim() !== pinnedPnpm) {
    fail("install check failed: package manager");
  }
  checkDependencyMap("dependencies", manifest.dependencies);
  checkDependencyMap("devDependencies", manifest.devDependencies);
  checkDependencyMap("optionalDependencies", manifest.optionalDependencies);
  checkDependencyMap("peerDependencies", manifest.peerDependencies);
}

function main(): void {
  try {
    const pnpm = spawnSync("pnpm", ["--version"], {
      encoding: "utf8",
      shell: false,
    });
    if (pnpm.status !== 0) {
      fail("install check failed: package manager");
    }
    runInstallCheck(ROOT, process.version, (pnpm.stdout ?? "").trim());
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exit(1);
  }
}

const entry = process.argv[1] ?? "";
if (entry.endsWith("install-check.ts")) {
  main();
}
