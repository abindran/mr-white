/**
 * Fisher-Yates shuffle of an array copy using a Uint32 stream.
 * @param items - Source items.
 * @param nextUint32 - PRNG draw function.
 * @returns Shuffled copy.
 */
export function fisherYatesShuffle<T>(
  items: readonly T[],
  nextUint32: () => number,
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i >= 1; i -= 1) {
    const u = nextUint32();
    const j = u % (i + 1);
    const atI = copy[i];
    const atJ = copy[j];
    if (atI === undefined || atJ === undefined) {
      throw new Error("shuffle index out of range");
    }
    copy[i] = atJ;
    copy[j] = atI;
  }
  return copy;
}

/**
 * Picks one index with `u % length` from a Uint32 stream.
 * @param length - Positive array length.
 * @param nextUint32 - PRNG draw function.
 * @returns Index in `0 .. length-1`.
 */
export function pickIndex(length: number, nextUint32: () => number): number {
  if (length <= 0) {
    throw new Error("pickIndex requires a positive length");
  }
  return nextUint32() % length;
}
