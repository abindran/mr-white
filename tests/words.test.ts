import { WORD_LIST } from "../src/words/list.ts";
import {
  parseWordList,
  wordListSchema,
  wordPairSchema,
} from "../src/words/schema.ts";

test("[REQ-WDL-001] bundled word list has at least 40 valid pairs", () => {
  expect(WORD_LIST.length).toBeGreaterThanOrEqual(40);
  for (const pair of WORD_LIST) {
    expect(wordPairSchema.safeParse(pair).success).toBe(true);
    expect(pair.civilianWord.trim().length).toBeGreaterThan(0);
    expect(pair.undercoverWord.trim().length).toBeGreaterThan(0);
    expect(pair.civilianWord).not.toBe(pair.undercoverWord);
  }
});

test("[REQ-WDL-001] wordListSchema rejects fewer than 40 pairs", () => {
  const few = WORD_LIST.slice(0, 10);
  expect(wordListSchema.safeParse(few).success).toBe(false);
});

test("[REQ-WDL-001] wordPairSchema rejects identical words and extra keys", () => {
  expect(
    wordPairSchema.safeParse({
      civilianWord: "Sun",
      undercoverWord: "Sun",
    }).success,
  ).toBe(false);
  expect(
    wordPairSchema.safeParse({
      civilianWord: "Sun",
      undercoverWord: "Moon",
      extra: true,
    }).success,
  ).toBe(false);
  expect(
    wordPairSchema.safeParse({ civilianWord: "  ", undercoverWord: "Moon" })
      .success,
  ).toBe(false);
});

test("[REQ-WDL-001] parseWordList accepts the bundled payload", () => {
  expect(parseWordList([...WORD_LIST])).toHaveLength(WORD_LIST.length);
});
