import { readFileSync } from "node:fs";
import { join } from "node:path";

test("[REQ-HRN-012] docs/api is gitignored", () => {
  const gitignore = readFileSync(join(process.cwd(), ".gitignore"), "utf8");
  expect(gitignore.split("\n").map((line) => line.trim())).toContain(
    "docs/api/",
  );
});

test("[REQ-HRN-012] typedoc treats warnings as errors", () => {
  const config = JSON.parse(
    readFileSync(join(process.cwd(), "typedoc.json"), "utf8"),
  ) as { treatWarningsAsErrors?: boolean; out?: string };
  expect(config.treatWarningsAsErrors).toBe(true);
  expect(config.out).toBe("docs/api");
});
