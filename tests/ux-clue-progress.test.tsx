import { render, screen } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { ClueRoundScreen } from "../src/screens/ClueRoundScreen.tsx";
import { tokens } from "../src/ui/tokens.ts";

const sessionBox: { session: SessionState } = {
  session: {
    seed: 1,
    stage: "ClueRound",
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
    voteOrder: [],
    voterIndex: 0,
    votes: {},
    revoteTargets: [],
    eliminatedName: null,
    eliminatedRole: null,
    winningTeam: null,
    mrWhiteCorrectGuess: false,
  },
};

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    session: sessionBox.session,
    dispatch: jest.fn(),
  }),
}));

test("[REQ-UX-007] Clue Round shows speaker progress without secrets", async () => {
  sessionBox.session = { ...sessionBox.session, speakerIndex: 0 };
  const view = await render(<ClueRoundScreen />);
  expect(screen.getByText("Speaker 1 of 3")).toBeTruthy();
  expect(screen.getByText("→ Ada")).toBeTruthy();
  expect(screen.getByLabelText("Current speaker Ada")).toBeTruthy();
  expect(screen.getByText("Speaking")).toBeTruthy();
  expect(screen.getAllByText("Upcoming")).toHaveLength(2);
  expect(screen.getByLabelText("Bea upcoming")).toBeTruthy();
  expect(screen.getByLabelText("Cal upcoming")).toBeTruthy();
  expect(tokens.color.chipAmber).toBe("#FEF3C7");
  expect(
    JSON.stringify(screen.getByText("→ Ada").parent?.props["style"]),
  ).toContain(tokens.color.chipAmber);
  expect(
    JSON.stringify(screen.getByLabelText("Bea upcoming").props["style"]),
  ).toContain(String(tokens.size.tapMin));
  expect(screen.queryByText("Sun")).toBeNull();
  expect(screen.queryByText("Civilian")).toBeNull();
  await view.unmount();
  sessionBox.session = { ...sessionBox.session, speakerIndex: 1 };
  await render(<ClueRoundScreen />);
  expect(screen.getByText("Speaker 2 of 3")).toBeTruthy();
  expect(screen.getByText("Spoken")).toBeTruthy();
  expect(screen.getByLabelText("Ada already spoken")).toBeTruthy();
  expect(screen.getByText("Speaking")).toBeTruthy();
  expect(screen.getByText("→ Bea")).toBeTruthy();
});
