import { buildSitemapXml } from "../scripts/sitemap.ts";

test("[REQ-HRN-018] sitemap lists canonical urls and has no lastmod", () => {
  const xml = buildSitemapXml(["/"]);
  expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
  expect(xml).toContain("<loc>https://mrwhite.uyil.org/</loc>");
  expect(xml).not.toContain("lastmod");
  expect(xml).not.toContain("changefreq");
  expect(xml).not.toContain("priority");
});

test("[REQ-HRN-018] sitemap lists multiple routes in order", () => {
  const xml = buildSitemapXml(["/", "/rules"]);
  expect(xml.indexOf("https://mrwhite.uyil.org/")).toBeLessThan(
    xml.indexOf("https://mrwhite.uyil.org/rules"),
  );
});
