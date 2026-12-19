import { render } from "@testing-library/react-native";

import { PlayRouter } from "../src/screens/PlayRouter.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    view: "scoreboard";
    session: null;
    persistenceError: string;
  } => ({
    view: "scoreboard",
    session: null,
    persistenceError: "reset:denied",
  }),
}));

jest.mock("../src/screens/ScoreboardScreen.tsx", () => ({
  ScoreboardScreen: (): null => null,
}));

test("[REQ-SCR-002] PlayRouter hides persistence banner for reset failures", async () => {
  const view = await render(<PlayRouter />);
  expect(
    view.queryByText("Could not save on this device. Will retry."),
  ).toBeNull();
  view.unmount();
});
