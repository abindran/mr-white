import { fireEvent, render } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

const mockStartSetup = jest.fn(async () => undefined);
const mockGoLanding = jest.fn();
let mockValidationError: string | null = null;

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    startSetup: typeof mockStartSetup;
    validationError: string | null;
    goLanding: typeof mockGoLanding;
  } => ({
    startSetup: mockStartSetup,
    validationError: mockValidationError,
    goLanding: mockGoLanding,
  }),
}));

test("[REQ-UI-001] Setup screen shows no word no role and surfaces validation", async () => {
  mockValidationError = "Player count must be an integer from 3 through 10.";
  const view = await render(<SetupScreen />);
  expect(view.getByRole("header", { name: "Setup" })).toBeTruthy();
  expect(view.queryByText("Sun")).toBeNull();
  expect(view.queryByText(/^Civilian$/u)).toBeNull();
  expect(view.queryByText(/seed/iu)).toBeNull();
  expect(
    view.getByRole("alert", {
      name: "Player count must be an integer from 3 through 10.",
    }),
  ).toBeTruthy();
  fireEvent.press(view.getByRole("button", { name: "Start session" }));
  expect(mockStartSetup).toHaveBeenCalled();
  fireEvent.press(view.getByRole("button", { name: "Back to home" }));
  expect(mockGoLanding).toHaveBeenCalled();
  view.unmount();
});
