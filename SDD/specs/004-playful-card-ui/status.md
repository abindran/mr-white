---
status: Approved
---

# Status

File: `SDD/specs/004-playful-card-ui/status.md`.

Feature: `004` Bright playful card UI.
PRD: [prd](../../prd/004-playful-card-ui/prd.md).
Spec: [spec](spec.md).

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: `Verify`

## Inputs

Owner decisions that are not gate approvals. Quotes only.

| Date       | Source                         | Owner's words                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-20 | Cloud agent implementation ask | Start Feature `004` in `abindran/mr-white` for a bright, playful card-based UI redesign across web, Android, and iOS. Stop at the PRD gate. Draft Feature `004` PRD covering bright high-contrast playful cards across Home, Setup, Hand-off, Reveal, Clue Round, Voting/Elimination, Mr. White guess, and Results/Scoreboard; preserve Feature `002` rules, determinism, offline-first, 100% `src/` coverage, zero-warning `pnpm check`; stay compatible with Feature `003` Maestro; stay within tech stack; run two fresh-context PRD reviews; open the PRD PR without merging. |
| 2026-12-20 | PRD approval                   | Move to next                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-12-20 | Spec open-question answers     | Accent palette: warm cream/off-white surface, bold coral/tangerine primary CTA, playful indigo/teal/amber accents, crisp dark slate ink. Motion: subtle tactile card press/reveal polish using built-in React Native/web styles or minimal Animated, reduced-motion respected, zero new dependencies. Rules density: scannable step cards with clear hierarchy and generous padding. Contrast and taps: WCAG AA (>= 4.5:1 normal, >= 3:1 large/UI) and >= 44×44 pt touch targets.                                                                                                 |
| 2026-12-20 | Spec approval                  | Approved 004 Spec                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 2026-12-20 | Plan approval                  | Approved 004 Plan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

## Approvals

| Date       | Gate | Owner's words     |
| ---------- | ---- | ----------------- |
| 2026-12-20 | PRD  | Move to next      |
| 2026-12-20 | Spec | Approved 004 Spec |
| 2026-12-20 | Plan | Approved 004 Plan |
|            |      |                   |

The PRD row was recorded from the owner's reply `Move to next` on
2026-12-20, which approved the Feature `004` PRD. The Spec row was
recorded from the owner's reply `Approved 004 Spec` on 2026-12-20.
The Plan row was recorded from the owner's reply `Approved 004 Plan`
on 2026-12-20.

## Findings

Each review ran in a fresh context (a subagent). The reviewer received
file paths only, never the author's summary.

### PRD reviews

Artifact: `SDD/prd/004-playful-card-ui/prd.md`.

#### 2026-12-20, PRD review 1

Blockers: 0. Should-Fix: 2. Nit: 3. Verdict: `Pass`.

Should-Fix and Nit findings were fixed before or after round 2 as
recorded in the Feature `004` PRD pull request history.

#### 2026-12-20, PRD review 2 (last round)

Blockers: 0. Should-Fix: 0. Nit: 2. Verdict: `Pass`.

### Spec reviews

Artifact: `SDD/specs/004-playful-card-ui/spec.md`.

#### 2026-12-20, Spec review 1

Blockers: 0. Should-Fix: 5. Nit: 3. Verdict: `Changes needed`.

Should-Fix findings, fixed before round 2:

- Added `color.controlBorder` `#6B7280`, required primary CTAs on
  `color.card`, and clarified decorative vs essential borders.
- `REQ-VIS-001` unit-test WHEN now asserts locked contrast pairs.
- `REQ-VIS-003` gained a tagged unit-test WHEN for screen token
  imports and Rules section-card headings.
- `REQ-VIS-004` unit-test now covers Hand-off and Clue Round against
  both words and all three role labels.
- `REQ-VIS-007` unit-test now asserts live `src/` labels against
  Maestro pins without an untestable escape hatch.

Nits, fixed before round 2:

- Primary press opacity locked to `0.85`.
- Removed restated React Native version pin.
- `shadow.card` now includes Android `elevation` `4`.

