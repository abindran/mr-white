/** Canonical origin for the Mr. White website. */
export const CANONICAL_ORIGIN = "https://mrwhite.uyil.org";

/** Document title and Open Graph title for the home route. */
export const HOME_TITLE = "Mr. White";

/** Meta description and Open Graph description for the home route. */
export const HOME_DESCRIPTION = "A pass-and-play party game.";

/**
 * Builds the home-route JSON-LD WebSite object.
 * @returns The schema.org WebSite object.
 */
export function buildHomeJsonLd(): {
  "@context": string;
  "@type": string;
  name: string;
  url: string;
} {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: HOME_TITLE,
    url: `${CANONICAL_ORIGIN}/`,
  };
}

/**
 * Returns the canonical URL for a route path.
 * @param routePath - Route path beginning with `/`.
 * @returns The absolute canonical URL.
 */
export function canonicalUrlFor(routePath: string): string {
  if (routePath === "/") {
    return `${CANONICAL_ORIGIN}/`;
  }
  return `${CANONICAL_ORIGIN}${routePath}`;
}
