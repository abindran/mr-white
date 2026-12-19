import { render } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { HandOffScreen } from "../src/screens/HandOffScreen.tsx";

jest.mock("../src/engine/index.ts", () => {
  const actual = jest.requireActual(
    "../src/engine/index.ts",
  ) as typeof import("../src/engine/index.ts");
  return {
    ...actual,
    currentHolder: (): string | null => null,
  };
});

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: () => void } => ({
    session: {
      seed: 1,
      stage: "HandOffReveal",
      players: [{ name: "Ada", role: "Civilian", word: "Sun", alive: true }],
      playerOrder: ["Ada"],
      wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
      round: 0,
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
    dispatch: jest.fn(),
  }),
}));

test("[REQ-UI-002] HandOff falls back to Unknown holder", async () => {
  const view = await render(<HandOffScreen />);
  expect(view.getByLabelText("Pass the device to Unknown")).toBeTruthy();
  view.unmount();
});
