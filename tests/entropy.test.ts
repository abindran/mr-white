import { getRandomValues } from "expo-crypto";

import { readSessionSeed } from "../src/session/entropy.ts";

jest.mock("expo-crypto", () => ({
  getRandomValues: jest.fn((values: Uint32Array) => {
    values[0] = 123456789;
    return values;
  }),
}));

test("[REQ-UI-001] readSessionSeed returns Uint32 from expo-crypto", () => {
  expect(readSessionSeed()).toBe(123456789);
  expect(getRandomValues).toHaveBeenCalledWith(expect.any(Uint32Array));
});
