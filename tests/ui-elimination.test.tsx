import { render, screen, fireEvent } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { EliminationScreen } from "../src/screens/EliminationScreen.tsx";

const mockDispatch = jest.fn();

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: typeof mockDispatch } => ({
    session: {
      seed: 1,
      stage: "Elimination",
      players: [
        { name: "Ada", role: "Civilian", word: "Sun", alive: true },
        { name: "Bea", role: "Undercover", word: "Moon", alive: false },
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
      eliminatedName: "Bea",
      eliminatedRole: "Undercover",
      winningTeam: null,
      mrWhiteCorrectGuess: false,
    },
    dispatch: mockDispatch,
  }),
}));

test("[REQ-UI-006] Elimination shows public role label", async () => {
  await render(<EliminationScreen />);
  expect(screen.getByLabelText("Bea was Undercover")).toBeTruthy();
  expect(screen.getByText("Bea")).toBeTruthy();
  void fireEvent.press(
    screen.getByRole("button", { name: "Continue after elimination" }),
  );
  expect(mockDispatch).toHaveBeenCalledWith({ type: "continueElimination" });
});
