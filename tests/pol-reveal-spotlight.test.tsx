import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { HandOffScreen } from "../src/screens/HandOffScreen.tsx";
import { RevealScreen } from "../src/screens/RevealScreen.tsx";
import { primaryPillStyle, secondaryPillStyle } from "../src/ui/chrome.ts";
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
const stageBox: { stage: SessionState["stage"] } = { stage: "Reveal" };

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: typeof mockDispatch } => ({
    session: {
      seed: 1,
      stage: stageBox.stage,
      players: [
        { name: "Ada", role: "Civilian", word: "Apple", alive: true },
        { name: "Bea", role: "Undercover", word: "Moon", alive: true },
      ],
      playerOrder: ["Ada", "Bea"],
      wordPair: { civilianWord: "Apple", undercoverWord: "Moon" },
      round: 1,
      speakingOrder: [],
      speakerIndex: 0,
      revealIndex: 0,
      voteOrder: [],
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

test("[REQ-POL-003] Reveal spotlight keeps holder cue, coral panel, and card CTAs", async () => {
  stageBox.stage = "Reveal";
  await render(<RevealScreen />);
  const holderCue = screen.getByText("Ada, your secret");
  expect(holderCue).toBeTruthy();
  expect(JSON.stringify(holderCue.props["style"])).toContain(tokens.color.ink);
  expect(JSON.stringify(holderCue.parent?.props["style"])).toContain(
    tokens.color.card,
  );
  expect(JSON.stringify(holderCue.parent?.props["style"])).not.toContain(
    tokens.color.chipCoral,
  );
  const covered = screen.getByText("Secret covered");
  expect(JSON.stringify(covered.props["style"])).toContain(
    tokens.color.inkMuted,
  );
  expect(JSON.stringify(covered.parent?.props["style"])).toContain(
    tokens.color.chipCoral,
  );
  expect(
    contrast(tokens.color.inkMuted, tokens.color.chipCoral),
  ).toBeGreaterThanOrEqual(4.5);
  const hold = screen.getByRole("button", { name: "Hold to reveal" });
  const show = screen.getByRole("button", { name: "Show secret" });
  expect(JSON.stringify(hold.props["style"])).toContain(
    primaryPillStyle.backgroundColor,
  );
  expect(JSON.stringify(hold.parent?.props["style"])).toContain(
    tokens.color.card,
  );
  expect(JSON.stringify(hold.parent?.props["style"])).not.toContain(
    tokens.color.chipCoral,
  );
  expect(JSON.stringify(show.props["style"])).toContain(
    secondaryPillStyle.backgroundColor,
  );
  expect(JSON.stringify(show.parent?.props["style"])).toContain(
    tokens.color.card,
  );
  expect(JSON.stringify(show.parent?.props["style"])).not.toContain(
    tokens.color.chipCoral,
  );
  await Promise.resolve(fireEvent(hold, "pressIn"));
  const apple = await screen.findByText("Apple");
  expect(JSON.stringify(apple.props["style"])).toContain(
    String(tokens.type.secret.fontSize),
  );
  expect(JSON.stringify(apple.props["style"])).toContain(
    tokens.type.secret.fontWeight,
  );
  expect(JSON.stringify(apple.parent?.props["style"])).toContain(
    tokens.color.chipCoral,
  );
  expect(screen.getByLabelText("Your secret is Apple")).toBeTruthy();
  await Promise.resolve(fireEvent(hold, "pressOut"));
  await waitFor(() => {
    expect(screen.queryByText("Apple")).toBeNull();
  });
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Show secret" })),
  );
  await expect(screen.findByText("Apple")).resolves.toBeTruthy();
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Hide secret" })),
  );
  expect(mockDispatch).toHaveBeenCalledWith({ type: "dismissReveal" });
});

test("[REQ-POL-003] Hand-off before Ada reveal omits the secret", async () => {
  stageBox.stage = "HandOffReveal";
  await render(<HandOffScreen />);
  expect(screen.getByText("Pass the device to Ada")).toBeTruthy();
  expect(screen.queryByText("Apple")).toBeNull();
});
