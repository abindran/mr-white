import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  loadCasesFromDirectory,
  resolveExtendsChains,
  scanForHooks,
} from "../automation/runner/load-cases.ts";
import { caseSchema, findForbiddenKey } from "../automation/schema/case.ts";
import type { Case } from "../automation/schema/case.ts";

function validCase(overrides: Partial<Case> = {}): Case {
  return {
    id: "REQ-HRN-019",
    name: "fixture case",
    page: "shell",
    steps: [{ name: "open", data: { path: "/" } }],
    checks: [{ name: "heading", expected: { name: "Mr. White" } }],
    ...overrides,
  };
}

test("[REQ-HRN-019] schema fails an unknown top-level key", () => {
  const result = caseSchema.safeParse({
    ...validCase(),
    selector: "#x",
  });
  expect(result.success).toBe(false);
});

test("[REQ-HRN-019] schema fails unknown keys inside open data", () => {
  const result = caseSchema.safeParse({
    ...validCase(),
    steps: [{ name: "open", data: { path: "/", extra: "nope" } }],
  });
  expect(result.success).toBe(false);
});

test("[REQ-HRN-019] schema fails open step without data", () => {
  const result = caseSchema.safeParse({
    ...validCase(),
    steps: [{ name: "open" }],
  });
  expect(result.success).toBe(false);
});

test("[REQ-HRN-019] schema fails heading check without expected", () => {
  const result = caseSchema.safeParse({
    ...validCase(),
    checks: [{ name: "heading" }],
  });
  expect(result.success).toBe(false);
});

test("[REQ-HRN-019] findForbiddenKey names selector code hook script and eval", () => {
  expect(findForbiddenKey({ code: "1" })).toBe("code");
  expect(findForbiddenKey({ nested: { selector: "a" } })).toBe("selector");
  expect(findForbiddenKey({ hook: true })).toBe("hook");
  expect(findForbiddenKey({ script: "x" })).toBe("script");
  expect(findForbiddenKey({ eval: "1+1" })).toBe("eval");
  expect(findForbiddenKey(validCase())).toBeNull();
});

test("[REQ-HRN-019] loadCasesFromDirectory fails unknown step names", () => {
  const dir = mkdtempSync(join(tmpdir(), "cases-step-"));
  writeFileSync(
    join(dir, "bad-step.yaml"),
    [
      "id: REQ-HRN-019",
      "name: unknown step case",
      "page: shell",
      "steps:",
      "  - name: teleport",
      "    data:",
      "      path: /",
      "checks:",
      "  - name: heading",
      "    expected:",
      "      name: Mr. White",
      "",
    ].join("\n"),
  );
  expect(() => {
    loadCasesFromDirectory(dir, []);
  }).toThrow(/unknown step teleport/u);
});

test("[REQ-HRN-019] loadCasesFromDirectory fails unknown check names", () => {
  const dir = mkdtempSync(join(tmpdir(), "cases-check-"));
  writeFileSync(
    join(dir, "bad-check.yaml"),
    [
      "id: REQ-HRN-019",
      "name: unknown check case",
      "page: shell",
      "steps:",
      "  - name: open",
      "    data:",
      "      path: /",
      "checks:",
      "  - name: teleport",
      "    expected:",
      "      name: Mr. White",
      "",
    ].join("\n"),
  );
  expect(() => {
    loadCasesFromDirectory(dir, []);
  }).toThrow(/unknown check teleport/u);
});

test("[REQ-HRN-019] loadCasesFromDirectory fails duplicate case names naming both paths", () => {
  const dir = mkdtempSync(join(tmpdir(), "cases-dup-"));
  const body = [
    "id: REQ-HRN-019",
    "name: same name",
    "page: shell",
    "steps:",
    "  - name: open",
    "    data:",
    "      path: /",
    "checks:",
    "  - name: heading",
    "    expected:",
    "      name: Mr. White",
    "",
  ].join("\n");
  writeFileSync(join(dir, "a.yaml"), body);
  writeFileSync(join(dir, "b.yaml"), body);
  expect(() => {
    loadCasesFromDirectory(dir, []);
  }).toThrow(/duplicate case name same name/u);
});

test("[REQ-HRN-019] resolveExtendsChains fails a cycle naming the lexicographically smallest case", () => {
  expect(() => {
    resolveExtendsChains([
      {
        path: "a.yaml",
        case: validCase({ name: "beta", extends: "alpha" }),
      },
      {
        path: "b.yaml",
        case: validCase({ name: "alpha", extends: "beta" }),
      },
    ]);
  }).toThrow(/case alpha has an extends cycle/u);
});

test("[REQ-HRN-019] resolveExtendsChains fails a missing extends target", () => {
  expect(() => {
    resolveExtendsChains([
      {
        path: "a.yaml",
        case: validCase({ name: "child", extends: "missing-parent" }),
      },
    ]);
  }).toThrow(/extends a missing case/u);
});

test("[REQ-HRN-019] custom-code hook scan fails load via hook directories", () => {
  const casesDir = mkdtempSync(join(tmpdir(), "cases-hook-"));
  const hookDir = mkdtempSync(join(tmpdir(), "hook-scan-"));
  writeFileSync(
    join(casesDir, "ok.yaml"),
    [
      "id: REQ-HRN-019",
      "name: hook scan case",
      "page: shell",
      "steps:",
      "  - name: open",
      "    data:",
      "      path: /",
      "checks:",
      "  - name: heading",
      "    expected:",
      "      name: Mr. White",
      "",
    ].join("\n"),
  );
  writeFileSync(join(hookDir, "bad.ts"), 'const x = eval("1");\n');
  expect(scanForHooks(hookDir)).toBe(true);
  expect(() => {
    loadCasesFromDirectory(casesDir, [hookDir]);
  }).toThrow(/custom-code hook/u);
});

test("[REQ-HRN-019] automation components directory contains .gitkeep", () => {
  expect(
    existsSync(join(process.cwd(), "automation/components/.gitkeep")),
  ).toBe(true);
  mkdirSync(join(process.cwd(), "automation/components"), { recursive: true });
});

test("[REQ-HRN-019] resolveExtendsChains is deterministic for the same input", () => {
  const input = [
    {
      path: "parent.yaml",
      case: validCase({
        name: "parent",
        tags: ["b", "a"],
        steps: [{ name: "open", data: { path: "/" } }],
        checks: [{ name: "heading", expected: { name: "Mr. White" } }],
      }),
    },
    {
      path: "child.yaml",
      case: validCase({
        name: "child",
        extends: "parent",
        tags: ["c"],
        steps: [],
        checks: [{ name: "title", expected: { text: "Mr. White" } }],
      }),
    },
  ];
  expect(resolveExtendsChains(input)).toEqual(resolveExtendsChains(input));
});
