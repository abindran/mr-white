import { readFileSync } from "node:fs";
import { join } from "node:path";

test("[REQ-NPV-007] Maestro README documents local and CI usage", () => {
  const readme = readFileSync(
    join(process.cwd(), "automation/maestro/README.md"),
    "utf8",
  );
  expect(readme).toContain("pnpm maestro:android");
  expect(readme).toContain("pnpm maestro:ios");
  expect(readme).toContain(".github/workflows/native-preview.yml");
  expect(readme).toContain("native-preview");
  expect(readme).toContain("gh run download");
});
