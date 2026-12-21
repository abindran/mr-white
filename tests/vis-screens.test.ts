import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();

const SCREEN_MODULES = [
  "src/app/index.tsx",
  "src/app/rules/index.tsx",
  "src/screens/SetupScreen.tsx",
  "src/screens/HandOffScreen.tsx",
  "src/screens/RevealScreen.tsx",
  "src/screens/ClueRoundScreen.tsx",
  "src/screens/VoteScreen.tsx",
  "src/screens/EliminationScreen.tsx",
  "src/screens/GuessScreen.tsx",
  "src/screens/SummaryScreen.tsx",
  "src/screens/ScoreboardScreen.tsx",
] as const;

function readSrc(relativePath: string): string {
  return readFileSync(join(ROOT, relativePath), "utf8");
}

test("[REQ-VIS-003] redesigned screens import tokens or chrome and card styles", () => {
  for (const relativePath of SCREEN_MODULES) {
    const source = readSrc(relativePath);
    expect(
      source.includes("../ui/tokens.ts") ||
        source.includes("../ui/chrome.ts") ||
        source.includes("../../ui/tokens.ts") ||
        source.includes("../../ui/chrome.ts"),
    ).toBe(true);
    expect(
      source.includes("GameCard") || source.includes("gameCardStyle"),
    ).toBe(true);
    expect(source).not.toContain("#ddd");
    expect(source).not.toContain("#333");
  }
  expect(readSrc("src/app/index.tsx")).toContain("primaryPillStyle");
  expect(readSrc("src/screens/SetupScreen.tsx")).toContain("primaryPillStyle");
  expect(readSrc("src/screens/SetupScreen.tsx")).toContain("inputStyle");
  expect(readSrc("src/screens/GuessScreen.tsx")).toContain("inputStyle");
  expect(readSrc("src/screens/HandOffScreen.tsx")).toContain(
    "primaryPillStyle",
  );
  expect(readSrc("src/screens/RevealScreen.tsx")).toContain(
    "secondaryPillStyle",
  );
  expect(readSrc("src/screens/RevealScreen.tsx")).toContain("primaryPillStyle");
  expect(readSrc("src/screens/ClueRoundScreen.tsx")).toContain(
    "primaryPillStyle",
  );
  expect(readSrc("src/app/index.tsx")).toContain("ScreenShell");
  expect(readSrc("src/app/rules/index.tsx")).toContain("ScreenShell");
  expect(readSrc("src/screens/PlayRouter.tsx")).toContain("ScreenShell");
});

test("[REQ-VIS-003] rules route uses intro plus eight section card headers", () => {
  const source = readSrc("src/app/rules/index.tsx");
  const compact = source.replaceAll(/\s+/gu, " ");
  expect(compact).toContain(
    'accessibilityRole="header" style={[styles.title, inkTextStyle]}> How to play </Text>',
  );
  expect(compact).toContain(
    "Civilian, Undercover, and Mr. White keep secrets hidden",
  );
  expect(compact).toContain(
    'accessibilityRole="header" style={[styles.section, inkTextStyle]} > {section.heading} </Text>',
  );
  for (const heading of [
    "Setup",
    "Roles",
    "Hand-off and reveal",
    "Clue rounds",
    "Voting",
    "Elimination",
    "Mr. White guess",
    "Win conditions",
  ]) {
    expect(source).toContain(`heading: "${heading}"`);
  }
  expect(source).toContain("Back to Mr. White");
  expect(source).toContain("Civilians share one civilian word");
});
