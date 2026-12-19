import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import { ScoreboardScreen } from "../src/screens/ScoreboardScreen.tsx";

const mockConfirmReset = jest.fn((): Promise<boolean> =>
  Promise.resolve(false),
);

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    scoreRows: { name: string; score: number }[];
    goLanding: () => void;
    goSetup: () => void;
    confirmResetScoreboard: typeof mockConfirmReset;
    persistenceError: null;
  } => ({
    scoreRows: [{ name: "Ada", score: 1 }],
    goLanding: jest.fn(),
    goSetup: jest.fn(),
    confirmResetScoreboard: mockConfirmReset,
    persistenceError: null,
  }),
}));

test("[REQ-SCR-002] Scoreboard shows reset failure after confirm write fails", async () => {
  await render(<ScoreboardScreen />);
  void fireEvent.press(
    screen.getByRole("button", { name: "Reset scoreboard" }),
  );
  await waitFor(() => {
    expect(
      screen.getByRole("button", { name: "Confirm reset scoreboard" }),
    ).toBeTruthy();
  });
  void fireEvent.press(
    screen.getByRole("button", { name: "Confirm reset scoreboard" }),
  );
  await waitFor(() => {
    expect(screen.getByText("Reset failed. Scores unchanged.")).toBeTruthy();
  });
});
