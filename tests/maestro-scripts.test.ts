import { readFileSync } from "node:fs";
import { join } from "node:path";

test("[REQ-NPV-006] maestro scripts exist and stay out of check", () => {
  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8"),
  ) as { scripts?: Record<string, string> };
  const android = manifest.scripts?.["maestro:android"] ?? "";
  const ios = manifest.scripts?.["maestro:ios"] ?? "";
  const check = manifest.scripts?.["check"] ?? "";
  expect(android).toContain("maestro");
  expect(android).toContain("automation/maestro");
  expect(ios).toContain("maestro");
  expect(ios).toContain("automation/maestro");
  expect(check).not.toContain("maestro");
  expect(check).not.toContain("maestro:android");
  expect(check).not.toContain("maestro:ios");
  expect(check).not.toContain("expo prebuild");
  expect(check).not.toContain("xcodebuild");
});
