import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  RULES_DESCRIPTION,
  RULES_TITLE,
  buildHomeJsonLd,
  buildRulesJsonLd,
  canonicalUrlFor,
} from "./constants.ts";

/**
 * Builds the home-route head markup for static HTML export.
 * @returns HTML string of title, meta, link, and JSON-LD tags.
 */
export function buildHomeHeadHtml(): string {
  const canonical = canonicalUrlFor("/");
  const jsonLd = JSON.stringify(buildHomeJsonLd());
  return [
    `<title>${HOME_TITLE}</title>`,
    `<meta name="description" content="${HOME_DESCRIPTION}"/>`,
    `<link rel="canonical" href="${canonical}"/>`,
    `<meta property="og:title" content="${HOME_TITLE}"/>`,
    `<meta property="og:description" content="${HOME_DESCRIPTION}"/>`,
    `<meta property="og:type" content="website"/>`,
    `<meta property="og:url" content="${canonical}"/>`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join("");
}

/**
 * Builds the rules-route head markup for static HTML export.
 * @returns HTML string of title, meta, link, and JSON-LD tags.
 */
export function buildRulesHeadHtml(): string {
  const canonical = canonicalUrlFor("/rules");
  const jsonLd = JSON.stringify(buildRulesJsonLd());
  return [
    `<title>${RULES_TITLE}</title>`,
    `<meta name="description" content="${RULES_DESCRIPTION}"/>`,
    `<link rel="canonical" href="${canonical}"/>`,
    `<meta property="og:title" content="${RULES_TITLE}"/>`,
    `<meta property="og:description" content="${RULES_DESCRIPTION}"/>`,
    `<meta property="og:type" content="website"/>`,
    `<meta property="og:url" content="${canonical}"/>`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join("");
}
