import { render } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { VoteScreen } from "../src/screens/VoteScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: () => void } => ({
    session: {
      seed: 1,
      stage: "Revote",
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
      voterIndex: 2,
      votes: {},
      revoteTargets: ["Ada", "Bea"],
      eliminatedName: null,
      eliminatedRole: null,
      winningTeam: null,
      mrWhiteCorrectGuess: false,
    },
    dispatch: jest.fn(),
  }),
}));

test("[REQ-UI-005] Revote lists tied targets only", async () => {
  const view = await render(<VoteScreen />);
  expect(view.getByRole("header", { name: "Revote" })).toBeTruthy();
  expect(view.getByRole("button", { name: "Vote for Ada" })).toBeTruthy();
  expect(view.getByRole("button", { name: "Vote for Bea" })).toBeTruthy();
  view.unmount();
});
