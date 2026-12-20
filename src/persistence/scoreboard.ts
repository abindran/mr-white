import { SCOREBOARD_KEY } from "./keys.ts";
import {
  EMPTY_SCOREBOARD,
  scoreboardDocumentSchema,
  type ScoreboardDocument,
} from "./schema.ts";

export type { ScoreboardDocument } from "./schema.ts";
import { readRaw, writeRaw } from "./storage.ts";
import type { Role, WinningTeam } from "../engine/types.ts";

/** Result of a scoreboard write attempt. */
export type ScoreboardWriteResult =
  | { ok: true; document: ScoreboardDocument }
  | { ok: false; document: ScoreboardDocument; error: string };

/**
 * Reads the scoreboard, falling back to empty on corrupt or missing data.
 * @returns Scoreboard document.
 */
export async function readScoreboard(): Promise<ScoreboardDocument> {
  try {
    const raw = await readRaw(SCOREBOARD_KEY);
    if (raw === null) {
      return EMPTY_SCOREBOARD;
    }
    const parsed: unknown = JSON.parse(raw);
    const result = scoreboardDocumentSchema.safeParse(parsed);
    if (!result.success) {
      return EMPTY_SCOREBOARD;
    }
    return result.data;
  } catch {
    return EMPTY_SCOREBOARD;
  }
}

/**
 * Writes a scoreboard document.
 * @param document - Document to persist.
 * @returns Write result.
 */
export async function writeScoreboard(
  document: ScoreboardDocument,
): Promise<ScoreboardWriteResult> {
  try {
    await writeRaw(SCOREBOARD_KEY, JSON.stringify(document));
    return { ok: true, document };
  } catch (error) {
    const message = error instanceof Error ? error.message : "write failed";
    return { ok: false, document, error: message };
  }
}

/**
 * Awards one point to each player on the winning team.
 * @param current - Current in-memory scoreboard.
 * @param players - Session players with roles.
 * @param winningTeam - Winning team.
 * @returns Updated document.
 */
export function awardPoints(
  current: ScoreboardDocument,
  players: readonly { name: string; role: Role }[],
  winningTeam: WinningTeam,
): ScoreboardDocument {
  const scores = { ...current.scores };
  const matches = (role: Role): boolean => {
    if (winningTeam === "Civilians") {
      return role === "Civilian";
    }
    if (winningTeam === "Undercovers") {
      return role === "Undercover";
    }
    return role === "MrWhite";
  };
  for (const player of players) {
    if (!matches(player.role)) {
      continue;
    }
    const key = player.name.trim();
    const prior = scores[key] ?? 0;
    scores[key] = prior + 1;
  }
  return { version: 1, scores };
}

/**
 * Resets the scoreboard after a successful empty write.
 * @returns Write result for the empty document.
 */
export async function resetScoreboard(): Promise<ScoreboardWriteResult> {
  return writeScoreboard(EMPTY_SCOREBOARD);
}

/**
 * Lists scoreboard rows in stable name order.
 * @param document - Scoreboard document.
 * @returns Sorted name and score rows.
 */
export function listScoreRows(
  document: ScoreboardDocument,
): { name: string; score: number }[] {
  return Object.entries(document.scores)
    .map(([name, score]) => ({ name, score }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
}
