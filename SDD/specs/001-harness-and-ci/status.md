---
status: Delivered
---

# Status

File: `SDD/specs/001-harness-and-ci/status.md`.

Feature: `001` Harness and CI.
PRD: [prd](../../prd/001-harness-and-ci/prd.md).

`status` values and transitions: [workflow](../../_shared/workflow.md).

## Phase

Current phase: `Delivered`

## Inputs

Owner decisions that are not gate approvals. Quotes only.

| Date                     | Source                                             | Owner's words                                                                                                                                                                      |
| ------------------------ | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-28               | Bootstrap request                                  | a pass-and-play party game (based on the party game Undercover) on ONE device passed around a table                                                                                |
| 2026-11-28               | Bootstrap request                                  | shipped as a website, an Android app and an iOS app                                                                                                                                |
| 2026-11-28               | Bootstrap request                                  | Online multiplayer is out of scope.                                                                                                                                                |
| 2026-11-29               | Owner decisions on the open questions              | replace the Expo/React Native/TypeScript stack with Flutter (Dart) for web, Android and iOS from one codebase                                                                      |
| 2026-11-29               | Owner decisions on the open questions              | Cloudflare Pages on a subdomain of uyil.org (exact subdomain TBD, propose mrwhite.uyil.org)                                                                                        |
| 2026-11-29               | Owner decisions on the open questions              | 100% coverage threshold: accepted.                                                                                                                                                 |
| 2026-11-29               | Owner decisions on the open questions              | Native Android/iOS end-to-end tests deferred: testing proceeds once the UI is confirmed.                                                                                           |
| 2026-11-29               | Owner decisions on the open questions              | App builds (Android/iOS binaries) only on demand when the owner wants to try the apps or release; CI runs analysis and tests on every PR.                                          |
| 2026-11-29               | Owner decisions on the open questions              | keep strict, relax only if a tool forces it                                                                                                                                        |
| 2026-11-29               | Owner decisions on the open questions              | Keep the three added constitution principles (adjust wording for Flutter/Dart).                                                                                                    |
| 2026-11-29               | Owner decisions on the open questions              | App display name 'Mr. White'; Android applicationId and iOS bundle ID both 'org.uyil.mrwhite'; minimum OS versions = Flutter's current supported minimums (verify and state them). |
| 2026-11-29               | Owner decisions on the open questions              | Languages: English only.                                                                                                                                                           |
| 2026-11-29               | Owner decisions on the open questions              | License: MIT (add LICENSE file).                                                                                                                                                   |
| 2026-11-29               | Owner decisions on the open questions              | Markdown files and LICENSE excluded from the traceability check: yes.                                                                                                              |
| 2026-11-29               | Owner decisions on the open questions              | Loosen the multi-feature spec-folder rule: a change must include only the spec folder of the feature(s) it touches.                                                                |
| 2026-11-30 to 2026-12-03 | Stack decision, superseded by the next row         | We can use kmp                                                                                                                                                                     |
| 2026-12-03               | Stack decision                                     | Let's go with react native for android, ios and website                                                                                                                            |
| 2026-12-03               | Owner decisions relayed with the stack decision    | Website SEO is a requirement (performance less so)                                                                                                                                 |
| 2026-12-03               | Owner decisions relayed with the stack decision    | subdomain mrwhite.uyil.org (confirmed), TypeScript 6 fine                                                                                                                          |
| 2026-12-03               | Deploy path                                        | 1. Yes cloudfare for website                                                                                                                                                       |
| 2026-12-03               | Copyright holder                                   | 2. Abindran is fine                                                                                                                                                                |
| 2026-12-03               | Spec directory rule                                | Nothing started yet                                                                                                                                                                |
| 2026-12-03               | Tech stack, logged as approval in the next section | Tech stack is fine for now                                                                                                                                                         |
| 2026-12-03               | Tech stack, owner's confirmation                   | Yes, log "Tech stack is fine for now" as my tech stack approval                                                                                                                    |
| 2026-12-05               | SDD update                                         | Apply Tommy's ssd first and go through the files after                                                                                                                             |
| 2026-12-05               | Strictness                                         | Everything needs to be strict                                                                                                                                                      |
| 2026-12-05               | Unit test runner                                   | Keep what's best for react native                                                                                                                                                  |

## Approvals

