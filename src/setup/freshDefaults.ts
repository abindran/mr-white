import { autoSuggestRoles } from "./autoSuggestRoles.ts";

/** Default roster names for a fresh four-player Setup. */
export const FRESH_DEFAULT_NAMES = ["Ada", "Bea", "Cal", "Deb"] as const;

/** Extra names used when the roster grows past four players. */
export const ROSTER_NAME_POOL = [
  "Ada",
  "Bea",
  "Cal",
  "Deb",
  "Eve",
  "Fay",
  "Gus",
  "Hal",
  "Ivy",
  "Joy",
] as const;

/** Fresh Setup defaults with no remembered group. */
export type FreshSetupDefaults = {
  names: string[];
  civilians: number;
  undercovers: number;
  mrWhites: number;
};

/**
 * Returns the locked fresh Setup names and role split.
 * @returns Fresh four-player defaults.
 */
export function freshDefaults(): FreshSetupDefaults {
  const roles = autoSuggestRoles(4);
  return {
    names: [...FRESH_DEFAULT_NAMES],
    civilians: roles.civilians,
    undercovers: roles.undercovers,
    mrWhites: roles.mrWhites,
  };
}

/**
 * Returns a default name for a 1-based roster index.
 * @param index - 1-based player index.
 * @returns Default display name.
 */
export function defaultNameForIndex(index: number): string {
  return ROSTER_NAME_POOL[index - 1] ?? `Player ${String(index)}`;
}

/**
 * Returns the first unused default name for the current roster.
 * @param names - Current roster names.
 * @returns A name that is unique case-insensitively.
 */
export function nextUnusedDefaultName(names: readonly string[]): string {
  const used = new Set(
    names.map((name) => name.trim().toLocaleLowerCase("en")),
  );
  for (const candidate of ROSTER_NAME_POOL) {
    if (!used.has(candidate.toLocaleLowerCase("en"))) {
      return candidate;
    }
  }
  let index = names.length + 1;
  let fallback = `Player ${String(index)}`;
  while (used.has(fallback.toLocaleLowerCase("en"))) {
    index += 1;
    fallback = `Player ${String(index)}`;
  }
  return fallback;
}
