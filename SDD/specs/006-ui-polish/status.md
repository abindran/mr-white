---
status: Approved
---

# Status

File: `SDD/specs/006-ui-polish/status.md`.

Feature: `006` UI polish for key play screens.
PRD: [prd](../../prd/006-ui-polish/prd.md).
Spec: [spec](spec.md).

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: `Spec`

## Inputs

Owner decisions that are not gate approvals. Quotes only.

| Date       | Source              | Owner's words                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ---------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-21 | Cloud agent PRD ask | You are working on feature `006-ui-polish` … **This turn's scope: PRD gate ONLY.** … Author the PRD for `006-ui-polish` covering all five polish upgrades … Preserve all `005` usability, privacy, and accessibility guarantees … Run `pnpm check` … commit … push, and open a PR targeting `main` (auto-merge OFF). … Wait for CI checks on the PR to pass, then report back the PR URL, CI check status, and a crisp summary of the PRD for owner review. |
| 2026-12-22 | PRD approval        | The owner approved the `006-ui-polish` PRD (including the four Open questions defaults) and PR #29 has been squash-merged into `main` (`afdf7df7f3c7a914745ecd1674b29d6b1f811e86`, branch deleted).                                                                                                                                                                                                                                                         |
| 2026-12-22 | Spec phase ask      | **This turn's scope: Spec gate ONLY.** … Author the Spec for `006-ui-polish` … Lock exact visual tokens, layout rules, spacing, typography, states, and accessibility behavior for all five polish areas … Do NOT write the Plan or implementation code yet. Do NOT merge or enable auto-merge on the PR.                                                                                                                                                   |

## Approvals

| Date       | Gate | Owner's words                                                                           |
| ---------- | ---- | --------------------------------------------------------------------------------------- |
| 2026-12-22 | PRD  | The owner approved the `006-ui-polish` PRD (including the four Open questions defaults) |

The PRD row was recorded from the owner's Spec-gate ask on
2026-12-22, which states that the owner approved the Feature `006`
PRD including the four Open questions defaults, and that PR #29 was
squash-merged to `main` as `afdf7df7f3c7a914745ecd1674b29d6b1f811e86`.

## Findings

Each review ran in a fresh context (a subagent). The reviewer received
file paths only, never the author's summary.

### PRD reviews

Artifact: `SDD/prd/006-ui-polish/prd.md`.

#### 2026-12-21, PRD review 1

Blockers: 1. Should-Fix: 4. Nit: 2. Verdict: `Changes needed`.

Blocker and Should-Fix findings, fixed before round 2:

- Separated Home landing from thumb-zone short screens in
  `REQ-POL-001` so `Start setup` is not relocated into a new
  ThumbZoneFooter.
- Corrected Problem: Home has no ThumbZoneFooter; Hand-off already
  ships Feature `005` purpose/progress; live copy is
  `Pass the device to <Name>`.
- Expanded `REQ-POL-001` GWTs for Clue round, Vote/Revote, Eliminated,
  and Home.
- Stated Feature `005` Clue Round Spec pins (amber, `→`,
  `Current speaker`) stay or update under `REQ-POL-010`.
- Tied Eliminated/Summary no-duplicate-role cleanup to preserving or
  same-set updating the `<Name> was <Role>` accessibility pin.

#### 2026-12-21, PRD review 2 (last round)

Blockers: 0. Should-Fix: 0. Nit: 2. Verdict: `Pass`.
No third round. Nit leftovers below were fixed after this round and
were not re-reviewed. There is no open Blocker.

Nit leftovers, fixed after round 2:

- `REQ-POL-004` GWT now asserts the Feature `005` current-speaker pin
  preserve path (or same-set `REQ-POL-010` update).
- Eliminated pin wording no longer claims Playwright-only Feature
  `003` coverage; it names the live unit/Playwright assert surface.

### Spec reviews

Artifact: `SDD/specs/006-ui-polish/spec.md`.

#### 2026-12-22, Spec review 1

Blockers: 1. Should-Fix: 4. Nit: 5. Verdict: `Changes needed`.

Blocker and Should-Fix findings, fixed before round 2:

- Kept primary `Hold to reveal` on `color.card`, not on
  `color.chipCoral` (`#FF5C3A` on `#FFE4DC` is below `3:1`).
- Locked Clue Round status-pill fill, ink, and border tokens and
  removed the current-speaker "or equivalent" escape hatch.
- Locked a visible Summary words-pair panel (`color.page` fill,
  border, padding, radius, word weight `700`).
- Locked `Secret covered` as `color.inkMuted` on `color.chipCoral`.

Nits fixed before round 2: split `space.spotlight` / `radius.spotlight`;
centered Eliminated hero name and chip; How to play label `color.ink`;
Vote fail-unless includes `color.controlBorder` on `color.chipCoral`;
removed empty Approvals row; How to play automation pin is a hard lock.

#### 2026-12-22, Spec review 2 (last round)

Blockers: 1. Should-Fix: 7. Nit: 3. Verdict: `Changes needed`.
No third round. Findings below were fixed after this round and were
not re-reviewed. There is no open Blocker.

Blocker leftover, fixed after round 2:

- `REQ-POL-003` fail-unless no longer places the holder cue inside
  the `color.chipCoral` panel; the cue stays on `color.card`.

Should-Fix leftovers, fixed after round 2:

- Current speaker is locked as both amber spotlight panel and
  structured Speaking row.
- Visible `Current speaker: <Name>` stays locked with Maestro and
  Playwright pins.
- `REQ-POL-006` fail-unless now requires the words-pair panel tokens.
- `REQ-POL-007` fail-unless now requires centered name and chip.
- `REQ-POL-003` fail-unless now requires `color.inkMuted` on
  `color.chipCoral` at least `4.5:1`.
- `REQ-POL-004` fail-unless now requires locked spotlight and pill
  tokens.
- Status Spec-review rows updated in this edit.

Nit leftovers, fixed after round 2:

- `REQ-POL-001` fail-unless includes Revote.
- `REQ-POL-002` wording is "Eliminated hero copy pattern".
- `REQ-POL-008` GWT says How to play remains a link named
  `How to play`.

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check                                             | Record           |
| ------------------------------------------------- | ---------------- |
| PRD review round 1, fresh context                 | `local`          |
| PRD review round 2, fresh context                 | `local`          |
| Spec review round 1, fresh context                | `local`          |
| Spec review round 2, fresh context                | `local`          |
| Plan review, fresh context                        | `not applicable` |
| Code review, fresh context                        | `not applicable` |
| Relative link check of the Markdown files         | `local`          |
| Frozen install (`pnpm install --frozen-lockfile`) | `local`          |
| Install check (`pnpm install:check`)              | `local`          |
| Lint (`pnpm lint`)                                | `local`          |
| Format check (`pnpm format:check`)                | `local`          |
| Type check (`pnpm typecheck`)                     | `local`          |
| Unit tests (`pnpm test`)                          | `local`          |
| Web export (`pnpm export:web`)                    | `local`          |
| Determinism (`pnpm determinism`)                  | `local`          |
| End-to-end tests (`pnpm test:e2e`)                | `local`          |
| SEO tests (`pnpm test:seo`)                       | `local`          |
| Traceability check (`pnpm traceability`)          | `local`          |
| Docs (`pnpm run docs`)                            | `local`          |
| All checks (`pnpm check`)                         | `local`          |
| CI                                                | `CI`             |
