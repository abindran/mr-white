import { test } from "@playwright/test";

import { checkRegistry } from "../registry/checks.ts";
import { pageRegistry } from "../registry/pages.ts";
import { stepRegistry } from "../registry/steps.ts";
import { loadCases, type ResolvedCase } from "./load-cases.ts";

/**
 * Registers one Playwright test for each resolved YAML case.
 * @returns void
 */
export function registerCases(): void {
  const cases = loadCases();
  for (const current of cases) {
    registerOne(current);
  }
}

function registerOne(current: ResolvedCase): void {
  const tags = current.tags.map((tag) =>
    tag.startsWith("@") ? tag : `@${tag}`,
  );
  test(
    `[${current.id}] ${current.name}`,
    { tag: [`@${current.id}`, ...tags] },
    async ({ page }) => {
      const PageCtor = pageRegistry[current.page as keyof typeof pageRegistry];
      const pageObject = new PageCtor(page);
      for (const step of current.steps) {
        const run = stepRegistry[step.name as keyof typeof stepRegistry];
        if ("data" in step) {
          await (
            run as (target: typeof pageObject, data: unknown) => Promise<void>
          )(pageObject, step.data);
        } else {
          await (run as (target: typeof pageObject) => Promise<void>)(
            pageObject,
          );
        }
      }
      for (const check of current.checks) {
        const run = checkRegistry[check.name];
        await run(pageObject, check.expected as never);
      }
    },
  );
}

registerCases();
