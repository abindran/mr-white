import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { spawnSync } from "node:child_process";
import { parse as parseYaml } from "yaml";

const ROOT = process.cwd();
const REQ_ID = /REQ-[A-Z]+-[0-9]{3}/u;
const BRACKET_ID = /\[REQ-[A-Z]+-[0-9]{3}\]/gu;
const TAG_ID = /@REQ-[A-Z]+-[0-9]{3}/gu;
const STATUS_VALUES = new Set(["Draft", "Ready", "Approved", "Delivered"]);
const REQUIRED_FILES = [
  "SDD/_shared/traceability.md",
  "SDD/AI_ROOT.md",
  "SDD/project/tech-stack.md",
];

/** Allowed feature status values. */
export type FeatureStatus = "Draft" | "Ready" | "Approved" | "Delivered";

/** Feature metadata used by the traceability check. */
export type Feature = {
  name: string;
  status: FeatureStatus;
  prdPath: string;
  statusPath: string;
  specPath: string;
  supersedes: string[];
};

/** A unit or case test reference with requirement IDs. */
export type TestRef = {
  name: string;
  ids: string[];
  path: string;
};

function fail(messages: string[]): never {
  for (const message of messages) {
    process.stderr.write(`${message}\n`);
  }
  process.exit(1);
}

/**
 * Parses YAML front matter from a Markdown file.
 * @param path - Absolute path to the Markdown file.
 * @returns Front-matter object, or an empty object.
 */
export function readFrontMatter(path: string): Record<string, unknown> {
  const text = readFileSync(path, "utf8");
  if (!text.startsWith("---\n")) {
    return {};
  }
  const end = text.indexOf("\n---\n", 4);
  if (end === -1) {
    return {};
  }
  const raw = text.slice(4, end);
  const parsed: unknown = parseYaml(raw);
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {};
  }
  return parsed as Record<string, unknown>;
}

/**
 * Lists requirement IDs from a Requirements section in a document.
 * @param path - Absolute path to a PRD or spec Markdown file.
 * @returns Requirement IDs in document order.
 */
export function listRequirementIds(path: string): string[] {
  if (!existsSync(path)) {
    return [];
  }
  const lines = readFileSync(path, "utf8").split("\n");
  let inRequirements = false;
  const ids: string[] = [];
  for (const line of lines) {
    if (/^## Requirements\b/u.test(line)) {
      inRequirements = true;
      continue;
    }
    if (inRequirements && line.startsWith("## ")) {
      break;
    }
    if (!inRequirements) {
      continue;
    }
    const match = /### `(REQ-[A-Z]+-[0-9]{3})`/u.exec(line);
    if (match?.[1] !== undefined) {
      ids.push(match[1]);
    }
  }
  return ids;
}

/**
 * Extracts requirement IDs referenced by a unit test name.
 * @param name - The `test` or `it` name string.
 * @returns Unique requirement IDs found via brackets or tags.
 */
export function idsFromTestName(name: string): string[] {
  const ids = new Set<string>();
  for (const bracket of name.matchAll(BRACKET_ID)) {
    const id = bracket[0]?.slice(1, -1);
    if (id !== undefined && REQ_ID.test(id)) {
      ids.add(id);
    }
  }
  for (const tag of name.matchAll(TAG_ID)) {
    const id = tag[0]?.slice(1);
    if (id !== undefined) {
      ids.add(id);
    }
  }
  return [...ids];
}

/**
 * Returns whether a changed path is an implementation file.
 * @param path - Repository-relative path.
 * @returns True when the path is an implementation file.
 */
export function isImplementationFile(path: string): boolean {
  if (path === "LICENSE") {
    return false;
  }
  if (path.endsWith(".md")) {
    return false;
  }
  if (path.startsWith("SDD/")) {
    return false;
  }
  return true;
}

/**
 * Returns whether a changed path touches a feature spec directory.
 * @param path - Repository-relative path.
 * @param feature - Feature directory name.
 * @returns True when the path touches that feature.
 */
export function touchesFeature(path: string, feature: string): boolean {
  return (
    path === `SDD/specs/${feature}` || path.startsWith(`SDD/specs/${feature}/`)
  );
}

/**
 * Selects which features a diff must check for missing tests.
 * @param features - All discovered features.
 * @param changed - Changed repository-relative paths.
 * @returns Checked features and any selection errors.
 */
