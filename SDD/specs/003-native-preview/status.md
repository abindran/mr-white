---
status: Ready
---

# Status

File: `SDD/specs/003-native-preview/status.md`.

Feature: `003` Native preview with Maestro.
PRD: [prd](../../prd/003-native-preview/prd.md).

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: `PRD`

## Inputs

Owner decisions that are not gate approvals. Quotes only.

| Date       | Source                         | Owner's words                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-20 | Cloud agent implementation ask | Add a starter native mobile preview and screenshot workflow for `abindran/mr-white` using Maestro and GitHub Actions so an LLM (or developer) can visually preview and smoke-test the native Android and iOS app on demand and on PRs. Shared Maestro YAML under `automation/maestro/`, opt-in `.github/workflows/native-preview.yml` on `workflow_dispatch` and PRs labeled `native-preview`, iOS Simulator job, local scripts, README. |

## Approvals

| Date | Gate | Owner's words |
| ---- | ---- | ------------- |
|      |      |               |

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

### Pending

None for the PRD review gate. Owner PRD approval is next.

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check                                             | Record           |
| ------------------------------------------------- | ---------------- |
| PRD review round 1, fresh context                 | `local`          |
| PRD review round 2, fresh context                 | `local`          |
| Spec review, fresh context                        | `not applicable` |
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
