import { fireEvent, render, waitFor } from "@testing-library/react-native";

import { ScoreboardScreen } from "../src/screens/ScoreboardScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    scoreRows: [],
    goLanding: jest.fn(),
    goSetup: jest.fn(),
    confirmResetScoreboard: jest.fn(async () => true),
    persistenceError: "boom",
  }),
}));

test("[REQ-SCR-002] Scoreboard cancel reset and persistence alert", async () => {
  const view = await render(<ScoreboardScreen />);
  expect(view.getByLabelText("No scores yet")).toBeTruthy();
  expect(
    view.getByText(
      "Could not save on this device. Scores shown may be in memory only.",
    ),
  ).toBeTruthy();
  expect(view.queryByText("Reset failed. Scores unchanged.")).toBeNull();
  fireEvent.press(view.getByRole("button", { name: "Reset scoreboard" }));
  await waitFor(() => {
    expect(
      view.getByRole("button", { name: "Cancel reset scoreboard" }),
    ).toBeTruthy();
  });
  fireEvent.press(
    view.getByRole("button", { name: "Cancel reset scoreboard" }),
  );
  await waitFor(() => {
    expect(view.getByRole("button", { name: "Reset scoreboard" })).toBeTruthy();
  });
  view.unmount();
});
