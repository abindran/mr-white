import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

type WorkflowStep = {
  name?: string;
  run?: string;
  uses?: string;
  "continue-on-error"?: boolean;
};

type WorkflowJob = {
  name?: string;
  "continue-on-error"?: boolean;
  steps?: WorkflowStep[];
};

type WorkflowFile = {
  name?: string;
  jobs?: Record<string, WorkflowJob>;
};

const REQUIRED_RUNS = [
  "pnpm install --frozen-lockfile",
  "pnpm install:check",
  "pnpm lint",
  "pnpm format:check",
  "pnpm typecheck",
  "pnpm test",
  "pnpm export:web",
  "pnpm determinism",
  "pnpm test:e2e",
  "pnpm test:seo",
  "pnpm traceability",
  "pnpm docs",
];

const ALLOWED_ACTIONS = new Set([
  "actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1",
  "actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce",
  "pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115",
]);

const IGNORE_FAILURE =
  /\|\|\s*(true|:|exit\s+0)\b|;\s*exit\s+0\b/u;
const DEPLOY =
  /wrangler|cloudflare|eas[\s-]build|eas[\s-]submit|fastlane/iu;
const SECRET = /secrets\.[A-Za-z0-9_]+|github\.token/gu;
const SHA = /^[a-f0-9]{40}$/u;

function loadWorkflow(): WorkflowFile {
  const text = readFileSync(
    join(process.cwd(), ".github/workflows/ci.yml"),
    "utf8",
  );
  return parseYaml(text) as WorkflowFile;
}

function allSteps(workflow: WorkflowFile): WorkflowStep[] {
  return Object.values(workflow.jobs ?? {}).flatMap((job) => job.steps ?? []);
}

test("[REQ-HRN-013] workflow contains every required check step", () => {
  const steps = allSteps(loadWorkflow());
  const runs = steps
    .map((step) => step.run)
    .filter((run): run is string => typeof run === "string");
  for (const required of REQUIRED_RUNS) {
    expect(runs).toContain(required);
  }
});

test("[REQ-HRN-013] workflow has no continue-on-error and no ignored failures", () => {
  const workflow = loadWorkflow();
  for (const [jobId, job] of Object.entries(workflow.jobs ?? {})) {
    expect(job["continue-on-error"]).not.toBe(true);
    for (const step of job.steps ?? []) {
      expect({ jobId, name: step.name, value: step["continue-on-error"] })
        .toEqual(expect.objectContaining({ value: undefined }));
      if (typeof step.run === "string") {
        expect(IGNORE_FAILURE.test(step.run)).toBe(false);
      }
    }
  }
});

test("[REQ-HRN-013] workflow has no deploy step", () => {
  for (const step of allSteps(loadWorkflow())) {
    const haystack = `${step.run ?? ""} ${step.uses ?? ""}`;
    expect(DEPLOY.test(haystack)).toBe(false);
  }
});

test("[REQ-HRN-013] workflow references only the built-in GitHub token secrets", () => {
  const text = readFileSync(
    join(process.cwd(), ".github/workflows/ci.yml"),
    "utf8",
  );
  const matches = text.match(SECRET) ?? [];
  for (const match of matches) {
    expect(["secrets.GITHUB_TOKEN", "github.token"]).toContain(match);
  }
});

test("[REQ-HRN-013] workflow actions are SHA-pinned allowed actions", () => {
  for (const step of allSteps(loadWorkflow())) {
    if (step.uses === undefined) {
      continue;
    }
    expect(ALLOWED_ACTIONS.has(step.uses)).toBe(true);
    const sha = step.uses.split("@")[1] ?? "";
    expect(SHA.test(sha)).toBe(true);
  }
});

test("[REQ-HRN-017] README documents every CI check command", () => {
  const readme = readFileSync(join(process.cwd(), "README.md"), "utf8");
  for (const command of REQUIRED_RUNS) {
    expect(readme).toContain(command);
  }
});

test("[REQ-HRN-013] every workflow step has a non-empty name", () => {
  for (const step of allSteps(loadWorkflow())) {
    expect(typeof step.name).toBe("string");
    expect((step.name ?? "").length).toBeGreaterThan(0);
  }
});

test("[REQ-HRN-007] workflow runs end-to-end tests and not native builds", () => {
  const runs = allSteps(loadWorkflow())
    .map((step) => step.run)
    .filter((run): run is string => typeof run === "string");
  expect(runs).toContain("pnpm test:e2e");
  expect(runs.some((run) => run.includes("build:android"))).toBe(false);
  expect(runs.some((run) => run.includes("build:ios"))).toBe(false);
});
