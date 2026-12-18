import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

import { computeRouteList } from "./routes.ts";
import { buildSitemapXml } from "./sitemap.ts";

const ROOT = process.cwd();
const DIST = join(ROOT, "dist");

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

/**
 * Exports the static website to `dist/` and writes sitemap and robots.
 * @param root - Repository root.
 * @returns void
 */
export function exportWeb(root: string): void {
  const dist = join(root, "dist");
  if (existsSync(dist)) {
    rmSync(dist, { recursive: true, force: true });
  }
  mkdirSync(dist, { recursive: true });
  const result = spawnSync(
    "pnpm",
    ["exec", "expo", "export", "--platform", "web", "--output-dir", "dist"],
    { cwd: root, encoding: "utf8", shell: false, stdio: "inherit" },
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
  const routes = computeRouteList(join(root, "src/app"));
  writeFileSync(join(dist, "sitemap.xml"), buildSitemapXml(routes), "utf8");
  const robotsSource = join(root, "public/robots.txt");
  if (!existsSync(robotsSource)) {
    fail("export:web failed: public/robots.txt");
  }
  cpSync(robotsSource, join(dist, "robots.txt"));
  for (const required of ["index.html", "sitemap.xml", "robots.txt"]) {
    const path = join(dist, required);
    if (!existsSync(path)) {
      fail(`export:web failed: dist/${required}`);
    }
  }
}

function main(): void {
  exportWeb(ROOT);
}

const entry = process.argv[1] ?? "";
if (entry.endsWith("export-web.ts")) {
  main();
}
