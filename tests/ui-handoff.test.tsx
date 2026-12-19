import { render, screen, fireEvent } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { HandOffScreen } from "../src/screens/HandOffScreen.tsx";

const mockDispatch = jest.fn();

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    session: SessionState;
    dispatch: typeof mockDispatch;
  } => ({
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

test("[REQ-UI-002] HandOff names next player and shows no secrets", async () => {
  await render(<HandOffScreen />);
  expect(screen.getByText("Pass the device to Ada")).toBeTruthy();
  expect(screen.queryByText("Sun")).toBeNull();
  expect(screen.queryByText("Moon")).toBeNull();
  expect(screen.queryByText(/^Civilian$/u)).toBeNull();
  expect(screen.queryByText(/^Undercover$/u)).toBeNull();
  void fireEvent.press(screen.getByRole("button", { name: "Ada is ready" }));
  expect(mockDispatch).toHaveBeenCalledWith({ type: "confirmHandOff" });
});
