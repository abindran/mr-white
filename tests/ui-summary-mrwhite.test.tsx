import { render, screen } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { SummaryScreen } from "../src/screens/SummaryScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    session: SessionState;
    goScoreboard: () => void;
    playAgainWithSamePlayers: () => void;
    continueAfterSummary: () => void;
  } => ({
    session: {
      seed: 1,
      stage: "Summary",
      players: [
        { name: "Ada", role: "Civilian", word: "Sun", alive: true },
        { name: "Cal", role: "MrWhite", word: null, alive: false },
      ],
      playerOrder: ["Ada", "Cal"],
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
      winningTeam: "MrWhite",
      mrWhiteCorrectGuess: true,
    },
    goScoreboard: jest.fn(),
    playAgainWithSamePlayers: jest.fn(),
    continueAfterSummary: jest.fn(),
  }),
}));

test("[REQ-UI-007] Summary shows Mr. White winner label", async () => {
  await render(<SummaryScreen />);
  expect(screen.getByText("Mr. White won")).toBeTruthy();
});
