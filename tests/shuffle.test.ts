import { fisherYatesShuffle, pickIndex } from "../src/engine/index.ts";

test("[REQ-GAM-001] fisherYatesShuffle leaves length-0 and length-1 arrays unchanged", () => {
  const emptyNext = (): number => 0;
  expect(fisherYatesShuffle([], emptyNext)).toEqual([]);
  expect(fisherYatesShuffle(["only"], emptyNext)).toEqual(["only"]);
});

test("[REQ-GAM-001] pickIndex uses modulo of the next draw", () => {
  expect(pickIndex(3, () => 5)).toBe(2);
});

test("[REQ-GAM-001] pickIndex rejects non-positive length", () => {
  expect(() => pickIndex(0, () => 1)).toThrow(
    "pickIndex requires a positive length",
  );
  expect(() => pickIndex(-1, () => 1)).toThrow(
    "pickIndex requires a positive length",
  );
});
