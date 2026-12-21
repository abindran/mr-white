---
status: Approved
---

# Status

File: `SDD/specs/005-usability-improvements/status.md`.

Feature: `005` Pass-and-play usability improvements.
PRD: [prd](../../prd/005-usability-improvements/prd.md).
Spec: [spec](spec.md).
Plan: [plan](plan.md).

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: `Verify`

## Inputs

Owner decisions that are not gate approvals. Quotes only.

| Date       | Source                | Owner's words                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-20 | Cloud agent PRD ask   | Draft the SDD PRD for Feature `005` (`005-usability-improvements`) … STOP at the PRD gate for owner approval.                                                                                                                                                                                                                                                                                              |
| 2026-12-20 | PRD approval defaults | Approved 005 PRD … with all proposed defaults (keep P0 R1–R10, P1 R11–R15, P2 R16–R18; Confirm vote; hold-to-reveal + accessible non-hold control; Setup steppers + one name field per player with synced Maestro/Playwright updates; 4-player default 3 Civ / 1 UC / 0 MW; Summary primary CTA = Play again with same players; web hold-to-reveal matching native with the accessible non-hold fallback). |
| 2026-12-21 | Spec approval         | Approved 005 Spec                                                                                                                                                                                                                                                                                                                                                                                          |
| 2026-12-21 | Plan phase ask        | Owner approved the 005 Spec ("Approved 005 Spec") and confirmed proceeding to the **Plan** phase. … Stop at the Plan gate for owner approval.                                                                                                                                                                                                                                                              |
| 2026-12-21 | Plan approval         | Approved 005 Plan                                                                                                                                                                                                                                                                                                                                                                                          |
| 2026-12-21 | Implement phase ask   | Owner approved the 005 Plan ("Approved 005 Plan"). … Do NOT merge or enable auto-merge — stop for owner review and squash-merge.                                                                                                                                                                                                                                                                           |

## Approvals

| Date       | Gate | Owner's words     |
| ---------- | ---- | ----------------- |
| 2026-12-20 | PRD  | Approved 005 PRD  |
| 2026-12-21 | Spec | Approved 005 Spec |
| 2026-12-21 | Plan | Approved 005 Plan |
|            |      |                   |

The PRD row was recorded from the owner's reply `Approved 005 PRD` on
2026-12-20, which approved the Feature `005` PRD and all proposed
defaults listed under Inputs. The Spec row was recorded from the
owner's reply `Approved 005 Spec` on 2026-12-21. The Plan row was
recorded from the owner's reply `Approved 005 Plan` on 2026-12-21.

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

### Plan reviews

Artifact: `SDD/specs/005-usability-improvements/plan.md`.
Source Spec: `SDD/specs/005-usability-improvements/spec.md`.

#### 2026-12-21, Plan review 1

Blockers: 4. Should-Fix: 5. Nit: 4. Verdict: `Changes needed`.

Blocker and Should-Fix findings, fixed before round 2:

- Mount `SafeAreaProvider` with web `initialMetrics` in
  `_layout.tsx`; ScreenShell inset + Jest wrap/mock strategy.
- ScreenShell column `flexGrow` so `ThumbZoneFooter` can sink to
  the lower third on short screens.
- Maestro Reveal asserts + four-player pass count; Rules footer via
  `rules.ts` / registry; `[REQ-UX-017]` verification row.
- Reveal pointer leave + Show secret label lock; Add/Remove disable
  (not hide) at bounds; Setup `!` error cue + offending outline map;
  `[REQ-UX-013]` `.tsx` + New setup skip flag; drop
  PersistenceErrorBanner from File map.

Nits fixed before round 2:

- Vote outlined radius `12`, check-mark + thicker border, ink text.
- `paddingTop: insetTop + shellTopFallback`.
- Distinct Rules footer visible text for Maestro uniqueness.
- Broaden existing-test update globs (summary/clue/elimination/
  rules/play-router).

#### 2026-12-21, Plan review 2 (last round)

Blockers: 0. Should-Fix: 1. Nit: 2. Verdict: `Pass`.
No third round. Findings below were fixed after this round and were
not re-reviewed. There is no open Blocker.

Prior round topics checked independently: SafeAreaProvider + web
`initialMetrics` + Jest strategy; ScreenShell flexGrow +
ThumbZoneFooter; Maestro Reveal/pass count + `rules.ts` +
`REQ-UX-017` Verification; pointer leave / Show secret lock;
Add/Remove disabled; `!` cue; remembered-group `.tsx` +
`skipRememberedPrefill`; PersistenceErrorBanner absent from Edit.

Should-Fix leftover, fixed after round 2:

