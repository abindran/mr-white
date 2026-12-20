import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

type WorkflowStep = {
  name?: string;
  run?: string;
  uses?: string;
  if?: string;
};

type WorkflowJob = {
  name?: string;
  "runs-on"?: string;
  if?: string;
  steps?: WorkflowStep[];
};

type WorkflowFile = {
  on?: Record<string, unknown>;
  jobs?: Record<string, WorkflowJob>;
};

const ROOT = process.cwd();
const NATIVE_PATH = join(ROOT, ".github/workflows/native-preview.yml");
const CI_PATH = join(ROOT, ".github/workflows/ci.yml");
const LABEL_GATE =
  "github.event_name == 'workflow_dispatch' || (github.event_name == 'pull_request' && contains(github.event.pull_request.labels.*.name, 'native-preview'))";
const SECRET = /secrets\.[A-Za-z0-9_]+|github\.token/gu;
const USES_SHA = /@[a-f0-9]{40}$/u;
const BOOT_STEP = /simctl boot(?:$|[^s])/u;
const HARDCODE_BOOT = /simctl boot[^\n]*(?:iPhone|iPad)/u;

function loadWorkflow(filePath: string): WorkflowFile {
  return parseYaml(readFileSync(filePath, "utf8")) as WorkflowFile;
}

function unwrapIf(value: string | undefined): string {
  if (value === undefined) {
    return "";
  }
  const trimmed = value.trim();
  if (trimmed.startsWith("${{") && trimmed.endsWith("}}")) {
    return trimmed.slice(3, -2).trim();
  }
  return trimmed;
}

function isLabelGated(job: WorkflowJob): boolean {
  return unwrapIf(job.if) === LABEL_GATE;
}

test("[REQ-NPV-004] native-preview workflow is opt-in and label-gated", () => {
  const nativeText = readFileSync(NATIVE_PATH, "utf8");
  const native = loadWorkflow(NATIVE_PATH);
  const ci = loadWorkflow(CI_PATH);
  const ciText = readFileSync(CI_PATH, "utf8");
  expect(native.on).toHaveProperty("workflow_dispatch");
  const pullRequest = native.on?.["pull_request"] as
    { types?: string[] } | undefined;
  for (const type of ["opened", "synchronize", "reopened", "labeled"]) {
    expect(pullRequest?.types).toContain(type);
  }
  const jobs = Object.values(native.jobs ?? {});
  expect(jobs.length).toBeGreaterThan(0);
  expect(jobs.every((job) => isLabelGated(job))).toBe(true);
  expect(ci.jobs).toBeDefined();
  const ciLower = ciText.toLowerCase();
  expect(ciLower).not.toContain("maestro");
  expect(ciLower).not.toContain("expo prebuild");
  expect(ciLower).not.toContain("xcodebuild");
  expect(ciLower).not.toContain("simctl boot");
  const runs = jobs.flatMap((job) =>
    (job.steps ?? [])
      .map((step) => step.run)
      .filter((run): run is string => typeof run === "string"),
  );
  expect(runs.some((run) => run.includes("eas build"))).toBe(false);
  expect(runs.some((run) => run.includes("pnpm build:android"))).toBe(false);
  expect(runs.some((run) => run.includes("pnpm build:ios"))).toBe(false);
  const matches = nativeText.match(SECRET) ?? [];
  for (const match of matches) {
    expect(["secrets.GITHUB_TOKEN", "github.token"]).toContain(match);
  }
});

test("[REQ-NPV-005] iOS job steps, pins, and Simulator boot", () => {
  const native = loadWorkflow(NATIVE_PATH);
  const iosJob = Object.values(native.jobs ?? {}).find(
    (job) => job["runs-on"] === "macos-latest",
  );
  expect(iosJob).toBeDefined();
  const steps = iosJob?.steps ?? [];
  expect(steps.length).toBeGreaterThan(0);
  for (const step of steps) {
    expect(typeof step.name).toBe("string");
    expect((step.name ?? "").length).toBeGreaterThan(0);
  }
  const usesSteps = steps.filter((step) => step.uses !== undefined);
  expect(usesSteps.length).toBeGreaterThan(0);
  for (const step of usesSteps) {
    expect(step.uses ?? "").toMatch(USES_SHA);
  }
  const blobs = steps.map(
    (step) => `${step.name ?? ""}\n${step.uses ?? ""}\n${step.run ?? ""}`,
  );
  const joined = blobs.join("\n");
  const required = [
    "actions/checkout",
    "pnpm/action-setup",
    "actions/setup-node",
    "pnpm install --frozen-lockfile",
    "expo prebuild --platform ios --non-interactive",
    "xcodebuild",
    "simctl list",
    "simctl boot",
    "simctl install",
    "Install Maestro CLI",
    "automation/maestro",
    "actions/upload-artifact",
  ];
  let cursor = 0;
  for (const piece of required) {
    const index = joined.indexOf(piece, cursor);
    expect(index).toBeGreaterThanOrEqual(0);
    cursor = index + piece.length;
  }
  expect(joined).toContain(
    "actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9",
  );
  expect(joined).toContain("MAESTRO_VERSION=2.14.0");
  expect(joined).toContain("maestro.zip");
  const bootSteps = steps.filter((step) => BOOT_STEP.test(step.run ?? ""));
  expect(bootSteps.length).toBeGreaterThan(0);
  expect(bootSteps.every((step) => !HARDCODE_BOOT.test(step.run ?? ""))).toBe(
    true,
  );
});
