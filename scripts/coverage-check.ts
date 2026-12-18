import { readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = process.cwd();

type CoverageMetric = {
  total: number;
  covered: number;
  skipped?: number;
};

type FileCoverage = {
  path: string;
  s: Record<string, number>;
  b: Record<string, number[]>;
  f: Record<string, number>;
  statementMap: Record<string, unknown>;
  branchMap: Record<string, unknown>;
  fnMap: Record<string, unknown>;
};

/**
 * Returns whether a coverage file under `src/` has executable statements.
 * @param file - Istanbul file coverage entry.
 * @returns True when the file has at least one statement.
 */
export function hasExecutableStatements(file: FileCoverage): boolean {
  return Object.keys(file.statementMap).length > 0;
}

/**
 * Computes coverage percents for a file.
 * @param file - Istanbul file coverage entry.
 * @returns Percents for statements, branches, functions, and lines.
 */
export function coveragePercents(file: FileCoverage): {
  statements: number;
  branches: number;
  functions: number;
  lines: number;
} {
  const statements = Object.values(file.s);
  const statementCovered = statements.filter((n) => n > 0).length;
  const statementTotal = statements.length;

  const branches = Object.values(file.b);
  let branchCovered = 0;
  let branchTotal = 0;
  for (const group of branches) {
    for (const hit of group) {
      branchTotal += 1;
      if (hit > 0) {
        branchCovered += 1;
      }
    }
  }

  const functions = Object.values(file.f);
  const functionCovered = functions.filter((n) => n > 0).length;
  const functionTotal = functions.length;

  const lines = statementTotal === 0 ? 100 : (statementCovered / statementTotal) * 100;
  return {
    statements:
      statementTotal === 0 ? 100 : (statementCovered / statementTotal) * 100,
    branches: branchTotal === 0 ? 100 : (branchCovered / branchTotal) * 100,
    functions:
      functionTotal === 0 ? 100 : (functionCovered / functionTotal) * 100,
    lines,
  };
}

function toRepoPath(filePath: string): string {
  return relative(ROOT, filePath).split(sep).join("/");
}

function main(): void {
  const raw = readFileSync(join(ROOT, "coverage/coverage-final.json"), "utf8");
  const data = JSON.parse(raw) as Record<string, FileCoverage>;
  const failures: string[] = [];
  for (const file of Object.values(data)) {
    const rel = toRepoPath(file.path);
    if (!rel.startsWith("src/")) {
      continue;
    }
    if (!hasExecutableStatements(file)) {
      continue;
    }
    const percents = coveragePercents(file);
    if (
      percents.statements < 100 ||
      percents.branches < 100 ||
      percents.functions < 100 ||
      percents.lines < 100
    ) {
      failures.push(rel);
    }
  }
  const coveredSrc = new Set(
    Object.values(data)
      .map((file) => toRepoPath(file.path))
      .filter((rel) => rel.startsWith("src/")),
  );
  void coveredSrc;
  if (failures.length > 0) {
    for (const file of failures) {
      process.stderr.write(`coverage check failed: ${file}\n`);
    }
    process.exit(1);
  }
}

const entry = process.argv[1] ?? "";
if (entry.endsWith("coverage-check.ts")) {
  main();
}
