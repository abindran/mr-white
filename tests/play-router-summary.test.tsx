import { render, screen } from "@testing-library/react-native";
import type { SessionState } from "../src/engine/types.ts";
import { PlayRouter } from "../src/screens/PlayRouter.tsx";
const stage = "Summary" as SessionState["stage"];
jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    view: "play",
    session: {
      seed: 1,
      stage,
      players: [
        { name: "Ada", role: "Civilian", word: "Sun", alive: true },
        { name: "Bea", role: "Undercover", word: "Moon", alive: true },
        { name: "Cal", role: "MrWhite", word: null, alive: true },
      ],
      playerOrder: ["Ada", "Bea", "Cal"],
      wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
      round: 1,
      speakingOrder: ["Ada", "Bea", "Cal"],
      speakerIndex: 0,
      revealIndex: 0,
      voteOrder: ["Ada", "Bea", "Cal"],
      voterIndex: 0,
      votes: {},
      revoteTargets: [],
      eliminatedName: null,
      eliminatedRole: null,
      winningTeam: "Civilians",
      mrWhiteCorrectGuess: false,
    },
    persistenceError: null,
    dispatch: jest.fn(),
    startSetup: jest.fn((): Promise<void> => Promise.resolve()),
    validationError: null,
    goLanding: jest.fn(),
    goSetup: jest.fn(),
    goScoreboard: jest.fn(),
    playAgainWithSamePlayers: jest.fn(),
    continueAfterSummary: jest.fn(),
    confirmResetScoreboard: jest.fn((): Promise<boolean> =>
      Promise.resolve(true),
    ),
    scoreRows: [],
  }),
}));

test("[REQ-UI-008] PlayRouter maps Summary stage", async () => {
  await render(<PlayRouter />);
  expect(screen.getByText("Session summary")).toBeTruthy();
});
