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

test("[REQ-UI-001] Setup roster length grows with Add player", async () => {
  await render(<SetupScreen />);
  void fireEvent.press(screen.getByRole("button", { name: "Add player" }));
  await expect(screen.findByLabelText("Player name 5")).resolves.toBeTruthy();
});