| Date       | Gate                                       | Owner's words                                                                         |
| ---------- | ------------------------------------------ | ------------------------------------------------------------------------------------- |
| 2026-12-03 | Tech stack                                 | Tech stack is fine for now                                                            |
| 2026-12-18 | PRD                                        | Proceed . Approved 001 PRD                                                            |
| 2026-12-18 | Spec                                       | Approved                                                                              |
| 2026-12-18 | Dependency (Zod 4.6.7)                     | Approved                                                                              |
| 2026-12-18 | Plan                                       | approved 001                                                                          |
| 2026-12-18 | Dependency (expo-build-properties 58.0.12) | approved 001                                                                          |
| 2026-12-18 | ADR-0001 (`pnpm run docs`)                 | Approved: accept pnpm run docs (record ADR, amend spec/plan wording, and open the PR) |

Confirmation of the tech stack approval, same date: "Yes, log "Tech
stack is fine for now" as my tech stack approval".

The Spec row and the Dependency (Zod 4.6.7) row were both recorded
from the owner's reply `Approved` on 2026-12-18, right after merging
PR #2.

The Plan row and the Dependency (expo-build-properties 58.0.12) row
were both recorded from the owner's reply `approved 001` on
2026-12-18.

The ADR-0001 row was recorded from the owner's reply
`Approved: accept pnpm run docs (record ADR, amend spec/plan wording, and open the PR)`
on 2026-12-18.

## Findings

Each review ran in a fresh context (a subagent). The reviewer received
file paths only, never the author's summary.
Artifact: `SDD/prd/001-harness-and-ci/prd.md`.

### 2026-11-28, review 1

Blockers: 0. Should-fix: 15. Nit: 6. Verdict: `Changes needed`.
Main Should-fix findings:

- `prd.md:151,186,417` Tool names restated in the PRD.
- `prd.md:183-194` REQ-HRN-007 and REQ-HRN-016 had a scenario with no
  matching rule.
- `prd.md:96-112` REQ-HRN-002 install check was undefined.
- `prd.md:247-277` REQ-HRN-010 had no diff base and no definition of
  an implementation file.
- `prd.md:320-333` CI scope did not match the requirements it covers.

All fixed in the PRD.

### 2026-11-28, review 2

Blockers: 0. Should-fix: 14. Nit: 8. Verdict: `Changes needed`.
Main Should-fix findings:

- `prd.md:82` The ID heading pattern did not match the real headings.
- `prd.md:257-258` A sentence about retired IDs contradicted the
  `Approved` scenario.
- `prd.md:34-35` The local-run goal had no requirement.
- `prd.md:435-441` The owner-dependent scenario list was incomplete.
- `prd.md:310-337` REQ-HRN-011 had no rule for an invalid `status`
  value.

All fixed in the PRD. Added `REQ-HRN-017`. Added Validation rows.

### 2026-11-28, review 3

Blockers: 0. Should-fix: 0. Nit: 19. Verdict: `Pass`.
Nits left open for the Spec or the tech stack gate:

- Hook installation and `--no-verify` are not stated.
- The scope of the type check and of `@param` and `@returns` is not
  listed.
- The credentials each native target needs are not listed.
- The merge base is undefined when `main` is absent locally.
- The mechanical definition of a deploy step and of an ignored failure
  is left to the Spec.
- `SDD/_shared/traceability.md` says the CI check is not built. The
  Deliver gate of this feature updates it.

After review 3, the author made two wording edits with no change in
meaning: REQ-HRN-014 (claim reworded to match the check) and
REQ-HRN-016 (sentence order). The tech stack also dropped a
lint-comment plugin for a no-inline-config setting. These were not
re-reviewed.

### 2026-11-29, review 4

Scope: the PRD after the owner's decisions. The stack changed to
Flutter and the Decisions section was added. Reviews 1 to 3 covered
the earlier text. Blockers: 0. Should-fix: 4. Nit: 10.
Verdict: `Changes needed`. Should-fix findings:

- `traceability.md:4` named a Playwright tag the new stack does not
  use.
- `prd.md:538-540` The owner-dependent list pointed at the wrong
  `REQ-HRN-001` scenario.
- `prd.md:222-240` Coverage scenarios named branches, but the stack
  enforces lines.
- `prd.md:326-330` The first paragraph of `REQ-HRN-010` was not EARS.

