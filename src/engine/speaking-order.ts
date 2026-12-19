import { stableNameOrder } from "./assign.ts";
import { streamFor } from "./prng.ts";
import { fisherYatesShuffle } from "./shuffle.ts";

/**
 * Computes speaking order for a round from seed and alive players.
 * @param seed - Session seed.
 * @param round - Round number starting at 1.
 * @param aliveNames - Alive player names in any order.
 * @returns Shuffled speaking order.
 */
export function computeSpeakingOrder(
  seed: number,
  round: number,
  aliveNames: readonly string[],
): string[] {
  const sorted = stableNameOrder(aliveNames);
  return fisherYatesShuffle(
    sorted,
    streamFor("speaking-order", seed, String(round), ...sorted),
  );
}
