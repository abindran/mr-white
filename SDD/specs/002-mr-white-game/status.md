---
status: Delivered
---

# Status

File: `SDD/specs/002-mr-white-game/status.md`.

Feature: `002` Mr. White game (Full v1).
PRD: [prd](../../prd/002-mr-white-game/prd.md).

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: `Deliver`

PR #9 (`feature__002_mr_white_game`) merged into `main` at
`a12b381` on 2026-12-20. Gate 12 Deliver sets feature `status` to
`Delivered` on the PRD and this file, sets Spec document front matter
to `Delivered`, and re-lists kept Feature `001` requirement IDs under
the Feature `002` Spec Requirements section so this Spec is the live
source after superseding Feature `001`.

## Inputs

Owner decisions that are not gate approvals. Quotes only.

| Date       | Source                          | Owner's words                                                                                                                                                            |
| ---------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-18 | Feature scope for Feature `002` | Full v1: pure deterministic TypeScript game engine; bundled curated word list; full pass-and-play UI; persistent on-device scoreboard; rules / how-to-play SEO web pages |
| 2026-12-18 | Feature scope for Feature `002` | Explicit non-goals: Online/network multiplayer, user accounts/auth, backend servers, paid features/ads, or unapproved third-party packages                               |
| 2026-12-18 | PRD approval                    | Approved 002 PRD                                                                                                                                                         |
| 2026-12-18 | Constitution carve-out approval | Approved constitution carve-out: allow revealing the eliminated player's role on vote-out and showing all roles and both words on the end-of-session summary.            |
| 2026-12-19 | Spec approval                   | Approved 002 spec                                                                                                                                                        |
| 2026-12-19 | Plan approval                   | Approved 002 Plan                                                                                                                                                        |
| 2026-12-19 | Dependency pin approval         | Approved @react-native-async-storage/async-storage 2.2.0                                                                                                                 |
| 2026-12-19 | Dependency pin approval         | Approved expo-crypto 58.0.9                                                                                                                                              |

## Approvals

| Date       | Gate                                                           | Owner's words                                                                                                                                                 |
| ---------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-18 | PRD                                                            | Approved 002 PRD                                                                                                                                              |
| 2026-12-18 | Constitution carve-out                                         | Approved constitution carve-out: allow revealing the eliminated player's role on vote-out and showing all roles and both words on the end-of-session summary. |
| 2026-12-19 | Spec                                                           | Approved 002 spec                                                                                                                                             |
| 2026-12-19 | Plan                                                           | Approved 002 Plan                                                                                                                                             |
| 2026-12-19 | Dependency (`@react-native-async-storage/async-storage` 2.2.0) | Approved @react-native-async-storage/async-storage 2.2.0                                                                                                      |
| 2026-12-19 | Dependency (`expo-crypto` 58.0.9)                              | Approved expo-crypto 58.0.9                                                                                                                                   |

The Plan row and both Dependency rows were recorded from the owner's
reply
`Approved 002 Plan, Approved @react-native-async-storage/async-storage 2.2.0, Approved expo-crypto 58.0.9`
on 2026-12-19.

## Findings

Each review ran in a fresh context (a subagent). The reviewer received
file paths only, never the author's summary.
Artifact: `SDD/prd/002-mr-white-game/prd.md`.

### 2026-12-18, review 1

Blockers: 1. Should-fix: 8. Nit: 2. Verdict: `Changes needed`.

Blocker, fixed before round 2:

- `prd.md:112` `supersedes` was empty and `REQ-HRN-001` was not
  marked changed while the PRD replaced shell-only home content and
  added `/rules`. Fixed by superseding Feature `001`, marking
  `REQ-HRN-001` and `REQ-HRN-018` changed with full text, and naming
  kept HRN IDs for Spec re-list at Deliver.

Should-fix findings, all fixed before round 2:

- `prd.md:273` Public elimination role reveal vs constitution. Added
  Open question and Owner-only step for the carve-out.
- `prd.md:422` `AFTER` was not EARS. Rewrote as `WHEN`.
- `prd.md:307` Win-condition branches lacked `the system shall`.
  Rewrote.
- `prd.md:689` Open questions 2 and 3 duplicated Decisions. Moved into
  Decisions; Open questions are constitution carve-out and persistence
  package only.
- `prd.md:127` Later-round speaking order unspecified. Defined as
  seeded shuffle of alive players by round number.
- `prd.md:307` Zero opposing roles made Civilian win vacuous. Setup
  now requires Undercover + Mr. White >= 1.
- `prd.md:250` Revote self-vote undefined. No self-votes on revote.
- `prd.md:569` JS-off `/` scenario under-specified. Expanded to brand,
  description, setup, rules, and scoreboard paths.

Nits, fixed before round 2:

- `prd.md:173` "Strict majority" paraphrasing removed.
- `prd.md:41` Goals no longer name Expo Router product pins.

### 2026-12-18, review 2 (last round)

Blockers: 1. Should-fix: 2. Nit: 2. Verdict: `Changes needed`.
No third round. The findings below were fixed after this round and
were not re-reviewed. There is no open Blocker. There is no leftover
Should-fix or Nit.

