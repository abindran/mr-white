import { render } from "@testing-library/react-native";
import { PlayRouter } from "../src/screens/PlayRouter.tsx";
jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    view: "scoreboard",
    session: null,
    persistenceError: null,
    dispatch: jest.fn(),
    startSetup: jest.fn(async () => undefined),
    validationError: null,
    goLanding: jest.fn(),
    goSetup: jest.fn(),
    goScoreboard: jest.fn(),
    continueAfterSummary: jest.fn(),
    confirmResetScoreboard: jest.fn(async () => true),
    scoreRows: [],
  }),
}));
test("[REQ-UI-008] PlayRouter shows Scoreboard view", async () => {
  const view = await render(<PlayRouter />);
  expect(view.getByRole("header", { name: "Scoreboard" })).toBeTruthy();
  view.unmount();
});
