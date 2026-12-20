---
status: Approved
---

# Status

File: `SDD/specs/003-native-preview/status.md`.

Feature: `003` Native preview with Maestro.
PRD: [prd](../../prd/003-native-preview/prd.md).

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: `Implement`

## Inputs

Owner decisions that are not gate approvals. Quotes only.

| Date       | Source                         | Owner's words                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-20 | Cloud agent implementation ask | Add a starter native mobile preview and screenshot workflow for `abindran/mr-white` using Maestro and GitHub Actions so an LLM (or developer) can visually preview and smoke-test the native Android and iOS app on demand and on PRs. Shared Maestro YAML under `automation/maestro/`, opt-in `.github/workflows/native-preview.yml` on `workflow_dispatch` and PRs labeled `native-preview`, iOS Simulator job, local scripts, README. |
| 2026-12-20 | PRD approval                   | Approved 003 PRD                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 2026-12-20 | Spec approval                  | Approved 003 spec                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-12-20 | Plan approval                  | Approved 003 Plan                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-12-20 | Tech-stack carve-out approval  | Maestro CLI `2.14.0`, `actions/upload-artifact` v7.0.2 SHA `cf430e030ddbb5b0abf93d22962f4752f3646cd9`, the opt-in `.github/workflows/native-preview.yml` unsigned iOS Simulator carve-out, and the `automation/maestro/` layout                                                                                                                                                                                                          |

## Approvals

| Date       | Gate | Owner's words     |
| ---------- | ---- | ----------------- |
| 2026-12-20 | PRD  | Approved 003 PRD  |
| 2026-12-20 | Spec | Approved 003 spec |
| 2026-12-20 | Plan | Approved 003 Plan |

The PRD row was recorded from the owner's reply `Approved 003 PRD`
on 2026-12-20. The Spec row was recorded from the owner's reply
`Approved 003 spec` on 2026-12-20. The Plan row was recorded from
the owner's reply `Approved 003 Plan` on 2026-12-20. The same reply
approved the Plan-time tech-stack carve-out pins: Maestro CLI
`2.14.0`, `actions/upload-artifact` v7.0.2 SHA
`cf430e030ddbb5b0abf93d22962f4752f3646cd9`, the opt-in
`.github/workflows/native-preview.yml` unsigned iOS Simulator
carve-out, and the `automation/maestro/` layout.

## Findings

Each review ran in a fresh context (a subagent). The reviewer received
file paths only, never the author's summary.
Artifact: `SDD/prd/003-native-preview/prd.md`.

### 2026-12-20, PRD review 1

Blockers: 1. Should-fix: 4. Nit: 2. Verdict: `Changes needed`.

Blocker, fixed before round 2:

- `prd.md` smoke path claimed walking every reveal before clue round
  was optional. Shipped session machine requires hand-off then reveal
  for every player before `ClueRound`. Rewrote `REQ-NPV-002` to walk
  all three players and pin live accessibility labels.

Should-fix findings, fixed before round 2:

- Hand-off/reveal/clue steps did not pin live UI strings.
- `automation/maestro/` conflicted with Playwright-only `automation/`
  layout; called out as Plan-time tech-stack carve-out.
- Runtime Maestro exit-zero was not reconciled with `REQ-HRN-008`;
  added tagged `tests/` evidence rule for every `REQ-NPV-*`.
- Goals/CI Simulator builds conflicted with tech stack; Goals and
  Changes now say invalid until Open question 1 approval.

Nits, fixed before round 2:

- Ungrammatical optional-reveal sentence removed with the rewrite.
- `REQ-NPV-004` and `REQ-NPV-007` now use `The system shall`.

### 2026-12-20, PRD review 2 (last round)

Blockers: 0. Should-Fix: 2. Nit: 2. Verdict: `Pass`.
No third round. Findings below were fixed after this round and were
not re-reviewed. There is no open Blocker.

Prior round topics checked independently against live `src/` and
shipped Feature `002` behavior: reveal path walks all three players;
live accessibility labels and visible text match; `automation/maestro/`
and Simulator CI are gated on Plan-time tech-stack carve-out; each
`REQ-NPV-*` has tagged `tests/` artifact evidence with live Maestro as
Validation `unavailable`.

