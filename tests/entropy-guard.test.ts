import { readSessionSeed } from "../src/session/entropy.ts";

jest.mock("expo-crypto", () => ({
  getRandomValues: jest.fn((values: Uint32Array) => values),
}));

test("[REQ-UI-001] readSessionSeed throws when buffer slot missing", () => {
  const Original = globalThis.Uint32Array;
  // @ts-expect-error test double
  globalThis.Uint32Array = function Mocked() {
    return { 0: undefined, length: 1 };
  };
  try {
    expect(() => readSessionSeed()).toThrow("entropy read failed");
  } finally {
    globalThis.Uint32Array = Original;
  }
});
