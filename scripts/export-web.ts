import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

import {
  buildHomeHeadHtml,
  buildRulesHeadHtml,
} from "../src/seo/head-tags.ts";
import { normalizeExport } from "./normalize-export.ts";
import { computeRouteList } from "./routes.ts";
import { buildSitemapXml } from "./sitemap.ts";

const ROOT = process.cwd();

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

/**
 * Injects SEO head tags into a static HTML file when Expo Head did not.
 * @param html - Exported HTML document.
 * @param headHtml - Head tag markup to insert before `</head>`.
 * @returns Updated HTML.
 */
export function injectHeadTags(html: string, headHtml: string): string {
  if (
    html.includes('rel="canonical"') ||
    html.includes("application/ld+json")
  ) {
    return html;
  }
  const closing = "</head>";
  const index = html.indexOf(closing);
  if (index === -1) {
    fail("export:web failed: dist/index.html missing </head>");
  }
  return `${html.slice(0, index)}${headHtml}${html.slice(index)}`;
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
  const indexPath = join(dist, "index.html");
  if (!existsSync(indexPath)) {
    fail("export:web failed: dist/index.html");
  }
  const injected = injectHeadTags(
    readFileSync(indexPath, "utf8"),
    buildHomeHeadHtml(),
  );
  writeFileSync(indexPath, injected, "utf8");
  const rulesPath = join(dist, "rules", "index.html");
  if (existsSync(rulesPath)) {
    const rulesInjected = injectHeadTags(
      readFileSync(rulesPath, "utf8"),
      buildRulesHeadHtml(),
    );
    writeFileSync(rulesPath, rulesInjected, "utf8");
  }
  const routes = computeRouteList(join(root, "src/app"));
  writeFileSync(join(dist, "sitemap.xml"), buildSitemapXml(routes), "utf8");
  const robotsSource = join(root, "public/robots.txt");
  if (!existsSync(robotsSource)) {
    fail("export:web failed: public/robots.txt");
  }
  cpSync(robotsSource, join(dist, "robots.txt"));
  normalizeExport(dist);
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
