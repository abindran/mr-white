import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import { ScoreboardScreen } from "../src/screens/ScoreboardScreen.tsx";

const mockGoLanding = jest.fn();
const mockContinueAfterSummary = jest.fn();
const mockConfirmReset = jest.fn((): Promise<boolean> => Promise.resolve(true));

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    scoreRows: { name: string; score: number }[];
    goLanding: typeof mockGoLanding;
    continueAfterSummary: typeof mockContinueAfterSummary;
    confirmResetScoreboard: typeof mockConfirmReset;
    persistenceError: null;
  } => ({
    scoreRows: [
      { name: "Ada", score: 2 },
      { name: "Bea", score: 1 },
    ],
    goLanding: mockGoLanding,
    continueAfterSummary: mockContinueAfterSummary,
    confirmResetScoreboard: mockConfirmReset,
    persistenceError: null,
  }),
}));

test("[REQ-SCR-002] Scoreboard lists rows reset and navigation", async () => {
  await render(<ScoreboardScreen />);
  expect(screen.getByText("Ada: 2")).toBeTruthy();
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
    expect(mockConfirmReset).toHaveBeenCalledWith();
  });
  void fireEvent.press(screen.getByRole("button", { name: "Back to home" }));
  expect(mockGoLanding).toHaveBeenCalledWith(expect.anything());
  void fireEvent.press(screen.getByRole("button", { name: "New setup" }));
  expect(mockContinueAfterSummary).toHaveBeenCalledWith(expect.anything());
});
