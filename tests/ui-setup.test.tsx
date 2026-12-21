import { render, screen, fireEvent } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

const mockStartSetup = jest.fn((): Promise<void> => Promise.resolve());
const mockGoLanding = jest.fn();
const validationState: { error: string | null } = { error: null };

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    startSetup: typeof mockStartSetup;
    validationError: string | null;
    validationCode: string | null;
    rememberedGroup: null;
    skipRememberedPrefill: boolean;
    goLanding: typeof mockGoLanding;
  } => ({
    startSetup: mockStartSetup,
    validationError: validationState.error,
    validationCode: validationState.error === null ? null : "name",
    rememberedGroup: null,
    skipRememberedPrefill: false,
    goLanding: mockGoLanding,
  }),
}));

test("[REQ-UI-001] Setup screen shows no word no role and surfaces validation", async () => {
  validationState.error =
    "Each name must be non-empty and at most 20 characters after trim.";
  await render(<SetupScreen />);
  expect(screen.getByRole("header", { name: "Setup" })).toBeTruthy();
  expect(screen.queryByText("Sun")).toBeNull();
  expect(screen.queryByText(/^Civilian$/u)).toBeNull();
  expect(screen.queryByText(/seed/iu)).toBeNull();
  expect(screen.getByRole("alert")).toBeTruthy();
  void fireEvent.press(screen.getByRole("button", { name: "Start session" }));
  expect(mockStartSetup).toHaveBeenCalledWith(
    expect.objectContaining({
      playerCount: 4,
    }),
  );
  void fireEvent.press(screen.getByRole("button", { name: "Back to home" }));
  expect(mockGoLanding).toHaveBeenCalledWith(expect.anything());
});
