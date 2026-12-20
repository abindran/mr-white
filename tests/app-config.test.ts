import createAppConfig from "../app.config.ts";
import { CANONICAL_ORIGIN } from "../src/seo/constants.ts";

test("[REQ-HRN-001][REQ-HRN-018] app.config sets name package bundleIdentifier deploymentTarget minSdkVersion and expo-router origin", () => {
  const config = createAppConfig({
    config: {},
    projectRoot: process.cwd(),
  } as Parameters<typeof createAppConfig>[0]);
  expect(config.name).toBe("Mr. White");
  expect(config.android?.package).toBe("org.uyil.mrwhite");
  expect(config.ios?.bundleIdentifier).toBe("org.uyil.mrwhite");
  expect(config.ios?.deploymentTarget).toBe("16.4");
  const routerPlugin = config.plugins?.find(
    (entry) => Array.isArray(entry) && entry[0] === "expo-router",
  );
  expect(routerPlugin).toBeDefined();
  if (!Array.isArray(routerPlugin)) {
    throw new Error("expected expo-router plugin tuple");
  }
  const routerOptions = routerPlugin[1] as { origin?: string };
  expect(routerOptions.origin).toBe(CANONICAL_ORIGIN);
  const plugin = config.plugins?.find(
    (entry) => Array.isArray(entry) && entry[0] === "expo-build-properties",
  );
  expect(plugin).toBeDefined();
  if (!Array.isArray(plugin)) {
    throw new Error("expected expo-build-properties plugin tuple");
  }
  const options = plugin[1] as {
    android?: {
      minSdkVersion?: number;
      buildArchs?: string[];
      enableMinifyInReleaseBuilds?: boolean;
      enableShrinkResourcesInReleaseBuilds?: boolean;
      useLegacyPackaging?: boolean;
    };
  };
  expect(options.android?.minSdkVersion).toBe(24);
  expect(options.android?.buildArchs).toEqual(["arm64-v8a"]);
  expect(options.android?.enableMinifyInReleaseBuilds).toBe(true);
  expect(options.android?.enableShrinkResourcesInReleaseBuilds).toBe(true);
  expect(options.android?.useLegacyPackaging).toBe(true);
});
