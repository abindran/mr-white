import { render, screen } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { EliminationScreen } from "../src/screens/EliminationScreen.tsx";
import { tokens } from "../src/ui/tokens.ts";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    session: {
      seed: 1,
      stage: "Elimination",
      players: [
        { name: "Ada", role: "Civilian", word: "Sun", alive: true },
        { name: "Bea", role: "Undercover", word: "Moon", alive: false },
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
    } satisfies SessionState,
    dispatch: jest.fn(),
  }),
}));

test("[REQ-POL-007] Eliminated hero centers name and one role chip", async () => {
  await render(<EliminationScreen />);
  const name = screen.getByText("Bea");
  expect(JSON.stringify(name.props["style"])).toContain(
    String(tokens.type.hero.fontSize),
  );
  expect(JSON.stringify(name.props["style"])).toContain(
    tokens.type.hero.fontWeight,
  );
  expect(JSON.stringify(name.props["style"])).toContain('"textAlign":"center"');
  expect(screen.getByLabelText("Bea was Undercover")).toBeTruthy();
  expect(screen.queryByText("Bea was Undercover")).toBeNull();
  const chips = screen.getAllByLabelText("Undercover role chip");
  expect(chips).toHaveLength(1);
  expect(JSON.stringify(chips[0]?.props["style"])).toContain(
    '"alignSelf":"center"',
  );
  expect(screen.getAllByText("Undercover")).toHaveLength(1);
  const continueButton = screen.getByRole("button", {
    name: "Continue after elimination",
  });
  expect(JSON.stringify(continueButton.props["style"])).toContain(
    String(tokens.size.tapMin),
  );
  expect(JSON.stringify(continueButton.parent?.props["style"])).toContain(
    '"marginTop":"auto"',
  );
});
