import { isValidRoleSplit, type RoleSplit } from "./autoSuggestRoles.ts";

/** Role key adjusted by a Setup stepper. */
export type RoleKey = "civilians" | "undercovers" | "mrWhites";

const COMPENSATION_ORDER: Record<RoleKey, readonly RoleKey[]> = {
  civilians: ["undercovers", "mrWhites"],
  undercovers: ["civilians", "mrWhites"],
  mrWhites: ["civilians", "undercovers"],
};

/**
 * Applies one stepper tap and compensates another role to keep a valid split.
 * @param rosterLength - Current roster length.
 * @param split - Current role split.
 * @param role - Role being adjusted.
 * @param delta - Plus one or minus one.
 * @returns Next valid split, or the original split when the tap is rejected.
 */
export function clampRoleStepper(
  rosterLength: number,
  split: RoleSplit,
  role: RoleKey,
  delta: 1 | -1,
): RoleSplit {
  const candidate: RoleSplit = {
    civilians: split.civilians,
    undercovers: split.undercovers,
    mrWhites: split.mrWhites,
  };
  candidate[role] += delta;
  for (const compensate of COMPENSATION_ORDER[role]) {
    const next: RoleSplit = {
      civilians: candidate.civilians,
      undercovers: candidate.undercovers,
      mrWhites: candidate.mrWhites,
    };
    next[compensate] -= delta;
    if (isValidRoleSplit(rosterLength, next)) {
      return next;
    }
  }
  return split;
}
