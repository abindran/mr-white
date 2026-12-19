import { render } from "@testing-library/react-native";
import type { SessionState } from "../src/engine/types.ts";
import { PlayRouter } from "../src/screens/PlayRouter.tsx";
const stage = "HandOffReveal" as SessionState["stage"];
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
      eliminatedName: 0 ? "Cal" : null,
      eliminatedRole: 0 ? "MrWhite" : null,
      winningTeam: stage === "Summary" ? "Civilians" : null,
      mrWhiteCorrectGuess: false,
    },
    persistenceError: null,
    dispatch: jest.fn(),
    startSetup: jest.fn(async () => undefined),
    validationError: null,
    goLanding: jest.fn(),
    goSetup: jest.fn(),
    goScoreboard: jest.fn(),
    continueAfterSummary: jest.fn(),
    confirmResetScoreboard: jest.fn(async () => true),
    scoreRows: [],
  }),
}));
test("[REQ-UI-008] PlayRouter maps HandOffReveal stage", async () => {
  const view = await render(<PlayRouter />);
  expect(view.getByRole("header", { name: "Pass the device" })).toBeTruthy();
  view.unmount();
});
