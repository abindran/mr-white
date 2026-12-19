/** Player role assigned at session start. */
export type Role = "Civilian" | "Undercover" | "MrWhite";

/** Session stage from the Spec Shared contracts. */
export type Stage =
  | "HandOffReveal"
  | "Reveal"
  | "ClueRound"
  | "HandOffVote"
  | "Vote"
  | "HandOffRevote"
  | "Revote"
  | "Elimination"
  | "HandOffGuess"
  | "Guess"
  | "Summary";

/** Winning team set when the session enters Summary. */
export type WinningTeam = "Civilians" | "Undercovers" | "MrWhite";

/** Word pair with civilian and undercover words. */
export type WordPair = {
  civilianWord: string;
  undercoverWord: string;
};

/** Setup input accepted by validation and session create. */
export type SetupInput = {
  playerCount: number;
  names: string[];
  civilians: number;
  undercovers: number;
  mrWhites: number;
  seed: number;
};

/** Per-player session state. */
export type PlayerState = {
  name: string;
  role: Role;
  word: string | null;
  alive: boolean;
};

/** Structured setup validation failure. */
export type ValidationError = {
  code: string;
  message: string;
};

/** Purpose string for a PRNG draw. */
export type Purpose =
  | "player-order"
  | "role-bag"
  | "word-pair"
  | "speaking-order"
  | "tie-break";

/** Full mutable session document held by the reducer. */
export type SessionState = {
  seed: number;
  stage: Stage;
  players: PlayerState[];
  playerOrder: string[];
  wordPair: WordPair;
  round: number;
  speakingOrder: string[];
  speakerIndex: number;
  revealIndex: number;
  voteOrder: string[];
  voterIndex: number;
  votes: Record<string, string>;
  revoteTargets: string[];
  eliminatedName: string | null;
  eliminatedRole: Role | null;
  winningTeam: WinningTeam | null;
  mrWhiteCorrectGuess: boolean;
};
