import { render, screen } from "@testing-library/react-native";

import type { Role, SessionState } from "../src/engine/types.ts";
import { EliminationScreen } from "../src/screens/EliminationScreen.tsx";
import { SummaryScreen } from "../src/screens/SummaryScreen.tsx";
import { primaryPillStyle, secondaryPillStyle } from "../src/ui/chrome.ts";
import { tokens } from "../src/ui/tokens.ts";

const roleBox: { role: Role; name: string } = {
  role: "Undercover",
  name: "Bea",
};

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    session: {
      seed: 1,
      stage: "Elimination",
      players: [
        { name: "Ada", role: "Civilian", word: "Sun", alive: true },
        { name: "Bea", role: roleBox.role, word: "Moon", alive: false },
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
      eliminatedName: roleBox.name,
      eliminatedRole: roleBox.role,
      winningTeam: "Civilians",
      mrWhiteCorrectGuess: false,
    } satisfies SessionState,
    dispatch: jest.fn(),
    continueAfterSummary: jest.fn(),
    playAgainWithSamePlayers: jest.fn(),
    goScoreboard: jest.fn(),
  }),
}));

test("[REQ-UX-015] Elimination chips cover all roles and Summary primary CTA", async () => {
  expect(tokens.color.chipIndigo).toBe("#EEF0FF");
  expect(tokens.color.chipTeal).toBe("#E6F7F4");
  expect(tokens.color.chipAmber).toBe("#FEF3C7");
  for (const entry of [
    { role: "Civilian" as const, name: "Ada", label: "Civilian" },
    { role: "Undercover" as const, name: "Bea", label: "Undercover" },
    { role: "MrWhite" as const, name: "Cal", label: "Mr. White" },
  ]) {
    roleBox.role = entry.role;
    roleBox.name = entry.name;
    const view = await render(<EliminationScreen />);
    expect(
      screen.getByLabelText(`${entry.name} was ${entry.label}`),
    ).toBeTruthy();
    expect(screen.getByText(entry.label)).toBeTruthy();
    expect(screen.getByLabelText(`${entry.label} role chip`)).toBeTruthy();
    const chip = screen.getByLabelText(`${entry.label} role chip`);
    const fill =
      entry.role === "Civilian"
        ? tokens.color.chipIndigo
        : entry.role === "Undercover"
          ? tokens.color.chipTeal
          : tokens.color.chipAmber;
    expect(JSON.stringify(chip.props["style"])).toContain(fill);
    await view.unmount();
  }
  await render(<SummaryScreen />);
  const playAgain = screen.getByRole("button", {
    name: "Play again with same players",
  });
  const newSetup = screen.getByRole("button", { name: "New setup" });
  expect(playAgain).toBeTruthy();
  expect(newSetup).toBeTruthy();
  expect(JSON.stringify(playAgain.props["style"])).toContain(
    primaryPillStyle.backgroundColor,
  );
  expect(JSON.stringify(newSetup.props["style"])).toContain(
    secondaryPillStyle.backgroundColor,
  );
  expect(screen.queryByRole("button", { name: "Play again" })).toBeNull();
});