export function selectFeaturesToCheck(
  features: Feature[],
  changed: string[],
): { checked: Feature[]; errors: string[] } {
  const errors: string[] = [];
  const hasImpl = changed.some((path) => isImplementationFile(path));
  const notDelivered = features.filter((f) => f.status !== "Delivered");
  const delivered = features.filter((f) => f.status === "Delivered");

  if (!hasImpl) {
    return { checked: delivered, errors };
  }

  const touched = notDelivered.filter((f) =>
    changed.some((path) => touchesFeature(path, f.name)),
  );
  if (notDelivered.length > 0 && touched.length === 0) {
    for (const feature of notDelivered) {
      errors.push(`traceability failed: ${feature.name}`);
    }
  }
  return { checked: [...delivered, ...touched], errors };
}

/**
 * Computes live requirement IDs from features.
 * @param features - Feature metadata.
 * @param root - Repository root used to resolve source paths.
 * @returns The set of live requirement IDs.
 */
export function liveIds(features: Feature[], root: string = ROOT): Set<string> {
  const superseded = new Set<string>();
  for (const feature of features) {
    if (feature.status === "Delivered") {
      for (const path of feature.supersedes) {
        superseded.add(path);
      }
    }
  }
  const ids = new Set<string>();
  for (const feature of features) {
    if (feature.status === "Delivered" && superseded.has(feature.prdPath)) {
      continue;
    }
    const sourcePath =
      feature.status === "Delivered"
        ? join(root, feature.specPath)
        : join(root, feature.prdPath);
    for (const id of listRequirementIds(sourcePath)) {
      ids.add(id);
    }
  }
  return ids;
}

function listFeatures(): Feature[] {
  const prdRoot = join(ROOT, "SDD/prd");
  const specRoot = join(ROOT, "SDD/specs");
  const prdNames = existsSync(prdRoot)
    ? readdirSync(prdRoot).filter((name) =>
        statSync(join(prdRoot, name)).isDirectory(),
      )
    : [];
  const specNames = existsSync(specRoot)
    ? readdirSync(specRoot).filter((name) =>
        statSync(join(specRoot, name)).isDirectory(),
      )
    : [];
  const names = new Set([...prdNames, ...specNames]);
  const features: Feature[] = [];
  const errors: string[] = [];

  for (const name of [...names].sort((a, b) => a.localeCompare(b))) {
    const prdPath = join(prdRoot, name, "prd.md");
    const statusPath = join(specRoot, name, "status.md");
    const specPath = join(specRoot, name, "spec.md");
    const hasPrd = existsSync(prdPath);
    const hasStatus = existsSync(statusPath);
    if (hasPrd !== hasStatus) {
      errors.push(`traceability failed: ${name}`);
      continue;
    }
    if (!hasPrd) {
      continue;
    }
    const prdFm = readFrontMatter(prdPath);
    const statusFm = readFrontMatter(statusPath);
    const prdStatus = prdFm["status"];
    const fileStatus = statusFm["status"];
    if (typeof prdStatus !== "string" || !STATUS_VALUES.has(prdStatus)) {
      errors.push(`traceability failed: SDD/prd/${name}/prd.md`);
      continue;
    }
    if (typeof fileStatus !== "string" || !STATUS_VALUES.has(fileStatus)) {
      errors.push(`traceability failed: SDD/specs/${name}/status.md`);
      continue;
    }
    if (prdStatus !== fileStatus) {
      errors.push(`traceability failed: ${name}`);
      continue;
    }
    if (prdStatus === "Delivered" && !existsSync(specPath)) {
      errors.push(`traceability failed: ${name}`);
      continue;
    }
    const supersedesRaw = prdFm["supersedes"];
    const supersedes = Array.isArray(supersedesRaw)
      ? supersedesRaw.filter((v): v is string => typeof v === "string")
      : [];
    features.push({
      name,
      status: prdStatus as FeatureStatus,
      prdPath: relative(ROOT, prdPath).split(sep).join("/"),
      statusPath: relative(ROOT, statusPath).split(sep).join("/"),
      specPath: relative(ROOT, specPath).split(sep).join("/"),
      supersedes,
    });
  }
  if (errors.length > 0) {
    fail(errors);
  }
  return features;
}

