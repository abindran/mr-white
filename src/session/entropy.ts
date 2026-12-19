import { getRandomValues } from "expo-crypto";

/**
 * Reads one cryptographic Uint32 for the session seed.
 * @returns Seed in 0..2^32-1.
 */
export function readSessionSeed(): number {
  const buffer = new Uint32Array(1);
  getRandomValues(buffer);
  const value = buffer[0];
  if (value === undefined) {
    throw new Error("entropy read failed");
  }
  return value >>> 0;
}
