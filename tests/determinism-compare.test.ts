import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { compareExports } from "../scripts/determinism.ts";

test("[REQ-HRN-014] compareExports names differing files", () => {
  const left = mkdtempSync(join(tmpdir(), "determinism-left-"));
  const right = mkdtempSync(join(tmpdir(), "determinism-right-"));
  writeFileSync(join(left, "index.html"), "<html>one</html>\n");
  writeFileSync(join(right, "index.html"), "<html>two</html>\n");
  writeFileSync(join(left, "robots.txt"), "User-agent: *\n");
  writeFileSync(join(right, "robots.txt"), "User-agent: *\n");
  writeFileSync(join(left, "only-left.txt"), "left\n");
  mkdirSync(join(right, "nested"), { recursive: true });
  writeFileSync(join(right, "nested/only-right.txt"), "right\n");
  const diffs = compareExports(left, right);
  expect(diffs).toEqual(
    expect.arrayContaining([
      "index.html",
      "only-left.txt",
      "nested/only-right.txt",
    ]),
  );
  expect(diffs).not.toContain("robots.txt");
});
