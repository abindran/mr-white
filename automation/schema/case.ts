import { z } from "zod";

const openStepSchema = z
  .object({
    name: z.literal("open"),
    data: z
      .object({
        path: z.string(),
      })
      .strict(),
  })
  .strict();

const clickStartSetupStepSchema = z
  .object({
    name: z.literal("clickStartSetup"),
  })
  .strict();

const fillSetupStepSchema = z
  .object({
    name: z.literal("fillSetup"),
    data: z
      .object({
        playerCount: z.string(),
        names: z.string(),
        civilians: z.string(),
        undercovers: z.string(),
        mrWhites: z.string(),
      })
      .strict(),
  })
  .strict();

const clickStartSessionStepSchema = z
  .object({
    name: z.literal("clickStartSession"),
  })
  .strict();

const confirmHandOffStepSchema = z
  .object({
    name: z.literal("confirmHandOff"),
  })
  .strict();

const hideSecretStepSchema = z
  .object({
    name: z.literal("hideSecret"),
  })
  .strict();

const completeRevealPhaseStepSchema = z
  .object({
    name: z.literal("completeRevealPhase"),
  })
  .strict();

const advanceClueRoundToVoteStepSchema = z
  .object({
    name: z.literal("advanceClueRoundToVote"),
  })
  .strict();

const voteOutTrackedMrWhiteStepSchema = z
  .object({
    name: z.literal("voteOutTrackedMrWhite"),
  })
  .strict();

const voteOutTrackedCivilianStepSchema = z
  .object({
    name: z.literal("voteOutTrackedCivilian"),
  })
  .strict();

const voteForceTieThenRevoteStepSchema = z
  .object({
    name: z.literal("voteForceTieThenRevote"),
  })
  .strict();

const continueAfterEliminationStepSchema = z
  .object({
    name: z.literal("continueAfterElimination"),
  })
  .strict();

const expectEliminationRoleStepSchema = z
  .object({
    name: z.literal("expectEliminationRole"),
  })
  .strict();

const openGuessWithoutCivilianWordStepSchema = z
  .object({
    name: z.literal("openGuessWithoutCivilianWord"),
  })
  .strict();

const submitGuessStepSchema = z
  .object({
    name: z.literal("submitGuess"),
    data: z
      .object({
        guess: z.string(),
      })
      .strict(),
  })
  .strict();

const clickPlayAgainWithSamePlayersStepSchema = z
  .object({
    name: z.literal("clickPlayAgainWithSamePlayers"),
  })
  .strict();

const clickNewSetupStepSchema = z
  .object({
    name: z.literal("clickNewSetup"),
  })
  .strict();

const expectRulesFooterExitsStepSchema = z
  .object({
    name: z.literal("expectRulesFooterExits"),
  })
  .strict();

const clickOpenScoreboardStepSchema = z
  .object({
    name: z.literal("clickOpenScoreboard"),
  })
  .strict();

const clickSummaryScoreboardStepSchema = z
  .object({
    name: z.literal("clickSummaryScoreboard"),
  })
  .strict();

const clickResetScoreboardStepSchema = z
  .object({
    name: z.literal("clickResetScoreboard"),
  })
  .strict();

const clickConfirmResetScoreboardStepSchema = z
  .object({
    name: z.literal("clickConfirmResetScoreboard"),
  })
  .strict();

const clickCancelResetScoreboardStepSchema = z
  .object({
    name: z.literal("clickCancelResetScoreboard"),
  })
  .strict();

const reloadStepSchema = z
  .object({
    name: z.literal("reload"),
  })
  .strict();

const rememberScoreboardStepSchema = z
  .object({
    name: z.literal("rememberScoreboard"),
  })
  .strict();

const expectScoreboardRememberedStepSchema = z
  .object({
    name: z.literal("expectScoreboardRemembered"),
  })
  .strict();

const expectHeadingStepSchema = z
  .object({
    name: z.literal("expectHeading"),
    data: z
      .object({
        name: z.string(),
      })
      .strict(),
  })
  .strict();

const expectAlertStepSchema = z
  .object({
    name: z.literal("expectAlert"),
    data: z
      .object({
        text: z.string(),
      })
      .strict(),
  })
  .strict();

const expectTextStepSchema = z
  .object({
    name: z.literal("expectText"),
    data: z
      .object({
        text: z.string(),
      })
      .strict(),
  })
  .strict();

const expectTextAbsentStepSchema = z
  .object({
    name: z.literal("expectTextAbsent"),
    data: z
      .object({
        text: z.string(),
      })
      .strict(),
  })
  .strict();

const expectSummaryCompleteStepSchema = z
  .object({
    name: z.literal("expectSummaryComplete"),
  })
  .strict();

const assertRouteSeoStepSchema = z
  .object({
    name: z.literal("assertRouteSeo"),
    data: z
      .object({
        path: z.string(),
        title: z.string(),
        description: z.string(),
        canonical: z.string(),
        ogType: z.string(),
        jsonLdType: z.string(),
      })
      .strict(),
  })
  .strict();

const headingCheckSchema = z
  .object({
    name: z.literal("heading"),
    expected: z
      .object({
        name: z.string(),
      })
      .strict(),
  })
  .strict();

