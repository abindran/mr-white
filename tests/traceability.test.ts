import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  idsFromTestName,
  isImplementationFile,
  listRequirementIds,
  liveIds,
  readFrontMatter,
  selectFeaturesToCheck,
  touchesFeature,
  type Feature,
} from "../scripts/traceability.ts";

function feature(
  name: string,
  status: Feature["status"],
  overrides: Partial<Feature> = {},
): Feature {
  return {
    name,
    status,
    prdPath: `SDD/prd/${name}/prd.md`,
    statusPath: `SDD/specs/${name}/status.md`,
    specPath: `SDD/specs/${name}/spec.md`,
    supersedes: [],
    ...overrides,
  };
}

test("[REQ-HRN-008] idsFromTestName requires brackets around the REQ id", () => {
  expect(idsFromTestName("covers REQ-HRN-001 without brackets")).toEqual([]);
  expect(idsFromTestName("covers [REQ-HRN-001] with brackets")).toEqual([
    "REQ-HRN-001",
  ]);
  expect(idsFromTestName("tagged @REQ-HRN-002")).toEqual(["REQ-HRN-002"]);
});

test("[REQ-HRN-010] isImplementationFile excludes LICENSE md and SDD paths", () => {
  expect(isImplementationFile("src/app/index.tsx")).toBe(true);
  expect(isImplementationFile("LICENSE")).toBe(false);
  expect(isImplementationFile("README.md")).toBe(false);
  expect(isImplementationFile("SDD/prd/001-harness-and-ci/prd.md")).toBe(false);
});

test("[REQ-HRN-010] touchesFeature matches the feature spec directory", () => {
  expect(
    touchesFeature(
      "SDD/specs/001-harness-and-ci/spec.md",
      "001-harness-and-ci",
    ),
  ).toBe(true);
  expect(touchesFeature("SDD/specs/other/spec.md", "001-harness-and-ci")).toBe(
    false,
  );
});

test("[REQ-HRN-010] selectFeaturesToCheck includes touched Approved feature on impl diff", () => {
  const features = [feature("001-harness-and-ci", "Approved")];
  const result = selectFeaturesToCheck(features, [
    "src/app/index.tsx",
    "SDD/specs/001-harness-and-ci/spec.md",
  ]);
  expect(result.errors).toEqual([]);
  expect(result.checked.map((f) => f.name)).toEqual(["001-harness-and-ci"]);
});

test("[REQ-HRN-010] selectFeaturesToCheck fails when impl changes and no not-Delivered feature is touched", () => {
  const features = [feature("001-harness-and-ci", "Approved")];
  const result = selectFeaturesToCheck(features, ["src/app/index.tsx"]);
  expect(result.errors).toContain("traceability failed: 001-harness-and-ci");
});

test("[REQ-HRN-010] selectFeaturesToCheck ignores untouched not-Delivered features when another is touched", () => {
  const features = [
    feature("001-harness-and-ci", "Approved"),
    feature("002-other", "Ready"),
  ];
  const result = selectFeaturesToCheck(features, [
    "src/app/index.tsx",
    "SDD/specs/001-harness-and-ci/plan.md",
  ]);
  expect(result.errors).toEqual([]);
  expect(result.checked.map((f) => f.name)).toEqual(["001-harness-and-ci"]);
});

test("[REQ-HRN-010] selectFeaturesToCheck keeps Delivered features even when another feature is touched", () => {
  const features = [
    feature("000-delivered", "Delivered"),
    feature("001-harness-and-ci", "Approved"),
    feature("002-other", "Ready"),
  ];
  const result = selectFeaturesToCheck(features, [
    "package.json",
    "SDD/specs/001-harness-and-ci/spec.md",
  ]);
  expect(result.checked.map((f) => f.name).sort()).toEqual([
    "000-delivered",
    "001-harness-and-ci",
  ]);
});

test("[REQ-HRN-010] docs-only diffs check only Delivered features", () => {
  const features = [
    feature("000-delivered", "Delivered"),
    feature("001-harness-and-ci", "Approved"),
  ];
  const result = selectFeaturesToCheck(features, [
    "LICENSE",
    "README.md",
    "SDD/prd/001-harness-and-ci/prd.md",
  ]);
  expect(result.errors).toEqual([]);
  expect(result.checked.map((f) => f.name)).toEqual(["000-delivered"]);
});

