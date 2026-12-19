import { fireEvent, render } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { ClueRoundScreen } from "../src/screens/ClueRoundScreen.tsx";

const mockDispatch = jest.fn();

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: typeof mockDispatch } => ({
    session: {
      seed: 1,
      stage: "ClueRound",
      players: [
        { name: "Ada", role: "Civilian", word: "Sun", alive: true },
        { name: "Bea", role: "Undercover", word: "Moon", alive: true },
        { name: "Cal", role: "MrWhite", word: null, alive: true },
      ],
      playerOrder: ["Ada", "Bea", "Cal"],
      wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
      round: 1,
      speakingOrder: ["Bea", "Ada", "Cal"],
      speakerIndex: 0,
      revealIndex: 0,
      voteOrder: [],
      voterIndex: 0,
      votes: {},
      revoteTargets: [],
      eliminatedName: null,
      eliminatedRole: null,
      winningTeam: null,
      mrWhiteCorrectGuess: false,
    },
    dispatch: mockDispatch,
  }),
}));

test("[REQ-UI-004] ClueRound lists speaking order and advances", async () => {
  const view = await render(<ClueRoundScreen />);
  expect(view.getByText("Current speaker: Bea")).toBeTruthy();
  expect(view.queryByText("Sun")).toBeNull();
  expect(view.queryByText("Moon")).toBeNull();
  expect(view.queryByText(/^Civilian$/u)).toBeNull();
  expect(view.queryByText(/^Undercover$/u)).toBeNull();
  expect(view.queryByText(/^Mr\. White$/u)).toBeNull();
  fireEvent.press(view.getByRole("button", { name: "Next speaker" }));
  expect(mockDispatch).toHaveBeenCalledWith({ type: "advanceClue" });
  view.unmount();
});
