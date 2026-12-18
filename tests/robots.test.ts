import { readFileSync } from "node:fs";
import { join } from "node:path";

test("[REQ-HRN-018] public/robots.txt allows crawl and names sitemap", () => {
  const text = readFileSync(join(process.cwd(), "public/robots.txt"), "utf8");
  expect(text).toContain("User-agent: *");
  expect(text).toContain("Allow: /");
  expect(text).toContain("Sitemap: https://mrwhite.uyil.org/sitemap.xml");
  expect(text).not.toContain("Disallow");
});
