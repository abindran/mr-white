import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { computeRouteList, routePathFromRelative } from "../scripts/routes.ts";

test("[REQ-HRN-018] routePathFromRelative maps index to /", () => {
  expect(routePathFromRelative("index")).toBe("/");
});

test("[REQ-HRN-018] routePathFromRelative maps rules/index to /rules", () => {
  expect(routePathFromRelative("rules/index")).toBe("/rules");
});

test("[REQ-HRN-018] routePathFromRelative maps (site)/about to /about", () => {
  expect(routePathFromRelative("(site)/about")).toBe("/about");
});

test("[REQ-HRN-018] computeRouteList for src/app returns / and /rules", () => {
  expect(computeRouteList(join(process.cwd(), "src/app"))).toEqual([
    "/",
    "/rules",
  ]);
});

test("[REQ-SEO-003] src/app route list includes both indexable SEO routes", () => {
  expect(computeRouteList(join(process.cwd(), "src/app"))).toEqual([
    "/",
    "/rules",
  ]);
});

test("[REQ-HRN-018] computeRouteList skips underscore layout files", () => {
  const appDir = mkdtempSync(join(tmpdir(), "routes-app-"));
  writeFileSync(
    join(appDir, "index.tsx"),
    "export default function Home() { return null; }\n",
  );
  writeFileSync(
    join(appDir, "_layout.tsx"),
    "export default function Layout() { return null; }\n",
  );
  mkdirSync(join(appDir, "rules"));
  writeFileSync(
    join(appDir, "rules/index.tsx"),
    "export default function Rules() { return null; }\n",
  );
  expect(computeRouteList(appDir)).toEqual(["/", "/rules"]);
});
