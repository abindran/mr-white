import type { PlayerState, WinningTeam } from "./types.ts";

/**
 * Evaluates win conditions with Spec priority.
 * @param players - Current players.
 * @param mrWhiteCorrectGuess - Whether Mr. White just guessed correctly.
 * @returns Winning team, or null when the session continues.
 */
export function evaluateWin(
  players: readonly PlayerState[],
  mrWhiteCorrectGuess: boolean,
): WinningTeam | null {
  if (mrWhiteCorrectGuess) {
    return "MrWhite";
  }
  const alive = players.filter((player) => player.alive);
  const aliveCivilians = alive.filter((player) => player.role === "Civilian");
  const aliveUndercovers = alive.filter(
    (player) => player.role === "Undercover",
  );
  const aliveMrWhite = alive.filter((player) => player.role === "MrWhite");
  if (alive.length === 2 && aliveMrWhite.length === 1) {
    return "MrWhite";
  }
  if (
    aliveUndercovers.length >= 1 &&
    aliveUndercovers.length >= aliveCivilians.length
  ) {
    return "Undercovers";
  }
  const anyUndercoverAlive = aliveUndercovers.length > 0;
  const anyMrWhiteAlive = aliveMrWhite.length > 0;
  if (!anyUndercoverAlive && !anyMrWhiteAlive) {
    return "Civilians";
  }
  return null;
}