- Setup error cue map used invented `names` code; remapped to live
  `validateSetup` codes including `namesLength`, `name`,
  `duplicateName`, `rolesInteger`, `rolesSum`, `opposingRoles`,
  `civilianMajority`, and `seed`.

Nit leftovers, fixed after round 2:

- Maestro/Playwright verification row now names Confirm vote,
  Summary CTAs, and Guess `Civilian word`.
- Risks now call out Vote two-step / `castPreferring` breakage.

### Code reviews

Artifact: Feature `005` implementation diff on branch
`cursor/feature-005-usability-improvements-f3d1`.
Source Spec: `SDD/specs/005-usability-improvements/spec.md`.

#### 2026-12-21, Code review 1

Blockers: 0. Should-Fix: 4. Nit: 3. Verdict: `Pass`.

Should-Fix findings, fixed before round 2:

- `src/ui/ScreenShell.tsx` wraps the scroll column in
  `KeyboardAvoidingView` and `automaticallyAdjustKeyboardInsets` so
  Setup `Start session` and alerts stay reachable with the keyboard
  open.
- Scoreboard `New setup` now calls `continueAfterSummary`, which
  sets `skipRememberedPrefill`.
- `[REQ-UX-009]` asserts Cancel `minHeight` and `minWidth`
  `size.tapMin`.
- `[REQ-UX-007]` asserts the current-speaker node uses
  `color.chipAmber`.

Nits, fixed before round 2:

- Vote `Confirm vote` inner text is `accessible={false}`.
- `[REQ-UX-002]` also checks error contrast on `color.page`.
- `[REQ-UX-001]` asserts steppers can reach `(4,2,0)` from `N=6`
  `(4,1,1)`.

#### 2026-12-21, Code review 2 (last round)

Blockers: 0. Should-Fix: 1. Nit: 1. Verdict: `Pass`.
No third round. There is no open Blocker.

Prior round topics checked independently: Setup keyboard avoiding;
Scoreboard `New setup` skip of remembered prefill; Cancel tap
minimums; current-speaker amber tint.

Should-Fix leftover, fixed after round 2 and not re-reviewed:

- Maestro smoke launched without clearing app state, so a remembered
  three-player roster from a prior run hid `Remove player 4`.
  `automation/maestro/smoke.yaml` now uses `launchApp` `clearState`.

Nit leftover (optional; not re-reviewed):

- `[REQ-UX-017]` asserts `KeyboardAvoidingView` in Setup and
  ScreenShell source text rather than the rendered wrap of the
  roster and `Start session`.

### Native preview

2026-12-21 `ios-simulator-maestro` failed on
`cursor/feature-005-usability-improvements-f3d1` (`f49fc6d`):
Hand-off `Ada is ready` sat below the visible shell because
`ScreenShell` column `minHeight: "100%"` plus safe-area padding made
the play column taller than the viewport. The column now uses
`flexGrow: 1` only so the thumb-zone CTA stays on screen.

Owner feedback on Setup (`03-setup.png`): place each role count
between the minus and plus steppers (`[ − ]  N  [ + ]`) with the
role label on the left.

### Pending

Tasks, Implement, Tests, and both code review rounds are complete.
The Implementation pull request is the Verify gate. Maestro is
re-running after the Setup stepper layout tweak.

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check                                             | Record  |
| ------------------------------------------------- | ------- |
| PRD review round 1, fresh context                 | `local` |
| PRD review round 2, fresh context                 | `local` |
| Spec review round 1, fresh context                | `local` |
| Spec review round 2, fresh context                | `local` |
| Plan review round 1, fresh context                | `local` |
| Plan review round 2, fresh context                | `local` |
| Code review round 1, fresh context                | `local` |
| Code review round 2, fresh context                | `local` |
| Relative link check of the Markdown files         | `local` |
| Frozen install (`pnpm install --frozen-lockfile`) | `local` |
| Install check (`pnpm install:check`)              | `local` |
| Lint (`pnpm lint`)                                | `local` |
| Format check (`pnpm format:check`)                | `local` |
| Type check (`pnpm typecheck`)                     | `local` |
| Unit tests (`pnpm test`)                          | `local` |
| Web export (`pnpm export:web`)                    | `local` |
| Determinism (`pnpm determinism`)                  | `local` |
| End-to-end tests (`pnpm test:e2e`)                | `local` |
| SEO tests (`pnpm test:seo`)                       | `local` |
| Traceability check (`pnpm traceability`)          | `local` |
| Docs (`pnpm run docs`)                            | `local` |
| All checks (`pnpm check`)                         | `local` |
| CI                                                | `CI`    |
