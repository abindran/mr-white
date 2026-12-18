import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as fc from "fast-check";

test("[REQ-HRN-006] fast-check is present in package.json", () => {
  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8"),
  ) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const version =
    manifest.dependencies?.["fast-check"] ??
    manifest.devDependencies?.["fast-check"];
  expect(version).toBeDefined();
  expect(version).toMatch(/^[0-9]+\.[0-9]+\.[0-9]+$/u);
});

test("[REQ-HRN-006] fast-check is importable", () => {
  expect(typeof fc.integer).toBe("function");
  expect(fc.sample(fc.constant(1), 1)).toEqual([1]);
});
