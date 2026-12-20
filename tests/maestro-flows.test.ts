import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parse as parseYaml } from "yaml";

const ROOT = process.cwd();
const MAESTRO_DIR = join(ROOT, "automation/maestro");
const SMOKE_PATH = join(MAESTRO_DIR, "smoke.yaml");

function listMaestroFlowFiles(dir: string = MAESTRO_DIR): string[] {
  if (!existsSync(dir)) {
    return [];
  }
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...listMaestroFlowFiles(full));
      continue;
    }
    if (entry.endsWith(".yaml") || entry.endsWith(".yml")) {
      out.push(full);
    }
  }
  return out;
}

function yamlContainsIdKey(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some((item) => yamlContainsIdKey(item));
  }
  if (value === null || typeof value !== "object") {
    return false;
  }
  for (const [key, nested] of Object.entries(value)) {
    if (key === "id") {
      return true;
    }
    if (yamlContainsIdKey(nested)) {
      return true;
    }
  }
  return false;
}

function yamlWhenHasPlatformFork(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some((item) => yamlWhenHasPlatformFork(item));
  }
  if (value === null || typeof value !== "object") {
    return false;
  }
  const record = value as Record<string, unknown>;
  if (Object.hasOwn(record, "when")) {
    const whenValue = record["when"];
    if (
      whenValue !== null &&
      typeof whenValue === "object" &&
      !Array.isArray(whenValue)
    ) {
      for (const key of Object.keys(whenValue)) {
        if (key === "platform" || key === "android" || key === "ios") {
          return true;
        }
      }
    }
  }
  return Object.values(record).some((nested) =>
    yamlWhenHasPlatformFork(nested),
  );
}

function hasPlatformFork(path: string, text: string): boolean {
  const rel = relative(ROOT, path).split(sep).join("/");
  if (rel.includes("/android/") || rel.includes("/ios/")) {
    return true;
  }
  if (text.includes("platform:")) {
    return true;
  }
  if (text.includes("runOnAndroid") || text.includes("runOnIos")) {
    return true;
  }
  if (text.includes("maestro.platform")) {
    return true;
  }
  const docs = text
    .split(/^---$/mu)
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .map((part) => parseYaml(part) as unknown);
  return docs.some((doc) => yamlWhenHasPlatformFork(doc));
}

test("[REQ-NPV-001] Maestro flows match app id and home strings", () => {
  expect(existsSync(MAESTRO_DIR)).toBe(true);
  expect(existsSync(SMOKE_PATH)).toBe(true);
  const smoke = readFileSync(SMOKE_PATH, "utf8");
  expect(smoke).toContain("Mr. White");
  expect(smoke).toContain("Start setup");
  const flows = listMaestroFlowFiles();
  expect(flows.length).toBeGreaterThan(0);
  const launchFlows = flows.filter((flowPath) =>
    readFileSync(flowPath, "utf8").includes("launchApp"),
  );
  expect(launchFlows.length).toBeGreaterThan(0);
  for (const flowPath of launchFlows) {
    expect(readFileSync(flowPath, "utf8")).toContain("appId: org.uyil.mrwhite");
  }
  for (const flowPath of flows) {
    const text = readFileSync(flowPath, "utf8");
    expect(text).not.toContain("testID");
    const docs = text
      .split(/^---$/mu)
      .map((part) => part.trim())
      .filter((part) => part.length > 0)
      .map((part) => parseYaml(part) as unknown);
    expect(docs.some((doc) => yamlContainsIdKey(doc))).toBe(false);
  }
  const appConfig = readFileSync(join(ROOT, "app.config.ts"), "utf8");
  expect(appConfig).toContain('package: "org.uyil.mrwhite"');
  expect(appConfig).toContain('bundleIdentifier: "org.uyil.mrwhite"');
});

test("[REQ-NPV-002] smoke flow has ordered screenshots and setup values", () => {
  const smoke = readFileSync(SMOKE_PATH, "utf8");
  const required = [
    "org.uyil.mrwhite",
    "Mr. White",
    "Start setup",
    "How to play",
    "Back to Mr. White",
    "Setup",
    "Player count",
    "Player names",
    "Ada, Bea, Cal",
    "Civilian count",
    "Undercover count",
    "Mr White count",
    "Start session",
    "Pass the device",
    "is ready",
    "Your secret",
    "Hide secret",
    "Clue round",
    "Speaking order",
    "Current speaker",
    "takeScreenshot",
    "01-home",
    "02-rules",
    "03-setup",
    "04-handoff",
    "05-reveal",
    "06-clue-round",
  ];
  for (const piece of required) {
    expect(smoke).toContain(piece);
  }
  expect(smoke).toContain('".*is ready"');
  expect(smoke).toContain('"Clue round.*"');
  expect(smoke).toContain('"Current speaker.*"');
  const shots = [
    "01-home",
    "02-rules",
    "03-setup",
    "04-handoff",
    "05-reveal",
    "06-clue-round",
  ];
  let cursor = 0;
  for (const name of shots) {
    const index = smoke.indexOf(name, cursor);
    expect(index).toBeGreaterThanOrEqual(0);
    cursor = index + name.length;
  }
  const afterPlayerCount = smoke.slice(smoke.indexOf("Player count"));
  const values = ["3", "Ada, Bea, Cal", "2", "0", "1"];
  let valueCursor = 0;
  for (const value of values) {
    const index = afterPlayerCount.indexOf(value, valueCursor);
    expect(index).toBeGreaterThanOrEqual(0);
    valueCursor = index + value.length;
  }
});

test("[REQ-NPV-003] Maestro flows have no platform forks", () => {
  const forks = listMaestroFlowFiles().map((flowPath) => ({
    path: relative(ROOT, flowPath),
    forked: hasPlatformFork(flowPath, readFileSync(flowPath, "utf8")),
  }));
  expect(forks.every((entry) => !entry.forked)).toBe(true);
});
