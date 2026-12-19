import * as fc from "fast-check";

import {
  assignSession,
  buildRoleBag,
  compareStableName,
  selectWordPair,
  stableNameOrder,
} from "../src/engine/index.ts";
import type { SetupInput, WordPair } from "../src/engine/types.ts";
import { WORD_LIST } from "../src/words/list.ts";

const FIXTURE_PAIRS: WordPair[] = [
  { civilianWord: "Apple", undercoverWord: "Orange" },
  { civilianWord: "Cat", undercoverWord: "Dog" },
  { civilianWord: "Sun", undercoverWord: "Moon" },
];

test("[REQ-GAM-003] buildRoleBag orders Civilian then Undercover then MrWhite", () => {
  expect(buildRoleBag(2, 1, 1)).toEqual([
    "Civilian",
    "Civilian",
    "Undercover",
    "MrWhite",
  ]);
});

test("[REQ-GAM-003] assignSession trims names and assigns words by role", () => {
  const input: SetupInput = {
    playerCount: 5,
    names: [" Ada ", "Bea", "Cal", "Deb", "Eve"],
    civilians: 3,
    undercovers: 1,
    mrWhites: 1,
    seed: 1,
  };
  const result = assignSession(input, FIXTURE_PAIRS, null);
  expect(result.players).toHaveLength(5);
  expect(result.players.every((p) => p.alive)).toBe(true);
  const roles = result.players.map((p) => p.role);
  expect(roles.filter((r) => r === "Civilian")).toHaveLength(3);
  expect(roles.filter((r) => r === "Undercover")).toHaveLength(1);
  expect(roles.filter((r) => r === "MrWhite")).toHaveLength(1);
  for (const player of result.players) {
    const expectedWord =
      player.role === "Civilian"
        ? result.wordPair.civilianWord
        : player.role === "Undercover"
          ? result.wordPair.undercoverWord
          : null;
    expect(player.word).toBe(expectedWord);
  }
});

test("[REQ-GAM-003] stable name order uses localeCompare en", () => {
  expect(stableNameOrder(["Cal", "Ada", "Bea"])).toEqual([
    "Ada",
    "Bea",
    "Cal",
  ]);
  expect(compareStableName("Ada", "Bea")).toBeLessThan(0);
});

test("[REQ-WDL-002] assignSession applies last-pair exclusion", () => {
  const input: SetupInput = {
    playerCount: 5,
    names: ["Ada", "Bea", "Cal", "Deb", "Eve"],
    civilians: 3,
    undercovers: 1,
    mrWhites: 1,
    seed: 9,
  };
  const withExclusion = assignSession(input, FIXTURE_PAIRS, {
    civilianWord: "Apple",
    undercoverWord: "Orange",
  });
  expect(withExclusion.wordPair).toEqual({
    civilianWord: "Sun",
    undercoverWord: "Moon",
  });
});

test("[REQ-WDL-002] selectWordPair trims pair identity for exclusion match", () => {
  const pair = selectWordPair(
    9,
    FIXTURE_PAIRS,
    { civilianWord: " Apple ", undercoverWord: " Orange " },
  );
  expect(pair).toEqual({ civilianWord: "Sun", undercoverWord: "Moon" });
});

test("[REQ-GAM-003] property assignment preserves role counts", () => {
  expect(() => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 200 }), (seed) => {
        const input: SetupInput = {
          playerCount: 5,
          names: ["Ada", "Bea", "Cal", "Deb", "Eve"],
          civilians: 3,
          undercovers: 1,
          mrWhites: 1,
          seed,
        };
        const result = assignSession(input, WORD_LIST, null);
        const roles = result.players.map((p) => p.role);
        return (
          roles.filter((r) => r === "Civilian").length === 3 &&
          roles.filter((r) => r === "Undercover").length === 1 &&
          roles.filter((r) => r === "MrWhite").length === 1 &&
          result.playerOrder.length === 5
        );
      }),
      { numRuns: 30 },
    );
  }).not.toThrow();
});
