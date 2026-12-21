import { validateSetup } from "../src/engine/validation.ts";
import {
  autoSuggestRoles,
  dummyNamesForLength,
  isValidRoleSplit,
} from "../src/setup/autoSuggestRoles.ts";
import { clampRoleStepper } from "../src/setup/clampRoleStepper.ts";
import {
  defaultNameForIndex,
  freshDefaults,
  nextUnusedDefaultName,
} from "../src/setup/freshDefaults.ts";
import { setupErrorTargets } from "../src/setup/setupErrorTargets.ts";

test("[REQ-UX-001] fresh defaults and auto-suggest stay Feature 002 valid", () => {
  const defaults = freshDefaults();
  expect(defaults.names).toEqual(["Ada", "Bea", "Cal", "Deb"]);
  expect(defaults.civilians).toBe(3);
  expect(defaults.undercovers).toBe(1);
  expect(defaults.mrWhites).toBe(0);
  expect(
    validateSetup({
      playerCount: 4,
      names: defaults.names,
      civilians: defaults.civilians,
      undercovers: defaults.undercovers,
      mrWhites: defaults.mrWhites,
      seed: 1,
    }),
  ).toBeNull();
  for (let rosterLength = 3; rosterLength <= 10; rosterLength += 1) {
    const split = autoSuggestRoles(rosterLength);
    const names = Array.from({ length: rosterLength }, (_unused, index) => {
      return `N${String(index + 1)}`;
    });
    expect(
      validateSetup({
        playerCount: rosterLength,
        names,
        civilians: split.civilians,
        undercovers: split.undercovers,
        mrWhites: split.mrWhites,
        seed: 1,
      }),
    ).toBeNull();
  }
  expect(dummyNamesForLength(3)).toEqual(["P1", "P2", "P3"]);
  expect(
    isValidRoleSplit(2, { civilians: 2, undercovers: 0, mrWhites: 0 }),
  ).toBe(false);
  expect(autoSuggestRoles(2).civilians).toBeGreaterThan(0);
  expect(defaultNameForIndex(5)).toBe("Eve");
  expect(defaultNameForIndex(11)).toBe("Player 11");
  expect(nextUnusedDefaultName(["Bea", "Cal", "Deb"])).toBe("Ada");
  expect(
    nextUnusedDefaultName([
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
    ]),
  ).toBe("Player 11");
  expect(
    nextUnusedDefaultName([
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
      "Player 12",
    ]),
  ).toBe("Player 13");
  expect(
    clampRoleStepper(
      4,
      { civilians: 3, undercovers: 1, mrWhites: 0 },
      "civilians",
      1,
    ),
  ).toEqual({ civilians: 3, undercovers: 1, mrWhites: 0 });
  expect(
    clampRoleStepper(
      4,
      { civilians: 3, undercovers: 1, mrWhites: 0 },
      "undercovers",
      -1,
    ),
  ).toEqual({ civilians: 3, undercovers: 0, mrWhites: 1 });
  expect(autoSuggestRoles(6)).toEqual({
    civilians: 4,
    undercovers: 1,
    mrWhites: 1,
  });
  expect(
    clampRoleStepper(
      6,
      clampRoleStepper(
        6,
        { civilians: 4, undercovers: 1, mrWhites: 1 },
        "mrWhites",
        -1,
      ),
      "undercovers",
      1,
    ),
  ).toEqual({ civilians: 4, undercovers: 2, mrWhites: 0 });
  expect(setupErrorTargets(null, ["Ada"])).toEqual({
    nameIndexes: [],
    roles: false,
    civilians: false,
    undercovers: false,
    mrWhites: false,
  });
  expect(setupErrorTargets("playerCount", ["Ada", "Bea"]).nameIndexes).toEqual([
    0, 1,
  ]);
  expect(setupErrorTargets("namesLength", ["Ada"]).nameIndexes).toEqual([0]);
  expect(setupErrorTargets("name", ["", "Bea", "Cal"]).nameIndexes).toEqual([
    0,
  ]);
  expect(
    setupErrorTargets("duplicateName", ["Ada", "ada", "Cal"]).nameIndexes,
  ).toEqual([0, 1]);
  expect(setupErrorTargets("civilians", ["Ada"]).civilians).toBe(true);
  expect(setupErrorTargets("undercovers", ["Ada"]).undercovers).toBe(true);
  expect(setupErrorTargets("mrWhites", ["Ada"]).mrWhites).toBe(true);
  expect(setupErrorTargets("rolesSum", ["Ada"]).roles).toBe(true);
  expect(setupErrorTargets("seed", ["Ada"]).nameIndexes).toEqual([]);
});
