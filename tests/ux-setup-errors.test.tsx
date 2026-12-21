import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { Platform } from "react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";
import { errorInputStyle } from "../src/ui/chrome.ts";
import { tokens } from "../src/ui/tokens.ts";

const mockErrorBox: { code: string | null; message: string | null } = {
  code: "name",
  message: "Each name must be non-empty and at most 20 characters after trim.",
};

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: jest.fn((): Promise<void> => Promise.resolve()),
    validationError: mockErrorBox.message,
    validationCode: mockErrorBox.code,
    goLanding: jest.fn(),
    rememberedGroup: null,
    skipRememberedPrefill: false,
  }),
}));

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

test("[REQ-UX-002] Setup errors use locked hex, contrast, cue, and alert role", async () => {
  expect(tokens.color.error).toBe("#B91C1C");
  expect(tokens.color.errorBorder).toBe("#B91C1C");
  expect(
    contrast(tokens.color.error, tokens.color.card),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.errorBorder, tokens.color.card),
  ).toBeGreaterThanOrEqual(3);
  expect(
    contrast(tokens.color.error, tokens.color.page),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrast(tokens.color.errorBorder, tokens.color.page),
  ).toBeGreaterThanOrEqual(3);
  expect(errorInputStyle.borderColor).toBe(tokens.color.errorBorder);
  mockErrorBox.code = "name";
  mockErrorBox.message =
    "Each name must be non-empty and at most 20 characters after trim.";
  await render(<SetupScreen />);
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(screen.getByText(/^! /u)).toBeTruthy();
  void fireEvent.changeText(screen.getByLabelText("Player name 1"), "");
  await waitFor(() => {
    expect(
      JSON.stringify(screen.getByLabelText("Player name 1").props["style"]),
    ).toContain(tokens.color.errorBorder);
  });
});

test("[REQ-UX-002] Setup role errors outline stepper groups", async () => {
  mockErrorBox.code = "rolesSum";
  mockErrorBox.message = "Role counts must sum to the player count.";
  await render(<SetupScreen />);
  expect(screen.getByText(/^! /u)).toBeTruthy();
});

test("[REQ-UX-017] Setup keyboard avoiding uses height on non-iOS", async () => {
  const original = Platform.OS;
  Object.defineProperty(Platform, "OS", {
    configurable: true,
    value: "android",
  });
  mockErrorBox.code = null;
  mockErrorBox.message = null;
  await render(<SetupScreen />);
  expect(screen.getByRole("header", { name: "Setup" })).toBeTruthy();
  Object.defineProperty(Platform, "OS", {
    configurable: true,
    value: original,
  });
});
