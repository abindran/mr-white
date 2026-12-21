import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();

function readAll(relativeDir: string): string {
  const dir = join(ROOT, relativeDir);
  return readdirSync(dir)
    .filter((name) => name.endsWith(".ts") || name.endsWith(".tsx"))
    .map((name) => readFileSync(join(dir, name), "utf8"))
    .join("\n");
}

const LIVE_SRC = [
  readFileSync(join(ROOT, "src/app/index.tsx"), "utf8"),
  readFileSync(join(ROOT, "src/app/rules/index.tsx"), "utf8"),
  readAll("src/screens"),
  readFileSync(join(ROOT, "src/components/PersistenceErrorBanner.tsx"), "utf8"),
].join("\n");

test("[REQ-VIS-007] live src still exposes Maestro smoke pins", () => {
  for (const pin of [
    "Mr. White",
    "Start setup",
    "How to play",
    "Back to Mr. White",
    "Setup",
    "Player count",
    "Player names",
    "Civilian count",
    "Undercover count",
    "Mr White count",
    "Start session",
    "Pass the device",
    "is ready",
    "Your secret",
    "Hide secret",
    "Clue round",
    "Speaking order",
    "Current speaker",
  ]) {
    expect(LIVE_SRC).toContain(pin);
  }
  expect(LIVE_SRC).toContain('accessibilityLabel="Player count"');
  expect(LIVE_SRC).toContain("accessible={false}");
  expect(LIVE_SRC).toContain("Players");
});

test("[REQ-VIS-007] Playwright page-object labels still resolve in live src", () => {
  const pages = readAll("automation/pages");
  expect(pages).toContain('getByLabel("Player count")');
  for (const pin of [
    "Open scoreboard",
    "Next speaker",
    "Vote",
    "Revote",
    "Voter ",
    "Vote for ",
    "Eliminated",
    "Continue after elimination",
    "Mr. White guess",
    "Civilian word guess",
    "Submit guess",
    "Session summary",
    "Scoreboard",
    "No scores yet",
    "Reset scoreboard",
    "Confirm reset scoreboard",
    "Cancel reset scoreboard",
    "New setup",
    "Players and roles",
    "Pass the device to ",
    "Civilian word ",
    "Undercover word ",
    " won",
  ]) {
    expect(LIVE_SRC).toContain(pin);
  }
});
