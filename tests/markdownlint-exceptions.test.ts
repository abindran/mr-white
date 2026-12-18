import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

test("[REQ-HRN-004] every disabled markdownlint rule has an exceptions row", () => {
  const config = parseYaml(
    readFileSync(join(process.cwd(), ".markdownlint-cli2.yaml"), "utf8"),
  ) as { config?: Record<string, unknown> };
  const exceptions = readFileSync(
    join(process.cwd(), "markdownlint-exceptions.md"),
    "utf8",
  );
  const disabled = Object.entries(config.config ?? {})
    .filter(([, value]) => value === false)
    .map(([rule]) => rule);
  expect(disabled.length).toBeGreaterThan(0);
  for (const rule of disabled) {
    expect(exceptions).toContain(`| ${rule} |`);
  }
});

test("[REQ-HRN-004] markdownlint exception conflicts are Prettier or Markdown tables", () => {
  const exceptions = readFileSync(
    join(process.cwd(), "markdownlint-exceptions.md"),
    "utf8",
  );
  const rows = exceptions
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^\| MD\d+ \|/u.test(line));
  expect(rows.length).toBeGreaterThan(0);
  for (const row of rows) {
    const conflict = row.split("|")[2]?.trim();
    expect(["Prettier", "Markdown tables"]).toContain(conflict);
  }
});

test("[REQ-HRN-004] eslint sets linterOptions.noInlineConfig to true", () => {
  const source = readFileSync(join(process.cwd(), "eslint.config.ts"), "utf8");
  expect(source).toContain("noInlineConfig: true");
});
