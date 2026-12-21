# Tasks: Pass-and-play usability improvements

## Source spec

[spec](spec.md). Plan: [plan](plan.md). Status: [status](status.md).

These tasks are the ordered Implement checklist. Do not start them
until the Plan is approved and squash-merged.

## Tasks

- [x] T1. `REQ-UX-001` `REQ-UX-008` `REQ-UX-013` `REQ-UX-014`
      `REQ-UX-019` `REQ-UX-021`. Extend tokens and chrome; add setup
      helpers, remembered-group persistence, `ThumbZoneFooter`,
      `SafeAreaProvider`, and ScreenShell safe-area plus flexGrow.
      Add no npm packages.
- [x] T2. `REQ-UX-002` `REQ-UX-003` `REQ-UX-009` `REQ-UX-010`
      `REQ-UX-012` `REQ-UX-017`. Rebuild Setup with per-player names,
      steppers, keyboard avoiding, and error styling; restyle
      Scoreboard reset; dedupe Rules and add footer exits.
- [x] T3. `REQ-UX-004` `REQ-UX-005` `REQ-UX-006` `REQ-UX-007`
      `REQ-UX-011` `REQ-UX-013` `REQ-UX-014` `REQ-UX-015`
      `REQ-UX-016` `REQ-UX-018`. Restyle Hand-off, Reveal, Vote,
      Clue Round, Guess, Elimination, and Summary per locked copy
      and interaction.
- [x] T4. `REQ-UX-020` `REQ-VIS-007`. Update Maestro smoke,
      Playwright page objects and cases, Feature `003` pins, and
      `[REQ-VIS-007]` in the same change set.
- [x] T5. `REQ-UX-001` through `REQ-UX-021`. Add tagged `tests/ux-*`
      tests, update existing UI tests, keep 100% `src/` coverage.
- [x] T6. `REQ-UX-001` through `REQ-UX-021`. Fresh-context code
      review (max two rounds), fix Blockers and Should-Fix findings,
      log rounds in `status.md`, then run `pnpm check` to exit 0.
