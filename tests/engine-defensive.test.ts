import * as assignMod from "../src/engine/assign.ts";
import { fisherYatesShuffle } from "../src/engine/shuffle.ts";
import * as shuffleMod from "../src/engine/shuffle.ts";
import { tieBreak } from "../src/engine/vote.ts";

test("[REQ-GAM-001] fisherYatesShuffle throws when sparse copy yields undefined", () => {
  const items: string[] = [];
  items[1] = "b";
  items[2] = "c";
  expect(() => fisherYatesShuffle(items, () => 0)).toThrow(
    "shuffle index out of range",
  );
});

test("[REQ-GAM-003] assignSession throws when role bag length mismatches", () => {
  const spy = jest
    .spyOn(shuffleMod, "fisherYatesShuffle")
    .mockImplementationOnce((items: readonly unknown[]) => [...items])
    .mockImplementationOnce(() => ["Civilian"] as never);
  expect(() =>
    assignMod.assignSession(
      {
        playerCount: 2,
        names: ["Ada", "Bea"],
        civilians: 1,
        undercovers: 1,
        mrWhites: 0,
        seed: 1,
      },
      [{ civilianWord: "Sun", undercoverWord: "Moon" }],
      null,
    ),
  ).toThrow("role assignment length mismatch");
  spy.mockRestore();
});

test("[REQ-WDL-002] selectWordPair throws when pick index is out of range", () => {
  const spy = jest.spyOn(shuffleMod, "pickIndex").mockReturnValueOnce(99);
  expect(() =>
    assignMod.selectWordPair(
      1,
      [{ civilianWord: "Sun", undercoverWord: "Moon" }],
      null,
    ),
  ).toThrow("word pair index out of range");
  spy.mockRestore();
});

test("[REQ-GAM-005] tieBreak throws when pick index is out of range", () => {
  const spy = jest.spyOn(shuffleMod, "pickIndex").mockReturnValueOnce(5);
  expect(() => tieBreak(1, 1, ["Ada", "Bea"])).toThrow(
    "tie-break index out of range",
  );
  spy.mockRestore();
});
