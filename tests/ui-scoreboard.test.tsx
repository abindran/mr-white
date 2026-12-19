import { fireEvent, render, waitFor } from "@testing-library/react-native";

import { ScoreboardScreen } from "../src/screens/ScoreboardScreen.tsx";

const mockGoLanding = jest.fn();
const mockGoSetup = jest.fn();
const mockConfirmReset = jest.fn(async () => true);

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    scoreRows: { name: string; score: number }[];
    goLanding: typeof mockGoLanding;
    goSetup: typeof mockGoSetup;
    confirmResetScoreboard: typeof mockConfirmReset;
    persistenceError: null;
  } => ({
    scoreRows: [
      { name: "Ada", score: 2 },
      { name: "Bea", score: 1 },
    ],
    goLanding: mockGoLanding,
    goSetup: mockGoSetup,
    confirmResetScoreboard: mockConfirmReset,
    persistenceError: null,
  }),
}));

test("[REQ-SCR-002] Scoreboard lists rows reset and navigation", async () => {
  const view = await render(<ScoreboardScreen />);
  expect(view.getByText("Ada: 2")).toBeTruthy();
  fireEvent.press(view.getByRole("button", { name: "Reset scoreboard" }));
  await waitFor(() => {
    expect(
      view.getByRole("button", { name: "Confirm reset scoreboard" }),
    ).toBeTruthy();
  });
  fireEvent.press(
    view.getByRole("button", { name: "Confirm reset scoreboard" }),
  );
  await waitFor(() => {
    expect(mockConfirmReset).toHaveBeenCalled();
  });
  fireEvent.press(view.getByRole("button", { name: "Back to home" }));
  expect(mockGoLanding).toHaveBeenCalled();
  fireEvent.press(view.getByRole("button", { name: "New setup" }));
  expect(mockGoSetup).toHaveBeenCalled();
  view.unmount();
});