#### 2026-12-20, Spec review 2 (last round)

Blockers: 0. Should-Fix: 0. Nit: 2. Verdict: `Pass`.
No third round. Findings below were fixed after this round and were
not re-reviewed. There is no open Blocker.

Prior round topics checked independently: primary CTA on card with
control-border contrast; VIS-001 contrast pairs; VIS-003 WHEN;
VIS-004 Hand-off and Clue Round privacy asserts; VIS-007 live `src/`
label checks.

Nit leftovers, fixed after round 2:

- VIS-001 WHEN names the three accent/chip contrast pairs explicitly.
- VIS-007 Maestro pin wording matches anchored smoke forms
  (`is ready`, `Clue round`, `Current speaker` prefixes/suffixes).

### Plan reviews

Artifact: `SDD/specs/004-playful-card-ui/plan.md`.
Source Spec: `SDD/specs/004-playful-card-ui/spec.md`.

#### 2026-12-20, Plan review 1

Blockers: 0. Should-Fix: 8. Nit: 5. Verdict: `Changes needed`.

Should-Fix findings, fixed before round 2:

- Rules intro card now requires a short overview and heading
  hierarchy, matching Spec Rules card density.
- Locked the eight Rules section headings and required
  `accessibilityRole="header"` so `[REQ-VIS-003]` cannot pass on
  paragraph prefixes alone.
- `secondaryPillStyle` and `inputStyle` now set `size.tapMin`.
- Setup, Hand-off, Reveal, Clue Round, and the other redesigned
  screens now place primary content in `GameCard`.
- Restyled modules must drop leftover `#ddd` / `#333` hard-codes
  and apply `GameCard` plus `primaryPillStyle`.
- `ScreenShell` now uses a vertical `ScrollView` so primary actions
  stay reachable on a narrow viewport.
- Clue Round keeps the live current-speaker `→` highlight.

Nits, fixed before round 2:

- Playwright pin list now includes `Pass the device to`,
  `Civilian word`, `Undercover word`, and labels that end with
  `won`.
- Privacy check now allows the next-player name and speaking-order
  names.
- Wide viewport stays one play surface, not a dashboard.
- Persistence banner pair locked to `color.chipAmber` fill and
  `color.ink` text.
- Restated that the redesign adds no extra confirmation steps.

#### 2026-12-20, Plan review 2 (last round)

Blockers: 0. Should-Fix: 3. Nit: 3. Verdict: `Changes needed`.
No third round. Findings below were fixed after this round and were
not re-reviewed. There is no open Blocker.

Prior round topics checked independently: Rules intro overview and
heading hierarchy; eight locked section headings with header role;
tapMin on secondary pills and inputs; GameCard on redesigned
screens; leftover `#ddd` / `#333` removal; GameCard and
`primaryPillStyle` application; ScreenShell vertical scroll; Clue
Round current-speaker highlight; Playwright pins; privacy names;
wide viewport; persistence banner pair; no extra confirmation
steps.

Should-Fix leftovers, fixed after round 2:

- Home, Rules, and PlayRouter MUST wrap content in `ScreenShell`,
  so the vertical `ScrollView` is required on every play stage.
- Setup and Guess inputs MUST use `inputStyle`; secondary actions
  MUST use `secondaryPillStyle`.
- `[REQ-VIS-003]` MUST assert intro and section
  `accessibilityRole="header"` plus the intro overview that names
  Civilian, Undercover, and Mr. White.

Nit leftovers, fixed after round 2:

- Intro heading is the page title; section headings are the next
  heading level in the card stack.
- Playwright pin list now names eliminated-player role-reveal
  labels such as `was Civilian`.
- `secondaryPillStyle` now uses `radius.pill`.

### Code reviews

Artifact: Feature `004` implementation diff on branch
`cursor/feature-004-playful-card-ui-7aa2`.
Source Spec: `SDD/specs/004-playful-card-ui/spec.md`.

#### 2026-12-20, Code review 1

Blockers: 0. Should-Fix: 2. Nit: 7. Verdict: `Changes needed`.

