---
status: Approved
---

# Status

File: `SDD/specs/002-mr-white-game/status.md`.

Feature: `002` Mr. White game (Full v1).
PRD: [prd](../../prd/002-mr-white-game/prd.md).

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: `Spec` (PRD approved; waiting for Gate 3 Spec after
PR #6 is squash-merged into `main`)

## Inputs

Owner decisions that are not gate approvals. Quotes only.

| Date       | Source                          | Owner's words                                                                                                                                                            |
| ---------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-18 | Feature scope for Feature `002` | Full v1: pure deterministic TypeScript game engine; bundled curated word list; full pass-and-play UI; persistent on-device scoreboard; rules / how-to-play SEO web pages |
| 2026-12-18 | Feature scope for Feature `002` | Explicit non-goals: Online/network multiplayer, user accounts/auth, backend servers, paid features/ads, or unapproved third-party packages                               |
| 2026-12-18 | PRD approval                    | Approved 002 PRD                                                                                                                                                         |
| 2026-12-18 | Constitution carve-out approval | Approved constitution carve-out: allow revealing the eliminated player's role on vote-out and showing all roles and both words on the end-of-session summary.            |

## Approvals

| Date       | Gate                   | Owner's words                                                                                                                                                 |
| ---------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-18 | PRD                    | Approved 002 PRD                                                                                                                                              |
| 2026-12-18 | Constitution carve-out | Approved constitution carve-out: allow revealing the eliminated player's role on vote-out and showing all roles and both words on the end-of-session summary. |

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

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check                             | Record        |
| --------------------------------- | ------------- |
| PRD review round 1, fresh context | `local`       |
| PRD review round 2, fresh context | `local`       |
| `pnpm install --frozen-lockfile`  | `local`       |
| `pnpm check`                      | `local`       |
| Lint (markdownlint, prettier)     | `local`       |
| Traceability check                | `local`       |
| Type check                        | `local`       |
| Unit tests                        | `local`       |
| End-to-end tests                  | `local`       |
| CI                                | `unavailable` |

NEVER record a check as passed that did not run.