function collectUnitTests(): TestRef[] {
  const testsDir = join(ROOT, "tests");
  if (!existsSync(testsDir)) {
    return [];
  }
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      const st = statSync(full);
      if (st.isDirectory()) {
        walk(full);
        continue;
      }
      if (entry.endsWith(".test.ts") || entry.endsWith(".test.tsx")) {
        files.push(full);
      }
    }
  };
  walk(testsDir);
  const tests: TestRef[] = [];
  const testCall =
    /(?:^|\s)(?:test|it)\s*\(\s*(?:`([^`]+)`|'([^']+)'|"([^"]+)")/gmu;
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(testCall)) {
      const name = match[1] ?? match[2] ?? match[3] ?? "";
      tests.push({
        name,
        ids: idsFromTestName(name),
        path: relative(ROOT, file).split(sep).join("/"),
      });
    }
  }
  return tests;
}

function collectCaseTests(): TestRef[] {
  const casesDir = join(ROOT, "automation/cases");
  if (!existsSync(casesDir)) {
    return [];
  }
  const tests: TestRef[] = [];
  for (const entry of readdirSync(casesDir).sort((a, b) =>
    a.localeCompare(b),
  )) {
    if (!entry.endsWith(".yaml")) {
      continue;
    }
    const path = join(casesDir, entry);
    const doc = parseYaml(readFileSync(path, "utf8")) as {
      id?: unknown;
      name?: unknown;
      tags?: unknown;
    };
    const id = typeof doc.id === "string" ? doc.id : "";
    const name = typeof doc.name === "string" ? doc.name : entry;
    const tags = Array.isArray(doc.tags)
      ? doc.tags.filter((t): t is string => typeof t === "string")
      : [];
    const ids = new Set<string>();
    if (REQ_ID.test(id)) {
      ids.add(id);
    }
    for (const tag of tags) {
      if (tag.startsWith("@") && REQ_ID.test(tag.slice(1))) {
        ids.add(tag.slice(1));
      }
      if (REQ_ID.test(tag) && tag.startsWith("REQ-")) {
        ids.add(tag);
      }
    }
    tests.push({
      name,
      ids: [...ids],
      path: relative(ROOT, path).split(sep).join("/"),
    });
  }
  return tests;
}

function resolveBaseRef(): string {
  const origin = spawnSync("git", ["rev-parse", "--verify", "origin/main"], {
    cwd: ROOT,
    encoding: "utf8",
    shell: false,
  });
  if (origin.status === 0) {
    return "origin/main";
  }
  const local = spawnSync("git", ["rev-parse", "--verify", "main"], {
    cwd: ROOT,
    encoding: "utf8",
    shell: false,
  });
  if (local.status === 0) {
    return "main";
  }
  fail(["traceability failed: main"]);
}

function changedPaths(baseRef: string): string[] {
  const mergeBase = spawnSync("git", ["merge-base", "HEAD", baseRef], {
    cwd: ROOT,
    encoding: "utf8",
    shell: false,
  });
  if (mergeBase.status !== 0) {
    fail(["traceability failed: main"]);
  }
  const mb = (mergeBase.stdout ?? "").trim();
  const diff = spawnSync(
    "git",
    ["diff", "--name-only", "--no-renames", mb, "HEAD"],
    { cwd: ROOT, encoding: "utf8", shell: false },
  );
  if (diff.status !== 0) {
    fail(["traceability failed: main"]);
  }
  return (diff.stdout ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/**
 * Runs the traceability check.
 * @returns void
 */
export function runTraceability(): void {
  const errors: string[] = [];
  for (const file of REQUIRED_FILES) {
    if (!existsSync(join(ROOT, file))) {
      errors.push(`traceability failed: ${file}`);
    }
  }
  if (errors.length > 0) {
    fail(errors);
  }

  const features = listFeatures();
  const live = liveIds(features);
  const tests = [...collectUnitTests(), ...collectCaseTests()];

  for (const test of tests) {
    if (test.ids.length === 0) {
      errors.push(`traceability failed: ${test.path} :: ${test.name}`);
      continue;
    }
    for (const id of test.ids) {
      if (!live.has(id)) {
        errors.push(
          `traceability failed: ${test.path} :: ${test.name} :: ${id}`,
        );
      }
    }
  }

  const baseRef = resolveBaseRef();
  const changed = changedPaths(baseRef);
  const { checked, errors: selectionErrors } = selectFeaturesToCheck(
    features,
    changed,
  );
  errors.push(...selectionErrors);

  const testedIds = new Set(tests.flatMap((t) => t.ids));
  for (const feature of checked) {
    const sourcePath =
      feature.status === "Delivered"
        ? join(ROOT, feature.specPath)
        : join(ROOT, feature.prdPath);
    for (const id of listRequirementIds(sourcePath)) {
      if (!testedIds.has(id)) {
        errors.push(`traceability failed: ${id}`);
      }
    }
  }

  if (errors.length > 0) {
    fail([...new Set(errors)]);
  }
}

function main(): void {
  runTraceability();
}

const entry = process.argv[1] ?? "";
if (entry.endsWith("traceability.ts")) {
  main();
}
