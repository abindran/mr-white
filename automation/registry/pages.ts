import { HomePage } from "../pages/home.ts";
import { PlayPage } from "../pages/play.ts";
import { RulesPage } from "../pages/rules.ts";
import { ShellPage } from "../pages/shell.ts";

/** Explicit page registry. */
export const pageRegistry = {
  shell: ShellPage,
  home: HomePage,
  rules: RulesPage,
  play: PlayPage,
} as const;

/** Page registry key. */
export type PageName = keyof typeof pageRegistry;
