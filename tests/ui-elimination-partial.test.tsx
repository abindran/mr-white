import { render } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { EliminationScreen } from "../src/screens/EliminationScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: () => void } => ({
    session: {
      seed: 1,
      stage: "Elimination",
      players: [{ name: "Ada", role: "Civilian", word: "Sun", alive: false }],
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
      eliminatedRole: "Civilian",
      winningTeam: null,
      mrWhiteCorrectGuess: false,
    },
    dispatch: jest.fn(),
  }),
}));

test("[REQ-UI-006] Elimination empty when eliminated name missing", async () => {
  const view = await render(<EliminationScreen />);
  expect(view.queryByRole("header")).toBeNull();
  view.unmount();
});
