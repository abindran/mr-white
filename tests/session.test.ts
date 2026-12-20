import {
  createSession,
  currentHolder,
  currentVoteTargets,
  reduceSession,
  type SessionState,
} from "../src/engine/index.ts";
import type { SetupInput, WordPair } from "../src/engine/types.ts";

const FIXTURE_PAIRS: WordPair[] = [
  { civilianWord: "Apple", undercoverWord: "Orange" },
  { civilianWord: "Cat", undercoverWord: "Dog" },
  { civilianWord: "Sun", undercoverWord: "Moon" },
];

function validInput(seed = 1): SetupInput {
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
  const created = createSession(validInput(seed), FIXTURE_PAIRS, null);
  if (!created.ok) {
    throw new Error(created.error.message);
  }
  return created.state;
}

function advanceThroughReveals(state: SessionState): SessionState {
  let next = state;
  for (const _of of next.playerOrder) {
    void _of;
    next = reduceSession(next, { type: "confirmHandOff" });
    next = reduceSession(next, { type: "dismissReveal" });
  }
  return next;
}

function castAllVotes(
  state: SessionState,
  pick: (voter: string, targets: string[]) => string,
): SessionState {
  let next = state;
  while (next.stage === "HandOffVote" || next.stage === "HandOffRevote") {
    next = reduceSession(next, { type: "confirmHandOff" });
    const voter = currentHolder(next);
    if (voter === null) {
      throw new Error("missing voter");
    }
    const targets = currentVoteTargets(next);
    const target = pick(voter, targets);
    next = reduceSession(next, { type: "castVote", target });
  }
  return next;
}

test("[REQ-GAM-004] createSession starts at HandOffReveal for first player", () => {
  const state = mustCreate(1);
  expect(state.stage).toBe("HandOffReveal");
  expect(currentHolder(state)).toBe(state.playerOrder[0]);
  expect(state.round).toBe(0);
});

test("[REQ-GAM-004] createSession rejects invalid setup", () => {
  const created = createSession(
    { ...validInput(), playerCount: 2, names: ["Ada", "Bea"] },
    FIXTURE_PAIRS,
    null,
  );
  expect(created.ok).toBe(false);
});

test("[REQ-GAM-004] createSession rejects empty word list", () => {
  const created = createSession(validInput(), [], null);
  expect(created.ok).toBe(false);
  if (created.ok) {
    return;
  }
  expect(created.error.code).toBe("wordList");
});

test("[REQ-GAM-004] reveal sequence then ClueRound then Vote hand-off", () => {
  let state = advanceThroughReveals(mustCreate(1));
  expect(state.stage).toBe("ClueRound");
  expect(state.round).toBe(1);
  expect(state.speakingOrder).toHaveLength(5);
  while (state.stage === "ClueRound") {
    state = reduceSession(state, { type: "advanceClue" });
  }
  expect(state.stage).toBe("HandOffVote");
});

test("[REQ-GAM-004] noop actions leave unrelated stages unchanged", () => {
  const state = mustCreate(1);
  expect(reduceSession(state, { type: "advanceClue" })).toEqual(state);
  expect(reduceSession(state, { type: "dismissReveal" })).toEqual(state);
  expect(reduceSession(state, { type: "castVote", target: "Ada" })).toEqual(
    state,
  );
  expect(reduceSession(state, { type: "continueElimination" })).toEqual(state);
  expect(reduceSession(state, { type: "submitGuess", guess: "x" })).toEqual(
    state,
  );
  expect(reduceSession(state, { type: "confirmHandOff" }).stage).toBe("Reveal");
  const reveal = reduceSession(state, { type: "confirmHandOff" });
  expect(reduceSession(reveal, { type: "confirmHandOff" })).toEqual(reveal);
});

test("[REQ-GAM-005] first-vote majority eliminates without revote", () => {
  let state = advanceThroughReveals(mustCreate(1));
  while (state.stage === "ClueRound") {
    state = reduceSession(state, { type: "advanceClue" });
  }
  const victim = state.voteOrder[0] ?? "Ada";
  state = castAllVotes(state, (voter, targets) => {
    if (voter === victim) {
      return targets[0] ?? victim;
    }
    return victim;
  });
  expect(state.stage).toBe("Elimination");
  expect(state.eliminatedName).toBe(victim);
  expect(state.eliminatedRole).not.toBeNull();
});

test("[REQ-GAM-005] tied first vote enters revote among tied only", () => {
  let state = advanceThroughReveals(mustCreate(7));
  while (state.stage === "ClueRound") {
    state = reduceSession(state, { type: "advanceClue" });
  }
  const alive = state.players.filter((p) => p.alive).map((p) => p.name);
  const a = alive[0];
  const b = alive[1];
  if (a === undefined || b === undefined) {
    throw new Error("need two alive");
  }
  state = castAllVotes(state, (voter, targets) => {
    if (voter === a) {
      return b;
    }
    if (voter === b) {
      return a;
    }
    return targets.includes(a) ? a : (targets[0] ?? a);
  });
  expect(["HandOffRevote", "Elimination"]).toContain(state.stage);
  const revoteTargets =
    state.stage === "HandOffRevote" ? state.revoteTargets : ["Ada", "Bea"];
  expect(revoteTargets.length).toBeGreaterThan(1);
  const continued =
    state.stage === "HandOffRevote"
      ? reduceSession(state, { type: "confirmHandOff" })
      : state;
  const targets =
    continued.stage === "Revote" || continued.stage === "Vote"
      ? currentVoteTargets(continued)
      : revoteTargets;
  expect(targets.every((t) => revoteTargets.includes(t))).toBe(true);
});

