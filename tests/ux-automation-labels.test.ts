import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();

test("[REQ-UX-020] Maestro and Playwright surfaces match locked usability labels", () => {
  const smoke = readFileSync(
    join(ROOT, "automation/maestro/smoke.yaml"),
    "utf8",
  );
  expect(smoke).toContain("org.uyil.mrwhite");
  expect(smoke).toContain("Remove player 4");
  expect(smoke).toContain("Hold to reveal");
  expect(smoke).toContain("Start session");
  expect(smoke).toContain("Pass the device");
  expect(smoke).toContain("Clue round");
  const play = readFileSync(join(ROOT, "automation/pages/play.ts"), "utf8");
  expect(play).toContain("Player name");
  expect(play).toContain("Confirm vote");
  expect(play).toContain("Civilian word guess");
  expect(play).toContain("Show secret");
  expect(play).toContain("Play again with same players");
  expect(play).toContain("New setup");
  const rules = readFileSync(join(ROOT, "automation/pages/rules.ts"), "utf8");
  expect(rules).toContain("Back to Mr. White from rules footer");
  expect(rules).toContain("Start setup from rules footer");
  const src = [
    readFileSync(join(ROOT, "src/screens/SetupScreen.tsx"), "utf8"),
    readFileSync(join(ROOT, "src/screens/RevealScreen.tsx"), "utf8"),
    readFileSync(join(ROOT, "src/screens/VoteScreen.tsx"), "utf8"),
    readFileSync(join(ROOT, "src/screens/SummaryScreen.tsx"), "utf8"),
    readFileSync(join(ROOT, "src/screens/GuessScreen.tsx"), "utf8"),
    readFileSync(join(ROOT, "src/app/rules/index.tsx"), "utf8"),
  ].join("\n");
  expect(src).toContain("Play again with same players");
  expect(src).toContain("New setup");
  expect(src).toContain("Confirm vote");
  expect(src).toContain("Civilian word");
});
