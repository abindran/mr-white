import { readSessionSeed } from "../src/session/entropy.ts";

jest.mock("expo-crypto", () => ({
  getRandomValues: jest.fn((values: Uint32Array) => values),
}));

function MockedUint32Array(): { 0: undefined; length: number } {
  return { 0: undefined, length: 1 };
}

test("[REQ-UI-001] readSessionSeed throws when buffer slot missing", () => {
  const Original = Uint32Array;
  Reflect.set(globalThis, "Uint32Array", MockedUint32Array);
  try {
    expect(() => readSessionSeed()).toThrow("entropy read failed");
  } finally {
    Reflect.set(globalThis, "Uint32Array", Original);
  }
});
