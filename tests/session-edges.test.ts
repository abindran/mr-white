import * as assignMod from "../src/engine/assign.ts";
import {
  createSession,
  currentHolder,
  currentVoteTargets,
  reduceSession,
  type SessionState,
} from "../src/engine/index.ts";
import * as shuffleMod from "../src/engine/shuffle.ts";
import type { SetupInput, WordPair } from "../src/engine/types.ts";
import * as voteMod from "../src/engine/vote.ts";

const PAIRS: WordPair[] = [
  { civilianWord: "Apple", undercoverWord: "Orange" },
  { civilianWord: "Cat", undercoverWord: "Dog" },
  { civilianWord: "Sun", undercoverWord: "Moon" },
];

function input(seed = 1): SetupInput {
  return {
    playerCount: 5,
    names: ["Ada", "Bea", "Cal", "Deb", "Eve"],
    civilians: 3,
    undercovers: 1,
    mrWhites: 1,
    seed,
  };
}

function mustCreate(seed = 1): SessionState {
  const created = createSession(input(seed), PAIRS, null);
  if (!created.ok) {
    throw new Error(created.error.message);
  }
  return created.state;
}

test("[REQ-GAM-004] beginVote throws when no alive voters", () => {
  const base = mustCreate(1);
  const state: SessionState = {
    ...base,
    stage: "ClueRound",
    round: 1,
    speakingOrder: ["Ada"],
    speakerIndex: 0,
    players: base.players.map((player) => ({
      ...player,
      alive: false,
    })),
  };
  expect(() => reduceSession(state, { type: "advanceClue" })).toThrow(
    "no alive voters",
  );
});

test("[REQ-GAM-005] resolveVote throws when singleton tied entry is missing", () => {
  const sparse: string[] = [];
  sparse.length = 1;
  const spy = jest.spyOn(voteMod, "highestTied").mockReturnValue(sparse);
  try {
    const base = mustCreate(1);
    const state: SessionState = {
      ...base,
      stage: "Vote",
      voteOrder: ["Ada", "Bea"],
      voterIndex: 1,
      votes: { Ada: "Bea" },
      players: base.players.map((player) =>
        player.name === "Ada" || player.name === "Bea"
          ? { ...player, alive: true }
          : { ...player, alive: false },
      ),
    };
    expect(() =>
      reduceSession(state, { type: "castVote", target: "Ada" }),
    ).toThrow("empty tied set");
  } finally {
    spy.mockRestore();
  }
});

test("[REQ-GAM-005] revote resolves via tie-break when still tied", () => {
  const base = mustCreate(3);
  let state: SessionState = {
    ...base,
    stage: "Revote",
    round: 1,
    voteOrder: ["Ada", "Bea"],
    voterIndex: 0,
    revoteTargets: ["Ada", "Bea"],
    votes: {},
    players: base.players.map((player) =>
      player.name === "Ada" || player.name === "Bea"
        ? { ...player, alive: true }
        : { ...player, alive: false },
    ),
  };
  state = reduceSession(state, { type: "castVote", target: "Bea" });
  expect(state.stage).toBe("HandOffRevote");
  state = reduceSession(state, { type: "confirmHandOff" });
  state = reduceSession(state, { type: "castVote", target: "Ada" });
  expect(state.stage).toBe("Elimination");
  expect(["Ada", "Bea"]).toContain(state.eliminatedName);
});

test("[REQ-GAM-004] createSession fails when assignment yields empty order", () => {
  const spy = jest
    .spyOn(shuffleMod, "fisherYatesShuffle")
    .mockReturnValueOnce([]);
  try {
    const created = createSession(input(1), PAIRS, null);
    if (created.ok) {
      throw new Error("expected createSession failure");
    }
    expect(created.error.code).toBe("players");
  } finally {
    spy.mockRestore();
  }
});

test("[REQ-GAM-004] currentHolder null when reveal index is out of range", () => {
  const state = {
    ...mustCreate(1),
    stage: "Reveal" as const,
    revealIndex: 99,
  };
  expect(currentHolder(state)).toBeNull();
});

test("[REQ-GAM-004] currentVoteTargets empty for Guess with holder", () => {
  const state = {
    ...mustCreate(1),
    stage: "Guess" as const,
    eliminatedName: "Ada",
    eliminatedRole: "MrWhite" as const,
  };
  expect(currentHolder(state)).toBe("Ada");
  expect(currentVoteTargets(state)).toEqual([]);
});

test("[REQ-GAM-003] assignSession still returns players for defensive create path", () => {
  const result = assignMod.assignSession(input(1), PAIRS, null);
  expect(result.playerOrder).toHaveLength(5);
});
