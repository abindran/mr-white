import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

test("[REQ-HRN-007] ensure-export fails when dist/index.html is missing", () => {
  const dir = mkdtempSync(join(tmpdir(), "missing-export-"));
  const result = spawnSync(
    process.execPath,
    [join(process.cwd(), "scripts/ensure-export.ts")],
    {
      cwd: dir,
      encoding: "utf8",
      shell: false,
      env: { ...process.env },
    },
  );
  expect(result.status).not.toBe(0);
  expect(`${result.stdout ?? ""}${result.stderr ?? ""}`).toContain(
    "missing export: dist/index.html",
  );
});

test("[REQ-HRN-018] ensure-export fails for SEO when dist/index.html is missing", () => {
  const dir = mkdtempSync(join(tmpdir(), "missing-seo-export-"));
  writeFileSync(join(dir, "placeholder.txt"), "x", "utf8");
  const result = spawnSync(
    process.execPath,
    [join(process.cwd(), "scripts/ensure-export.ts")],
    {
      cwd: dir,
      encoding: "utf8",
      shell: false,
      env: { ...process.env },
    },
  );
  expect(result.status).not.toBe(0);
  expect(`${result.stdout ?? ""}${result.stderr ?? ""}`).toContain(
    "missing export: dist/index.html",
  );
});
