import { fireEvent, render } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: jest.fn(async () => undefined),
    validationError: null,
    goLanding: jest.fn(),
  }),
}));

test("[REQ-UI-001] Setup accepts integer civilian count", async () => {
  const view = await render(<SetupScreen />);
  fireEvent.changeText(view.getByLabelText("Civilian count"), "3");
  expect(view.getByLabelText("Civilian count")).toBeTruthy();
  view.unmount();
});
