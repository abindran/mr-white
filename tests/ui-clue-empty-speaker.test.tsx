import { fireEvent, render } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { ClueRoundScreen } from "../src/screens/ClueRoundScreen.tsx";

const mockDispatch = jest.fn();

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: typeof mockDispatch } => ({
    session: {
      seed: 1,
      stage: "ClueRound",
      players: [{ name: "Ada", role: "Civilian", word: "Sun", alive: true }],
      playerOrder: ["Ada"],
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
      winningTeam: null,
      mrWhiteCorrectGuess: false,
    },
    dispatch: mockDispatch,
  }),
}));

test("[REQ-UI-004] ClueRound empty speaker still advances", async () => {
  const view = await render(<ClueRoundScreen />);
  expect(view.getByLabelText("Current speaker ")).toBeTruthy();
  fireEvent.press(view.getByRole("button", { name: "Next speaker" }));
  expect(mockDispatch).toHaveBeenCalledWith({ type: "advanceClue" });
  view.unmount();
});
