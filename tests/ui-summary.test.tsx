import { fireEvent, render } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { SummaryScreen } from "../src/screens/SummaryScreen.tsx";

const mockGoScoreboard = jest.fn();
const mockContinueAfterSummary = jest.fn();

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    session: SessionState;
    goScoreboard: typeof mockGoScoreboard;
    continueAfterSummary: typeof mockContinueAfterSummary;
  } => ({
    session: {
      seed: 1,
      stage: "Summary",
      players: [
        { name: "Ada", role: "Civilian", word: "Sun", alive: true },
        { name: "Bea", role: "Undercover", word: "Moon", alive: true },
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
    },
    goScoreboard: mockGoScoreboard,
    continueAfterSummary: mockContinueAfterSummary,
  }),
}));

test("[REQ-UI-007] Summary lists winner roles and both words", async () => {
  const view = await render(<SummaryScreen />);
  expect(view.getByText("Civilians won")).toBeTruthy();
  expect(view.getByText("Civilian word: Sun")).toBeTruthy();
  expect(view.getByText("Undercover word: Moon")).toBeTruthy();
  fireEvent.press(view.getByRole("button", { name: "Open scoreboard" }));
  expect(mockGoScoreboard).toHaveBeenCalled();
  fireEvent.press(view.getByRole("button", { name: "New setup" }));
  expect(mockContinueAfterSummary).toHaveBeenCalled();
  view.unmount();
});
