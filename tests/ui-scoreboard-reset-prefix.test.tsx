import { render, screen } from "@testing-library/react-native";

import { ScoreboardScreen } from "../src/screens/ScoreboardScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    scoreRows: { name: string; score: number }[];
    goLanding: () => void;
    goSetup: () => void;
    confirmResetScoreboard: () => Promise<boolean>;
    persistenceError: string;
  } => ({
    scoreRows: [{ name: "Ada", score: 1 }],
    goLanding: jest.fn(),
    goSetup: jest.fn(),
    confirmResetScoreboard: jest.fn((): Promise<boolean> =>
      Promise.resolve(false),
    ),
    persistenceError: "reset:denied",
  }),
}));

test("[REQ-SCR-002] Scoreboard treats reset-prefixed persistence as reset failure", async () => {
  await render(<ScoreboardScreen />);
  expect(screen.getByText("Reset failed. Scores unchanged.")).toBeTruthy();
  expect(
    screen.queryByText(
      "Could not save on this device. Scores shown may be in memory only.",
    ),
  ).toBeNull();
});
