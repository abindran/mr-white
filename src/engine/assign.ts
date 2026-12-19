import { streamFor } from "./prng.ts";
import { fisherYatesShuffle, pickIndex } from "./shuffle.ts";
import type {
  PlayerState,
  Role,
  SetupInput,
  WordPair,
} from "./types.ts";

/**
 * Compares trimmed names with ascending localeCompare en.
 * @param a - First name.
 * @param b - Second name.
 * @returns Comparator result.
 */
export function compareStableName(a: string, b: string): number {
  return a.localeCompare(b, "en");
}

/**
 * Sorts names into stable name order.
 * @param names - Names to sort.
 * @returns Ascending localeCompare en copy.
 */
export function stableNameOrder(names: readonly string[]): string[] {
  return [...names].sort(compareStableName);
}

/**
 * Builds the role multiset Civilian then Undercover then MrWhite.
 * @param civilians - Civilian count.
 * @param undercovers - Undercover count.
 * @param mrWhites - Mr. White count.
 * @returns Role bag before shuffle.
 */
export function buildRoleBag(
  civilians: number,
  undercovers: number,
  mrWhites: number,
): Role[] {
  const bag: Role[] = [];
  for (let i = 0; i < civilians; i += 1) {
    bag.push("Civilian");
  }
  for (let i = 0; i < undercovers; i += 1) {
    bag.push("Undercover");
  }
  for (let i = 0; i < mrWhites; i += 1) {
    bag.push("MrWhite");
  }
  return bag;
}

/**
 * Selects a word pair with purpose word-pair and optional exclusion.
 * @param seed - Session seed.
 * @param list - Bundled word list in array order.
 * @param excluded - Optional excluded pair identity.
 * @returns Chosen word pair.
 */
export function selectWordPair(
  seed: number,
  list: readonly WordPair[],
  excluded: WordPair | null,
): WordPair {
  if (list.length === 0) {
    throw new Error("word list is empty");
  }
  let candidates = [...list];
  if (excluded !== null) {
    const filtered = candidates.filter(
      (pair) =>
        !(
          pair.civilianWord.trim() === excluded.civilianWord.trim() &&
          pair.undercoverWord.trim() === excluded.undercoverWord.trim()
        ),
    );
    if (filtered.length > 0) {
      candidates = filtered;
    }
  }
  const next = streamFor("word-pair", seed);
  const index = pickIndex(candidates.length, next);
  const chosen = candidates[index];
  if (chosen === undefined) {
    throw new Error("word pair index out of range");
  }
  return {
    civilianWord: chosen.civilianWord.trim(),
    undercoverWord: chosen.undercoverWord.trim(),
  };
}

/**
 * Assigns player order, roles, and words for a valid setup.
 * @param input - Validated setup with trimmed names expected later.
 * @param list - Bundled word list.
 * @param excluded - Optional last-pair exclusion.
 * @returns Players, player order, and word pair.
 */
export function assignSession(
  input: SetupInput,
  list: readonly WordPair[],
  excluded: WordPair | null,
): {
  players: PlayerState[];
  playerOrder: string[];
  wordPair: WordPair;
} {
  const trimmedNames = input.names.map((name) => name.trim());
  const playerOrder = fisherYatesShuffle(
    trimmedNames,
    streamFor("player-order", input.seed),
  );
  const roles = fisherYatesShuffle(
    buildRoleBag(input.civilians, input.undercovers, input.mrWhites),
    streamFor("role-bag", input.seed),
  );
  const wordPair = selectWordPair(input.seed, list, excluded);
  const players: PlayerState[] = playerOrder.map((name, index) => {
    const role = roles[index];
    if (role === undefined) {
      throw new Error("role assignment length mismatch");
    }
    let word: string | null = null;
    if (role === "Civilian") {
      word = wordPair.civilianWord;
    } else if (role === "Undercover") {
      word = wordPair.undercoverWord;
    }
    return { name, role, word, alive: true };
  });
  return { players, playerOrder, wordPair };
}
