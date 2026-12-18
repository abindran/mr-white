import type { ShellPage } from "../pages/shell.ts";

/** Explicit step registry for the shell page. */
export const stepRegistry = {
  open: (page: ShellPage, data: { path: string }): Promise<void> =>
    page.open(data),
} as const;

/** Step registry key. */
export type StepName = keyof typeof stepRegistry;
