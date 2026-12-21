import { validateSetup } from "../engine/validation.ts";

/** Suggested role split for a roster length. */
export type RoleSplit = {
  civilians: number;
  undercovers: number;
  mrWhites: number;
};

/**
 * Builds dummy valid names for a roster length.
 * @param rosterLength - Player count from 3 through 10.
 * @returns Distinct valid names.
 */
export function dummyNamesForLength(rosterLength: number): string[] {
  return Array.from({ length: rosterLength }, (_unused, index) => {
    return `P${String(index + 1)}`;
  });
}

/**
 * Returns whether a split is Feature 002-valid for the roster length.
 * @param rosterLength - Player count.
 * @param split - Candidate role split.
 * @returns True when validateSetup accepts the split.
 */
export function isValidRoleSplit(
  rosterLength: number,
  split: RoleSplit,
): boolean {
  return (
    validateSetup({
      playerCount: rosterLength,
      names: dummyNamesForLength(rosterLength),
      civilians: split.civilians,
      undercovers: split.undercovers,
      mrWhites: split.mrWhites,
      seed: 1,
    }) === null
  );
}

/**
 * Suggests a valid role split when roster length changes.
 * @param rosterLength - Player count from 3 through 10.
 * @returns Suggested civilians, undercovers, and mrWhites.
 */
export function autoSuggestRoles(rosterLength: number): RoleSplit {
  const mrWhites = rosterLength < 5 ? 0 : 1;
  let undercovers = 1;
  let civilians = rosterLength - undercovers - mrWhites;
  while (
    undercovers > 0 &&
    !isValidRoleSplit(rosterLength, { civilians, undercovers, mrWhites })
  ) {
    undercovers -= 1;
    civilians += 1;
  }
  return { civilians, undercovers, mrWhites };
}
