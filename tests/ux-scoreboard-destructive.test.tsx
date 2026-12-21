import { fireEvent, render, screen } from "@testing-library/react-native";

import { ScoreboardScreen } from "../src/screens/ScoreboardScreen.tsx";
import { destructivePillStyle, secondaryPillStyle } from "../src/ui/chrome.ts";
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

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    scoreRows: [],
    confirmResetScoreboard: jest.fn((): Promise<boolean> =>
      Promise.resolve(true),
    ),
    goLanding: jest.fn(),
    continueAfterSummary: jest.fn(),
    persistenceError: null,
  }),
}));

test("[REQ-UX-009] Scoreboard reset confirm is destructive with warning", async () => {
  expect(tokens.color.destructive).toBe("#B91C1C");
  expect(tokens.color.onDestructive).toBe("#FFFFFF");
  expect(destructivePillStyle.backgroundColor).toBe(tokens.color.destructive);
  expect(destructivePillStyle.minHeight).toBe(tokens.size.tapMin);
  expect(
    contrast(tokens.color.onDestructive, tokens.color.destructive),
  ).toBeGreaterThanOrEqual(4.5);
  expect(secondaryPillStyle.backgroundColor).not.toBe(tokens.color.destructive);
  await render(<ScoreboardScreen />);
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Reset scoreboard" })),
  );
  await expect(
    screen.findByText("This clears all scores."),
  ).resolves.toBeTruthy();
  const confirm = screen.getByRole("button", {
    name: "Confirm reset scoreboard",
  });
  const cancel = screen.getByRole("button", {
    name: "Cancel reset scoreboard",
  });
  expect(confirm).toBeTruthy();
  expect(cancel).toBeTruthy();
  expect(confirm.props["style"]).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        backgroundColor: tokens.color.destructive,
        minHeight: tokens.size.tapMin,
      }),
    ]),
  );
  expect(JSON.stringify(cancel.props["style"])).not.toContain(
    tokens.color.destructive,
  );
  expect(JSON.stringify(cancel.props["style"])).toContain(
    `"minHeight":${String(tokens.size.tapMin)}`,
  );
  expect(JSON.stringify(cancel.props["style"])).toContain(
    `"minWidth":${String(tokens.size.tapMin)}`,
  );
});
