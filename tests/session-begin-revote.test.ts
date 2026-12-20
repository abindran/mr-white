import {
  createSession,
  reduceSession,
  type SessionState,
} from "../src/engine/index.ts";
import type { SetupInput, WordPair } from "../src/engine/types.ts";

const PAIRS: WordPair[] = [
  { civilianWord: "Apple", undercoverWord: "Orange" },
  { civilianWord: "Cat", undercoverWord: "Dog" },
  { civilianWord: "Sun", undercoverWord: "Moon" },
];

function input(): SetupInput {
  return {
    playerCount: 5,
    names: ["Ada", "Bea", "Cal", "Deb", "Eve"],
    civilians: 3,
    undercovers: 1,
    mrWhites: 1,
    seed: 1,
  };
}

function mustCreate(): SessionState {
  const created = createSession(input(), PAIRS, null);
  if (!created.ok) {
    throw new Error(created.error.message);
  }
  return created.state;
}

test("[REQ-GAM-005] first-vote tie enters beginRevote hand-off", () => {
  const base = mustCreate();
  const state: SessionState = {
    ...base,
    stage: "Vote",
    round: 1,
    voteOrder: ["Ada", "Bea"],
    voterIndex: 1,
    votes: { Ada: "Bea" },
    revoteTargets: [],
    players: base.players.map((player) =>
      player.name === "Ada" || player.name === "Bea"
        ? { ...player, alive: true }
        : { ...player, alive: false },
    ),
  };
  const next = reduceSession(state, { type: "castVote", target: "Ada" });
  expect(next.stage).toBe("HandOffRevote");
  expect(next.revoteTargets).toEqual(["Ada", "Bea"]);
  expect(next.voterIndex).toBe(0);
});
