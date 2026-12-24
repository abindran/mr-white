import { render, screen } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { EliminationScreen } from "../src/screens/EliminationScreen.tsx";
import { HandOffScreen } from "../src/screens/HandOffScreen.tsx";
import { tokens } from "../src/ui/tokens.ts";

const sessionBox: { session: SessionState } = {
  session: {
    seed: 1,
    stage: "HandOffReveal",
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
    voteOrder: [],
    voterIndex: 0,
    votes: {},
    revoteTargets: [],
    eliminatedName: "Bea",
    eliminatedRole: "Undercover",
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

test("[REQ-POL-002] Hand-off and Eliminated present type.hero focal copy", async () => {
  sessionBox.session = { ...sessionBox.session, stage: "HandOffReveal" };
  const view = await render(<HandOffScreen />);
  const pass = screen.getByText("Pass the device to Ada");
  expect(JSON.stringify(pass.props["style"])).toContain(
    String(tokens.type.hero.fontSize),
  );
  expect(JSON.stringify(pass.props["style"])).toContain(
    tokens.type.hero.fontWeight,
  );
  expect(screen.getByText("to see your secret")).toBeTruthy();
  expect(screen.getByText("Player 1 of 3")).toBeTruthy();
  expect(screen.queryByText("Sun")).toBeNull();
  expect(screen.queryByText("Civilian")).toBeNull();
  await view.unmount();

  sessionBox.session = { ...sessionBox.session, stage: "Elimination" };
  await render(<EliminationScreen />);
  const name = screen.getByText("Bea");
  expect(JSON.stringify(name.props["style"])).toContain(
    String(tokens.type.hero.fontSize),
  );
  expect(JSON.stringify(name.props["style"])).toContain(
    tokens.type.hero.fontWeight,
  );
});
