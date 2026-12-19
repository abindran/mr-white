import { assignSession } from "./assign.ts";
import { markEliminated } from "./elimination.ts";
import { guessMatchesCivilian } from "./guess.ts";
import { computeSpeakingOrder } from "./speaking-order.ts";
import { validateSetup } from "./validation.ts";
import {
  highestTied,
  legalRevoteTargets,
  legalVoteTargets,
  tallyVotes,
  tieBreak,
} from "./vote.ts";
import { evaluateWin } from "./win.ts";
import type {
  SessionState,
  SetupInput,
  ValidationError,
  WordPair,
} from "./types.ts";

/** Actions accepted by the session reducer. */
export type SessionAction =
  | { type: "confirmHandOff" }
  | { type: "dismissReveal" }
  | { type: "advanceClue" }
  | { type: "castVote"; target: string }
  | { type: "continueElimination" }
  | { type: "submitGuess"; guess: string };

function aliveNames(state: SessionState): string[] {
  return state.players.filter((player) => player.alive).map((player) => player.name);
}

function enterClueRound(state: SessionState, round: number): SessionState {
  const speakingOrder = computeSpeakingOrder(
    state.seed,
    round,
    aliveNames(state),
  );
  return {
    ...state,
    stage: "ClueRound",
    round,
    speakingOrder,
    speakerIndex: 0,
    voteOrder: [],
    voterIndex: 0,
    votes: {},
    revoteTargets: [],
    eliminatedName: null,
    eliminatedRole: null,
  };
}

function beginVote(state: SessionState): SessionState {
  const voteOrder = [...aliveNames(state)];
  const first = voteOrder[0];
  if (first === undefined) {
    throw new Error("no alive voters");
  }
  return {
    ...state,
    stage: "HandOffVote",
    voteOrder,
    voterIndex: 0,
    votes: {},
    revoteTargets: [],
  };
}

function beginRevote(state: SessionState, tied: string[]): SessionState {
  const voteOrder = [...aliveNames(state)];
  return {
    ...state,
    stage: "HandOffRevote",
    voteOrder,
    voterIndex: 0,
    votes: {},
    revoteTargets: tied,
  };
}

function resolveVote(state: SessionState, isRevote: boolean): SessionState {
  const alive = aliveNames(state);
  const tally = tallyVotes(state.votes, isRevote ? state.revoteTargets : alive);
  const tied = highestTied(tally);
  if (!isRevote && tied.length > 1) {
    return beginRevote(state, tied);
  }
  let selected: string;
  if (tied.length === 1) {
    const only = tied[0];
    if (only === undefined) {
      throw new Error("empty tied set");
    }
    selected = only;
  } else {
    selected = tieBreak(state.seed, state.round, tied);
  }
  const { players, role } = markEliminated(state.players, selected);
  return {
    ...state,
    players,
    stage: "Elimination",
    eliminatedName: selected,
    eliminatedRole: role,
    votes: {},
    revoteTargets: [],
  };
}

function afterWinCheck(state: SessionState): SessionState {
  const winningTeam = evaluateWin(state.players, false);
  if (winningTeam !== null) {
    return {
      ...state,
      stage: "Summary",
      winningTeam,
      mrWhiteCorrectGuess: false,
    };
  }
  return enterClueRound(state, state.round + 1);
}

function reduceConfirmHandOff(state: SessionState): SessionState {
  if (state.stage === "HandOffReveal") {
    return { ...state, stage: "Reveal" };
  }
  if (state.stage === "HandOffVote") {
    return { ...state, stage: "Vote" };
  }
  if (state.stage === "HandOffRevote") {
    return { ...state, stage: "Revote" };
  }
  if (state.stage === "HandOffGuess") {
    return { ...state, stage: "Guess" };
  }
  return state;
}

function reduceDismissReveal(state: SessionState): SessionState {
  if (state.stage !== "Reveal") {
    return state;
  }
  const nextIndex = state.revealIndex + 1;
  if (nextIndex >= state.playerOrder.length) {
    return enterClueRound(state, 1);
  }
  return {
    ...state,
    stage: "HandOffReveal",
    revealIndex: nextIndex,
  };
}

function reduceAdvanceClue(state: SessionState): SessionState {
  if (state.stage !== "ClueRound") {
    return state;
  }
  const nextSpeaker = state.speakerIndex + 1;
  if (nextSpeaker >= state.speakingOrder.length) {
    return beginVote(state);
  }
  return { ...state, speakerIndex: nextSpeaker };
}

