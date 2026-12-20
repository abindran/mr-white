/** Canonical origin for the Mr. White website. */
export const CANONICAL_ORIGIN = "https://mrwhite.uyil.org";

/** Document title and Open Graph title for the home route. */
export const HOME_TITLE = "Mr. White";

/** Meta description and Open Graph description for the home route. */
export const HOME_DESCRIPTION = "A pass-and-play party game.";

/** Short pass-and-play description shown on the play-entry landing. */
export const HOME_BODY =
  "Pass one device around the table. Keep every secret hidden until the session ends.";

/** Document title and Open Graph title for the rules route. */
export const RULES_TITLE = "How to play | Mr. White";

/** Meta description and Open Graph description for the rules route. */
export const RULES_DESCRIPTION =
  "Setup, roles, clues, voting, and win conditions for Mr. White.";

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
 * Builds the rules-route JSON-LD WebPage object.
 * @returns The schema.org WebPage object.
 */
export function buildRulesJsonLd(): {
  "@context": string;
  "@type": string;
  name: string;
  url: string;
} {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: RULES_TITLE,
    url: `${CANONICAL_ORIGIN}/rules`,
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
