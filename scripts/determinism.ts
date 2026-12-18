import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function listFiles(dir: string): string[] {
  const out: string[] = [];
  const walk = (current: string): void => {
    for (const entry of readdirSync(current)) {
      const full = join(current, entry);
      const st = statSync(full);
      if (st.isDirectory()) {
        walk(full);
        continue;
      }
      out.push(relative(dir, full).split(sep).join("/"));
    }
  };
  walk(dir);
  out.sort((a, b) => a.localeCompare(b));
  return out;
}

function hashFile(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function copyProject(target: string): void {
  mkdirSync(target, { recursive: true });
  for (const entry of readdirSync(ROOT)) {
    if (
      entry === "node_modules" ||
      entry === "dist" ||
      entry === "coverage" ||
      entry === ".git" ||
      entry === "playwright-report" ||
      entry === "docs"
    ) {
      continue;
    }
    cpSync(join(ROOT, entry), join(target, entry), { recursive: true });
  }
}

function buildExport(label: string): string {
  const dir = mkdtempSync(join(tmpdir(), `mr-white-${label}-`));
  copyProject(dir);
  const privateTmp = join(dir, ".tmp");
  mkdirSync(privateTmp, { recursive: true });
  const install = spawnSync(
    "pnpm",
    ["install", "--frozen-lockfile", "--ignore-scripts"],
    {
      cwd: dir,
      encoding: "utf8",
      shell: false,
      env: {
        ...process.env,
        TMPDIR: privateTmp,
        TEMP: privateTmp,
        TMP: privateTmp,
      },
    },
  );
  if (install.status !== 0) {
    process.stderr.write(install.stdout ?? "");
    process.stderr.write(install.stderr ?? "");
    fail(`determinism failed: install in ${dir}`);
  }
  const result = spawnSync("pnpm", ["export:web"], {
    cwd: dir,
    encoding: "utf8",
    shell: false,
    env: {
      ...process.env,
      TMPDIR: privateTmp,
      TEMP: privateTmp,
      TMP: privateTmp,
    },
  });
  if (result.status !== 0) {
    process.stderr.write(result.stdout ?? "");
    process.stderr.write(result.stderr ?? "");
    fail(`determinism failed: export in ${dir}`);
  }
  return join(dir, "dist");
}

/**
 * Compares two export directories and reports differing relative paths.
 * @param left - First dist directory.
 * @param right - Second dist directory.
 * @returns Differing relative paths.
 */
export function compareExports(left: string, right: string): string[] {
  const leftFiles = listFiles(left);
  const rightFiles = listFiles(right);
  const names = new Set([...leftFiles, ...rightFiles]);
  const diffs: string[] = [];
  for (const name of [...names].sort((a, b) => a.localeCompare(b))) {
    const leftPath = join(left, name);
    const rightPath = join(right, name);
    if (!existsSync(leftPath) || !existsSync(rightPath)) {
      diffs.push(name);
      continue;
    }
    if (hashFile(leftPath) !== hashFile(rightPath)) {
      diffs.push(name);
    }
  }
  return diffs;
}

function main(): void {
  const first = buildExport("a");
  const second = buildExport("b");
  const diffs = compareExports(first, second);
  if (diffs.length > 0) {
    for (const path of diffs) {
      process.stderr.write(`determinism failed: ${path}\n`);
    }
    const report = join(ROOT, "determinism-diff.json");
    writeFileSync(
      report,
      JSON.stringify({ first, second, diffs }, null, 2),
      "utf8",
    );
    process.exit(1);
  }
  rmSync(first, { recursive: true, force: true });
  rmSync(second, { recursive: true, force: true });
}

const entry = process.argv[1] ?? "";
if (entry.endsWith("determinism.ts")) {
  main();
}