test("[REQ-HRN-009] liveIds uses PRD while not Delivered and drops superseded Delivered specs", () => {
  const root = mkdtempSync(join(tmpdir(), "trace-live-"));
  mkdirSync(join(root, "SDD/prd/alpha"), { recursive: true });
  mkdirSync(join(root, "SDD/specs/alpha"), { recursive: true });
  mkdirSync(join(root, "SDD/prd/beta"), { recursive: true });
  mkdirSync(join(root, "SDD/specs/beta"), { recursive: true });
  writeFileSync(
    join(root, "SDD/prd/alpha/prd.md"),
    [
      "---",
      "status: Delivered",
      "---",
      "",
      "## Requirements",
      "",
      "### `REQ-OLD-001`. Old",
      "",
    ].join("\n"),
  );
  writeFileSync(
    join(root, "SDD/specs/alpha/spec.md"),
    [
      "---",
      "status: Approved",
      "---",
      "",
      "## Requirements",
      "",
      "### `REQ-OLD-001`. Old",
      "",
    ].join("\n"),
  );
  writeFileSync(
    join(root, "SDD/prd/beta/prd.md"),
    [
      "---",
      "status: Delivered",
      "supersedes:",
      "  - SDD/prd/alpha/prd.md",
      "---",
      "",
      "## Requirements",
      "",
      "### `REQ-NEW-001`. New",
      "",
    ].join("\n"),
  );
  writeFileSync(
    join(root, "SDD/specs/beta/spec.md"),
    [
      "---",
      "status: Approved",
      "---",
      "",
      "## Requirements",
      "",
      "### `REQ-NEW-001`. New",
      "",
    ].join("\n"),
  );
  const ids = liveIds(
    [
      feature("alpha", "Delivered"),
      feature("beta", "Delivered", {
        supersedes: ["SDD/prd/alpha/prd.md"],
      }),
    ],
    root,
  );
  expect(ids.has("REQ-NEW-001")).toBe(true);
  expect(ids.has("REQ-OLD-001")).toBe(false);
});

test("[REQ-HRN-009] liveIds for Approved features come from the PRD", () => {
  const root = mkdtempSync(join(tmpdir(), "trace-approved-"));
  mkdirSync(join(root, "SDD/prd/gamma"), { recursive: true });
  mkdirSync(join(root, "SDD/specs/gamma"), { recursive: true });
  writeFileSync(
    join(root, "SDD/prd/gamma/prd.md"),
    [
      "---",
      "status: Approved",
      "---",
      "",
      "## Requirements",
      "",
      "### `REQ-GAM-001`. From PRD",
      "",
    ].join("\n"),
  );
  writeFileSync(
    join(root, "SDD/specs/gamma/spec.md"),
    [
      "---",
      "status: Ready",
      "---",
      "",
      "## Requirements",
      "",
      "### `REQ-GAM-999`. From spec",
      "",
    ].join("\n"),
  );
  const ids = liveIds([feature("gamma", "Approved")], root);
  expect(ids.has("REQ-GAM-001")).toBe(true);
  expect(ids.has("REQ-GAM-999")).toBe(false);
});

test("[REQ-HRN-011] readFrontMatter and listRequirementIds parse status and headings", () => {
  const root = mkdtempSync(join(tmpdir(), "trace-files-"));
  const path = join(root, "doc.md");
  writeFileSync(
    path,
    [
      "---",
      "status: Approved",
      "---",
      "",
      "## Requirements",
      "",
      "### `REQ-HRN-011`. Required files",
      "",
      "Mention REQ-HRN-999 outside a heading.",
      "",
      "## Out of scope",
      "",
      "### `REQ-HRN-000`. Not listed",
      "",
    ].join("\n"),
  );
  expect(readFrontMatter(path)).toEqual({ status: "Approved" });
  expect(listRequirementIds(path)).toEqual(["REQ-HRN-011"]);
});
