import { render } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { GuessScreen } from "../src/screens/GuessScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: () => void } => ({
    session: {
      seed: 1,
      stage: "Guess",
      players: [
        { name: "Ada", role: "Civilian", word: "Sun", alive: true },
        { name: "Bea", role: "Undercover", word: "Moon", alive: true },
        { name: "Cal", role: "MrWhite", word: null, alive: false },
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
      eliminatedName: "Cal",
      eliminatedRole: "MrWhite",
      winningTeam: null,
      mrWhiteCorrectGuess: false,
    },
    dispatch: jest.fn(),
  }),
}));

test("[REQ-UI-006] Guess never shows the civilian word", async () => {
  const view = await render(<GuessScreen />);
  expect(view.getByRole("header", { name: "Mr. White guess" })).toBeTruthy();
  expect(view.queryByText("Sun")).toBeNull();
  expect(view.queryByText("Moon")).toBeNull();
  view.unmount();
});
