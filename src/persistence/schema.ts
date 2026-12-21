import { z } from "zod";

/** Scoreboard document schema (version 1). */
export const scoreboardDocumentSchema = z
  .object({
    version: z.literal(1),
    scores: z.record(z.string(), z.number().int().nonnegative()),
  })
  .strict();

/** Parsed scoreboard document. */
export type ScoreboardDocument = z.infer<typeof scoreboardDocumentSchema>;

/** Last-pair document schema (version 1). */
export const lastPairDocumentSchema = z
  .object({
    version: z.literal(1),
    lastPair: z
      .object({
        civilianWord: z.string().trim().min(1),
        undercoverWord: z.string().trim().min(1),
      })
      .strict()
      .nullable()
      .optional(),
  })
  .strict();

/** Parsed last-pair document. */
export type LastPairDocument = z.infer<typeof lastPairDocumentSchema>;

/** Empty scoreboard document. */
export const EMPTY_SCOREBOARD: ScoreboardDocument = {
  version: 1,
  scores: {},
};

/** Remembered-group document schema (version 1). Never stores a seed. */
export const rememberedGroupDocumentSchema = z
  .object({
    version: z.literal(1),
    names: z.array(z.string().trim().min(1)).min(3).max(10),
    civilians: z.number().int(),
    undercovers: z.number().int(),
    mrWhites: z.number().int(),
  })
  .strict();

/** Parsed remembered-group document. */
export type RememberedGroupDocument = z.infer<
  typeof rememberedGroupDocumentSchema
>;
