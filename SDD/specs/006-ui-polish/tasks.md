# Tasks: UI polish for key play screens

## Source spec

[spec](spec.md). Plan: [plan](plan.md). Status: [status](status.md).

These tasks are the ordered Implement checklist. Do not start them
until the Plan is approved and squash-merged.

## Tasks

- [x] T1. `REQ-POL-001` `REQ-POL-002` `REQ-POL-003` `REQ-POL-004`
      `REQ-POL-005` `REQ-POL-006` `REQ-POL-007` `REQ-POL-008`.
      Extend tokens and chrome; add `PlayStage`, ScreenShell
      `centerColumn`, and RoleChip `centered`. Add no npm packages.
- [x] T2. `REQ-POL-001` `REQ-POL-002` `REQ-POL-003` `REQ-POL-007`
      `REQ-POL-008`. Polish Home header and How to play link-pill;
      Hand-off hero; Reveal spotlight and Hold/Show chrome;
      Eliminated cohesive hero.
- [x] T3. `REQ-POL-001` `REQ-POL-004` `REQ-POL-005` `REQ-POL-006`.
      Polish Clue Round speaker spotlight and status pills; Vote
      selected coral highlight; Summary single rows and words-pair
      panel.
- [x] T4. `REQ-POL-010` `REQ-VIS-007` `REQ-UX-020`. Confirm Maestro
      YAML, Playwright page objects and cases, and Feature `003` /
      `005` pins stay; retarget Clue and Eliminated unit asserts.
- [x] T5. `REQ-POL-001` through `REQ-POL-011`. Add tagged `tests/pol-*`
      tests, update existing UI tests, keep 100% `src/` coverage.
- [x] T6. `REQ-POL-001` through `REQ-POL-011`. Fresh-context code
      review (max two rounds), fix Blockers and Should-Fix findings,
      log rounds in `status.md`, then run `pnpm check` to exit 0.
