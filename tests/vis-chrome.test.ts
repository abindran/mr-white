import { AccessibilityInfo, Platform } from "react-native";

import {
  gameCardStyle,
  inputStyle,
  primaryPillStyle,
  secondaryPillStyle,
} from "../src/ui/chrome.ts";
import {
  ENTER_DURATION_MS,
  ENTER_TRANSLATE_Y,
  PRESS_OPACITY,
  primaryPressOpacity,
  readReducedMotion,
  subscribeReducedMotion,
} from "../src/ui/motion.ts";
import { tokens } from "../src/ui/tokens.ts";

test("[REQ-VIS-002] shared card and pill chrome match locked tokens", () => {
  expect(gameCardStyle.backgroundColor).toBe(tokens.color.card);
  expect(gameCardStyle.borderColor).toBe(tokens.color.border);
  expect(gameCardStyle.borderWidth).toBe(tokens.border.cardWidth);
  expect(gameCardStyle.borderRadius).toBe(tokens.radius.card);
  expect(gameCardStyle.padding).toBe(tokens.space.cardPadding);
  expect(gameCardStyle.shadowOffset).toEqual(tokens.shadow.card.offset);
  expect(gameCardStyle.shadowRadius).toBe(tokens.shadow.card.radius);
  expect(gameCardStyle.shadowOpacity).toBe(tokens.shadow.card.opacity);
  expect(gameCardStyle.shadowColor).toBe(tokens.shadow.card.color);
  expect(gameCardStyle.elevation).toBe(tokens.shadow.card.elevation);
  expect(primaryPillStyle.backgroundColor).toBe(tokens.color.primary);
  expect(primaryPillStyle.borderRadius).toBe(tokens.radius.pill);
  expect(secondaryPillStyle.borderRadius).toBe(tokens.radius.pill);
  expect(secondaryPillStyle.borderColor).toBe(tokens.color.controlBorder);
});

test("[REQ-VIS-003] motion helpers expose the locked budget and press opacity", async () => {
  expect(PRESS_OPACITY).toBeCloseTo(0.85);
  expect(ENTER_DURATION_MS).toBe(220);
  expect(ENTER_TRANSLATE_Y).toBe(8);
  expect(primaryPressOpacity(true)).toBeCloseTo(0.85);
  expect(primaryPressOpacity(false)).toBe(1);
  await expect(readReducedMotion()).resolves.toEqual(expect.any(Boolean));
  const unsubscribe = subscribeReducedMotion(() => {
    return;
  });
  unsubscribe();
});

test("[REQ-VIS-003] web reduced-motion uses matchMedia when present", async () => {
  const original = Platform.OS;
  Object.defineProperty(Platform, "OS", { configurable: true, value: "web" });
  const matchMedia = jest.fn(() => ({
    matches: true,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
  Object.defineProperty(globalThis, "matchMedia", {
    configurable: true,
    value: matchMedia,
  });
  await expect(readReducedMotion()).resolves.toBe(true);
  let changeHandler: (() => void) | undefined;
  const matchMediaWithChange = jest.fn(() => ({
    matches: false,
    addEventListener: (_event: string, handler: () => void) => {
      changeHandler = handler;
    },
    removeEventListener: jest.fn(),
  }));
  Object.defineProperty(globalThis, "matchMedia", {
    configurable: true,
    value: matchMediaWithChange,
  });
  const seen: boolean[] = [];
  const unsubscribe = subscribeReducedMotion((value) => {
    seen.push(value);
  });
  changeHandler?.();
  expect(seen).toEqual([false]);
  unsubscribe();
  Object.defineProperty(globalThis, "matchMedia", {
    configurable: true,
    value: undefined,
  });
  await expect(readReducedMotion()).resolves.toBe(false);
  const emptyUnsubscribe = subscribeReducedMotion(() => {
    return;
  });
  emptyUnsubscribe();
  Object.defineProperty(Platform, "OS", {
    configurable: true,
    value: original,
  });
});

test("[REQ-VIS-003] native reduced-motion reads AccessibilityInfo", async () => {
  const original = Platform.OS;
  Object.defineProperty(Platform, "OS", { configurable: true, value: "ios" });
  const spy = jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockResolvedValue(true);
  await expect(readReducedMotion()).resolves.toBe(true);
  spy.mockRestore();
  Object.defineProperty(Platform, "OS", {
    configurable: true,
    value: original,
  });
});

test("[REQ-VIS-005] chrome tap targets keep the locked minimum size", () => {
  expect(primaryPillStyle.minHeight).toBe(tokens.size.tapMin);
  expect(primaryPillStyle.minWidth).toBe(tokens.size.tapMin);
  expect(secondaryPillStyle.minHeight).toBe(tokens.size.tapMin);
  expect(secondaryPillStyle.minWidth).toBe(tokens.size.tapMin);
  expect(inputStyle.minHeight).toBe(tokens.size.tapMin);
  expect(inputStyle.minWidth).toBe(tokens.size.tapMin);
  expect(inputStyle.borderColor).toBe(tokens.color.controlBorder);
});
