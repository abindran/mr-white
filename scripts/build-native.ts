import { spawnSync } from "node:child_process";

/**
 * Credential name checked before a native build.
 */
export type CredentialName =
  | "Expo account"
  | "Android keystore"
  | "Apple Developer certificate"
  | "iOS provisioning profile";

/**
 * Query functions that report whether each credential is present.
 */
export type CredentialQueries = {
  hasExpoAccount: () => boolean;
  hasAndroidKeystore: () => boolean;
  hasAppleCertificate: () => boolean;
  hasIosProvisioningProfile: () => boolean;
};

/**
 * Default credential queries that call eas-cli.
 * @returns Credential query functions.
 */
export function defaultCredentialQueries(): CredentialQueries {
  return {
    hasExpoAccount: () => {
      const result = spawnSync("pnpm", ["exec", "eas", "whoami"], {
        encoding: "utf8",
        shell: false,
      });
      return result.status === 0 && (result.stdout ?? "").trim().length > 0;
    },
    hasAndroidKeystore: () => {
      const result = spawnSync(
        "pnpm",
        ["exec", "eas", "credentials", "-p", "android", "--json"],
        { encoding: "utf8", shell: false },
      );
      if (result.status !== 0) {
        return false;
      }
      return (result.stdout ?? "").includes("org.uyil.mrwhite");
    },
    hasAppleCertificate: () => {
      const result = spawnSync(
        "pnpm",
        ["exec", "eas", "credentials", "-p", "ios", "--json"],
        { encoding: "utf8", shell: false },
      );
      if (result.status !== 0) {
        return false;
      }
      return (result.stdout ?? "").toLowerCase().includes("certificate");
    },
    hasIosProvisioningProfile: () => {
      const result = spawnSync(
        "pnpm",
        ["exec", "eas", "credentials", "-p", "ios", "--json"],
        { encoding: "utf8", shell: false },
      );
      if (result.status !== 0) {
        return false;
      }
      const out = result.stdout ?? "";
      return (
        out.includes("org.uyil.mrwhite") &&
        out.toLowerCase().includes("provisioning")
      );
    },
  };
}

/**
 * Returns the credential names required for a native build target.
 * @param target - `android`, `ios`, or `ios-device`.
 * @returns Credential names in check order.
 */
export function requiredCredentials(
  target: "android" | "ios" | "ios-device",
): CredentialName[] {
  if (target === "android") {
    return ["Expo account", "Android keystore"];
  }
  if (target === "ios") {
    return ["Expo account"];
  }
  return [
    "Expo account",
    "Apple Developer certificate",
    "iOS provisioning profile",
  ];
}

/**
 * Finds the first missing credential for a target.
 * @param target - Build target.
 * @param queries - Credential query functions.
 * @returns The first missing credential name, or null.
 */
export function findMissingCredential(
  target: "android" | "ios" | "ios-device",
  queries: CredentialQueries,
): CredentialName | null {
  for (const name of requiredCredentials(target)) {
    if (name === "Expo account" && !queries.hasExpoAccount()) {
      return name;
    }
    if (name === "Android keystore" && !queries.hasAndroidKeystore()) {
      return name;
    }
    if (
      name === "Apple Developer certificate" &&
      !queries.hasAppleCertificate()
    ) {
      return name;
    }
    if (
      name === "iOS provisioning profile" &&
      !queries.hasIosProvisioningProfile()
    ) {
      return name;
    }
  }
  return null;
}

/**
 * Resolves the eas build profile for a target.
 * @param target - Build target.
 * @returns The eas.json profile name.
 */
export function profileFor(target: "android" | "ios" | "ios-device"): string {
  if (target === "android") {
    return "android-apk";
  }
  if (target === "ios") {
    return "ios-simulator";
  }
  return "ios-device";
}

/**
 * Runs a native build after credential checks.
 * @param argv - Process arguments after the script name.
 * @param queries - Credential queries.
 * @param runBuild - Optional build runner for tests.
 * @returns Process exit code.
 */
export function runNativeBuild(
  argv: string[],
  queries: CredentialQueries = defaultCredentialQueries(),
  runBuild: (profile: string, platform: "android" | "ios") => number = (
    profile,
    platform,
  ) => {
    const result = spawnSync(
      "pnpm",
      ["exec", "eas", "build", "--platform", platform, "--profile", profile],
      { encoding: "utf8", shell: false, stdio: "inherit" },
    );
    return result.status ?? 1;
  },
): number {
  const platformArg = argv[0];
  if (platformArg !== "android" && platformArg !== "ios") {
    process.stderr.write("usage: build-native.ts android|ios [--device]\n");
    return 1;
  }
  const device = argv.includes("--device");
  const target =
    platformArg === "android" ? "android" : device ? "ios-device" : "ios";
  const missing = findMissingCredential(target, queries);
  if (missing !== null) {
    process.stderr.write(`missing credential: ${missing}\n`);
    return 1;
  }
  const profile = profileFor(target);
  const platform = platformArg === "android" ? "android" : "ios";
  return runBuild(profile, platform);
}

function main(): void {
  process.exit(runNativeBuild(process.argv.slice(2)));
}

const entry = process.argv[1] ?? "";
if (entry.endsWith("build-native.ts")) {
  main();
}
