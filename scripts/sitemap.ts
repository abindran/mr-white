import { canonicalUrlFor } from "../src/seo/constants";

/**
 * Builds a sitemap.xml document for the given route paths.
 * @param routes - Route paths beginning with `/`, in route-path order.
 * @returns The sitemap XML string.
 */
export function buildSitemapXml(routes: string[]): string {
  const urls = routes
    .map(
      (route) =>
        `  <url>\n    <loc>${canonicalUrlFor(route)}</loc>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
