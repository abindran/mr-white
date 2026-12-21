import {
  inputStyle,
  primaryPillStyle,
  secondaryPillStyle,
} from "../src/ui/chrome.ts";
import { tokens } from "../src/ui/tokens.ts";

test("[REQ-VIS-005] primary pill minimum size equals tapMin", () => {
  expect(primaryPillStyle.minHeight).toBe(tokens.size.tapMin);
  expect(primaryPillStyle.minWidth).toBe(tokens.size.tapMin);
  expect(tokens.size.tapMin).toBe(44);
});

test("[REQ-VIS-005] secondary pills and inputs keep the same tap minimum", () => {
  expect(secondaryPillStyle.minHeight).toBe(tokens.size.tapMin);
  expect(secondaryPillStyle.minWidth).toBe(tokens.size.tapMin);
  expect(inputStyle.minHeight).toBe(tokens.size.tapMin);
  expect(inputStyle.minWidth).toBe(tokens.size.tapMin);
});
