import { stableNameOrder } from "./assign.ts";
import { streamFor } from "./prng.ts";
import { pickIndex } from "./shuffle.ts";

/**
 * Returns legal vote targets for a voter during the first vote.
 * @param voter - Voter name.
 * @param aliveNames - Alive player names.
 * @returns Legal targets excluding self.
 */
export function legalVoteTargets(
  voter: string,
  aliveNames: readonly string[],
): string[] {
  return aliveNames.filter((name) => name !== voter);
}

/**
 * Returns legal revote targets for a voter among tied players.
 * @param voter - Voter name.
 * @param tiedNames - Tied player names.
 * @returns Legal targets among tied excluding self.
 */
export function legalRevoteTargets(
  voter: string,
  tiedNames: readonly string[],
): string[] {
  return tiedNames.filter((name) => name !== voter);
}

/**
 * Tallies votes as a map from target to count.
 * @param votes - Map of voter to target.
 * @param aliveNames - Alive players included in the tally keys.
 * @returns Tally map.
 */
export function tallyVotes(
  votes: Readonly<Record<string, string>>,
  aliveNames: readonly string[],
): Record<string, number> {
  const tally: Record<string, number> = {};
  for (const name of aliveNames) {
    tally[name] = 0;
  }
  for (const target of Object.values(votes)) {
    const current = tally[target];
    if (current === undefined) {
      continue;
    }
    tally[target] = current + 1;
  }
  return tally;
}

/**
 * Finds players sharing the strict highest tally.
 * @param tally - Vote tallies.
 * @returns Tied names in stable name order.
 */
export function highestTied(tally: Readonly<Record<string, number>>): string[] {
  let max = -1;
  for (const count of Object.values(tally)) {
    if (count > max) {
      max = count;
    }
  }
  const tied = Object.entries(tally)
    .filter(([, count]) => count === max)
    .map(([name]) => name);
  return stableNameOrder(tied);
}

/**
 * Selects a still-tied player with purpose tie-break.
 * @param seed - Session seed.
 * @param round - Round number.
 * @param tiedNames - Still-tied names in any order.
 * @returns Selected player name.
 */
export function tieBreak(
  seed: number,
  round: number,
  tiedNames: readonly string[],
): string {
  const sorted = stableNameOrder(tiedNames);
  const next = streamFor("tie-break", seed, String(round), ...sorted);
  const index = pickIndex(sorted.length, next);
  const chosen = sorted[index];
  if (chosen === undefined) {
    throw new Error("tie-break index out of range");
  }
  return chosen;
}
