---
status: Approved
---

# Status

File: `SDD/specs/005-usability-improvements/status.md`.

Feature: `005` Pass-and-play usability improvements.
PRD: [prd](../../prd/005-usability-improvements/prd.md).
Spec: [spec](spec.md).

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: `Spec`

## Inputs

Owner decisions that are not gate approvals. Quotes only.

| Date       | Source                | Owner's words                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-20 | Cloud agent PRD ask   | Draft the SDD PRD for Feature `005` (`005-usability-improvements`) … STOP at the PRD gate for owner approval.                                                                                                                                                                                                                                                                                              |
| 2026-12-20 | PRD approval defaults | Approved 005 PRD … with all proposed defaults (keep P0 R1–R10, P1 R11–R15, P2 R16–R18; Confirm vote; hold-to-reveal + accessible non-hold control; Setup steppers + one name field per player with synced Maestro/Playwright updates; 4-player default 3 Civ / 1 UC / 0 MW; Summary primary CTA = Play again with same players; web hold-to-reveal matching native with the accessible non-hold fallback). |

## Approvals

| Date       | Gate | Owner's words    |
| ---------- | ---- | ---------------- |
| 2026-12-20 | PRD  | Approved 005 PRD |
|            |      |                  |

The PRD row was recorded from the owner's reply `Approved 005 PRD` on
2026-12-20, which approved the Feature `005` PRD and all proposed
defaults listed under Inputs.

## Findings

Each review ran in a fresh context (a subagent). The reviewer received
file paths only, never the author's summary.

### PRD reviews

Artifact: `SDD/prd/005-usability-improvements/prd.md`.

#### 2026-12-20, PRD review 1

Blockers: 1. Should-Fix: 5. Nit: 3. Verdict: `Changes needed`.

#### 2026-12-20, PRD review 2 (last round)

Blockers: 1. Should-Fix: 4. Nit: 2. Verdict: `Changes needed`.
No third round. Findings were fixed after this round. No open Blocker.

### Spec reviews

Artifact: `SDD/specs/005-usability-improvements/spec.md`.

#### 2026-12-20, Spec review 1

Blockers: 4. Should-Fix: 9. Nit: 5. Verdict: `Changes needed`.

Blocker and Should-Fix findings, fixed before round 2:

- Separated roster-length auto-suggest from role stepper clamping;
  locked compensation-order steppers; locked fresh names
  `Ada`/`Bea`/`Cal`/`Deb`.
- Thumb-zone CTAs stay on `color.card`; Clue Round included.
- Guess requires visible `Civilian word` label/placeholder.
- Error/destructive contrast, Vote selected/disabled Confirm,
  Reveal Show/Hide semantics, Rules footer a11y labels, VIS-007
  automation updates, Clue Round amber/`Current speaker`,
  remember-group tests, Elimination chips for all roles, Add/Remove
  bounds.

#### 2026-12-20, Spec review 2 (last round)

Blockers: 1. Should-Fix: 3. Nit: 2. Verdict: `Changes needed`.
No third round. Findings below were fixed after this round and were
not re-reviewed. There is no open Blocker.

Blocker leftover, fixed after round 2:

- Role stepper clamping used always-adjust-civilians (Civilian
  steppers no-ops; `(3,0,1)` unreachable). Replaced with
  compensation-order tries so `Increase Mr White` from `(3,1,0)`
  reaches `(3,0,1)`.

Should-Fix leftovers, fixed after round 2:

- `REQ-UX-011` press tests include pointer leave.
- `REQ-UX-013` corrupt-storage GWT added.
- `REQ-UX-007` asserts `Current speaker` label pin.

Nit leftovers (optional; not re-reviewed):

- Default names are Spec-locked; not restated in PRD Decisions.
- Status Spec-review rows updated in this edit.

### Pending

Owner Spec approval is next. Example words: `Approved 005 Spec`.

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
