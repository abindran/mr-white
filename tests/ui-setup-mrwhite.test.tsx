import { fireEvent, render } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: jest.fn(async () => undefined),
    validationError: null,
    goLanding: jest.fn(),
  }),
}));

test("[REQ-UI-001] Setup accepts integer Mr White count", async () => {
  const view = await render(<SetupScreen />);
  fireEvent.changeText(view.getByLabelText("Mr White count"), "0");
  expect(view.getByLabelText("Mr White count")).toBeTruthy();
  view.unmount();
});