Should-Fix leftovers, fixed after round 2:

- Unit-test acceptance used placeholder label forms; rewrote to
  stable substrings (`is ready`, `Current speaker`).
- Open question 1 omitted the Tests-section native E2E deferral;
  added carve-out item (e).

Nit leftovers, fixed after round 2:

- Setup step now sets `Player count` to `3`.
- Unlabeled-PR runtime GWT replaced with a file-level comparison of
  `ci.yml` and `native-preview.yml`.

### Spec reviews

Artifact: `SDD/specs/003-native-preview/spec.md`.
Source PRD: `SDD/prd/003-native-preview/prd.md`.

### 2026-12-20, Spec review 1

Blockers: 3. Should-fix: 4. Nit: 3. Verdict: `Changes needed`.

Blockers, fixed before round 2:

- Secret-reference pattern left the dot unescaped. Escaped it as in
  shipped `REQ-HRN-013`.
- Label opt-in was not mechanical: required `labeled` in
  `pull_request.types` and a job `if` gate containing
  `workflow_dispatch`, `native-preview`, and `pull_request`.
- Simulator hardcode rule exempted `simctl` boots. A boot step is now
  any `run` containing `simctl boot`, and it hardcodes when that
  `run` contains `iPhone` or `iPad`.

Should-fix findings, fixed before round 2:

- `when:` no longer counts as a platform fork unless nested keys are
  `platform`, `android`, or `ios`. `[REQ-NPV-003]` scans every Maestro
  flow file.
- Dropped the "store build" label; step `run` values use the
  `REQ-HRN-016` mechanical test.
- `[REQ-NPV-005]` now checks step order and 40-character lowercase hex
  SHA pins with no tag or branch.
- Shared contracts apply to every requirement. `[REQ-NPV-001]` now
  asserts `Mr. White` and `Start setup`, and bans invented `testID`
  selectors.

Nits, fixed before round 2:

- Removed unused "Output names a thing" boilerplate.
- Open question 1 wait now covers `REQ-NPV-001` through `REQ-NPV-007`,
  including layout items (c) through (e).
- Normative sentences use `the system shall`. `[REQ-NPV-006]` also
  asserts `scripts.check` omits `expo prebuild` and `xcodebuild`.

### 2026-12-20, Spec review 2 (last round)

Blockers: 0. Should-Fix: 9. Nit: 3. Verdict: `Pass`.
No third round. Findings below were fixed after this round and were
not re-reviewed. There is no open Blocker.

Prior round items independently checked: secret regex escaped;
`labeled` plus job `if` gate added; Simulator boot is no longer
exempt; visibility-only `when:` is not a fork; `REQ-NPV-003` scans
every flow file; `REQ-HRN-016` is the shipped `run`-value test; SHA
pins are 40 lowercase hex; live UI strings match current `src/`;
Open question 1 gates `REQ-NPV-001` through `REQ-NPV-007`.

Should-Fix leftovers, fixed after round 2:

- Label-gate is now an exact `if` expression, not a substring check.
- Hardcoding is booting with an `iPhone`/`iPad` token on the
  `simctl boot` line; listing available names is allowed.
- Boot-step detection no longer matches `simctl bootstatus`.
- Platform fork also includes `maestro.platform`.
- `[REQ-NPV-005]` names checkout, pnpm setup, Node setup, frozen
  install, prebuild, `xcodebuild`, `simctl list`, `simctl boot`,
  `simctl install`, Maestro, and `upload-artifact`.
- `[REQ-NPV-002]` checks screenshot order and setup values.
- This feature shall leave `.github/workflows/ci.yml` unchanged.
- `[REQ-NPV-001]` bans `testID` and YAML key `id:`.

Nit leftovers, fixed after round 2:

- GWT now uses the hardcode rule.
- Home title is cited from `src/seo/constants.ts`.

Nit leftover, not changed:

- Secret matching follows shipped `REQ-HRN-013` and does not match
  `secrets['NAME']` form.

### Plan reviews

Artifacts: `SDD/specs/003-native-preview/plan.md`,
`SDD/specs/003-native-preview/tasks.md`.
Source Spec: `SDD/specs/003-native-preview/spec.md`.
Proposed tech-stack carve-out lives only in `plan.md` until Plan
approval.

