import { render } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { SummaryScreen } from "../src/screens/SummaryScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    session: SessionState;
    continueAfterSummary: () => void;
    goScoreboard: () => void;
  } => ({
    session: {
      seed: 1,
      stage: "Summary",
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
    continueAfterSummary: jest.fn(),
    goScoreboard: jest.fn(),
  }),
}));

test("[REQ-UI-007] Summary empty when winning team missing", async () => {
  const view = await render(<SummaryScreen />);
  expect(view.queryByRole("header")).toBeNull();
  view.unmount();
});
