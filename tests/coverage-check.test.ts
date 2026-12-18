import {
  coveragePercents,
  hasExecutableStatements,
} from "../scripts/coverage-check.ts";

test("[REQ-HRN-006] hasExecutableStatements is false for empty statementMap", () => {
  expect(
    hasExecutableStatements({
      path: "src/empty.ts",
      s: {},
      b: {},
      f: {},
      statementMap: {},
      branchMap: {},
      fnMap: {},
    }),
  ).toBe(false);
});

test("[REQ-HRN-006] hasExecutableStatements is true when statementMap has entries", () => {
  expect(
    hasExecutableStatements({
      path: "src/file.ts",
      s: { "0": 1 },
      b: {},
      f: {},
      statementMap: { "0": {} },
      branchMap: {},
      fnMap: {},
    }),
  ).toBe(true);
});

test("[REQ-HRN-006] coveragePercents reports full coverage", () => {
  expect(
    coveragePercents({
      path: "src/file.ts",
      s: { "0": 1, "1": 2 },
      b: { "0": [1, 1] },
      f: { "0": 1 },
      statementMap: { "0": {}, "1": {} },
      branchMap: {},
      fnMap: {},
    }),
  ).toEqual({
    statements: 100,
    branches: 100,
    functions: 100,
    lines: 100,
  });
});

test("[REQ-HRN-006] coveragePercents reports partial coverage below threshold", () => {
  const percents = coveragePercents({
    path: "src/file.ts",
    s: { "0": 1, "1": 0 },
    b: { "0": [1, 0] },
    f: { "0": 0 },
    statementMap: { "0": {}, "1": {} },
    branchMap: {},
    fnMap: {},
  });
  expect(percents.statements).toBe(50);
  expect(percents.branches).toBe(50);
  expect(percents.functions).toBe(0);
  expect(percents.lines).toBe(50);
});