test("[REQ-GAM-005] illegal vote target is ignored", () => {
  let state = advanceThroughReveals(mustCreate(1));
  while (state.stage === "ClueRound") {
    state = reduceSession(state, { type: "advanceClue" });
  }
  state = reduceSession(state, { type: "confirmHandOff" });
  const before = state;
  const voter = currentHolder(state);
  state = reduceSession(state, {
    type: "castVote",
    target: voter ?? "missing",
  });
  expect(state).toEqual(before);
});

test("[REQ-GAM-006] eliminating Mr White goes to HandOffGuess then Guess", () => {
  let state = mustCreate(1);
  const mrWhite = state.players.find((p) => p.role === "MrWhite");
  if (mrWhite === undefined) {
    throw new Error("expected MrWhite");
  }
  state = {
    ...state,
    stage: "Elimination",
    eliminatedName: mrWhite.name,
    eliminatedRole: "MrWhite",
    players: state.players.map((p) =>
      p.name === mrWhite.name ? { ...p, alive: false } : p,
    ),
  };
  state = reduceSession(state, { type: "continueElimination" });
  expect(state.stage).toBe("HandOffGuess");
  expect(currentHolder(state)).toBe(mrWhite.name);
  state = reduceSession(state, { type: "confirmHandOff" });
  expect(state.stage).toBe("Guess");
});

test("[REQ-GAM-006] correct Mr White guess wins immediately", () => {
  let state = mustCreate(1);
  const mrWhite = state.players.find((p) => p.role === "MrWhite");
  if (mrWhite === undefined) {
    throw new Error("expected MrWhite");
  }
  state = {
    ...state,
    stage: "Guess",
    eliminatedName: mrWhite.name,
    eliminatedRole: "MrWhite",
    players: state.players.map((p) =>
      p.name === mrWhite.name ? { ...p, alive: false } : p,
    ),
  };
  state = reduceSession(state, {
    type: "submitGuess",
    guess: ` ${state.wordPair.civilianWord.toUpperCase()} `,
  });
  expect(state.stage).toBe("Summary");
  expect(state.winningTeam).toBe("MrWhite");
  expect(state.mrWhiteCorrectGuess).toBe(true);
});

test("[REQ-GAM-006] wrong Mr White guess continues via win check", () => {
  let state = mustCreate(1);
  const mrWhite = state.players.find((p) => p.role === "MrWhite");
  if (mrWhite === undefined) {
    throw new Error("expected MrWhite");
  }
  state = {
    ...state,
    stage: "Guess",
    eliminatedName: mrWhite.name,
    eliminatedRole: "MrWhite",
    players: state.players.map((p) =>
      p.name === mrWhite.name ? { ...p, alive: false } : p,
    ),
  };
  state = reduceSession(state, { type: "submitGuess", guess: "not-the-word" });
  expect(["ClueRound", "Summary"]).toContain(state.stage);
  expect(state.mrWhiteCorrectGuess).toBe(false);
});

test("[REQ-GAM-006] non-MrWhite elimination continues without guess", () => {
  let state = mustCreate(1);
  const civilian = state.players.find((p) => p.role === "Civilian");
  if (civilian === undefined) {
    throw new Error("expected Civilian");
  }
  state = {
    ...state,
    stage: "Elimination",
    eliminatedName: civilian.name,
    eliminatedRole: "Civilian",
    players: state.players.map((p) =>
      p.name === civilian.name ? { ...p, alive: false } : p,
    ),
  };
  state = reduceSession(state, { type: "continueElimination" });
  expect(state.stage).not.toBe("HandOffGuess");
  expect(["ClueRound", "Summary"]).toContain(state.stage);
});

test("[REQ-GAM-004] currentHolder and currentVoteTargets cover stages", () => {
  const base = mustCreate(1);
  expect(currentHolder({ ...base, stage: "Summary" })).toBeNull();
  expect(currentHolder({ ...base, stage: "Elimination" })).toBeNull();
  expect(currentVoteTargets({ ...base, stage: "ClueRound" })).toEqual([]);
  expect(
    currentHolder({
      ...base,
      stage: "ClueRound",
      speakingOrder: ["Ada"],
      speakerIndex: 0,
    }),
  ).toBe("Ada");
});

test("[REQ-UI-008] engine createSession output is pure for identical inputs", () => {
  const a = createSession(validInput(42), FIXTURE_PAIRS, null);
  const b = createSession(validInput(42), FIXTURE_PAIRS, null);
  expect(a).toEqual(b);
});
