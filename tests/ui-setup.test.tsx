import { render, screen, fireEvent } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

const mockStartSetup = jest.fn((): Promise<void> => Promise.resolve());
const mockGoLanding = jest.fn();
const validationState: { error: string | null } = { error: null };

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    startSetup: typeof mockStartSetup;
    validationError: string | null;
    goLanding: typeof mockGoLanding;
  } => ({
    startSetup: mockStartSetup,
    validationError: validationState.error,
    goLanding: mockGoLanding,
  }),
}));

test("[REQ-UI-001] Setup screen shows no word no role and surfaces validation", async () => {
  validationState.error =
    "Player count must be an integer from 3 through 10.";
  await render(<SetupScreen />);
  expect(screen.getByRole("header", { name: "Setup" })).toBeTruthy();
  expect(screen.queryByText("Sun")).toBeNull();
  expect(screen.queryByText(/^Civilian$/u)).toBeNull();
  expect(screen.queryByText(/seed/iu)).toBeNull();
  expect(
    screen.getByRole("alert", {
      name: "Player count must be an integer from 3 through 10.",
    }),
  ).toBeTruthy();
  void fireEvent.press(screen.getByRole("button", { name: "Start session" }));
  expect(mockStartSetup).toHaveBeenCalledWith(
    expect.objectContaining({
      playerCount: 4,
    }),
  );
  void fireEvent.press(screen.getByRole("button", { name: "Back to home" }));
  expect(mockGoLanding).toHaveBeenCalledWith(expect.anything());
});