All fixed. `SDD/_shared/traceability.md` line 4 now reads "An
end-to-end test carries `[REQ-...]` in its name."

### 2026-11-29, review 5

Blockers: 0. Should-fix: 4. Nit: 14. Verdict: `Changes needed`.
Should-fix findings:

- `prd.md:490-500` No requirement made the repository hold the host
  build command.
- `prd.md:523-529` `REQ-HRN-017` omitted the comment check and mixed
  "type check" with "static analysis".
- `prd.md:90-104` The display name and web page title had no scenario.
- `prd.md:584-638` The PRD restated tool and host names.

All fixed.

### 2026-11-29, review 6

Blockers: 0. Should-fix: 0. Nit: 9. Verdict: `Pass`.
Nits left open for the Spec gate:

- The hook's checks are not listed in `REQ-HRN-005`.
- The scope of the comment ban by file type is not stated.
- The merge base is undefined when `main` is absent locally.
- The credentials each native target needs are not listed.
- The host build command is not tied to the web build command.

After review 6, the author reworded one sentence of `REQ-HRN-016`
("shall document") and rewrapped three lines. These were not
re-reviewed.

### 2026-12-03, review 7

Scope: the PRD after the owner chose React Native with Expo. The
Flutter wording was replaced, `REQ-HRN-018` (indexable website) was
added, and the Decisions and Open questions sections were rewritten.
Reviews 4 to 6 covered the Flutter text. Blockers: 0. Should-fix: 0.
Nit: 6. Verdict: `Pass`.
Nits left open for the Spec gate:

- The source of the route list in `REQ-HRN-018` is not defined.
- If the owner picks deploy option B, `REQ-HRN-015` must change,
  because it forbids a host secret in CI.
- "GitHub token" and "GitHub Actions" stay as platform terms.