Should-Fix findings, fixed before round 2:

- `src/ui/GameCard.tsx` waits for the reduced-motion read before
  playing enter motion, so a reduce-motion user does not get a
  fade or slide first.
- `tests/ui-setup-a11y-targets.test.tsx` again requires each Setup
  caption to sit on `accessible={false}` text, keeping the
  `Players` / `Player count` pairing.

Nits from round 1:

- First-paint blank cards, later fixed with the round 2 Blocker.
- PlayRouter extra page `View`.
- Home and Rules links without `minWidth` `44`.
- Privacy renders checking visible text only.
- Hand-off `animateEnter` omission not asserted.
- Tasks left unchecked, later checked after Implement.
- Working tree uncommitted during review.

#### 2026-12-20, Code review 2 (last round)

Blockers: 1. Should-Fix: 3. Nit: 2. Verdict: `Changes needed`.
No third round. The Blocker and the Should-Fix findings below were
fixed after this round and were not re-reviewed. There is no open
Blocker.

Prior round topics checked independently: GameCard enter motion
versus reduced-motion preference; Setup caption
`accessible={false}` pairing.

Blocker, fixed after round 2:

- `src/ui/GameCard.tsx` now starts enter cards at opacity `1` and
  translateY `0`, so static export of `/` and `/rules` keeps
  Feature `002` SEO content visible before any script runs. Enter
  motion still plays after the reduced-motion preference is known
  and is off.

Should-Fix findings, fixed after round 2:

- Enter cards stay at rest while the reduced-motion preference is
  unknown, then skip enter motion when reduced motion is on.
- The reduced-motion GameCard test asserts opacity `1` and
  translateY `0`.
- `[REQ-VIS-003]` now asserts the Rules intro `How to play` header,
  the overview that names Civilian, Undercover, and Mr. White, and
  the section-heading header role.

Nit leftovers, not fixed:

- `[REQ-VIS-006]` compares two `createSession` calls with each
  other and does not pin a Feature `002` golden fixture.
- `src/screens/PlayRouter.tsx` wraps the banner and stage in an
  extra page-colored `View`.
- Home and Rules text links set `minHeight` `44` without a matching
  `minWidth`.
- `[REQ-VIS-004]` privacy renders check visible text, not every
  accessibility label.
- `[REQ-VIS-003]` does not assert that Hand-off omits
  `animateEnter`.

### Pending

Tasks checklist is in [tasks](tasks.md). Implementation, tests, and
the two code review rounds are complete. The Implementation pull
request is the Verify gate.

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check                                             | Record        |
| ------------------------------------------------- | ------------- |
| PRD review round 1, fresh context                 | `local`       |
| PRD review round 2, fresh context                 | `local`       |
| Spec review round 1, fresh context                | `local`       |
| Spec review round 2, fresh context                | `local`       |
| Plan review round 1, fresh context                | `local`       |
| Plan review round 2, fresh context                | `local`       |
| Code review round 1, fresh context                | `local`       |
| Code review round 2, fresh context                | `local`       |
| Native preview Maestro (`ios-simulator-maestro`)  | `unavailable` |
| Relative link check of the Markdown files         | `local`       |
| Frozen install (`pnpm install --frozen-lockfile`) | `local`       |
| Install check (`pnpm install:check`)              | `local`       |
| Lint (`pnpm lint`)                                | `local`       |
| Format check (`pnpm format:check`)                | `local`       |
| Type check (`pnpm typecheck`)                     | `local`       |
| Unit tests (`pnpm test`)                          | `local`       |
| Web export (`pnpm export:web`)                    | `local`       |
| Determinism (`pnpm determinism`)                  | `local`       |
| End-to-end tests (`pnpm test:e2e`)                | `local`       |
| SEO tests (`pnpm test:seo`)                       | `local`       |
| Traceability check (`pnpm traceability`)          | `local`       |
| Docs (`pnpm run docs`)                            | `local`       |
| All checks (`pnpm check`)                         | `local`       |
| CI                                                | `CI`          |
