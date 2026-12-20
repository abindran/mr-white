import { render, screen } from "@testing-library/react-native";
import { PlayRouter } from "../src/screens/PlayRouter.tsx";
jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    view: "scoreboard",
    session: null,
    persistenceError: null,
    dispatch: jest.fn(),
    startSetup: jest.fn((): Promise<void> => Promise.resolve()),
    validationError: null,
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

test("[REQ-UI-008] PlayRouter shows Scoreboard view", async () => {
  await render(<PlayRouter />);
  expect(screen.getByRole("header", { name: "Scoreboard" })).toBeTruthy();
});
