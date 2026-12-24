import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { VoteScreen } from "../src/screens/VoteScreen.tsx";
import { outlinedChoiceStyle } from "../src/ui/chrome.ts";
import { tokens } from "../src/ui/tokens.ts";

function channel(value: number): number {
  const scaled = value / 255;
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const value = hex.replace("#", "");
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return (
    0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
  );
}

function contrast(foreground: string, background: string): number {
  const first = luminance(foreground);
  const second = luminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

const mockDispatch = jest.fn();

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: typeof mockDispatch } => ({
    session: {
      seed: 1,
      stage: "Vote",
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
      revoteTargets: [],
      eliminatedName: null,
      eliminatedRole: null,
      winningTeam: null,
      mrWhiteCorrectGuess: false,
    },
    dispatch: mockDispatch,
  }),
}));

test("[REQ-POL-005] Vote selected row uses coral fill and confirm casts", async () => {
  await render(<VoteScreen />);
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
  const selected = JSON.stringify(
    screen.getByRole("button", { name: "Vote for Bea" }).props["style"],
  );
  expect(selected).toContain(tokens.color.chipCoral);
  expect(selected).toContain(`"borderWidth":${String(tokens.border.selected)}`);
  expect(
    screen.getByRole("button", { name: "Vote for Cal" }).props[
      "accessibilityState"
    ],
  ).toEqual(expect.objectContaining({ selected: false }));
  expect(
    JSON.stringify(
      screen.getByRole("button", { name: "Vote for Cal" }).props["style"],
    ),
  ).toContain(outlinedChoiceStyle.backgroundColor);
  expect(mockDispatch).not.toHaveBeenCalled();
  expect(
    contrast(tokens.color.ink, tokens.color.chipCoral),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.controlBorder, tokens.color.chipCoral),
  ).toBeGreaterThanOrEqual(3);
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Confirm vote" })),
  );
  expect(mockDispatch).toHaveBeenCalledWith({
    type: "castVote",
    target: "Bea",
  });
});
