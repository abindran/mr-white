/** Setup controls that should show an error outline. */
export type SetupErrorTargets = {
  nameIndexes: number[];
  roles: boolean;
  civilians: boolean;
  undercovers: boolean;
  mrWhites: boolean;
};

const EMPTY_TARGETS: SetupErrorTargets = {
  nameIndexes: [],
  roles: false,
  civilians: false,
  undercovers: false,
  mrWhites: false,
};

/**
 * Maps a validateSetup code to the Setup controls that should outline.
 * @param code - Validation error code, or null.
 * @param names - Current roster names.
 * @returns Offending control targets.
 */
export function setupErrorTargets(
  code: string | null,
  names: readonly string[],
): SetupErrorTargets {
  if (code === null) {
    return EMPTY_TARGETS;
  }
  if (code === "playerCount" || code === "namesLength") {
    return {
      ...EMPTY_TARGETS,
      nameIndexes: names.map((_name, index) => index),
    };
  }
  if (code === "name") {
    return {
      ...EMPTY_TARGETS,
      nameIndexes: names
        .map((name, index) => ({ name, index }))
        .filter(
          (entry) =>
            entry.name.trim().length === 0 || entry.name.trim().length > 20,
        )
        .map((entry) => entry.index),
    };
  }
  if (code === "duplicateName") {
    const keys = names.map((name) => name.trim().toLocaleLowerCase("en"));
    return {
      ...EMPTY_TARGETS,
      nameIndexes: keys
        .map((key, index) => ({ key, index }))
        .filter(
          (entry) =>
            keys.filter((candidate) => candidate === entry.key).length > 1,
        )
        .map((entry) => entry.index),
    };
  }
  if (code === "civilians") {
    return { ...EMPTY_TARGETS, civilians: true };
  }
  if (code === "undercovers") {
    return { ...EMPTY_TARGETS, undercovers: true };
  }
  if (code === "mrWhites") {
    return { ...EMPTY_TARGETS, mrWhites: true };
  }
  if (
    code === "rolesInteger" ||
    code === "rolesSum" ||
    code === "opposingRoles" ||
    code === "civilianMajority"
  ) {
    return {
      ...EMPTY_TARGETS,
      roles: true,
      civilians: true,
      undercovers: true,
      mrWhites: true,
    };
  }
  return EMPTY_TARGETS;
}
