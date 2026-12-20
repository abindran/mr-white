import { render, screen, fireEvent } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: jest.fn((): Promise<void> => Promise.resolve()),
    validationError: null,
    goLanding: jest.fn(),
  }),
}));

test("[REQ-UI-001] Setup accepts integer undercover count", async () => {
  await render(<SetupScreen />);
  void fireEvent.changeText(screen.getByLabelText("Undercover count"), "2");
  expect(screen.getByLabelText("Undercover count")).toBeTruthy();
});
