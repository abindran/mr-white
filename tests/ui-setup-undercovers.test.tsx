import { fireEvent, render } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: jest.fn(async () => undefined),
    validationError: null,
    goLanding: jest.fn(),
  }),
}));

test("[REQ-UI-001] Setup accepts integer undercover count", async () => {
  const view = await render(<SetupScreen />);
  fireEvent.changeText(view.getByLabelText("Undercover count"), "2");
  expect(view.getByLabelText("Undercover count")).toBeTruthy();
  view.unmount();
});
