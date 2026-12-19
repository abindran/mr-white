import { render } from "@testing-library/react-native";

import { PlayRouter } from "../src/screens/PlayRouter.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    view: "landing",
    session: null,
    persistenceError: null,
    dispatch: jest.fn(),
  }),
}));

test("[REQ-UI-008] PlayRouter landing renders empty play shell", async () => {
  const view = await render(<PlayRouter />);
  expect(view.toJSON()).toBeTruthy();
  view.unmount();
});
