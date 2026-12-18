import {
  normalizeHtmlScripts,
  stabilizeAssetPath,
} from "../scripts/normalize-export.ts";

describe("normalize export [REQ-HRN-014]", () => {
  test("stabilizeAssetPath strips absolute prefixes before node_modules [REQ-HRN-014]", () => {
    expect(
      stabilizeAssetPath(
        "assets/__agent/repos/mr-white/node_modules/.pnpm/expo-router@1/x.png",
      ),
    ).toBe("assets/node_modules/.pnpm/expo-router@1/x.png");
  });

  test("normalizeHtmlScripts writes sorted preload and script tags [REQ-HRN-014]", () => {
    const html =
      '<html><head><link rel="preload" href="/_expo/static/js/web/entry-b.js" as="script"/><link rel="preload" href="/_expo/static/js/web/entry-a.js" as="script"/></head><body><script defer="" src="/_expo/static/js/web/entry-b.js"></script><script defer="" src="/_expo/static/js/web/entry-a.js"></script></body></html>';
    const next = normalizeHtmlScripts(html, [
      "_expo/static/js/web/entry-b.js",
      "_expo/static/js/web/entry-a.js",
    ]);
    expect(next).toContain(
      '<link rel="preload" href="/_expo/static/js/web/entry-a.js" as="script"/><link rel="preload" href="/_expo/static/js/web/entry-b.js" as="script"/>',
    );
    expect(next).toContain(
      '<script defer="" src="/_expo/static/js/web/entry-a.js"></script><script defer="" src="/_expo/static/js/web/entry-b.js"></script>',
    );
  });
});
