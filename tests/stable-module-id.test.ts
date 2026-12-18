import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const { stableModuleIdFor } = require("../scripts/stable-module-id.cjs") as {
  stableModuleIdFor: (projectRoot: string, modulePath: string) => number;
};

test("[REQ-HRN-014] stableModuleIdFor ignores absolute temp roots under node_modules", () => {
  const rootA = "/workspace/export-a";
  const rootB = "/workspace/export-b";
  const idA = stableModuleIdFor(
    rootA,
    join(rootA, "node_modules/react-native/index.js"),
  );
  const idB = stableModuleIdFor(
    rootB,
    join(rootB, "node_modules/react-native/index.js"),
  );
  expect(idA).toBe(idB);
});

test("[REQ-HRN-014] stableModuleIdFor is stable for the same relative app path", () => {
  const root = "/workspace/export-a";
  const first = stableModuleIdFor(root, join(root, "src/app/index.tsx"));
  const second = stableModuleIdFor(root, join(root, "src/app/index.tsx"));
  expect(first).toBe(second);
});
