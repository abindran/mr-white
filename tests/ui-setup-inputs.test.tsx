import { fireEvent, render } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

const mockStartSetup = jest.fn(async () => undefined);

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: mockStartSetup,
    validationError: null,
    goLanding: jest.fn(),
  }),
}));

test("[REQ-UI-001] Setup integer inputs ignore non-integers and accept integers", async () => {
  const view = await render(<SetupScreen />);
  fireEvent.changeText(view.getByLabelText("Player count"), "abc");
  fireEvent.changeText(view.getByLabelText("Civilian count"), "nope");
  fireEvent.changeText(view.getByLabelText("Undercover count"), "x");
  fireEvent.changeText(view.getByLabelText("Mr White count"), "bad");
  fireEvent.press(view.getByRole("button", { name: "Start session" }));
  expect(mockStartSetup).toHaveBeenCalled();
  const args = mockStartSetup.mock.calls[0]?.[0] as {
    playerCount: number;
    civilians: number;
    undercovers: number;
    mrWhites: number;
  };
  expect(args.playerCount).toBe(4);
  expect(args.civilians).toBe(2);
  expect(args.undercovers).toBe(1);
  expect(args.mrWhites).toBe(1);
  view.unmount();
});
