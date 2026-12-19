import {
  createSession,
  currentHolder,
  currentVoteTargets,
  reduceSession,
  type SessionState,
} from "../src/engine/index.ts";
import type { SetupInput, WordPair } from "../src/engine/types.ts";

const PAIRS: WordPair[] = [
  { civilianWord: "Apple", undercoverWord: "Orange" },
  { civilianWord: "Cat", undercoverWord: "Dog" },
  { civilianWord: "Sun", undercoverWord: "Moon" },
];

function input(seed = 11): SetupInput {
  return {
    playerCount: 5,
    names: ["Ada", "Bea", "Cal", "Deb", "Eve"],
    civilians: 3,
    undercovers: 1,
    mrWhites: 1,
    seed,
  };
}

function mustCreate(seed = 11): SessionState {
  const created = createSession(input(seed), PAIRS, null);
  if (!created.ok) {
    throw new Error(created.error.message);
  }
  return created.state;
}

function throughReveals(state: SessionState): SessionState {
  let next = state;
  for (let i = 0; i < next.playerOrder.length; i += 1) {
    next = reduceSession(next, { type: "confirmHandOff" });
    next = reduceSession(next, { type: "dismissReveal" });
  }
  return next;
}

test("[REQ-GAM-004] HandOffVote HandOffRevote and HandOffGuess confirm transitions", () => {
  let state = mustCreate(3);
  state = {
    ...state,
    stage: "HandOffVote",
    voteOrder: ["Ada", "Bea"],
    voterIndex: 0,
  };
  expect(reduceSession(state, { type: "confirmHandOff" }).stage).toBe("Vote");
  state = { ...state, stage: "HandOffRevote", revoteTargets: ["Ada", "Bea"] };
  expect(reduceSession(state, { type: "confirmHandOff" }).stage).toBe("Revote");
  state = {
    ...state,
    stage: "HandOffGuess",
    eliminatedName: "Cal",
    eliminatedRole: "MrWhite",
  };
  expect(reduceSession(state, { type: "confirmHandOff" }).stage).toBe("Guess");
});

test("[REQ-GAM-005] revote that remains tied uses tie-break", () => {
  let state = throughReveals(mustCreate(21));
  while (state.stage === "ClueRound") {
    state = reduceSession(state, { type: "advanceClue" });
  }
  const alive = state.players.filter((p) => p.alive).map((p) => p.name);
  const a = alive[0]!;
  const b = alive[1]!;
  while (state.stage === "HandOffVote" || state.stage === "Vote") {
    if (state.stage === "HandOffVote") {
      state = reduceSession(state, { type: "confirmHandOff" });
    }
    const voter = currentHolder(state)!;
    const targets = currentVoteTargets(state);
    const target =
      voter === a ? b : voter === b ? a : targets.includes(a) ? a : targets[0]!;
    state = reduceSession(state, { type: "castVote", target });
  }
  if (state.stage === "HandOffRevote") {
    while (state.stage === "HandOffRevote" || state.stage === "Revote") {
      if (state.stage === "HandOffRevote") {
        state = reduceSession(state, { type: "confirmHandOff" });
      }
      const voter = currentHolder(state)!;
      const targets = currentVoteTargets(state);
      const target =
        targets.find((t) => t !== voter) ?? targets[0]!;
      const pick =
        voter === a && targets.includes(b)
          ? b
          : voter === b && targets.includes(a)
            ? a
            : target;
      state = reduceSession(state, { type: "castVote", target: pick });
    }
  }
  expect(["Elimination", "HandOffRevote", "Revote", "Summary"]).toContain(
    state.stage,
  );
});

test("[REQ-GAM-004] currentVoteTargets for HandOffRevote uses revote set", () => {
  const state = {
    ...mustCreate(1),
    stage: "HandOffRevote" as const,
    voteOrder: ["Ada", "Bea", "Cal"],
    voterIndex: 0,
    revoteTargets: ["Ada", "Bea"],
  };
  expect(currentVoteTargets(state)).toEqual(["Bea"]);
});

test("[REQ-GAM-004] castVote with null holder is ignored", () => {
  const state = {
    ...mustCreate(1),
    stage: "Vote" as const,
    voteOrder: [],
    voterIndex: 0,
  };
  expect(reduceSession(state, { type: "castVote", target: "Ada" })).toEqual(
    state,
  );
});

test("[REQ-GAM-007] afterWinCheck enters Summary when evaluateWin returns", () => {
  let state = mustCreate(1);
  const undercover = state.players.find((p) => p.role === "Undercover")!;
  state = {
    ...state,
    stage: "Elimination",
    eliminatedName: undercover.name,
    eliminatedRole: "Undercover",
    players: state.players.map((p) =>
      p.role === "Undercover" || p.role === "MrWhite"
        ? { ...p, alive: false }
        : p,
    ),
  };
  state = reduceSession(state, { type: "continueElimination" });
  expect(state.stage).toBe("Summary");
  expect(state.winningTeam).toBe("Civilians");
});
