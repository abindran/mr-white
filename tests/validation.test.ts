import * as fc from "fast-check";

import { validateSetup } from "../src/engine/index.ts";
import type { SetupInput } from "../src/engine/types.ts";

function validBase(): SetupInput {
  return {
    playerCount: 4,
    names: ["Ada", "Bea", "Cal", "Deb"],
    civilians: 3,
    undercovers: 1,
    mrWhites: 0,
    seed: 1,
  };
}

test("[REQ-GAM-002] accepts a valid setup", () => {
  expect(validateSetup(validBase())).toBeNull();
});

test("[REQ-GAM-002] rejects player count outside 3 through 10", () => {
  expect(validateSetup({ ...validBase(), playerCount: 2 })).toMatchObject({
    code: "playerCount",
  });
  expect(validateSetup({ ...validBase(), playerCount: 11 })).toMatchObject({
    code: "playerCount",
  });
  expect(validateSetup({ ...validBase(), playerCount: 3.5 })).toMatchObject({
    code: "playerCount",
  });
});

test("[REQ-GAM-002] rejects names length mismatch", () => {
  expect(
    validateSetup({ ...validBase(), names: ["Ada", "Bea", "Cal"] }),
  ).toMatchObject({ code: "namesLength" });
});

test("[REQ-GAM-002] rejects empty or overlong trimmed names", () => {
  expect(
    validateSetup({
      ...validBase(),
      names: ["Ada", " ".repeat(3), "Cal", "Deb"],
    }),
  ).toMatchObject({ code: "name" });
  expect(
    validateSetup({
      ...validBase(),
      names: ["Ada", "Bea", "Cal", "x".repeat(21)],
    }),
  ).toMatchObject({ code: "name" });
});

test("[REQ-GAM-002] rejects case-insensitive duplicate trimmed names", () => {
  expect(
    validateSetup({
      ...validBase(),
      names: ["Ada", "ada", "Cal", "Deb"],
    }),
  ).toMatchObject({ code: "duplicateName" });
});

test("[REQ-GAM-002] rejects non-integer role counts", () => {
  expect(validateSetup({ ...validBase(), civilians: 2.5 })).toMatchObject({
    code: "rolesInteger",
  });
});

test("[REQ-GAM-002] rejects role sum mismatch", () => {
  expect(
    validateSetup({
      ...validBase(),
      civilians: 3,
      undercovers: 1,
      mrWhites: 1,
    }),
  ).toMatchObject({ code: "rolesSum" });
});

test("[REQ-GAM-002] rejects fewer than one civilian", () => {
  expect(
    validateSetup({
      playerCount: 3,
      names: ["Ada", "Bea", "Cal"],
      civilians: 0,
      undercovers: 2,
      mrWhites: 1,
      seed: 1,
    }),
  ).toMatchObject({ code: "civilians" });
});

test("[REQ-GAM-002] rejects mrWhites outside 0 or 1", () => {
  expect(
    validateSetup({
      playerCount: 4,
      names: ["Ada", "Bea", "Cal", "Deb"],
      civilians: 2,
      undercovers: 0,
      mrWhites: 2,
      seed: 1,
    }),
  ).toMatchObject({ code: "mrWhites" });
});

test("[REQ-GAM-002] rejects negative undercovers", () => {
  expect(
    validateSetup({
      playerCount: 3,
      names: ["Ada", "Bea", "Cal"],
      civilians: 3,
      undercovers: -1,
      mrWhites: 1,
      seed: 1,
    }),
  ).toMatchObject({ code: "undercovers" });
});

test("[REQ-GAM-002] rejects zero opposing roles", () => {
  expect(
    validateSetup({
      playerCount: 4,
      names: ["Ada", "Bea", "Cal", "Deb"],
      civilians: 4,
      undercovers: 0,
      mrWhites: 0,
      seed: 1,
    }),
  ).toMatchObject({ code: "opposingRoles" });
});

test("[REQ-GAM-002] rejects civilians not strictly greater than opposing roles", () => {
  expect(
    validateSetup({
      playerCount: 4,
      names: ["Ada", "Bea", "Cal", "Deb"],
      civilians: 2,
      undercovers: 2,
      mrWhites: 0,
      seed: 1,
    }),
  ).toMatchObject({ code: "civilianMajority" });
});

test("[REQ-GAM-002] rejects seed outside Uint32 range", () => {
  expect(validateSetup({ ...validBase(), seed: -1 })).toMatchObject({
    code: "seed",
  });
  expect(validateSetup({ ...validBase(), seed: 4294967296 })).toMatchObject({
    code: "seed",
  });
  expect(validateSetup({ ...validBase(), seed: 1.5 })).toMatchObject({
    code: "seed",
  });
});

test("[REQ-GAM-002] property valid edge setups are accepted", () => {
  expect(() => {
    fc.assert(
      fc.property(
        fc.integer({ min: 3, max: 10 }),
        fc.integer({ min: 0, max: 4294967295 }),
        (playerCount, seed) => {
          const undercovers = 1;
          const mrWhites = 0;
          const civilians = playerCount - undercovers - mrWhites;
          if (civilians <= undercovers + mrWhites) {
            return true;
          }
          const names = Array.from(
            { length: playerCount },
            (_, i) => `P${String(i)}`,
          );
          return (
            validateSetup({
              playerCount,
              names,
              civilians,
              undercovers,
              mrWhites,
              seed,
            }) === null
          );
        },
      ),
      { numRuns: 40 },
    );
  }).not.toThrow();
});
