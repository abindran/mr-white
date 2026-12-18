import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

test("[REQ-HRN-002] frozen install fails on range edit and leaves node_modules unchanged", () => {
  const root = mkdtempSync(join(tmpdir(), "frozen-install-"));
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify(
      {
        name: "frozen-fixture",
        version: "0.0.0",
        private: true,
        packageManager: "pnpm@12.26.0",
        dependencies: {
          "is-number": "7.0.0",
        },
      },
      null,
      2,
    ),
  );
  writeFileSync(join(root, ".npmrc"), "ignore-workspace-root-check=true\n");
  const first = spawnSync("pnpm", ["install"], {
    cwd: root,
    encoding: "utf8",
    shell: false,
    env: { ...process.env },
  });
  expect(first.status).toBe(0);
  expect(existsSync(join(root, "pnpm-lock.yaml"))).toBe(true);
  expect(existsSync(join(root, "node_modules/is-number"))).toBe(true);

  const beforeLock = readFileSync(join(root, "pnpm-lock.yaml"), "utf8");
  const marker = join(root, "node_modules/is-number/.frozen-marker");
  writeFileSync(marker, "unchanged\n");
  const beforePackage = readdirSync(
    join(root, "node_modules/is-number"),
  ).sort();

  const manifest = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"),
  ) as { dependencies: Record<string, string> };
  manifest.dependencies["is-number"] = "^7.0.0";
  writeFileSync(join(root, "package.json"), JSON.stringify(manifest, null, 2));

  const frozen = spawnSync("pnpm", ["install", "--frozen-lockfile"], {
    cwd: root,
    encoding: "utf8",
    shell: false,
    env: { ...process.env },
  });
  expect(frozen.status).not.toBe(0);
  expect(readFileSync(join(root, "pnpm-lock.yaml"), "utf8")).toBe(beforeLock);
  expect(existsSync(marker)).toBe(true);
  expect(readFileSync(marker, "utf8")).toBe("unchanged\n");
  expect(readdirSync(join(root, "node_modules/is-number")).sort()).toEqual(
    beforePackage,
  );
});

test("[REQ-HRN-002] repository lockfile exists for the committed manifest", () => {
  expect(existsSync(join(process.cwd(), "pnpm-lock.yaml"))).toBe(true);
  mkdirSync(join(tmpdir(), "noop"), { recursive: true });
  expect(() => {
    cpSync(
      join(process.cwd(), "package.json"),
      join(tmpdir(), "noop", "package.json"),
    );
  }).not.toThrow();
});