### 2026-12-20, Plan review 1

Blockers: 2. Should-Fix: 5. Nit: 6. Verdict: `Changes needed`.

Blockers, fixed before round 2:

- Restored `SDD/project/tech-stack.md` to main. Proposed carve-out
  stays in `plan.md` until owner Plan approval; no premature
  "approved" claims.
- Every task now names requirement IDs. T1 no longer implies editing
  tech-stack before Plan approval.

Should-Fix findings, fixed before round 2:

- Tasks file is an Implement checklist deferred until Plan approval.
- iOS build is Release `iphonesimulator` with signing disabled so JS
  is embedded; Android README covers self-contained APK vs Metro.
- JDK mitigation uses runner Java or Homebrew only; no
  `actions/setup-java`.
- Runnable flows only under `automation/maestro/`; subflows go under
  `subflows/` and `maestro test` targets `smoke.yaml`.
- Maestro install uses pinned zip; boot waits with `bootstatus`;
  artifact upload uses `if: ${{ !cancelled() }}` and debug output
  path.

Nits, fixed before round 2 where needed:

- CI Action SHAs taken from `.github/workflows/ci.yml`.
- Verification table includes home strings and non-empty step names.
- upload-artifact pin rationale added (later bumped to v7.0.2).
- Plan review artifacts list includes `tasks.md`.

Author fixes before round 2 (install correctness):

- Maestro zip flatten into `$HOME/.maestro` so
  `$HOME/.maestro/bin` resolves `maestro/bin/maestro`.
- Documented that `MAESTRO_VERSION=… curl | bash` scopes only to
  `curl`; require `export` before the pipeline.
- Re-pinned `actions/upload-artifact` to v7.0.2 at SHA
  `cf430e030ddbb5b0abf93d22962f4752f3646cd9` (newest release as of
  2026-12-20).

### 2026-12-20, Plan review 2

Blockers: 0. Should-Fix: 1. Nit: 2. Verdict: `Pass`.
No third round. Findings below were fixed after this round and were
not re-reviewed. There is no open Blocker.

Should-Fix leftovers, fixed after round 2:

- Proposed CI/host carve-out now replaces the absolute
  `CI MUST NOT build Android or iOS binaries` sentence so T1 cannot
  leave that ban contradicting `native-preview.yml`.

Nit leftovers, fixed after round 2:

- Smoke walkthrough step 5 names Spec labeled fields and values.

Nit leftover, not changed:

- Optional `curl … | bash` still fetches an unpinned installer
  script; Plan prefers the direct pinned zip in CI.

### Code reviews

Artifacts: Maestro flows, native-preview workflow, package scripts,
README, and tagged unit tests for `REQ-NPV-001` through
`REQ-NPV-007`.

### 2026-12-20, Code review 1

Blockers: 2. Should-Fix: 4. Nit: 3. Verdict: `Changes needed`.

Blockers, fixed before round 2:

- Smoke selectors use Maestro regex wildcards for `is ready`,
  `Clue round`, and `Current speaker`.
- Xcode scheme selection prefers the app scheme and skips Pod
  schemes.

Should-Fix findings, fixed before round 2:

- Maestro failure still copies debug/screenshots before exit.
- Platform-fork `when:` detection walks parsed YAML.
- Workflow tests require an Install Maestro CLI step and a real
  Simulator boot step.
- Tests avoid conditional `expect` and pass ESLint.

### 2026-12-20, Code review 2

Blockers: 0. Should-Fix: 2. Nit: 1. Verdict: `Pass`.
No third round. Findings below were fixed after this round and were
not re-reviewed. There is no open Blocker.

Should-Fix leftovers, fixed after round 2:

- Scheme selection fails closed when every scheme looks like a Pod.
- `[REQ-NPV-002]` asserts the regex wildcard forms for partial
  labels.

Nit leftovers, fixed after round 2:

- Spec Open questions 1–3 marked resolved.

### Pending

None for the Code review gate. Owner squash-merge of the Implement
PR is next after CI is green.

### Bugfix: expo-router handoff origin

Artifacts: `app.config.ts`, `tests/app-config.test.ts`. Restores clean
iOS launch for `REQ-HRN-001` / Maestro smoke after run `50599002046`
showed an Expo Head handoff-origin alert.

