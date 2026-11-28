---
status: Draft
---

# Status

File: `SDD/specs/001-harness-and-ci/status.md`.

Feature: `001` Harness and CI.
PRD: [prd](../../prd/001-harness-and-ci/prd.md).

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: `Review the PRD`

## Inputs

Owner decisions that are not gate approvals. Quotes only.

| Date | Source | Owner's words |
| --- | --- | --- |
| 2026-11-28 | Bootstrap request | "Mr. White", a pass-and-play party game (based on the party game Undercover) on ONE device passed around a table, shipped as a website, an Android app and an iOS app. |
| 2026-11-28 | Bootstrap request | Online multiplayer is out of scope. |

## Approvals

| Date | Gate | Owner's words |
| --- | --- | --- |

No approval is recorded.

## Findings

None yet.

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check | Record |
| --- | --- |
| Lint | `not applicable` |
| Type check | `not applicable` |
| Unit tests | `not applicable` |
| End-to-end tests | `not applicable` |
| Traceability check | `unavailable` |
| CI | `unavailable` |
| `REQ-HRN-001` Android and iOS build scenario | `unavailable` |
| `REQ-HRN-013` CI run scenarios | `unavailable` |
| `REQ-HRN-015` production deploy scenario | `unavailable` |
| `REQ-HRN-016` native build scenarios | `unavailable` |

NEVER record a check as passed that did not run.
