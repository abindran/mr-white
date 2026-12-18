import { ShellPage } from "../pages/shell.ts";

/** Explicit page registry. */
export const pageRegistry = {
  shell: ShellPage,
} as const;

/** Page registry key. */
export type PageName = keyof typeof pageRegistry;
