import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen } from "@testing-library/react-native";
import { Text } from "react-native";

import type { SessionState } from "../src/engine/types.ts";
import { ClueRoundScreen } from "../src/screens/ClueRoundScreen.tsx";
import { EliminationScreen } from "../src/screens/EliminationScreen.tsx";
import { HandOffScreen } from "../src/screens/HandOffScreen.tsx";
import { RevealScreen } from "../src/screens/RevealScreen.tsx";
import { VoteScreen } from "../src/screens/VoteScreen.tsx";
import { PlayStage } from "../src/ui/PlayStage.tsx";
import { ScreenShell } from "../src/ui/ScreenShell.tsx";
import { tokens } from "../src/ui/tokens.ts";

const sessionBox: { session: SessionState } = {
  session: {
    seed: 1,
    stage: "HandOffReveal",
    players: [
      { name: "Ada", role: "Civilian", word: "Sun", alive: true },
      { name: "Bea", role: "Undercover", word: "Moon", alive: true },
      { name: "Cal", role: "MrWhite", word: null, alive: true },
    ],
    playerOrder: ["Ada", "Bea", "Cal"],
    wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
    round: 1,
    speakingOrder: ["Ada", "Bea", "Cal"],
    speakerIndex: 0,
    revealIndex: 0,
    voteOrder: ["Ada", "Bea", "Cal"],
    voterIndex: 0,
    votes: {},
    revoteTargets: ["Bea", "Cal"],
    eliminatedName: "Bea",
    eliminatedRole: "Undercover",
    winningTeam: null,
    mrWhiteCorrectGuess: false,
  },
};

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    session: sessionBox.session,
    dispatch: jest.fn(),
  }),
}));

function readSrc(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

function expectBalancedStage(tree: unknown): void {
  const json = JSON.stringify(tree);
  expect(json).toContain('"flexGrow":1');
  expect(json).toContain('"justifyContent":"center"');
  expect(json).toContain(tokens.color.card);
  expect(json).toContain('"marginTop":"auto"');
}

test("[REQ-POL-001] short play screens keep a centered focal stage and thumb-zone footer", async () => {
  const playStage = readSrc("src/ui/PlayStage.tsx");
  expect(playStage).toContain("flexGrow: 1");
  expect(playStage).toContain('justifyContent: "center"');
  expect(playStage).toContain("ThumbZoneFooter");
  for (const file of [
    "src/screens/HandOffScreen.tsx",
    "src/screens/RevealScreen.tsx",
    "src/screens/ClueRoundScreen.tsx",
    "src/screens/VoteScreen.tsx",
    "src/screens/EliminationScreen.tsx",
  ]) {
    expect(readSrc(file)).toContain("PlayStage");
    expect(readSrc(file)).not.toContain("ThumbZoneFooter");
  }
  const shell = readSrc("src/ui/ScreenShell.tsx");
  expect(shell).toContain("ScrollView");
  expect(shell).toContain("flexGrow: 1");
  expect(shell).toContain("centerColumn");
  const home = readSrc("src/app/index.tsx");
  expect(home).toContain("centerColumn");
  expect(home).not.toContain("ThumbZoneFooter");
  expect(home).not.toContain("PlayStage");

  let view = await render(
    <PlayStage
      focal={<Text>Focal card</Text>}
      footer={<Text>Thumb CTA</Text>}
    />,
  );
  expect(screen.getByText("Focal card")).toBeTruthy();
  expect(screen.getByText("Thumb CTA")).toBeTruthy();
  expectBalancedStage(view.toJSON());
  await view.unmount();

  view = await render(
    <ScreenShell>
      <Text>Default column</Text>
    </ScreenShell>,
  );
  expect(screen.getByText("Default column")).toBeTruthy();
  expect(JSON.stringify(view.toJSON())).toContain("ScrollView");
  await view.unmount();

  view = await render(
    <ScreenShell centerColumn>
      <Text>Centered column</Text>
    </ScreenShell>,
  );
  expect(screen.getByText("Centered column")).toBeTruthy();
  expect(JSON.stringify(view.toJSON())).toContain('"justifyContent":"center"');
  await view.unmount();

  sessionBox.session = { ...sessionBox.session, stage: "HandOffReveal" };
  view = await render(<HandOffScreen />);
  expect(screen.getByText("Pass the device to Ada")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Ada is ready" })).toBeTruthy();
  expectBalancedStage(view.toJSON());
  await view.unmount();

  sessionBox.session = { ...sessionBox.session, stage: "Reveal" };
  view = await render(<RevealScreen />);
  expect(screen.getByText("Ada, your secret")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Hide secret" })).toBeTruthy();
  expectBalancedStage(view.toJSON());
  await view.unmount();

  sessionBox.session = { ...sessionBox.session, stage: "ClueRound" };
  view = await render(<ClueRoundScreen />);
  expect(screen.getByText("Current speaker: Ada")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Next speaker" })).toBeTruthy();
  expectBalancedStage(view.toJSON());
  await view.unmount();

  sessionBox.session = { ...sessionBox.session, stage: "Vote" };
  view = await render(<VoteScreen />);
  expect(screen.getByRole("header", { name: "Vote" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Confirm vote" })).toBeTruthy();
  expectBalancedStage(view.toJSON());
  await view.unmount();

  sessionBox.session = { ...sessionBox.session, stage: "Revote" };
  view = await render(<VoteScreen />);
  expect(screen.getByRole("header", { name: "Revote" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Confirm vote" })).toBeTruthy();
  expectBalancedStage(view.toJSON());
  await view.unmount();

  sessionBox.session = { ...sessionBox.session, stage: "Elimination" };
  view = await render(<EliminationScreen />);
  expect(screen.getByText("Bea")).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Continue after elimination" }),
  ).toBeTruthy();
  expectBalancedStage(view.toJSON());
});
