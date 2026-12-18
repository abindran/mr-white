import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

test("[REQ-HRN-005] lefthook.yml exists at the repository root", () => {
  expect(existsSync(join(process.cwd(), "lefthook.yml"))).toBe(true);
});

test("[REQ-HRN-005] package.json prepare installs the hook tool", () => {
  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8"),
  ) as { scripts?: { prepare?: string } };
  expect(manifest.scripts?.prepare).toMatch(/lefthook/u);
});

test("[REQ-HRN-005] README documents --no-verify and LEFTHOOK=0 skip paths", () => {
  const readme = readFileSync(join(process.cwd(), "README.md"), "utf8");
  expect(readme).toContain("git commit --no-verify");
  expect(readme).toContain("LEFTHOOK=0");
  expect(readme).toContain("CI still runs");
  expect(readme).toContain("lint and the format check");
});
