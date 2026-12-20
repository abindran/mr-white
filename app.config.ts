import type { ConfigContext, ExpoConfig } from "expo/config";

/**
 * Builds the Expo app configuration for Mr. White.
 * @param context - Expo config context.
 * @returns The Expo configuration object.
 */
export default function createAppConfig({ config }: ConfigContext): ExpoConfig {
  return {
    ...config,
    name: "Mr. White",
    slug: "mr-white",
    scheme: "mrwhite",
    owner: "uyilorg",
    version: "1.0.0",
    orientation: "portrait",
    userInterfaceStyle: "light",
    ios: {
      bundleIdentifier: "org.uyil.mrwhite",
      deploymentTarget: "16.4",
      supportsTablet: true,
    },
    android: {
      package: "org.uyil.mrwhite",
    },
    web: {
      output: "static",
      bundler: "metro",
    },
    plugins: [
      ["expo-router", { origin: "https://mrwhite.uyil.org" }],
      [
        "expo-build-properties",
        {
          android: {
            minSdkVersion: 24,
            buildArchs: ["arm64-v8a"],
            enableMinifyInReleaseBuilds: true,
            enableShrinkResourcesInReleaseBuilds: true,
            useLegacyPackaging: true,
          },
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      eas: {
        projectId: "db773ffc-2651-4fc4-acb0-042264869b5a",
      },
    },
  };
}
