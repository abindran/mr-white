import {
  buildHomeHeadHtml,
  buildRulesHeadHtml,
} from "../src/seo/head-tags.ts";
import { injectHeadTags } from "../scripts/export-web.ts";

describe("home head tags [REQ-HRN-018]", () => {
  test("buildHomeHeadHtml includes title meta canonical open graph and json-ld [REQ-HRN-018]", () => {
    const html = buildHomeHeadHtml();
    expect(html).toContain("<title>Mr. White</title>");
    expect(html).toContain('name="description"');
    expect(html).toContain('rel="canonical"');
    expect(html).toContain('property="og:title"');
    expect(html).toContain('property="og:url"');
    expect(html).toContain("application/ld+json");
    expect(html).toContain('"name":"Mr. White"');
    expect(html).toContain('"url":"https://mrwhite.uyil.org/"');
  });

  test("buildRulesHeadHtml includes rules SEO tags [REQ-SEO-002]", () => {
    const html = buildRulesHeadHtml();
    expect(html).toContain("<title>How to play | Mr. White</title>");
    expect(html).toContain(
      'content="Setup, roles, clues, voting, and win conditions for Mr. White."',
    );
    expect(html).toContain('href="https://mrwhite.uyil.org/rules"');
    expect(html).toContain('"@type":"WebPage"');
    expect(html).toContain('"url":"https://mrwhite.uyil.org/rules"');
  });

  test("injectHeadTags inserts markup before closing head [REQ-HRN-018]", () => {
    const base =
      '<html><head><meta charSet="utf-8"/></head><body></body></html>';
    const result = injectHeadTags(base, buildHomeHeadHtml());
    expect(result.indexOf("application/ld+json")).toBeGreaterThan(-1);
    expect(result.indexOf("application/ld+json")).toBeLessThan(
      result.indexOf("</head>"),
    );
  });

  test("injectHeadTags leaves html unchanged when tags already present [REQ-HRN-018]", () => {
    const base =
      '<html><head><link rel="canonical" href="https://mrwhite.uyil.org/"/></head></html>';
    expect(injectHeadTags(base, buildHomeHeadHtml())).toBe(base);
  });
});
