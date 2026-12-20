---
status: Ready
---

# Status

File: `SDD/specs/005-usability-improvements/status.md`.

Feature: `005` Pass-and-play usability improvements.
PRD: [prd](../../prd/005-usability-improvements/prd.md).

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: `PRD`

## Inputs

Owner decisions that are not gate approvals. Quotes only.

| Date       | Source                   | Owner's words                                                                                                                                 |
| ---------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-20 | Cloud agent PRD gate ask | Draft Feature `005` PRD from the Feature `004` usability audit (R1–R18). PRD gate only. Stop for owner approval. Builds on `004` visual base. |

## Approvals

| Date | Gate | Owner's words |
| ---- | ---- | ------------- |
|      |      |               |

## Findings

Each review ran in a fresh context (a subagent). The reviewer received
file paths only, never the author's summary.

### PRD reviews

Artifact: `SDD/prd/005-usability-improvements/prd.md`.

#### 2026-12-20, PRD review 1

Blockers: 1. Should-Fix: 5. Nit: 3. Verdict: `Changes needed`.

Blocker and Should-Fix findings, fixed before round 2:

- Listed Feature `002` `REQ-UI-001` / `REQ-UI-003` and Feature `004`
  `REQ-VIS-005` as `changed` with carve-outs instead of a blanket
  kept claim.
- Aligned Summary CTA to single primary Play again with same players;
  Open question 3 confirms or replaces that default.
- Web safe-area top inset is `shall` when present, with an explicit
  no-inset web carve-out.
- Hold-to-reveal gained a required non-hold path (refined in round 2).
- Setup keyboard GWT uses per-player name field wording.
- Vote GWT gained a Revote confirm scenario.
- Thumb-zone Decision row added.

Nits from round 1 were accepted or addressed in Decisions.

#### 2026-12-20, PRD review 2 (last round)

Blockers: 1. Should-Fix: 4. Nit: 2. Verdict: `Changes needed`.
No third round. Findings below were fixed after this round and were
not re-reviewed. There is no open Blocker.

Prior round topics checked independently: Changes amendments;
Summary CTA naming; web safe-area shall-with-carve-out; keyboard GWT;
Vote/Revote GWTs; hold non-hold path presence.

Blocker leftover, fixed after round 2:

- `REQ-UX-011` hold-only `shall` contradicted the alternate path;
  hold rule now scopes to the hold control; visible on-screen
  non-hold control is required; Changes/`REQ-UI-003` aligned.

Should-Fix leftovers, fixed after round 2:

- Non-hold path must be a visible on-screen control; accessibility
  action may mirror it but cannot be the only path.
- Reveal holder name cue stays visible while the secret is covered.
- Done / Hide secret `shall` advance after either viewing path.
- Decisions Supersedes cell names the `REQ-UI-*` / `REQ-VIS-005`
  amendments.

Nit leftovers, fixed after round 2:

- Automation churn list uses Play again with same players.

Nit leftover not re-reviewed (optional Spec polish):

- Web safe-area GWT could add an explicit Feature `004` padding
  fallback scenario when no inset is present.

### Pending

Owner PRD approval is next. Example words: `Approved 005 PRD`.

Open questions for the owner (in the PRD):

1. P2 deferrals for R16–R18.
2. Default Mr. White count for four players.
3. Confirm Summary primary CTA default.
4. Hold-to-reveal behavior on web.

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
| CI                                                | `unavailable`    |
