# Tasks: Bright playful card UI

## Source spec

[spec](spec.md). Plan: [plan](plan.md). Status: [status](status.md).

These tasks are the ordered Implement checklist. Do not start them
until the Plan is approved and squash-merged.

## Tasks

- [x] T1. `REQ-VIS-001` `REQ-VIS-002` `REQ-VIS-005` `REQ-VIS-008`.
      Add `src/ui/tokens.ts`, `src/ui/chrome.ts`, `src/ui/GameCard.tsx`,
      `src/ui/ScreenShell.tsx`, and `src/ui/motion.ts` with the locked
      Spec tokens, card chrome, tap minimums, and built-in motion. Add
      no npm packages.
- [x] T2. `REQ-VIS-001` `REQ-VIS-002` `REQ-VIS-003` `REQ-VIS-005`
      `REQ-VIS-007`. Restyle Home, Setup, and Rules. Keep SEO copy,
      the Setup `Players` caption with `Player count` label, and
      existing automation strings.
- [x] T3. `REQ-VIS-002` `REQ-VIS-003` `REQ-VIS-004` `REQ-VIS-005`
      `REQ-VIS-007`. Restyle Hand-off, Reveal, Clue Round, Vote,
      Elimination, Guess, Summary, Scoreboard, PlayRouter, and the
      persistence banner. Keep Hand-off and Clue Round secret-free.
- [x] T4. `REQ-VIS-001` through `REQ-VIS-008`. Add tagged
      `tests/vis-*` tests per the Plan, including reduced-motion
      branches, and keep 100% `src/` coverage.
- [x] T5. `REQ-VIS-001` through `REQ-VIS-008`. Fresh-context code
      review (max two rounds), fix Blockers and Should-Fix findings,
      log rounds in `status.md`, then run `pnpm check` to exit 0.
