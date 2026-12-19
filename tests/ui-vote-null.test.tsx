import { render } from "@testing-library/react-native";

import { VoteScreen } from "../src/screens/VoteScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    session: null,
    dispatch: jest.fn(),
  }),
}));

test("[REQ-UI-005] Vote null session returns empty view", async () => {
  const view = await render(<VoteScreen />);
  expect(view.queryByRole("header")).toBeNull();
  view.unmount();
});
