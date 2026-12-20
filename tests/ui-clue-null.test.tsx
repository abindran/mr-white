import { render, screen } from "@testing-library/react-native";

import { ClueRoundScreen } from "../src/screens/ClueRoundScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    session: null,
    dispatch: jest.fn(),
  }),
}));

test("[REQ-UI-004] ClueRound null session returns empty view", async () => {
  await render(<ClueRoundScreen />);
  expect(screen.queryByRole("header")).toBeNull();
});