### 2026-12-20, Bugfix code review 1

Blockers: 0. Should-Fix: 1. Nit: 2. Verdict: `Pass`.

Should-Fix, fixed before round 2:

- `tests/app-config.test.ts` asserted a literal origin; now asserts
  against `CANONICAL_ORIGIN`.

Nits, fixed before round 2:

- Test name now mentions expo-router origin.
- Test tags include `[REQ-HRN-018]` with `[REQ-HRN-001]`.

### 2026-12-20, Bugfix code review 2 (last round)

Blockers: 0. Should-Fix: 0. Nit: 1. Verdict: `Pass`.
No third round. Leftover Nit listed in the pull request Summary.
There is no open Blocker.

Nit leftover, not changed:

- `app.config.ts` keeps the origin string literal rather than
  importing `CANONICAL_ORIGIN`; the unit test locks them together.

### Bugfix: Setup field a11y targeting for Maestro

Artifacts: Setup visible caption `Players` (was `Player count`) so
`tapOn: "Player count"` uniquely matches the input; other Setup
captions already differed from accessibility labels; smoke-path
screens keep `accessible={false}` on Pressable child text;
`tests/ui-setup-a11y-targets.test.tsx`. Run `50601010313` failed on
the identical caption. Run `50603418737` showed `accessible={false}`
alone did not stop iOS Maestro from matching the visible
`Player count` caption.

### 2026-12-20, Setup a11y bugfix code review 1

Blockers: 0. Should-Fix: 1. Nit: 1. Verdict: `Changes needed`.

Should-Fix, fixed before round 2:

- Second test in `tests/ui-setup-a11y-targets.test.tsx` was tagged
  `[REQ-NPV-001]` but did not enforce that REQ's Maestro WHEN
  contract. Retagged to `[REQ-UI-001]`.

Nit leftover after round 1 (carried):

- Source substring checks for `accessible={false}>…</Text>` are
  format-brittle.

### 2026-12-20, Setup a11y bugfix code review 2 (last round)

Blockers: 0. Should-Fix: 0. Nit: 2. Verdict: `Pass`.
No third round. Leftover Nits listed in the pull request Summary.
There is no open Blocker.

Nit leftovers, not changed:

- `tests/ui-setup-a11y-targets.test.tsx` source scrape for
  `accessible={false}` JSX shape is format-brittle; runtime
  uniqueness is already covered.
- Second test title still mentions "without inventing testID"
  under `REQ-UI-001`; the Maestro `testID` ban remains covered by
  `[REQ-NPV-001]` in `tests/maestro-flows.test.ts`.

### 2026-12-20, Setup Players caption bugfix code review 1

Blockers: 0. Should-Fix: 2. Nit: 2. Verdict: `Changes needed`.

Should-Fix, fixed before round 2:

- Uniqueness test compared local constants; now queries the rendered
  Setup screen with `queryByText` for every Maestro field tap string.
- Status bugfix summary still attributed the fix to `accessible={false}`
  alone; this entry now records the `Players` caption change.

Nit leftover after round 1 (carried):

- Source substring checks for `accessible={false}>…</Text>` are
  format-brittle.
- `accessible={false}` on `Player names (comma separated)` hides that
  hint from native screen readers.

### 2026-12-20, Setup Players caption bugfix code review 2 (last round)

Blockers: 0. Should-Fix: 0. Nit: 3. Verdict: `Pass`.
No third round. Leftover Nits listed in the pull request Summary.
There is no open Blocker.

Nit leftovers, not changed:

- `queryByText` is exact; Maestro `tapOn` is documented as regex, and
  `Player names (comma separated)` still contains `Player names`. The
  failed native-preview run still updated names, so this is a test gap.
- Source scrape for `accessible={false}` JSX shape is format-brittle.
- Test title still mentions "without inventing testID" under
  `REQ-UI-001`.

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
| Bugfix code review round 1, fresh context         | `local`       |
| Bugfix code review round 2, fresh context         | `local`       |
| Setup a11y bugfix code review round 1             | `local`       |
| Setup a11y bugfix code review round 2             | `local`       |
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
| Live Maestro Simulator run                        | `unavailable` |
| CI                                                | `CI`          |
