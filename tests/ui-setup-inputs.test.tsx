import { render, screen, fireEvent } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

const mockStartSetup = jest.fn((): Promise<void> => Promise.resolve());

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: mockStartSetup,
    validationError: null,
    goLanding: jest.fn(),
  }),
}));

test("[REQ-UI-001] Setup integer inputs ignore non-integers and accept integers", async () => {
  await render(<SetupScreen />);
  void fireEvent.changeText(screen.getByLabelText("Player count"), "abc");
  void fireEvent.changeText(screen.getByLabelText("Civilian count"), "nope");
  void fireEvent.changeText(screen.getByLabelText("Undercover count"), "x");
  void fireEvent.changeText(screen.getByLabelText("Mr White count"), "bad");
  void fireEvent.press(screen.getByRole("button", { name: "Start session" }));
  expect(mockStartSetup).toHaveBeenCalledWith(
    expect.objectContaining({
      playerCount: 4,
      civilians: 2,
      undercovers: 1,
      mrWhites: 1,
    }),
  );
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
});
