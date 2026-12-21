import { fireEvent, render, screen } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { RevealScreen } from "../src/screens/RevealScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: () => void } => ({
    session: {
      seed: 1,
      stage: "Reveal",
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
      revealIndex: 2,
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

test("[REQ-UI-003] Reveal for Mr White shows no-word and neither pair word", async () => {
  await render(<RevealScreen />);
  expect(screen.queryByText("You have no word")).toBeNull();
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Show secret" })),
  );
  await expect(screen.findByText("You have no word")).resolves.toBeTruthy();
  expect(screen.queryByText("Sun")).toBeNull();
  expect(screen.queryByText("Moon")).toBeNull();
});
