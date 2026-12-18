import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

import { runHostBuild } from "../scripts/host-build.ts";

test("[REQ-HRN-015] host-build script contains pin texts and required commands", () => {
  const source = readFileSync(
    join(process.cwd(), "scripts/host-build.ts"),
    "utf8",
  );
  const nodePin = readFileSync(
    join(process.cwd(), ".node-version"),
    "utf8",
  ).trim();
  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8"),
  ) as { packageManager: string };
  expect(source).toContain(nodePin);
  expect(source).toContain(manifest.packageManager);
  expect(source).toContain("pnpm install --frozen-lockfile");
  expect(source).toContain("pnpm export:web");
});

test("[REQ-HRN-015] workflow does not run host-build", () => {
  const text = readFileSync(
    join(process.cwd(), ".github/workflows/ci.yml"),
    "utf8",
  );
  expect(text).not.toContain("host-build");
  expect(text).not.toContain("scripts/host-build.ts");
  const workflow = parseYaml(text) as {
    jobs?: Record<string, { steps?: { run?: string }[] }>;
  };
  const runs = Object.values(workflow.jobs ?? {})
    .flatMap((job) => job.steps ?? [])
    .map((step) => step.run ?? "");
  expect(runs.some((run) => run.includes("host-build"))).toBe(false);
  expect(runs).toContain("pnpm export:web");
});

test("[REQ-HRN-015] runtime mismatch fails without install", () => {
  const root = mkdtempSync(join(tmpdir(), "host-build-"));
  writeFileSync(join(root, ".node-version"), "22.23.5\n");
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify({
      name: "fixture",
      private: true,
      packageManager: "pnpm@12.26.0",
    }),
  );
  expect(() => {
    runHostBuild(root, "v20.0.0", "12.26.0");
  }).toThrow(/runtime/u);
});
