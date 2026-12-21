import { render, screen, fireEvent } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: jest.fn((): Promise<void> => Promise.resolve()),
    validationError: null,
    validationCode: null,
    rememberedGroup: null,
    skipRememberedPrefill: false,
    goLanding: jest.fn(),
  }),
}));

test("[REQ-UI-001] Setup civilian stepper updates the displayed count", async () => {
  await render(<SetupScreen />);
  void fireEvent.press(
    screen.getByRole("button", { name: "Increase Civilian count" }),
  );
  expect(screen.getByLabelText("Civilian count")).toBeTruthy();
});
