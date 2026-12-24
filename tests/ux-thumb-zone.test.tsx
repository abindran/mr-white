import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen } from "@testing-library/react-native";
import { Text } from "react-native";

import { ThumbZoneFooter } from "../src/ui/ThumbZoneFooter.tsx";
import { primaryPillStyle } from "../src/ui/chrome.ts";
import { tokens } from "../src/ui/tokens.ts";

test("[REQ-UX-014] thumb-zone footer keeps card surface and tap minimum", async () => {
  expect(primaryPillStyle.minHeight).toBe(tokens.size.tapMin);
  expect(primaryPillStyle.minWidth).toBe(tokens.size.tapMin);
  const view = await render(
    <ThumbZoneFooter>
      <Text>Advance</Text>
    </ThumbZoneFooter>,
  );
  expect(screen.getByText("Advance")).toBeTruthy();
  expect(JSON.stringify(view.toJSON())).toContain(tokens.color.card);
  expect(JSON.stringify(view.toJSON())).toContain('"marginTop":"auto"');
  expect(JSON.stringify(view.toJSON())).not.toContain(tokens.color.page);
  for (const file of [
    "src/screens/HandOffScreen.tsx",
    "src/screens/RevealScreen.tsx",
    "src/screens/ClueRoundScreen.tsx",
    "src/screens/VoteScreen.tsx",
    "src/screens/EliminationScreen.tsx",
  ]) {
    const source = readFileSync(join(process.cwd(), file), "utf8");
    expect(source).toContain("PlayStage");
    expect(source).toContain("primaryPillStyle");
  }
  for (const file of [
    "src/screens/GuessScreen.tsx",
    "src/screens/SummaryScreen.tsx",
  ]) {
    const source = readFileSync(join(process.cwd(), file), "utf8");
    expect(source).toContain("ThumbZoneFooter");
    expect(source).toContain("primaryPillStyle");
  }
  expect(
    readFileSync(join(process.cwd(), "src/ui/PlayStage.tsx"), "utf8"),
  ).toContain("ThumbZoneFooter");
  const shell = readFileSync(
    join(process.cwd(), "src/ui/ScreenShell.tsx"),
    "utf8",
  );
  expect(shell).toContain("flexGrow: 1");
  expect(shell).not.toContain('minHeight: "100%"');
});
