import { render, screen } from "@testing-library/react-native";

import { ClueRoundScreen } from "../src/screens/ClueRoundScreen.tsx";
import { EliminationScreen } from "../src/screens/EliminationScreen.tsx";
import { HandOffScreen } from "../src/screens/HandOffScreen.tsx";
import { RevealScreen } from "../src/screens/RevealScreen.tsx";
import { SummaryScreen } from "../src/screens/SummaryScreen.tsx";
import { VoteScreen } from "../src/screens/VoteScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    session: null,
    dispatch: jest.fn(),
    goScoreboard: jest.fn(),
    playAgainWithSamePlayers: jest.fn(),
    continueAfterSummary: jest.fn(),
  }),
}));

test("[REQ-UI-002] null-session screens render empty shells", async () => {
  for (const Screen of [
    HandOffScreen,
    RevealScreen,
    ClueRoundScreen,
    VoteScreen,
    EliminationScreen,
    SummaryScreen,
  ]) {
    await render(<Screen />);
    expect(screen.queryByRole("header")).toBeNull();
  }
});
