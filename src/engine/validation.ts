import type { SetupInput, ValidationError } from "./types.ts";

const MAX_SEED = 4294967295;
const MIN_PLAYERS = 3;
const MAX_PLAYERS = 10;
const MAX_NAME_LENGTH = 20;

/**
 * Validates setup input per REQ-GAM-002.
 * @param input - Candidate setup.
 * @returns Null when valid, otherwise a structured error.
 */
export function validateSetup(input: SetupInput): ValidationError | null {
  if (
    !Number.isSafeInteger(input.playerCount) ||
    input.playerCount < MIN_PLAYERS ||
    input.playerCount > MAX_PLAYERS
  ) {
    return {
      code: "playerCount",
      message: "Player count must be an integer from 3 through 10.",
    };
  }
  if (input.names.length !== input.playerCount) {
    return {
      code: "namesLength",
      message: "The number of names must equal the player count.",
    };
  }
  const trimmed: string[] = [];
  for (const name of input.names) {
    const next = name.trim();
    if (next.length === 0 || next.length > MAX_NAME_LENGTH) {
      return {
        code: "name",
        message:
          "Each name must be non-empty and at most 20 characters after trim.",
      };
    }
    trimmed.push(next);
  }
  const seen = new Set<string>();
  for (const name of trimmed) {
    const key = name.toLocaleLowerCase("en");
    if (seen.has(key)) {
      return {
        code: "duplicateName",
        message: "Trimmed names must be unique case-insensitively.",
      };
    }
    seen.add(key);
  }
  if (
    !Number.isSafeInteger(input.civilians) ||
    !Number.isSafeInteger(input.undercovers) ||
    !Number.isSafeInteger(input.mrWhites)
  ) {
    return {
      code: "rolesInteger",
      message: "Role counts must be integers.",
    };
  }
  if (
    input.civilians + input.undercovers + input.mrWhites !==
    input.playerCount
  ) {
    return {
      code: "rolesSum",
      message: "Role counts must sum to the player count.",
    };
  }
  if (input.civilians < 1) {
    return {
      code: "civilians",
      message: "Civilian count must be at least 1.",
    };
  }
  if (input.mrWhites !== 0 && input.mrWhites !== 1) {
    return {
      code: "mrWhites",
      message: "Mr. White count must be 0 or 1.",
    };
  }
  if (input.undercovers < 0) {
    return {
      code: "undercovers",
      message: "Undercover count must be at least 0.",
    };
  }
  if (input.undercovers + input.mrWhites < 1) {
    return {
      code: "opposingRoles",
      message: "Undercover count plus Mr. White count must be at least 1.",
    };
  }
  if (input.civilians <= input.undercovers + input.mrWhites) {
    return {
      code: "civilianMajority",
      message:
        "Civilian count must be strictly greater than Undercover count plus Mr. White count.",
    };
  }
  if (
    !Number.isSafeInteger(input.seed) ||
    input.seed < 0 ||
    input.seed > MAX_SEED
  ) {
    return {
      code: "seed",
      message: "Seed must be an integer from 0 through 4294967295.",
    };
  }
  return null;
}
