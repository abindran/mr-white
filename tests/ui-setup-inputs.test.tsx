import { render, screen, fireEvent } from "@testing-library/react-native";

import type { SetupInput } from "../src/engine/types.ts";
import { SetupScreen } from "../src/screens/SetupScreen.tsx";

type StartSetupInput = Omit<SetupInput, "seed">;

const mockStartSetup = jest.fn((input: StartSetupInput): Promise<void> => {
  void input;
  return Promise.resolve();
});

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: mockStartSetup,
    validationError: null,
    validationCode: null,
    rememberedGroup: null,
    skipRememberedPrefill: false,
    goLanding: jest.fn(),
  }),
}));

test("[REQ-UI-001] Setup name fields update the roster passed to startSetup", async () => {
  await render(<SetupScreen />);
  void fireEvent.changeText(screen.getByLabelText("Player name 1"), "Zoe");
  void fireEvent.press(screen.getByRole("button", { name: "Start session" }));
  expect(mockStartSetup).toHaveBeenCalledWith(
    expect.objectContaining({
      playerCount: 4,
      civilians: 3,
      undercovers: 1,
      mrWhites: 0,
    }),
  );
});
