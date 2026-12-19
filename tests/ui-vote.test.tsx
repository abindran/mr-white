import { fireEvent, render } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { VoteScreen } from "../src/screens/VoteScreen.tsx";

const mockDispatch = jest.fn();

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: typeof mockDispatch } => ({
    session: {
      seed: 1,
      stage: "Vote",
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
      voteOrder: ["Ada", "Bea", "Cal"],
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

test("[REQ-UI-005] Vote lists legal targets and no secrets", async () => {
  const view = await render(<VoteScreen />);
  expect(view.getByRole("header", { name: "Vote" })).toBeTruthy();
  expect(view.getByRole("button", { name: "Vote for Bea" })).toBeTruthy();
  expect(view.queryByRole("button", { name: "Vote for Ada" })).toBeNull();
  expect(view.queryByText("Sun")).toBeNull();
  expect(view.queryByText("Moon")).toBeNull();
  expect(view.queryByText(/^Civilian$/u)).toBeNull();
  expect(view.queryByText(/^Undercover$/u)).toBeNull();
  expect(view.queryByText(/^Mr\. White$/u)).toBeNull();
  fireEvent.press(view.getByRole("button", { name: "Vote for Bea" }));
  expect(mockDispatch).toHaveBeenCalledWith({
    type: "castVote",
    target: "Bea",
  });
  view.unmount();
});
