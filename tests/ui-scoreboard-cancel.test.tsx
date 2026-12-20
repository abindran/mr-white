import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import { ScoreboardScreen } from "../src/screens/ScoreboardScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    scoreRows: [],
    goLanding: jest.fn(),
    goSetup: jest.fn(),
    confirmResetScoreboard: jest.fn((): Promise<boolean> =>
      Promise.resolve(true),
    ),
    persistenceError: "boom",
  }),
}));

test("[REQ-SCR-002] Scoreboard cancel reset and persistence alert", async () => {
  await render(<ScoreboardScreen />);
  expect(screen.getByLabelText("No scores yet")).toBeTruthy();
  expect(
    screen.getByText(
      "Could not save on this device. Scores shown may be in memory only.",
    ),
  ).toBeTruthy();
  expect(screen.queryByText("Reset failed. Scores unchanged.")).toBeNull();
  void fireEvent.press(
    screen.getByRole("button", { name: "Reset scoreboard" }),
  );
  await waitFor(() => {
    expect(
      screen.getByRole("button", { name: "Cancel reset scoreboard" }),
    ).toBeTruthy();
  });
  void fireEvent.press(
    screen.getByRole("button", { name: "Cancel reset scoreboard" }),
  );
  await waitFor(() => {
    expect(
      screen.getByRole("button", { name: "Reset scoreboard" }),
    ).toBeTruthy();
  });
});
