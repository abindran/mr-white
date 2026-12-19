import type { PlayerState, Role } from "./types.ts";

/**
 * Marks a player eliminated and returns their public role.
 * @param players - Session players.
 * @param name - Eliminated player name.
 * @returns Updated players and public role.
 */
export function markEliminated(
  players: readonly PlayerState[],
  name: string,
): { players: PlayerState[]; role: Role } {
  let role: Role | null = null;
  const next = players.map((player) => {
    if (player.name !== name) {
      return player;
    }
    role = player.role;
    return { ...player, alive: false };
  });
  if (role === null) {
    throw new Error(`unknown player ${name}`);
  }
  return { players: next, role };
}

/**
 * Display label for a public role reveal.
 * @param role - Engine role.
 * @returns Spec display string.
 */
export function roleDisplayLabel(role: Role): string {
  if (role === "MrWhite") {
    return "Mr. White";
  }
  return role;
}
