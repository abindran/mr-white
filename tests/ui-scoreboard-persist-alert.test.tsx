import { render } from "@testing-library/react-native";

import { ScoreboardScreen } from "../src/screens/ScoreboardScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    scoreRows: { name: string; score: number }[];
    goLanding: () => void;
    goSetup: () => void;
    confirmResetScoreboard: () => Promise<boolean>;
    persistenceError: string;
  } => ({
    scoreRows: [{ name: "Ada", score: 2 }],
    goLanding: jest.fn(),
    goSetup: jest.fn(),
    confirmResetScoreboard: jest.fn(async () => true),
    persistenceError: "score-write-failed",
  }),
}));

test("[REQ-SCR-002] Scoreboard shows persistence alert without claiming reset failed", async () => {
  const view = await render(<ScoreboardScreen />);
  expect(
    view.getByText(
      "Could not save on this device. Scores shown may be in memory only.",
    ),
  ).toBeTruthy();
  expect(view.queryByText("Reset failed. Scores unchanged.")).toBeNull();
  view.unmount();
});
