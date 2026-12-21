import { render, screen } from "@testing-library/react-native";

import { PlayRouter } from "../src/screens/PlayRouter.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    view: "setup",
    session: null,
    persistenceError: "write failed",
    dispatch: jest.fn(),
    startSetup: jest.fn((): Promise<void> => Promise.resolve()),
    validationError: null,
    validationCode: null,
    rememberedGroup: null,
    skipRememberedPrefill: false,
    goLanding: jest.fn(),
    goSetup: jest.fn(),
    goScoreboard: jest.fn(),
    continueAfterSummary: jest.fn(),
    confirmResetScoreboard: jest.fn((): Promise<boolean> =>
      Promise.resolve(true),
    ),
    scoreRows: [],
  }),
}));

test("[REQ-UI-008] PlayRouter shows Setup with persistence banner", async () => {
  await render(<PlayRouter />);
  expect(screen.getByRole("header", { name: "Setup" })).toBeTruthy();
  expect(
    screen.getByText("Could not save on this device. Will retry."),
  ).toBeTruthy();
});
