import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();

test("[REQ-POL-010] Maestro and Playwright surfaces keep locked polish labels", () => {
  const smoke = readFileSync(
    join(ROOT, "automation/maestro/smoke.yaml"),
    "utf8",
  );
  expect(smoke).toContain("org.uyil.mrwhite");
  expect(smoke).toContain("Mr. White");
  expect(smoke).toContain("How to play");
  expect(smoke).toContain("Back to Mr. White");
  expect(smoke).toContain("Setup");
  expect(smoke).toContain("Pass the device");
  expect(smoke).toContain("Hold to reveal");
  expect(smoke).toContain("Hide secret");
  expect(smoke).toContain("Clue round");
  expect(smoke).toContain("Speaking order");
  expect(smoke).toContain("Current speaker.*");
  const play = readFileSync(join(ROOT, "automation/pages/play.ts"), "utf8");
  expect(play).toContain("Show secret");
  expect(play).toContain("Hide secret");
  expect(play).toContain("Speaking order");
  expect(play).toContain("Current speaker ");
  expect(play).toContain("Vote for ");
  expect(play).toContain("Confirm vote");
  expect(play).toContain("was (Civilian|Undercover|Mr\\. White)");
  const shell = readFileSync(join(ROOT, "automation/pages/shell.ts"), "utf8");
  expect(shell).toContain('getByRole("link"');
  const homeCase = readFileSync(
    join(ROOT, "automation/cases/req-hrn-001-play-entry.yaml"),
    "utf8",
  );
  expect(homeCase).toContain("How to play");
  expect(homeCase).toContain("linkVisible");
  const src = [
    readFileSync(join(ROOT, "src/app/index.tsx"), "utf8"),
    readFileSync(join(ROOT, "src/screens/RevealScreen.tsx"), "utf8"),
    readFileSync(join(ROOT, "src/screens/ClueRoundScreen.tsx"), "utf8"),
    readFileSync(join(ROOT, "src/screens/VoteScreen.tsx"), "utf8"),
    readFileSync(join(ROOT, "src/screens/EliminationScreen.tsx"), "utf8"),
  ].join("\n");
  expect(src).toContain("How to play");
  expect(src).toContain('accessibilityRole="link"');
  expect(src).toContain("Show secret");
  expect(src).toContain("Hide secret");
  expect(src).toContain("Speaking order");
  expect(src).toContain("Current speaker");
  expect(src).toContain("Vote for ");
  expect(src).toContain("was ${roleLabel}");
});
