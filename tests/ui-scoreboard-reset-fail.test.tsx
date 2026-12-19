import { fireEvent, render, waitFor } from "@testing-library/react-native";

import { ScoreboardScreen } from "../src/screens/ScoreboardScreen.tsx";

const mockConfirmReset = jest.fn(async () => false);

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
  const view = await render(<ScoreboardScreen />);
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
    expect(view.getByText("Reset failed. Scores unchanged.")).toBeTruthy();
  });
  view.unmount();
});
