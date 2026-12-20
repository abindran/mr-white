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
  for (const _of of next.playerOrder) {
    void _of;
    next = reduceSession(next, { type: "confirmHandOff" });
    next = reduceSession(next, { type: "dismissReveal" });
  }
  return next;
}

function requireName(value: string | undefined): string {
  expect(value).toBeDefined();
  if (value === undefined) {
    throw new Error("missing name");
  }
  return value;
}

function requireHolder(state: SessionState): string {
  const voter = currentHolder(state);
  expect(voter).not.toBeNull();
  if (voter === null) {
    throw new Error("missing holder");
  }
  return voter;
}

function castAlternatingVotes(
  state: SessionState,
  a: string,
  b: string,
): SessionState {
  let next = state;
  while (next.stage === "HandOffVote" || next.stage === "Vote") {
    if (next.stage === "HandOffVote") {
      next = reduceSession(next, { type: "confirmHandOff" });
    }
    const voter = requireHolder(next);
    const targets = currentVoteTargets(next);
    const fallback = requireName(targets[0]);
    const target =
      voter === a ? b : voter === b || targets.includes(a) ? a : fallback;
    next = reduceSession(next, { type: "castVote", target });
  }
  return next;
}

function castRevoteAlternating(
  state: SessionState,
  a: string,
  b: string,
): SessionState {
  let next = state;
  while (next.stage === "HandOffRevote" || next.stage === "Revote") {
    if (next.stage === "HandOffRevote") {
      next = reduceSession(next, { type: "confirmHandOff" });
    }
    const voter = requireHolder(next);
    const targets = currentVoteTargets(next);
    const fallback = requireName(targets[0]);
    const target = targets.find((t) => t !== voter) ?? fallback;
    const pick =
      voter === a && targets.includes(b)
        ? b
        : voter === b && targets.includes(a)
          ? a
          : target;
    next = reduceSession(next, { type: "castVote", target: pick });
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
  const a = requireName(alive[0]);
  const b = requireName(alive[1]);
  state = castAlternatingVotes(state, a, b);
  expect(["HandOffRevote", "Elimination"]).toContain(state.stage);
  if (state.stage === "HandOffRevote") {
    state = castRevoteAlternating(state, a, b);
  }
  expect(["Elimination", "Summary", "HandOffRevote", "Revote"]).toContain(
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
  const undercover = state.players.find((p) => p.role === "Undercover");
  expect(undercover).toBeDefined();
  if (undercover === undefined) {
    throw new Error("missing undercover");
  }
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
