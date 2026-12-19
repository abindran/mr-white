import * as fc from "fast-check";

import {
  assignSession,
  computeSpeakingOrder,
  deriveSeed,
  fisherYatesShuffle,
  fnv1a32,
  mixFields,
  mulberry32,
  selectWordPair,
  streamFor,
} from "../src/engine/index.ts";
import type { SetupInput, WordPair } from "../src/engine/types.ts";

const FIXTURE_PAIRS: WordPair[] = [
  { civilianWord: "Apple", undercoverWord: "Orange" },
  { civilianWord: "Cat", undercoverWord: "Dog" },
  { civilianWord: "Sun", undercoverWord: "Moon" },
];

test("[REQ-GAM-001] FNV player-order seed 0 derives 0xbaac3c01", () => {
  expect(deriveSeed("player-order", 0)).toBe(0xBAAC3C01);
  expect(deriveSeed("player-order", 0)).toBe(3131849729);
});

test("[REQ-GAM-001] FNV role-bag seed 1 derives 0xa56d1d05", () => {
  expect(deriveSeed("role-bag", 1)).toBe(0xA56D1D05);
  expect(deriveSeed("role-bag", 1)).toBe(2775391493);
});

test("[REQ-GAM-001] mulberry32 first draw for player-order seed 42 is 0x6d83a6f7", () => {
  expect(deriveSeed("player-order", 42)).toBe(0xA82CADED);
  const next = streamFor("player-order", 42);
  expect(next()).toBe(0x6D83A6F7);
});

test("[REQ-GAM-001] Fisher-Yates Ada Bea Cal Deb player-order seed 1 is Deb Bea Cal Ada", () => {
  const order = fisherYatesShuffle(
    ["Ada", "Bea", "Cal", "Deb"],
    streamFor("player-order", 1),
  );
  expect(order).toEqual(["Deb", "Bea", "Cal", "Ada"]);
});

test("[REQ-GAM-001] speaking order seed 7 round 2 alive Cal Ada Bea is Ada Cal Bea", () => {
  expect(computeSpeakingOrder(7, 2, ["Cal", "Ada", "Bea"])).toEqual([
    "Ada",
    "Cal",
    "Bea",
  ]);
});

test("[REQ-GAM-001] word pair seed 9 fixture list selects Sun Moon at index 2", () => {
  const pair = selectWordPair(9, FIXTURE_PAIRS, null);
  expect(pair).toEqual({ civilianWord: "Sun", undercoverWord: "Moon" });
});

test("[REQ-GAM-001] word pair seed 9 excluding Apple Orange selects Sun Moon", () => {
  const pair = selectWordPair(9, FIXTURE_PAIRS, {
    civilianWord: "Apple",
    undercoverWord: "Orange",
  });
  expect(pair).toEqual({ civilianWord: "Sun", undercoverWord: "Moon" });
});

test("[REQ-GAM-001] mixFields joins with U+0000 and no trailing separator", () => {
  expect(mixFields("player-order", "0")).toBe("player-order\u{0}0");
  expect(fnv1a32("player-order\u{0}0")).toBe(0xBAAC3C01);
});

test("[REQ-GAM-001] mulberry32 is a pure stream from initial state", () => {
  const a = mulberry32(0xA82CADED);
  const b = mulberry32(0xA82CADED);
  expect(a()).toBe(b());
  expect(a()).toBe(b());
});

test("[REQ-GAM-001] same seed and inputs produce identical engine outputs", () => {
  const input: SetupInput = {
    playerCount: 5,
    names: ["Ada", "Bea", "Cal", "Deb", "Eve"],
    civilians: 3,
    undercovers: 1,
    mrWhites: 1,
    seed: 99,
  };
  const first = assignSession(input, FIXTURE_PAIRS, null);
  const second = assignSession(input, FIXTURE_PAIRS, null);
  expect(first).toEqual(second);
  expect(computeSpeakingOrder(99, 1, first.playerOrder)).toEqual(
    computeSpeakingOrder(99, 1, first.playerOrder),
  );
});

test("[REQ-GAM-001] different seeds differ in at least one assignment outcome", () => {
  expect(() => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1000 }), (seedA) => {
        const seedB = (seedA + 1) >>> 0;
        const base = {
          playerCount: 5,
          names: ["Ada", "Bea", "Cal", "Deb", "Eve"],
          civilians: 3,
          undercovers: 1,
          mrWhites: 1,
        };
        const a = assignSession({ ...base, seed: seedA }, FIXTURE_PAIRS, null);
        const b = assignSession({ ...base, seed: seedB }, FIXTURE_PAIRS, null);
        const speakA = computeSpeakingOrder(
          seedA,
          1,
          a.players.map((p) => p.name),
        );
        const speakB = computeSpeakingOrder(
          seedB,
          1,
          b.players.map((p) => p.name),
        );
        const orderDiffers =
          JSON.stringify(a.playerOrder) !== JSON.stringify(b.playerOrder);
        const rolesDiffer =
          JSON.stringify(a.players.map((p) => p.role)) !==
          JSON.stringify(b.players.map((p) => p.role));
        const wordsDiffer =
          a.wordPair.civilianWord !== b.wordPair.civilianWord ||
          a.wordPair.undercoverWord !== b.wordPair.undercoverWord;
        const speakingDiffers =
          JSON.stringify(speakA) !== JSON.stringify(speakB);
        return orderDiffers || rolesDiffer || wordsDiffer || speakingDiffers;
      }),
      { numRuns: 50 },
    );
  }).not.toThrow();
});

test("[REQ-WDL-002] exclusion is ignored when it would empty the candidate list", () => {
  const only = [{ civilianWord: "Sun", undercoverWord: "Moon" }];
  const pair = selectWordPair(9, only, {
    civilianWord: "Sun",
    undercoverWord: "Moon",
  });
  expect(pair).toEqual({ civilianWord: "Sun", undercoverWord: "Moon" });
});

test("[REQ-WDL-002] selectWordPair rejects an empty list", () => {
  expect(() => selectWordPair(1, [], null)).toThrow("word list is empty");
});