const titleCheckSchema = z
  .object({
    name: z.literal("title"),
    expected: z
      .object({
        text: z.string(),
      })
      .strict(),
  })
  .strict();

const metaCheckSchema = z
  .object({
    name: z.literal("meta"),
    expected: z
      .object({
        name: z.string(),
        content: z.string(),
      })
      .strict(),
  })
  .strict();

const canonicalCheckSchema = z
  .object({
    name: z.literal("canonical"),
    expected: z
      .object({
        href: z.string(),
      })
      .strict(),
  })
  .strict();

const openGraphCheckSchema = z
  .object({
    name: z.literal("openGraph"),
    expected: z
      .object({
        title: z.string(),
        description: z.string(),
        type: z.string(),
        url: z.string(),
      })
      .strict(),
  })
  .strict();

const jsonLdCheckSchema = z
  .object({
    name: z.literal("jsonLd"),
    expected: z
      .object({
        context: z.string(),
        type: z.string(),
      })
      .strict(),
  })
  .strict();

const sitemapCheckSchema = z
  .object({
    name: z.literal("sitemap"),
    expected: z
      .object({
        urls: z.array(z.string()),
      })
      .strict(),
  })
  .strict();

const robotsCheckSchema = z
  .object({
    name: z.literal("robots"),
    expected: z
      .object({
        sitemap: z.string(),
      })
      .strict(),
  })
  .strict();

const buttonVisibleCheckSchema = z
  .object({
    name: z.literal("buttonVisible"),
    expected: z
      .object({
        name: z.string(),
      })
      .strict(),
  })
  .strict();

const linkVisibleCheckSchema = z
  .object({
    name: z.literal("linkVisible"),
    expected: z
      .object({
        name: z.string(),
      })
      .strict(),
  })
  .strict();

const textVisibleCheckSchema = z
  .object({
    name: z.literal("textVisible"),
    expected: z
      .object({
        text: z.string(),
      })
      .strict(),
  })
  .strict();

const textAbsentCheckSchema = z
  .object({
    name: z.literal("textAbsent"),
    expected: z
      .object({
        text: z.string(),
      })
      .strict(),
  })
  .strict();

const alertContainsCheckSchema = z
  .object({
    name: z.literal("alertContains"),
    expected: z
      .object({
        text: z.string(),
      })
      .strict(),
  })
  .strict();

const stepSchema = z.discriminatedUnion("name", [
  openStepSchema,
  clickStartSetupStepSchema,
  fillSetupStepSchema,
  clickStartSessionStepSchema,
  confirmHandOffStepSchema,
  hideSecretStepSchema,
  completeRevealPhaseStepSchema,
  advanceClueRoundToVoteStepSchema,
  voteOutTrackedMrWhiteStepSchema,
  voteOutTrackedCivilianStepSchema,
  voteForceTieThenRevoteStepSchema,
  continueAfterEliminationStepSchema,
  expectEliminationRoleStepSchema,
  openGuessWithoutCivilianWordStepSchema,
  submitGuessStepSchema,
  clickPlayAgainWithSamePlayersStepSchema,
  clickNewSetupStepSchema,
  expectRulesFooterExitsStepSchema,
  clickOpenScoreboardStepSchema,
  clickSummaryScoreboardStepSchema,
  clickResetScoreboardStepSchema,
  clickConfirmResetScoreboardStepSchema,
  clickCancelResetScoreboardStepSchema,
  reloadStepSchema,
  rememberScoreboardStepSchema,
  expectScoreboardRememberedStepSchema,
  expectHeadingStepSchema,
  expectAlertStepSchema,
  expectTextStepSchema,
  expectTextAbsentStepSchema,
  expectSummaryCompleteStepSchema,
  assertRouteSeoStepSchema,
]);

const checkSchema = z.discriminatedUnion("name", [
  headingCheckSchema,
  titleCheckSchema,
  metaCheckSchema,
  canonicalCheckSchema,
  openGraphCheckSchema,
  jsonLdCheckSchema,
  sitemapCheckSchema,
  robotsCheckSchema,
  buttonVisibleCheckSchema,
  linkVisibleCheckSchema,
  textVisibleCheckSchema,
  textAbsentCheckSchema,
  alertContainsCheckSchema,
]);

/** Zod schema for a YAML automation case. */
export const caseSchema = z
  .object({
    id: z.string().regex(/^REQ-[A-Z]+-[0-9]{3}$/u),
    name: z.string().min(1),
    page: z.string().min(1),
    extends: z.string().min(1).optional(),
    steps: z.array(stepSchema),
    checks: z.array(checkSchema),
    tags: z.array(z.string()).optional(),
  })
  .strict();

/** Parsed automation case type. */
export type Case = z.infer<typeof caseSchema>;

const FORBIDDEN_KEYS = new Set(["selector", "code", "hook", "script", "eval"]);

/**
 * Walks a value and returns a forbidden key if present.
 * @param value - Arbitrary YAML value.
 * @returns The forbidden key, or null.
 */
export function findForbiddenKey(value: unknown): string | null {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findForbiddenKey(item);
      if (found !== null) {
        return found;
      }
    }
    return null;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(key)) {
        return key;
      }
      const found = findForbiddenKey(child);
      if (found !== null) {
        return found;
      }
    }
  }
  return null;
}
