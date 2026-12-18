import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  findMissingCredential,
  runNativeBuild,
  type CredentialQueries,
} from "../scripts/build-native.ts";

function queries(
  overrides: Partial<Record<keyof CredentialQueries, boolean>> = {},
): CredentialQueries {
  return {
    hasExpoAccount: () => overrides.hasExpoAccount ?? false,
    hasAndroidKeystore: () => overrides.hasAndroidKeystore ?? false,
    hasAppleCertificate: () => overrides.hasAppleCertificate ?? false,
    hasIosProvisioningProfile: () =>
      overrides.hasIosProvisioningProfile ?? false,
  };
}

test("[REQ-HRN-016] missing Expo account fails android and ios builds", () => {
  const stderr = jest
    .spyOn(process.stderr, "write")
    .mockImplementation(() => true);
  const built: string[] = [];
  expect(
    runNativeBuild(["android"], queries(), (profile) => {
      built.push(profile);
      return 0;
    }),
  ).toBe(1);
  expect(
    runNativeBuild(["ios"], queries(), (profile) => {
      built.push(profile);
      return 0;
    }),
  ).toBe(1);
  expect(built).toEqual([]);
  expect(stderr.mock.calls.map(String).join("")).toContain(
    "missing credential: Expo account",
  );
  stderr.mockRestore();
});

test("[REQ-HRN-016] Expo account without Android keystore fails android build", () => {
  const stderr = jest
    .spyOn(process.stderr, "write")
    .mockImplementation(() => true);
  expect(
    findMissingCredential(
      "android",
      queries({ hasExpoAccount: true, hasAndroidKeystore: false }),
    ),
  ).toBe("Android keystore");
  expect(
    runNativeBuild(
      ["android"],
      queries({ hasExpoAccount: true, hasAndroidKeystore: false }),
      () => 0,
    ),
  ).toBe(1);
  expect(stderr.mock.calls.map(String).join("")).toContain(
    "missing credential: Android keystore",
  );
  stderr.mockRestore();
});

test("[REQ-HRN-016] Expo account without Apple certificate fails ios device build", () => {
  const stderr = jest
    .spyOn(process.stderr, "write")
    .mockImplementation(() => true);
  expect(
    runNativeBuild(
      ["ios", "--device"],
      queries({ hasExpoAccount: true, hasAppleCertificate: false }),
      () => 0,
    ),
  ).toBe(1);
  expect(stderr.mock.calls.map(String).join("")).toContain(
    "missing credential: Apple Developer certificate",
  );
  stderr.mockRestore();
});

test("[REQ-HRN-016] Expo account and certificate without provisioning profile fails ios device build", () => {
  const stderr = jest
    .spyOn(process.stderr, "write")
    .mockImplementation(() => true);
  expect(
    runNativeBuild(
      ["ios", "--device"],
      queries({
        hasExpoAccount: true,
        hasAppleCertificate: true,
        hasIosProvisioningProfile: false,
      }),
      () => 0,
    ),
  ).toBe(1);
  expect(stderr.mock.calls.map(String).join("")).toContain(
    "missing credential: iOS provisioning profile",
  );
  stderr.mockRestore();
});

test("[REQ-HRN-016] workflow does not run native builds", () => {
  const text = readFileSync(
    join(process.cwd(), ".github/workflows/ci.yml"),
    "utf8",
  );
  expect(text).not.toContain("pnpm build:android");
  expect(text).not.toContain("pnpm build:ios");
  expect(text).not.toMatch(/eas\s+build/iu);
});
