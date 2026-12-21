import { render, screen } from "@testing-library/react-native";

import { GuessScreen } from "../src/screens/GuessScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    dispatch: jest.fn(),
    session: {
      wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
    },
  }),
}));

test("[REQ-UX-016] Guess shows a visible Civilian word label", async () => {
  await render(<GuessScreen />);
  expect(screen.getByText("Civilian word")).toBeTruthy();
  expect(screen.getByLabelText("Civilian word guess")).toBeTruthy();
  expect(screen.queryByText("Sun")).toBeNull();
});
