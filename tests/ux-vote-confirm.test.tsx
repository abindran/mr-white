import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { VoteScreen } from "../src/screens/VoteScreen.tsx";
import { outlinedChoiceStyle, primaryPillStyle } from "../src/ui/chrome.ts";

const mockDispatch = jest.fn();
const stageBox: { stage: SessionState["stage"] } = { stage: "Vote" };

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: typeof mockDispatch } => ({
    session: {
      seed: 1,
      stage: stageBox.stage,
      players: [
        { name: "Ada", role: "Civilian", word: "Sun", alive: true },
        { name: "Bea", role: "Undercover", word: "Moon", alive: true },
        { name: "Cal", role: "MrWhite", word: null, alive: true },
      ],
      playerOrder: ["Ada", "Bea", "Cal"],
      wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
      round: 1,
      speakingOrder: [],
      speakerIndex: 0,
      revealIndex: 0,
      voteOrder: ["Ada", "Bea", "Cal"],
      voterIndex: 0,
      votes: {},
      revoteTargets: ["Bea", "Cal"],
      eliminatedName: null,
      eliminatedRole: null,
      winningTeam: null,
      mrWhiteCorrectGuess: false,
    },
    dispatch: mockDispatch,
  }),
}));

test("[REQ-UX-006] Vote and Revote select then Confirm vote", async () => {
  expect(outlinedChoiceStyle.backgroundColor).not.toBe(
    primaryPillStyle.backgroundColor,
  );
  stageBox.stage = "Vote";
  const view = await render(<VoteScreen />);
  const confirm = screen.getByRole("button", { name: "Confirm vote" });
  expect(confirm.props["accessibilityState"]).toEqual(
    expect.objectContaining({ disabled: true }),
  );
  await Promise.resolve(fireEvent.press(confirm));
  expect(mockDispatch).not.toHaveBeenCalled();
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Vote for Bea" })),
  );
  await waitFor(() => {
    expect(
      screen.getByRole("button", { name: "Vote for Bea" }).props[
        "accessibilityState"
      ],
    ).toEqual(expect.objectContaining({ selected: true }));
  });
  expect(screen.getByText(/✓/u)).toBeTruthy();
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Confirm vote" })),
  );
  expect(mockDispatch).toHaveBeenCalledWith({
    type: "castVote",
    target: "Bea",
  });
  await view.unmount();
  mockDispatch.mockClear();
  stageBox.stage = "Revote";
  await render(<VoteScreen />);
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Vote for Cal" })),
  );
  await waitFor(() => {
    expect(
      screen.getByRole("button", { name: "Vote for Cal" }).props[
        "accessibilityState"
      ],
    ).toEqual(expect.objectContaining({ selected: true }));
  });
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Confirm vote" })),
  );
  expect(mockDispatch).toHaveBeenCalledWith({
    type: "castVote",
    target: "Cal",
  });
});