Blocker, fixed after round 2:

- `prd.md:503` `REQ-UI-002` exception covered elimination only, while
  `REQ-UI-007` shows all roles and both words on the summary. Widened
  the exception and the constitution Open question to cover the
  end-of-session summary.

Should-fix, fixed after round 2:

- `prd.md:296` State machine wording could be read as re-running
  reveal every round. Split initial reveal-once from per-round stages.
- `prd.md:357` First-vote scenario listed only two of three votes.
  Completed the ballot to A→B, B→C, C→B.

Nits, fixed after round 2:

- `prd.md:280` Non-system-centered "shall not be told" sentence
  removed.
- `prd.md:503` "The UI shall not show" rewritten to "The system shall
  not show".

Round-1 focus items (supersedes, changed HRN requirements, speaking
order, opposing-role setup, revote self-vote, JS-off SEO scenarios)
were confirmed resolved by the round-2 reviewer.

### Spec reviews

Artifact: `SDD/specs/002-mr-white-game/spec.md`.
Source PRD: `SDD/prd/002-mr-white-game/prd.md`.
Shipped precedent: `SDD/specs/001-harness-and-ci/spec.md`.

### 2026-12-19, Spec review 1

Blockers: 2. Should-fix: 5. Nit: 2. Verdict: `Changes needed`.

Blockers:

- `spec.md:195` / `spec.md:279` / `spec.md:65` Changed `REQ-HRN-018` is
  claimed "specified in full" but route-file discovery and route-path
  computation are only by reference to Feature `001` Spec. When this
  feature is `Delivered`, Feature `001` Spec is dropped from the live
  set; the algorithm must live in this Spec's `REQ-HRN-018` or Shared
  contracts body now (Feature `001` precedent).
- `spec.md:358` Speaking-order inputs use undefined `stable name
order`, while `tie-break` already pins `ascending trimmed-name
order`. Determinism contracts are ambiguous without a pinned
  comparator (for example ascending `localeCompare(..., "en")` on
  trimmed names).

Should-fix:

- `spec.md:691` Setup seed UI is left as `may be owner-hidden or
advanced` with an entropy fallback; Spec must pick one testable
  product behavior.
- `spec.md:656` Excluded pair-identity persistence has no data shape
  (versioned document or keys) comparable to the Scoreboard record
  contract; write-failure "follow scoreboard rules" does not map
  cleanly (scoreboard retries on next score change).
- `spec.md:426` Role multiset construction order before `role-bag`
  shuffle is not pinned (Civilian then Undercover then MrWhite vs any
  other concatenation), so golden bytes for `role-bag` are underspecified.
- `spec.md:366` Different-seeds acceptance criterion omits the Shared
  contracts caveat that the setup and word list must allow more than
  one distinct outcome (`spec.md:96`).
- `spec.md:191` / `spec.md:902` Scoreboard reset write-failure behavior
  is defined in Shared contracts but has no Given/When/Then under
  `REQ-SCR-002`.

Nits:

- `spec.md:520` Impossible self-tied-only revote prose is explanatory
  noise and hard to test as written.
- `spec.md:124` Word-pair contract requires `English terms` with no
  machine-checkable rule beyond non-empty trimmed distinct strings.

All Blockers and Should-fix findings from round 1 were fixed before
round 2. Round-1 Nits were also addressed before round 2.

### 2026-12-19, Spec review 2 (last round)

The reviewer was a new fresh subagent and received file paths only.
Blockers: 0. Should-fix: 1. Nit: 1. Verdict: `Pass`.
No third round. The Should-fix and Nit below were fixed after this
round and were not re-reviewed. There is no open Blocker. There is no
leftover Should-fix or Nit.

Should-fix, fixed after round 2:

- `spec.md:33` Spec document `status` omitted `Delivered`. Restored
  `Draft` / `Ready` / `Delivered` (Deliver gate only); `Approved`
  remains forbidden on this file.

Nit, fixed after round 2:

- `spec.md:302` `REQ-HRN-001` still said route list is computed "as
  Feature `001` shipped". Pointed at Shared contracts Route files
  instead.

Round-1 focus items (inlined route algorithm, stable name order, seed
UI lock, last-pair shape, role-bag construction order, different-seeds
caveat, reset write-failure GWT) were confirmed resolved by the
round-2 reviewer.

Spec document front matter was `Ready` through Verify (never
`Approved`). Feature `status` was `Approved` through Verify. The owner
approved the Spec on 2026-12-19 with the words `Approved 002 spec`.
Gates 3 and 4 are complete. Gate 12 Deliver sets Spec front matter and
feature `status` to `Delivered`.

### Plan reviews

Artifact: `SDD/specs/002-mr-white-game/plan.md`.
Source Spec: `SDD/specs/002-mr-white-game/spec.md`.
Source PRD: `SDD/prd/002-mr-white-game/prd.md`.

### 2026-12-19, Plan review 1

Blockers: 1. Should-fix: 5. Nit: 2. Verdict: `Changes needed`.

Blocker, fixed before round 2:

