import { render, screen } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { SummaryScreen } from "../src/screens/SummaryScreen.tsx";
import { summaryWordsPairStyle } from "../src/ui/chrome.ts";
import { tokens } from "../src/ui/tokens.ts";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    session: {
      seed: 1,
      stage: "Summary",
      players: [
        { name: "Ada", role: "Undercover", word: "Moon", alive: true },
        { name: "Bea", role: "Civilian", word: "Sun", alive: true },
        { name: "Cal", role: "MrWhite", word: null, alive: true },
      ],
      playerOrder: ["Ada", "Bea", "Cal"],
      wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
      round: 1,
      speakingOrder: [],
      speakerIndex: 0,
      revealIndex: 0,
      voteOrder: [],
      voterIndex: 0,
      votes: {},
      revoteTargets: [],
      eliminatedName: null,
      eliminatedRole: null,
      winningTeam: "Civilians",
      mrWhiteCorrectGuess: false,
    } satisfies SessionState,
    continueAfterSummary: jest.fn(),
    playAgainWithSamePlayers: jest.fn(),
    goScoreboard: jest.fn(),
  }),
}));

test("[REQ-POL-006] Summary uses one row per player and a words-pair panel", async () => {
  await render(<SummaryScreen />);
  expect(screen.getByText("Players and roles")).toBeTruthy();
  expect(
    JSON.stringify(
      screen.getByRole("header", { name: "Session summary" }).props["style"],
    ),
  ).toContain(String(tokens.type.header.fontSize));
  expect(screen.getByText("Bea")).toBeTruthy();
  expect(screen.getByLabelText("Bea Civilian")).toBeTruthy();
  expect(
    JSON.stringify(screen.getByLabelText("Bea Civilian").props["style"]),
  ).toContain(`"gap":${String(tokens.space.row)}`);
  expect(screen.getByLabelText("Civilian role chip")).toBeTruthy();
  expect(screen.queryByText("Bea: Civilian")).toBeNull();
  expect(summaryWordsPairStyle.backgroundColor).toBe(tokens.color.page);
  expect(summaryWordsPairStyle.borderColor).toBe(tokens.color.border);
  expect(summaryWordsPairStyle.borderWidth).toBe(tokens.border.cardWidth);
  expect(summaryWordsPairStyle.borderRadius).toBe(tokens.radius.spotlight);
  expect(summaryWordsPairStyle.padding).toBe(tokens.space.spotlight);
  expect(summaryWordsPairStyle.gap).toBe(tokens.space.row);
  expect(screen.getByText("Civilian word: Sun")).toBeTruthy();
  expect(screen.getByText("Undercover word: Moon")).toBeTruthy();
  expect(screen.getByLabelText("Civilian word Sun")).toBeTruthy();
  expect(screen.getByLabelText("Undercover word Moon")).toBeTruthy();
  expect(JSON.stringify(screen.getByText("Sun").props["style"])).toContain(
    '"fontWeight":"700"',
  );
});
