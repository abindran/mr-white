import type { WordPair } from "../engine/types.ts";
import { LAST_PAIR_KEY } from "./keys.ts";
import { lastPairDocumentSchema } from "./schema.ts";
import { readRaw, writeRaw } from "./storage.ts";

/** Result of a last-pair write attempt. */
export type LastPairWriteResult =
  | { ok: true; pair: WordPair }
  | { ok: false; pair: WordPair; error: string };

/**
 * Reads the excluded last pair, or null when absent or corrupt.
 * @returns Pair identity or null.
 */
export async function readLastPair(): Promise<WordPair | null> {
  try {
    const raw = await readRaw(LAST_PAIR_KEY);
    if (raw === null) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    const result = lastPairDocumentSchema.safeParse(parsed);
    if (!result.success) {
      return null;
    }
    const pair = result.data.lastPair;
    if (pair === null || pair === undefined) {
      return null;
    }
    if (pair.civilianWord === pair.undercoverWord) {
      return null;
    }
    return pair;
  } catch {
    return null;
  }
}

/**
 * Writes the last-pair document for a finished session.
 * @param pair - Session word pair.
 * @returns Write result.
 */
export async function writeLastPair(
  pair: WordPair,
): Promise<LastPairWriteResult> {
  const document = {
    version: 1 as const,
    lastPair: {
      civilianWord: pair.civilianWord.trim(),
      undercoverWord: pair.undercoverWord.trim(),
    },
  };
  try {
    await writeRaw(LAST_PAIR_KEY, JSON.stringify(document));
    return { ok: true, pair: document.lastPair };
  } catch (error) {
    const message = error instanceof Error ? error.message : "write failed";
    return { ok: false, pair: document.lastPair, error: message };
  }
}
