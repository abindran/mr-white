import type { Purpose } from "./types.ts";

const FNV_OFFSET = 2166136261;
const FNV_PRIME = 16777619;
const textEncoder = new TextEncoder();

/**
 * Hashes UTF-8 bytes with FNV-1a-32.
 * @param input - Canonical mix string.
 * @returns Derived Uint32 seed.
 */
export function fnv1a32(input: string): number {
  let hash = FNV_OFFSET >>> 0;
  const bytes = textEncoder.encode(input);
  for (const byte of bytes) {
    hash ^= byte;
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }
  return hash >>> 0;
}

/**
 * Joins purpose and fields with U+0000 and no trailing separator.
 * @param fields - Ordered mix fields.
 * @returns Canonical mix string.
 */
export function mixFields(...fields: string[]): string {
  return fields.join("\u0000");
}

/**
 * Derives a Uint32 stream seed from purpose, session seed, and extras.
 * @param purpose - Spec purpose string.
 * @param sessionSeed - Session seed in 0..2^32-1.
 * @param extraFields - Extra mix fields in Spec order.
 * @returns Derived Uint32.
 */
export function deriveSeed(
  purpose: Purpose,
  sessionSeed: number,
  ...extraFields: string[]
): number {
  return fnv1a32(
    mixFields(purpose, String(sessionSeed), ...extraFields),
  );
}

/**
 * Creates a mulberry32 Uint32 generator from an initial state.
 * @param initial - Derived Uint32 state.
 * @returns Next Uint32 function.
 */
export function mulberry32(initial: number): () => number {
  let a = initial >>> 0;
  return (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };
}

/**
 * Creates a mulberry32 stream for a purpose and session seed.
 * @param purpose - Spec purpose string.
 * @param sessionSeed - Session seed.
 * @param extraFields - Extra mix fields.
 * @returns Next Uint32 function.
 */
export function streamFor(
  purpose: Purpose,
  sessionSeed: number,
  ...extraFields: string[]
): () => number {
  return mulberry32(deriveSeed(purpose, sessionSeed, ...extraFields));
}
