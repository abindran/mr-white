import type { HomePage } from "../pages/home.ts";
import type { PlayPage } from "../pages/play.ts";
import type { ShellPage } from "../pages/shell.ts";

/** Explicit step registry for page objects. */
export const stepRegistry = {
  open: (page: ShellPage, data: { path: string }): Promise<void> =>
    page.open(data),
  clickStartSetup: (page: HomePage): Promise<void> => page.clickStartSetup(),
  fillSetup: (
    page: PlayPage,
    data: {
      playerCount: string;
      names: string;
      civilians: string;
      undercovers: string;
      mrWhites: string;
    },
  ): Promise<void> => page.fillSetup(data),
  clickStartSession: (page: PlayPage): Promise<void> =>
    page.clickStartSession(),
  confirmHandOff: (page: PlayPage): Promise<void> => page.confirmHandOff(),
  hideSecret: (page: PlayPage): Promise<void> => page.hideSecret(),
  completeRevealPhase: (page: PlayPage): Promise<void> =>
    page.completeRevealPhase(),
  advanceClueRoundToVote: (page: PlayPage): Promise<void> =>
    page.advanceClueRoundToVote(),
  voteOutTrackedMrWhite: (page: PlayPage): Promise<void> =>
    page.voteOutTrackedMrWhite(),
  voteOutTrackedCivilian: (page: PlayPage): Promise<void> =>
    page.voteOutTrackedCivilian(),
  voteForceTieThenRevote: (page: PlayPage): Promise<void> =>
    page.voteForceTieThenRevote(),
  continueAfterElimination: (page: PlayPage): Promise<void> =>
    page.continueAfterElimination(),
  expectEliminationRole: (page: PlayPage): Promise<void> =>
    page.expectEliminationRole(),
  openGuessWithoutCivilianWord: (page: PlayPage): Promise<void> =>
    page.openGuessWithoutCivilianWord(),
  submitGuess: (page: PlayPage, data: { guess: string }): Promise<void> =>
    page.submitGuess(data),
  clickPlayAgainWithSamePlayers: (page: PlayPage): Promise<void> =>
    page.clickPlayAgainWithSamePlayers(),
  clickNewSetup: (page: PlayPage): Promise<void> => page.clickNewSetup(),
  expectRulesFooterExits: (page: PlayPage): Promise<void> =>
    page.expectRulesFooterExits(),
  clickOpenScoreboard: (page: HomePage): Promise<void> =>
    page.clickOpenScoreboard(),
  clickSummaryScoreboard: (page: PlayPage): Promise<void> =>
    page.clickSummaryScoreboard(),
  clickResetScoreboard: (page: PlayPage): Promise<void> =>
    page.clickResetScoreboard(),
  clickConfirmResetScoreboard: (page: PlayPage): Promise<void> =>
    page.clickConfirmResetScoreboard(),
  clickCancelResetScoreboard: (page: PlayPage): Promise<void> =>
    page.clickCancelResetScoreboard(),
  reload: (page: PlayPage): Promise<void> => page.reload(),
  rememberScoreboard: (page: PlayPage): Promise<void> =>
    page.rememberScoreboard(),
  expectScoreboardRemembered: (page: PlayPage): Promise<void> =>
    page.expectScoreboardRemembered(),
  expectHeading: (page: PlayPage, data: { name: string }): Promise<void> =>
    page.expectHeading(data),
  expectAlert: (page: PlayPage, data: { text: string }): Promise<void> =>
    page.expectAlert(data),
  expectText: (page: PlayPage, data: { text: string }): Promise<void> =>
    page.expectText(data),
  expectTextAbsent: (page: PlayPage, data: { text: string }): Promise<void> =>
    page.expectTextAbsent(data),
  expectSummaryComplete: (page: PlayPage): Promise<void> =>
    page.expectSummaryComplete(),
  assertRouteSeo: (
    page: ShellPage,
    data: {
      path: string;
      title: string;
      description: string;
      canonical: string;
      ogType: string;
      jsonLdType: string;
    },
  ): Promise<void> => page.assertRouteSeo(data),
} as const;

/** Step registry key. */
export type StepName = keyof typeof stepRegistry;