- `plan.md` Setup entropy used global `crypto.getRandomValues`, which
  is not guaranteed on React Native Android/iOS and is not an
  approved tech-stack API. Fixed by proposing `expo-crypto` `58.0.9`
  (Expo 58.1.1 bundled `~58.0.9`) as a second PENDING OWNER APPROVAL
  pin, same pattern as AsyncStorage.

Should-fix findings, all fixed before round 2:

- Thin `REQ-UI-001`–`008` product rules. Expanded per-screen behavior.
- `REQ-GAM-005` omitted tied-voter legal-target rule. Locked in plan.
- Different-seeds `REQ-GAM-001` property coverage missing. Added.
- UI E2E case ids collapsed into one row. Split into per-REQ cases.
- FNV encoding and mix-string join rule ambiguous. Pinned
  `TextEncoder` UTF-8 and `join("\u0000", fields)` with no trailing
  separator.

Nits, fixed before round 2:

- Mix-string template implied a trailing `\u0000`. Clarified.
- Screen secret invariants omitted Guess / Setup. Extended component
  coverage list.

### 2026-12-19, Plan review 2 (last round)

The reviewer was a new fresh subagent and received file paths only.
Blockers: 0. Should-fix: 1. Nit: 1. Verdict: `Pass`.
No third round. The Should-fix and Nit below were fixed after this
round and were not re-reviewed. There is no open Blocker. There is no
leftover Should-fix or Nit.

Should-fix, fixed after round 2:

- `status.md` Findings lacked Plan review subsections. Added this
  Plan reviews section with both rounds.

Nit, fixed after round 2:

- `plan.md` speaking-order Fisher-Yates input order was golden-locked
  but not stated in prose next to the shuffle rule. Added explicit
  pre-shuffle array-order sentences for speaking-order, tie-break,
  player-order, and role-bag.

Round-1 focus items (expo-crypto pin, UI depth, GAM-005 revote
targets, different-seeds properties, per-REQ E2E case ids, FNV
encoding/join) were confirmed resolved by the round-2 reviewer.

Plan document front matter is `Approved`. Gates 5 and 6 are complete
with owner Plan approval and both dependency pin approvals logged
above. Gate 12 Deliver sets feature `status` and Spec front matter to
`Delivered`.

### Code reviews

Artifact: implementation on `feature__002_mr_white_game` vs
`origin/main`.
Source Spec: `SDD/specs/002-mr-white-game/spec.md`.
Source Plan: `SDD/specs/002-mr-white-game/plan.md`.

### 2026-12-19, Code review 1

Blockers: 2. Should-fix: 3. Nit: 2. Verdict: `Changes needed`.

Blockers, fixed before round 2:

- `src/session/SessionProvider.tsx` Scoreboard hydration could race
  awarding against empty `scores: {}`. Gated awarding on
  `scoreboardReady` and used a scoreboard ref for the hydrated
  document.
- `src/session/SessionProvider.tsx` `goScoreboard` reloaded from disk
  and discarded dirty in-memory scores after a failed write. Track
  `dirtyScores` and keep in-memory document until a write succeeds.

Should-fix, fixed before round 2:

- `src/screens/ScoreboardScreen.tsx` Any persistence error was shown
  as reset failure. Split reset-failure and general persistence
  alerts.
- `tests/ui-clue.test.tsx` Missing no-word/no-role assertions for
  ClueRound.
- `tests/ui-elimination-partial.test.tsx` Wrong REQ tag (`UI-005`
  instead of `UI-006`).

Nits, fixed before round 2:

- `tests/ui-reveal-undercover.test.tsx` Also asserts `Civilian` label
  absent.
- `automation/pages/shell.ts` `textAbsent` uses exact text matching.

### 2026-12-19, Code review 2 (last round)

The reviewer was a new fresh subagent and received file paths only.
Blockers: 1. Should-fix: 1. Nit: 1. Verdict: `Changes needed`.
No third round. The findings below were fixed after this round and
were not re-reviewed. There is no open Blocker. There is no leftover
Should-fix or Nit.

Blocker, fixed after round 2:

- `src/session/SessionProvider.tsx` Awarded scores were not applied to
  React state until the async write finished, so a concurrent
  scoreboard re-read could clobber in-memory points. Apply
  `awardPoints` synchronously, mark `dirtyScores` / `writePending`,
  and skip storage re-reads while dirty or pending.

Should-fix, fixed after round 2:

- Reset write failures used the generic persistence banner that says
  retry. Prefix reset errors, hide that banner for reset failures, and
  keep the Scoreboard reset-failed alert.

Nit, fixed after round 2:

- `tests/ui-vote.test.tsx` Now asserts undercover word and role labels
  are absent on the Vote screen.

Round-1 focus items were confirmed resolved by the round-2 reviewer.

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
| `REQ-HRN-001` Android and iOS build scenario      | `unavailable` |
| `REQ-UI-008` native launch scenario               | `unavailable` |
| `REQ-HRN-015` production deploy scenario          | `unavailable` |
| `REQ-HRN-016` native build scenarios              | `unavailable` |

NEVER record a check as passed that did not run.
