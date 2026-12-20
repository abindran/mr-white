import { createSession } from "../src/engine/index.ts";
import type { SetupInput, WordPair } from "../src/engine/types.ts";

const FIXTURE_PAIRS: WordPair[] = [
  { civilianWord: "Apple", undercoverWord: "Orange" },
  { civilianWord: "Cat", undercoverWord: "Dog" },
  { civilianWord: "Sun", undercoverWord: "Moon" },
];

const INPUT: SetupInput = {
  playerCount: 5,
  names: ["Ada", "Bea", "Cal", "Deb", "Eve"],
  civilians: 3,
  undercovers: 1,
  mrWhites: 1,
  seed: 1,
};

test("[REQ-VIS-006] fixed seed and setup keep Feature 002 engine outputs", () => {
  const first = createSession(INPUT, FIXTURE_PAIRS, null);
  const second = createSession(INPUT, FIXTURE_PAIRS, null);
  expect(first.ok).toBe(true);
  expect(second.ok).toBe(true);
  if (!first.ok || !second.ok) {
    throw new Error("expected valid sessions");
  }
  expect(second.state.playerOrder).toEqual(first.state.playerOrder);
  expect(second.state.players).toEqual(first.state.players);
  expect(second.state.wordPair).toEqual(first.state.wordPair);
  expect(second.state.speakingOrder).toEqual(first.state.speakingOrder);
});
