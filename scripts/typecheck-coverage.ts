import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const EXCLUDED_PREFIXES = [
  "node_modules/",
  "dist/",
  "coverage/",
  "docs/api/",
  "playwright-report/",
];

function isExcluded(rel: string): boolean {
  const normalized = rel.split(sep).join("/");
  return EXCLUDED_PREFIXES.some(
    (prefix) =>
      normalized === prefix.slice(0, -1) || normalized.startsWith(prefix),
  );
}

function listTsFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === ".git") {
      continue;
    }
    const full = join(dir, entry);
    const rel = relative(ROOT, full).split(sep).join("/");
    if (isExcluded(rel)) {
      continue;
    }
    const st = statSync(full);
    if (st.isDirectory()) {
      listTsFiles(full, acc);
      continue;
    }
    if (rel.endsWith(".ts") || rel.endsWith(".tsx")) {
      acc.push(rel);
    }
  }
  return acc;
}

function main(): void {
  const listed = spawnSync(
    "pnpm",
    ["exec", "tsc", "--noEmit", "--listFilesOnly"],
    {
      encoding: "utf8",
      shell: false,
      cwd: ROOT,
      maxBuffer: 20 * 1024 * 1024,
    },
  );
  if (listed.status !== 0) {
    process.stderr.write(listed.stderr);
    process.exit(listed.status ?? 1);
  }
  const listedSet = new Set(
    (listed.stdout ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((abs) => relative(ROOT, abs).split(sep).join("/")),
  );
  const missing = listTsFiles(ROOT).filter((file) => !listedSet.has(file));
  if (missing.length > 0) {
    for (const file of missing) {
      process.stderr.write(`typecheck coverage failed: ${file}\n`);
    }
    process.exit(1);
  }
}

main();
