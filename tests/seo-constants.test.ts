import {
  CANONICAL_ORIGIN,
  HOME_DESCRIPTION,
  HOME_TITLE,
  buildHomeJsonLd,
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
