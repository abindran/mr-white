import * as fc from "fast-check";

import {
  highestTied,
  legalRevoteTargets,
  legalVoteTargets,
  tallyVotes,
  tieBreak,
} from "../src/engine/index.ts";

test("[REQ-GAM-005] legal vote targets exclude self among alive players", () => {
  expect(legalVoteTargets("Ada", ["Ada", "Bea", "Cal"])).toEqual([
    "Bea",
    "Cal",
  ]);
});

test("[REQ-GAM-005] legal revote targets are tied players excluding self", () => {
  expect(legalRevoteTargets("Bea", ["Ada", "Bea"])).toEqual(["Ada"]);
  expect(legalRevoteTargets("Cal", ["Ada", "Bea"])).toEqual(["Ada", "Bea"]);
});

test("[REQ-GAM-005] tallyVotes counts only alive targets", () => {
  expect(
    tallyVotes({ Ada: "Bea", Bea: "Cal", Cal: "Bea" }, ["Ada", "Bea", "Cal"]),
  ).toEqual({ Ada: 0, Bea: 2, Cal: 1 });
});

test("[REQ-GAM-005] tallyVotes ignores unknown targets", () => {
  expect(tallyVotes({ Ada: "Ghost" }, ["Ada", "Bea"])).toEqual({
    Ada: 0,
    Bea: 0,
  });
});

test("[REQ-GAM-005] highestTied returns stable name order of max tally", () => {
  expect(highestTied({ Cal: 2, Ada: 2, Bea: 1 })).toEqual(["Ada", "Cal"]);
  expect(highestTied({ Ada: 3, Bea: 1 })).toEqual(["Ada"]);
});

test("[REQ-GAM-005] tie-break seed 3 round 1 tied Bea Ada picks Bea", () => {
  expect(tieBreak(3, 1, ["Bea", "Ada"])).toBe("Bea");
});

test("[REQ-GAM-005] property tally max set is non-empty for non-empty alive", () => {
  expect(() => {
    fc.assert(
      fc.property(
        fc.uniqueArray(fc.string({ minLength: 1, maxLength: 5 }), {
          minLength: 2,
          maxLength: 5,
        }),
        (names) => {
          const votes: Record<string, string> = {};
          for (const voter of names) {
            const target = names.find((n) => n !== voter);
            if (target !== undefined) {
              votes[voter] = target;
            }
          }
          const tied = highestTied(tallyVotes(votes, names));
          return tied.length > 0 && tied.every((n) => names.includes(n));
        },
      ),
      { numRuns: 40 },
    );
  }).not.toThrow();
});
