import {
  CANONICAL_ORIGIN,
  HOME_BODY,
  HOME_DESCRIPTION,
  HOME_TITLE,
  RULES_DESCRIPTION,
  RULES_TITLE,
  buildHomeJsonLd,
  buildRulesJsonLd,
  canonicalUrlFor,
} from "../src/seo/constants.ts";

test("[REQ-HRN-018] JSON-LD name and url match the home website object", () => {
  const jsonLd = buildHomeJsonLd();
  expect(jsonLd["@context"]).toBe("https://schema.org");
  expect(jsonLd["@type"]).toBe("WebSite");
  expect(jsonLd.name).toBe("Mr. White");
  expect(jsonLd.url).toBe("https://mrwhite.uyil.org/");
  expect(HOME_TITLE).toBe("Mr. White");
  expect(HOME_DESCRIPTION).toBe("A pass-and-play party game.");
  expect(CANONICAL_ORIGIN).toBe("https://mrwhite.uyil.org");
  expect(canonicalUrlFor("/")).toBe("https://mrwhite.uyil.org/");
  expect(canonicalUrlFor("/rules")).toBe("https://mrwhite.uyil.org/rules");
});

test("[REQ-SEO-001] home SEO constants and body match the Spec table", () => {
  expect(HOME_TITLE).toBe("Mr. White");
  expect(HOME_DESCRIPTION).toBe("A pass-and-play party game.");
  expect(HOME_BODY.length).toBeGreaterThan(0);
  const jsonLd = buildHomeJsonLd();
  expect(jsonLd["@type"]).toBe("WebSite");
  expect(jsonLd.name).toBe(HOME_TITLE);
  expect(jsonLd.url).toBe("https://mrwhite.uyil.org/");
});

test("[REQ-SEO-002] rules SEO constants differ from home and match Spec", () => {
  expect(RULES_TITLE).toBe("How to play | Mr. White");
  expect(RULES_DESCRIPTION).toBe(
    "Setup, roles, clues, voting, and win conditions for Mr. White.",
  );
  expect(RULES_TITLE).not.toBe(HOME_TITLE);
  expect(RULES_DESCRIPTION).not.toBe(HOME_DESCRIPTION);
  const jsonLd = buildRulesJsonLd();
  expect(jsonLd["@context"]).toBe("https://schema.org");
  expect(jsonLd["@type"]).toBe("WebPage");
  expect(jsonLd.name).toBe(RULES_TITLE);
  expect(jsonLd.url).toBe("https://mrwhite.uyil.org/rules");
});

test("[REQ-SEO-003] canonical helpers cover both SEO routes", () => {
  expect(canonicalUrlFor("/")).toBe("https://mrwhite.uyil.org/");
  expect(canonicalUrlFor("/rules")).toBe("https://mrwhite.uyil.org/rules");
});
