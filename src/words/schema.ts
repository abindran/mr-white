import { z } from "zod";

/** Strict Zod schema for one word pair. */
export const wordPairSchema = z
  .object({
    civilianWord: z.string().trim().min(1),
    undercoverWord: z.string().trim().min(1),
  })
  .strict()
  .refine(
    (pair) => pair.civilianWord !== pair.undercoverWord,
    "civilian and undercover words must differ",
  );

/** Parsed word pair type. */
export type ParsedWordPair = z.infer<typeof wordPairSchema>;

/** Strict Zod schema for the bundled word list. */
export const wordListSchema = z.array(wordPairSchema).min(40);

/**
 * Parses and validates a word list payload.
 * @param value - Unknown list value.
 * @returns Parsed pairs.
 */
export function parseWordList(value: unknown): ParsedWordPair[] {
  return wordListSchema.parse(value);
}
