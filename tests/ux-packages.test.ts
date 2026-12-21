import { readFileSync } from "node:fs";
import { join } from "node:path";

test("[REQ-UX-021] direct dependencies stay approved tech-stack pins", () => {
  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8"),
  ) as {
    dependencies: Record<string, string>;
  };
  const techStack = readFileSync(
    join(process.cwd(), "SDD/project/tech-stack.md"),
    "utf8",
  );
  for (const version of Object.values(manifest.dependencies)) {
    expect(techStack).toContain(version);
    expect(version.includes("^") || version.includes("~")).toBe(false);
  }
  expect(manifest.dependencies["react-native-safe-area-context"]).toBe(
    "5.11.1",
  );
  expect(techStack).toContain("react-native-safe-area-context 5.11.1");
});
