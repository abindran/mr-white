import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parse as parseYaml } from "yaml";

import { caseSchema, findForbiddenKey, type Case } from "../schema/case.ts";
import { checkRegistry } from "../registry/checks.ts";
import { pageRegistry } from "../registry/pages.ts";
import { stepRegistry } from "../registry/steps.ts";

const ROOT = process.cwd();
const CASES_DIR = join(ROOT, "automation/cases");
const HOOK_PATTERNS = [
  ["eval", "("].join(""),
  ["new ", "Function"].join(""),
  ["custom", "Code"].join(""),
] as const;

/** Resolved automation case with source path and tags. */
export type ResolvedCase = Case & {
  tags: string[];
  sourcePath: string;
};

function fail(message: string): never {
  throw new Error(message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function assertKnownStepNames(rel: string, steps: unknown): void {
  if (!Array.isArray(steps)) {
    return;
  }
  for (const step of steps) {
    if (!isRecord(step) || typeof step["name"] !== "string") {
      continue;
    }
    const stepName = step["name"];
    if (!(stepName in stepRegistry)) {
      fail(`case ${rel} has unknown step ${stepName}`);
    }
  }
}

function assertKnownCheckNames(rel: string, checks: unknown): void {
  if (!Array.isArray(checks)) {
    return;
  }
  for (const check of checks) {
    if (!isRecord(check) || typeof check["name"] !== "string") {
      continue;
    }
    const checkName = check["name"];
    if (!(checkName in checkRegistry)) {
      fail(`case ${rel} has unknown check ${checkName}`);
    }
  }
}

/**
 * Scans a directory tree for custom-code hook strings.
 * @param dir - Directory to scan recursively.
 * @returns True when a hook pattern is found.
 */
export function scanForHooks(dir: string): boolean {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (scanForHooks(full)) {
        return true;
      }
      continue;
    }
    if (!entry.name.endsWith(".ts")) {
      continue;
    }
    const text = readFileSync(full, "utf8");
    if (HOOK_PATTERNS.some((pattern) => text.includes(pattern))) {
      return true;
    }
  }
  return false;
}

/**
 * Resolves extends chains for already-validated cases.
 * @param rawCases - Validated cases with source paths.
 * @returns Resolved cases sorted by name.
 */
export function resolveExtendsChains(
  rawCases: { path: string; case: Case }[],
): ResolvedCase[] {
  const byCaseName = new Map(rawCases.map((entry) => [entry.case.name, entry]));
  const resolving = new Set<string>();
  const resolvedCache = new Map<string, ResolvedCase>();

  const resolveOne = (name: string): ResolvedCase => {
    const cached = resolvedCache.get(name);
    if (cached !== undefined) {
      return cached;
    }
    const entry = byCaseName.get(name);
    if (entry === undefined) {
      fail(`case ${name} extends a missing case`);
    }
    if (resolving.has(name)) {
      const cycle = [...resolving, name].sort((a, b) => a.localeCompare(b));
      const smallest = cycle[0] ?? name;
      fail(`case ${smallest} has an extends cycle`);
    }
    resolving.add(name);
    let parent: ResolvedCase | undefined;
    if (entry.case.extends !== undefined) {
      parent = resolveOne(entry.case.extends);
    }
    resolving.delete(name);
    const tags = [
      ...new Set([...(parent?.tags ?? []), ...(entry.case.tags ?? [])]),
    ].sort((a, b) => a.localeCompare(b));
    const resolved: ResolvedCase = {
      id: entry.case.id,
      name: entry.case.name,
      page: entry.case.page,
      steps: [...(parent?.steps ?? []), ...entry.case.steps],
      checks: [...(parent?.checks ?? []), ...entry.case.checks],
      tags,
      sourcePath: entry.path,
      ...(entry.case.extends === undefined
        ? {}
        : { extends: entry.case.extends }),
    };
    resolvedCache.set(name, resolved);
    return resolved;
  };

  const resolved = rawCases.map((entry) => resolveOne(entry.case.name));
  resolved.sort((a, b) => a.name.localeCompare(b.name));
  return resolved;
}

/**
 * Loads and validates YAML cases from a directory.
 * @param casesDir - Directory containing `.yaml` case files.
 * @param hookScanDirs - Directories scanned for custom-code hooks.
 * @param repoRoot - Repository root used for relative paths.
 * @returns Resolved cases sorted by resolved name.
 */
export function loadCasesFromDirectory(
  casesDir: string,
  hookScanDirs: string[],
  repoRoot: string = ROOT,
): ResolvedCase[] {
  const hasHooks = hookScanDirs.some((dir) => scanForHooks(dir));
  const files = readdirSync(casesDir)
    .filter((name) => name.endsWith(".yaml"))
    .sort((a, b) => a.localeCompare(b));
  const rawCases: { path: string; case: Case }[] = [];
  const byName = new Map<string, string>();

  for (const file of files) {
    const path = join(casesDir, file);
    const rel = relative(repoRoot, path).split(sep).join("/");
    if (hasHooks) {
      fail(`case ${rel} has a custom-code hook`);
    }
    const parsed: unknown = parseYaml(readFileSync(path, "utf8"));
    const forbidden = findForbiddenKey(parsed);
    if (forbidden !== null) {
      fail(`case ${rel} has forbidden key ${forbidden}`);
    }
    if (isRecord(parsed)) {
      assertKnownStepNames(rel, parsed["steps"]);
      assertKnownCheckNames(rel, parsed["checks"]);
      const page = parsed["page"];
      if (typeof page === "string" && !(page in pageRegistry)) {
        fail(`case ${rel} has unknown page ${page}`);
      }
    }
    const result = caseSchema.safeParse(parsed);
    if (!result.success) {
      const issue = result.error.issues[0];
      const key = issue?.path.map(String).join(".") ?? "unknown";
      fail(`case ${rel} has unknown key ${key}`);
    }
    const value = result.data;
    const existing = byName.get(value.name);
    if (existing !== undefined) {
      fail(`duplicate case name ${value.name}: ${existing} and ${rel}`);
    }
    byName.set(value.name, rel);
    rawCases.push({ path: rel, case: value });
  }

  return resolveExtendsChains(rawCases);
}

/**
 * Loads and validates every YAML case under `automation/cases/`.
 * @returns Resolved cases sorted by resolved name.
 */
export function loadCases(): ResolvedCase[] {
  return loadCasesFromDirectory(CASES_DIR, [
    join(ROOT, "automation/runner"),
    join(ROOT, "automation/registry"),
  ]);
}
