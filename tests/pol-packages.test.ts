import { readFileSync } from "node:fs";
import { join } from "node:path";

const APPROVED_DIRECT_DEPENDENCIES = {
  "@expo/metro-runtime": "58.0.18",
  "@react-native-async-storage/async-storage": "2.2.0",
  expo: "58.1.1",
  "expo-build-properties": "58.0.12",
  "expo-constants": "58.0.16",
  "expo-crypto": "58.0.9",
  "expo-linking": "58.0.17",
  "expo-router": "58.0.34",
  "expo-status-bar": "58.0.5",
  react: "19.3.0",
  "react-dom": "19.3.0",
  "react-native": "0.88.1",
  "react-native-safe-area-context": "5.11.1",
  "react-native-screens": "4.30.1",
  "react-native-web": "0.21.4",
  yaml: "2.9.1",
  zod: "4.6.7",
} as const;

test("[REQ-POL-011] direct dependencies stay approved tech-stack pins", () => {
  const manifest = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8"),
  ) as {
    dependencies: Record<string, string>;
  };
  const techStack = readFileSync(
    join(process.cwd(), "SDD/project/tech-stack.md"),
    "utf8",
  );
  expect(manifest.dependencies).toEqual(APPROVED_DIRECT_DEPENDENCIES);
  for (const version of Object.values(manifest.dependencies)) {
    expect(techStack).toContain(version);
    expect(version.includes("^") || version.includes("~")).toBe(false);
  }
});