function reduceCastVote(
  state: SessionState,
  target: string,
): SessionState {
  if (state.stage !== "Vote" && state.stage !== "Revote") {
    return state;
  }
  const voter = currentHolder(state);
  if (voter === null) {
    return state;
  }
  const targets =
    state.stage === "Vote"
      ? legalVoteTargets(voter, aliveNames(state))
      : legalRevoteTargets(voter, state.revoteTargets);
  if (!targets.includes(target)) {
    return state;
  }
  const votes = { ...state.votes, [voter]: target };
  const nextIndex = state.voterIndex + 1;
  if (nextIndex >= state.voteOrder.length) {
    return resolveVote({ ...state, votes }, state.stage === "Revote");
  }
  return {
    ...state,
    votes,
    voterIndex: nextIndex,
    stage: state.stage === "Vote" ? "HandOffVote" : "HandOffRevote",
  };
}

function reduceContinueElimination(state: SessionState): SessionState {
  if (state.stage !== "Elimination" || state.eliminatedRole === null) {
    return state;
  }
  if (state.eliminatedRole === "MrWhite") {
    return { ...state, stage: "HandOffGuess" };
  }
  return afterWinCheck(state);
}

function reduceSubmitGuess(state: SessionState, guess: string): SessionState {
  if (state.stage !== "Guess" || state.eliminatedRole !== "MrWhite") {
    return state;
  }
  const matches = guessMatchesCivilian(
    guess,
    state.wordPair.civilianWord,
  );
  if (matches) {
    return {
      ...state,
      stage: "Summary",
      winningTeam: "MrWhite",
      mrWhiteCorrectGuess: true,
    };
  }
  return afterWinCheck({ ...state, mrWhiteCorrectGuess: false });
}

/**
 * Creates a session from valid setup, word list, and optional exclusion.
 * @param input - Setup input.
 * @param list - Bundled word list.
 * @param excluded - Optional excluded pair.
 * @returns Session state or validation error.
 */
export function createSession(
  input: SetupInput,
  list: readonly WordPair[],
  excluded: WordPair | null,
): { ok: true; state: SessionState } | { ok: false; error: ValidationError } {
  const error = validateSetup(input);
  if (error !== null) {
    return { ok: false, error };
  }
  if (list.length === 0) {
    return {
      ok: false,
      error: { code: "wordList", message: "Word list is empty or invalid." },
    };
  }
  const { players, playerOrder, wordPair } = assignSession(
    input,
    list,
    excluded,
  );
  const first = playerOrder[0];
  if (first === undefined) {
    return {
      ok: false,
      error: { code: "players", message: "No players after assignment." },
    };
  }
  return {
    ok: true,
    state: {
      seed: input.seed,
      stage: "HandOffReveal",
      players,
      playerOrder,
      wordPair,
      round: 0,
      speakingOrder: [],
      speakerIndex: 0,
      revealIndex: 0,
      voteOrder: [],
      voterIndex: 0,
      votes: {},
      revoteTargets: [],
      eliminatedName: null,
      eliminatedRole: null,
      winningTeam: null,
      mrWhiteCorrectGuess: false,
    },
  };
}

/**
 * Returns the player currently holding the device for a private step.
 * @param state - Session state.
 * @returns Holder name, or null.
 */
export function currentHolder(state: SessionState): string | null {
  switch (state.stage) {
    case "HandOffReveal":
    case "Reveal": {
      return state.playerOrder[state.revealIndex] ?? null;
    }
    case "ClueRound": {
      return state.speakingOrder[state.speakerIndex] ?? null;
    }
    case "HandOffVote":
    case "Vote":
    case "HandOffRevote":
    case "Revote": {
      return state.voteOrder[state.voterIndex] ?? null;
    }
    case "HandOffGuess":
    case "Guess": {
      return state.eliminatedName;
    }
    case "Elimination":
    case "Summary": {
      return null;
    }
  }
}

/**
 * Returns legal vote targets for the current voter.
 * @param state - Session state.
 * @returns Legal targets, or empty when not voting.
 */
export function currentVoteTargets(state: SessionState): string[] {
  const voter = currentHolder(state);
  if (voter === null) {
    return [];
  }
  if (state.stage === "Vote" || state.stage === "HandOffVote") {
    return legalVoteTargets(voter, aliveNames(state));
  }
  if (state.stage === "Revote" || state.stage === "HandOffRevote") {
    return legalRevoteTargets(voter, state.revoteTargets);
  }
  return [];
}

/**
 * Advances the session with one action.
 * @param state - Current session.
 * @param action - Session action.
 * @returns Next session state.
 */
export function reduceSession(
  state: SessionState,
  action: SessionAction,
): SessionState {
  switch (action.type) {
    case "confirmHandOff": {
      return reduceConfirmHandOff(state);
    }
    case "dismissReveal": {
      return reduceDismissReveal(state);
    }
    case "advanceClue": {
      return reduceAdvanceClue(state);
    }
    case "castVote": {
      return reduceCastVote(state, action.target);
    }
    case "continueElimination": {
      return reduceContinueElimination(state);
    }
    case "submitGuess": {
      return reduceSubmitGuess(state, action.guess);
    }
  }
}
