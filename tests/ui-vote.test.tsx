import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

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
  await render(<VoteScreen />);
  expect(screen.getByRole("header", { name: "Vote" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Vote for Bea" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Vote for Ada" })).toBeNull();
  expect(screen.queryByText("Sun")).toBeNull();
  expect(screen.queryByText("Moon")).toBeNull();
  expect(screen.queryByText(/^Civilian$/u)).toBeNull();
  expect(screen.queryByText(/^Undercover$/u)).toBeNull();
  expect(screen.queryByText(/^Mr\. White$/u)).toBeNull();
  void fireEvent.press(screen.getByRole("button", { name: "Vote for Bea" }));
  expect(mockDispatch).not.toHaveBeenCalled();
  await waitFor(() => {
    expect(
      screen.getByRole("button", { name: "Vote for Bea" }).props[
        "accessibilityState"
      ],
    ).toEqual(expect.objectContaining({ selected: true }));
  });
  void fireEvent.press(screen.getByRole("button", { name: "Confirm vote" }));
  expect(mockDispatch).toHaveBeenCalledWith({
    type: "castVote",
    target: "Bea",
  });
});