After review 7, the author added one sentence to `REQ-HRN-018` ("The
system shall provide an SEO check"). It was not re-reviewed.

### 2026-12-03, review 8

Scope: the changed `REQ-HRN-010` (code change with no spec directory
fails), the Decisions table, and the closed open questions.
Blockers: 0. Should-fix: 0. Nit: 4. Verdict: `Pass`.
Nits left open for the Spec gate:

- The scenario with two features that are not `Delivered` does not
  restate that every `Delivered` feature is still checked.
- The spelling of the license holder differs between the owner's quote
  and the `LICENSE` file. The file keeps `abindran`.

After review 8, the author reworded two Decisions rows. These were not
re-reviewed.

### 2026-12-05, SDD update, review round 1

Scope: the SDD update (git skill, test folder split, YAML automation
cases, review cap) and the PRD changes that follow from it.
Blockers: 0. Should-fix: 3. Nit: 5. Verdict: `Changes needed`.
Should-fix findings, all fixed:

- `prd.md:698` The Owner-only steps restated git settings.
- `prd.md:247` `REQ-HRN-007` did not say Chromium only.
- `prd.md:619` `REQ-HRN-019` had no rule against a custom-code hook.

### 2026-12-05, SDD update, review round 2 (last round)

Blockers: 0. Should-fix: 3. Nit: 5. Verdict: `Changes needed`.
Should-fix findings, fixed after the round and not re-reviewed, because
a change has at most two rounds:

- `bootstrap-harness/SKILL.md:25` named integration tests.
- Both PR templates lacked a Summary line for the owner-only steps.

Leftover Nits for the Spec gate:

- The review 4 note above still describes the earlier traceability
  wording. It is a history record and stays as written.
- The `REQ-HRN-007` and `REQ-HRN-019` text does not name every
  `automation/` subfolder. The tech stack Repository layout does.

There is no open Blocker.

### 2026-12-18, spec review round 1

Scope: `SDD/specs/001-harness-and-ci/spec.md` after the PRD approval.
The reviewer was a fresh subagent and received file paths only.
Blockers: 2. Should-fix: 7. Nit: 3. Verdict: `Changes needed`.

Blockers, both fixed before round 2:

- `spec.md:954` The route-path steps turned `src/app/index.tsx` into
  `/index` and also said the route is `/`.
- `spec.md:1078` A custom-code hook in the runner or the registry
  named the file. The PRD names the case.

Should-fix findings, all fixed before round 2:

- `spec.md:1042` `extends` had no type.
- `spec.md:1048` Step and check `data` and `expected` had no shape,
  and no page key was registered.
- `spec.md:998` One failure rule could not name both routes, or a
  sitemap URL that is not a route.
- `spec.md:812` A failed host-build version check had no result, and
  `v22.23.5` versus `22.23.5` was undefined.
- `spec.md:349` "Available" for the property-test library had no pass
  condition.
- `spec.md:450` A unit-test name could match a requirement ID without
  brackets.
- `spec.md:623` The missing-`status` rule did not say which files it
  scans.

Nits, all fixed before round 2:

- `spec.md:383` `automation/components/` could be absent.
- `spec.md:1092` Tag order said "sorted" and not lexicographic.
- `spec.md:41` "Names" did not cover the runtime, the package manager,
  a line, or a function.

Line numbers above are from the spec as round 1 read it.

### 2026-12-18, spec review round 2 (last round)

The reviewer was a new fresh subagent and received file paths only.
Blockers: 0. Should-fix: 5. Nit: 3. Verdict: `Changes needed`.
No third round. These leftovers were not edited after this review.

Should-fix leftovers:

- `spec.md:104` An exact version matches the regular expression, and
  a version that contains `x` or `latest` is not exact. A prerelease
  such as `1.2.3-experimental` matches both sentences.
- `spec.md:121` The install check compares the whole `packageManager`
  field. `spec.md:836` compares the version after `pnpm@`, and only in
  the host script. Neither rule says whether a running runtime
  `v22.23.5` matches the pin `22.23.5`.
- `spec.md:56` Game content excludes a role whose name is the app
  title, so a screen that reveals the Mr. White role is not called
  game content.
- `spec.md:1151` The `jsonLd` check allows only `expected.context` and
  `expected.type`. The home JSON-LD object also has `name` and `url`,
  and an unknown key in `expected` fails, so a case cannot assert
  them.
- `spec.md:1201` A custom-code hook is source text found when a case
  is loaded. The scenario says the schema validates that hook.

Nit leftovers:

- `spec.md:1219` The `Then` of the layout scenario is not indented
  with the list item.
- `spec.md:838` The host-build example copies the version `12.26.0`.
  The spec says it does not copy version pins.
- `spec.md:69` The Android and iOS minimums do not name the
  `app.config.ts` properties the configuration test reads.

There is no open Blocker.

### 2026-12-18, plan review round 1

Scope: `SDD/specs/001-harness-and-ci/plan.md`. The reviewer was a
fresh subagent and received file paths only.
Blockers: 1. Should-fix: 1. Nit: 0. Verdict: `Changes needed`.

Blocker, fixed before round 2:

- `plan.md:224` expo-build-properties 58.0.12 was a direct dependency
  the plan left out of the tech stack. `REQ-HRN-002` requires every
  direct dependency to be the exact version in the tech stack.

Should-fix, fixed before round 2:

- `plan.md:125` The install-check compare did not fail when
  `.node-version` and `engines.node` differ.

Line numbers above are from the plan as round 1 read it.

### 2026-12-18, plan review round 2 (last round)

The reviewer was a new fresh subagent and received file paths only.
Blockers: 1. Should-fix: 6. Nit: 1. Verdict: `Changes needed`.
No third round. The findings below were fixed after this round and
were not re-reviewed. There is no open Blocker. There is no leftover
Should-fix or Nit.

Blocker:

- `plan.md:406` `pnpm check` followed the table row order, so the
  browser commands ran before `pnpm export:web`.

Should-fix:

- `plan.md:181` setup-node did not select the pinned Node.js version.
- `plan.md:312` The traceability check counted every file under
  `tests/`, not only files the unit runner loads.
- `plan.md:393` The native commands did not name the APK, the
  simulator build, and the device build.
- `plan.md:401` The credential tests stubbed only the account query.
- `plan.md:457` The `REQ-HRN-007` case had no `open` step.
- `plan.md:459` The `REQ-HRN-018` case had no `open` step and no
  heading check.

Nit:

- `plan.md:197` The workflow test did not cover a job
  `continue-on-error`.

Line numbers above are from the plan as round 2 read it.

### 2026-12-18, code review round 1

Scope: Feature `001` implementation on branch
`feature__001_harness_and_ci`. The reviewer was a fresh subagent and
received file paths only.
Blockers: 4. Should-fix: 4. Nit: 4. Verdict: `Changes needed`.

Blockers, fixed before round 2 unless noted:

- `eslint.config.ts` / `automation/pages/shell.ts` — `no-comments`
  allowed every `/**` block; method TSDoc and non-export TSDoc were
  lint-clean. Fixed with export-only TSDoc rule and removal of method
  TSDoc.
- `automation/schema/case.ts` — optional `data`/`expected` maps accepted
  unknown keys. Fixed with strict discriminated unions.
- `.github/workflows/ci.yml` / `README.md` / `package.json` /
  `tests/workflow.test.ts` — Spec and plan said `pnpm docs`; pnpm
  `12.26.0` reserves bare `pnpm docs` for opening package docs, so the
  harness invokes `pnpm run docs`. Closed by ADR-0001 and owner
  approval on 2026-12-18.
- `eslint.config.ts` / `automation/playwright.seo.config.ts` — SEO
  Playwright config was a second default-export allowlist entry. Fixed
  by merging into `automation/playwright.config.ts` and deleting the
  SEO config file.

Should-fix, fixed before round 2:

- `eslint.config.ts` — many recommended-rule offs had no exception
  path. Documented the offs in the config export TSDoc; switched Jest
  to `flat/all` with documented test-convention offs.
- `eslint.config.ts` — Jest used `flat/recommended` instead of
  `flat/all`. Fixed.
- `lefthook.yml` — hooks ran `pnpm exec` tools instead of `pnpm lint`
  and `pnpm format:check`. Fixed.
- `scripts/ensure-export.ts` — missing tagged failure test. Fixed in
  `tests/ensure-export.test.ts`.

Nits:

- `scripts/coverage-check.ts` — discarded `coveredSrc` set. Fixed.
- `scripts/export-web.ts` — `injectHeadTags` duplicates Expo `Head`
  tags. Left open.
- `tests/home-screen.test.tsx` — unit uses role `header`; e2e uses
  `heading`. Left open (RN vs web role names).
- `automation/playwright.config.ts` — HTML report folder. Fixed to
  repo-root `playwright-report/`.

### 2026-12-18, code review round 2 (last round)

Scope: Feature `001` implementation on branch
`feature__001_harness_and_ci`. The reviewer was a new fresh subagent
and received file paths only.
Blockers: 2. Should-fix: 3. Nit: 2. Verdict: `Changes needed`.
No third round. Findings below were fixed after this round where
possible, and were not re-reviewed.

Blockers:

- `.github/workflows/ci.yml:63` (also `README.md:24`,
  `package.json:25`, workflow/package-script tests) — Spec and plan
  required `pnpm docs`; pnpm `12.26.0` reserves bare `pnpm docs` for
  opening package documentation, so the harness invokes
  `pnpm run docs`. **Closed** by ADR-0001 and the owner's
  2026-12-18 approval of Option 1.
- `eslint.config.ts:146` — react-x used `recommended-typescript`
  instead of strictest `strict-typescript`. Fixed after round 2.

Should-fix, fixed after round 2:

- `lefthook.yml:4` — hook must limit lint/format to staged files.
  Restored staged-file globs and `{staged_files}` args.
- `automation/playwright.config.ts:30` — second `chromium-seo`
  project violated one-project `chromium` rule. Replaced with
  `SEO_NO_JS=1` on the single `chromium` project for `pnpm test:seo`.
- `automation/runner/load-cases.ts:188` — missing tagged unit test for
  duplicate case names. Added in `tests/automation-schema.test.ts`.

Nit leftovers:

- `src/app/index.tsx:31` / `tests/home-screen.test.tsx:31` — RN unit
  role `header` vs web e2e role `heading`.
- `scripts/export-web.ts:30` — `injectHeadTags` is a second SEO path
  beside Expo Router `Head`.

There is no open Blocker.

## Validation

Each check is one of `local`, `CI`, `unavailable`, or `not applicable`.

| Check                                             | Record        |
| ------------------------------------------------- | ------------- |
| PRD review, fresh context                         | `local`       |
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
| `REQ-HRN-013` CI run scenarios                    | `CI`          |
| `REQ-HRN-015` production deploy scenario          | `unavailable` |
| `REQ-HRN-016` native launch scenario              | `unavailable` |
| `REQ-HRN-016` native build scenarios              | `unavailable` |

NEVER record a check as passed that did not run.
