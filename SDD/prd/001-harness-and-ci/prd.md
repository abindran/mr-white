---
status: Draft
supersedes: []
---

# PRD: Harness and CI

Feature `001`. Status record:
[status](../../specs/001-harness-and-ci/status.md).

## Problem

Mr. White is a pass-and-play party game that ships as a website, an
Android app, and an iOS app. The repository has no toolchain, no
tests, no CI, and no deploy path. The owner's rule is that no
application feature is built before a harness exists that enforces
deterministic output, strict lint with zero warnings, tests tied to
requirements, and a CI gate. Without it, the first game feature has no
way to prove it is correct, and three targets can drift apart.

## Users

- The owner. Reviews, approves, and merges pull requests. Sets the
  repository and host settings that only the owner can set.
- The AI agent. Writes all code and documents. Needs a harness that
  tells it, on every change, whether the change is correct.
- Later feature authors. Build the game on this harness.

Players do not use this feature. They see only the shell app.

## Goals

- One codebase builds for the website, Android, and iOS.
- Every check the owner's standing rules call for runs locally and in
  CI, and CI must pass before merge.
- Every requirement has a test, and every test has a requirement.
- The same inputs produce the same bytes.
- The owner-only steps are listed once, in one place, and the agent
  never works around them.

## Non-goals

- Game rules, word pairs, roles, voting, scoring, or any game screen.
- Online multiplayer. It is out of scope for the project.
- Store listings and store submission.

Tools and versions live only in [tech stack](../../project/tech-stack.md).
This PRD does not restate them. Terms are in
[glossary](../../project/glossary.md).

## Changes

- `REQ-HRN-001` added. A shell app runs on web, Android, and iOS.
- `REQ-HRN-002` added. Installs are deterministic and frozen.
- `REQ-HRN-003` added. Strict type checking fails on any error.
- `REQ-HRN-004` added. Lint and format fail on any warning and ban
  comments except TSDoc on exports.
- `REQ-HRN-005` added. A pre-commit hook runs lint and format.
- `REQ-HRN-006` added. Unit tests enforce the coverage threshold.
- `REQ-HRN-007` added. Web end-to-end tests run against the export.
- `REQ-HRN-008` added. Traceability: every requirement has a test and
  every test has a requirement.
- `REQ-HRN-009` added. Traceability: live source of requirement IDs.
- `REQ-HRN-010` added. Traceability: which features a run checks.
- `REQ-HRN-011` added. Traceability: required files and status
  agreement.
- `REQ-HRN-012` added. API docs are generated from exports.
- `REQ-HRN-013` added. CI runs every check on each pull request.
- `REQ-HRN-014` added. The web export is byte-identical across builds.
- `REQ-HRN-015` added. `main` deploys to the web host after merge.
- `REQ-HRN-016` added. Installable Android and iOS builds on demand.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area token is `HRN`. The feature does not change shipped behavior,
so `supersedes` is empty.

### `REQ-HRN-001`. Shell app on three targets

The system shall provide a shell app with one screen that shows the
title "Mr. White" and no game content, built from one codebase for the
web, Android, and iOS targets.

- Given a clean checkout with dependencies installed,
  When the web export runs,
  Then a static site results, and opening it shows a screen titled
  "Mr. White".
- Given the same checkout,
  When the Android build and the iOS build run ([`REQ-HRN-016`](#req-hrn-016-native-builds-on-demand)),
  Then each installable build opens to the same screen.

### `REQ-HRN-002`. Deterministic installs

The system shall pin the runtime, the package manager, and every
dependency to the exact version in the tech stack, and shall commit a
lockfile.

IF the lockfile and the manifest disagree, THEN the install shall
fail.

- Given a dependency range edited in the manifest and no lockfile
  update,
  When the frozen install runs,
  Then it exits non-zero and installs nothing.
- Given a manifest entry that uses `^` or `~`,
  When the install check runs,
  Then it fails and names the entry.

### `REQ-HRN-003`. Strict type checking

The system shall type-check the whole repository with the strict
settings in the tech stack.

IF the type check reports any error, THEN the check shall fail.

- Given a source file with a type error,
  When the type check runs,
  Then it exits non-zero and names the file.
- Given a source file that uses `any`,
  When lint runs,
  Then it fails ([`REQ-HRN-004`](#req-hrn-004-lint-and-format-with-zero-warnings)).

### `REQ-HRN-004`. Lint and format with zero warnings

The system shall lint the source, the tests, the scripts, and the
Markdown with the linters in the tech stack, and shall check format
with the formatter in the tech stack.

IF any check reports a warning or an error, THEN the check shall
fail.

IF a source file holds a comment other than a TSDoc comment on an
export, THEN lint shall fail.

IF an exported function or component lacks a TSDoc summary, `@param`,
or `@returns`, THEN lint shall fail.

- Given a source file with a warning-level lint finding,
  When lint runs,
  Then it exits non-zero.
- Given a source file with an inline comment,
  When lint runs,
  Then it exits non-zero and names the line.
- Given an exported function with no TSDoc,
  When lint runs,
  Then it exits non-zero and names the function.
- Given a file that Prettier would change,
  When the format check runs,
  Then it exits non-zero.

### `REQ-HRN-005`. Pre-commit hook

WHEN a commit is made, the system shall run lint and the format check
on the staged files through the hook in the tech stack.

IF either check fails, THEN the system shall reject the commit.

- Given a staged file with a lint error,
  When `git commit` runs,
  Then the commit is rejected and the error is shown.
- Given a clean staged file,
  When `git commit` runs,
  Then the commit succeeds.

### `REQ-HRN-006`. Unit tests with enforced coverage

The system shall run unit, component, and property tests, and shall
enforce the coverage threshold in the tech stack over `src/`.

IF coverage is below the threshold, THEN the test run shall fail.

- Given a source file with a branch no test reaches,
  When the unit tests run with coverage,
  Then the run exits non-zero and names the file.
- Given tests that reach every line, branch, function, and statement,
  When the unit tests run with coverage,
  Then the run passes.

### `REQ-HRN-007`. Web end-to-end tests

The system shall run end-to-end tests in a browser against the static
web export, written with page objects and role, label, or test-ID
locators.

- Given the web export is served,
  When the shell test opens the site,
  Then it finds the heading "Mr. White".
- Given no web export exists,
  When the end-to-end run starts,
  Then it fails with a message that names the missing export.

### `REQ-HRN-008`. Traceability of tests

The system shall provide a traceability check. Follow
[traceability](../../_shared/traceability.md).

IF a live requirement of a checked feature has no test tagged with its
ID, THEN the check shall fail and name the ID.

IF a test references no requirement ID, THEN the check shall fail and
name the test.

IF a test references an ID that no live source lists, THEN the check
shall fail and name the test and the ID.

- Given a live requirement with no tagged test,
  When the check runs on a diff that includes implementation,
  Then it fails and names the requirement.
- Given a test with no `[REQ-...]` or `@REQ-...` tag,
  When the check runs,
  Then it fails and names the test.
- Given a test tagged with a retired ID,
  When the check runs,
  Then it fails and names the test and the ID.

### `REQ-HRN-009`. Live source of requirement IDs

The check shall read every feature PRD under `SDD/prd/`.

WHILE a feature `status` is not `Delivered`, the check shall take the
requirement IDs of that feature from its PRD.

WHILE a feature `status` is `Delivered`, the check shall take them
from its spec.

An ID is live when the live source lists it, and retired when it does
not. A superseded spec is not a live source. WHEN a later feature is
`Delivered` and its PRD `supersedes` another, the check shall drop the
other spec from the live set.

- Given a feature that is `Approved` and a PRD that lists an ID,
  When the check runs,
  Then it treats the ID as live.
- Given a feature that is `Delivered` and a spec that no longer lists
  an ID the PRD listed,
  When the check runs,
  Then it treats the ID as retired.
- Given a `Delivered` feature whose PRD is superseded by a later
  `Delivered` feature,
  When the check runs,
  Then the superseded spec adds no live ID.

### `REQ-HRN-010`. Features a run checks

IF a diff changes a file outside `SDD/`, THEN the check shall check
every `Delivered` feature, and every feature that is not `Delivered`
whose `SDD/specs/<feature>/` is in the diff.

IF exactly one feature is not `Delivered` and that diff changes a file
outside `SDD/`, THEN the check shall check it even when its spec
directory is not in the diff.

IF several features are not `Delivered`, a diff changes a file outside
`SDD/`, and a spec directory is absent from the diff, THEN the check
shall fail for that feature.

IF a diff changes only files under `SDD/`, THEN the check shall check
a feature only when it is `Delivered`, and a missing test shall fail.
A feature that is not `Delivered` shall not fail that diff for a
missing test.

- Given a diff that changes a file under `src/` and one feature that
  is `Approved`,
  When the check runs,
  Then it checks that feature.
- Given a diff that changes only a PRD under `SDD/` and a feature that
  is `Draft`,
  When the check runs,
  Then a missing test does not fail the run.
- Given a diff that changes a file under `src/`, two features that are
  not `Delivered`, and no spec directory for one of them,
  When the check runs,
  Then it fails for that feature.

### `REQ-HRN-011`. Required files and status agreement

IF `SDD/_shared/traceability.md`, `SDD/AI_ROOT.md`, or
`SDD/project/tech-stack.md` is missing, THEN the check shall fail.

IF a feature PRD has no `SDD/specs/<feature>/status.md`, or a
`status.md` has no PRD, THEN the check shall fail.

IF the `status` in a feature status file differs from the `status` of
its PRD, THEN the check shall fail.

IF a feature spec is missing and the feature `status` is `Delivered`,
THEN the check shall fail. A missing spec shall not fail before that.

A missing `SDD/decisions/` or ADR shall not fail the check.

- Given a PRD with `status: Approved` and a status file with
  `status: Ready`,
  When the check runs,
  Then it fails and names the feature.
- Given a `Delivered` feature with no `spec.md`,
  When the check runs,
  Then it fails.
- Given no ADR files,
  When the check runs,
  Then it does not fail for that reason.

### `REQ-HRN-012`. API docs from exports

The system shall generate API documentation from the exported symbols
under `src/` with the generator in the tech stack.

IF the generator reports a warning, THEN the generation shall fail.

- Given an exported function with a TSDoc summary,
  When docs generation runs,
  Then it passes and the function is in the output.
- Given an export that the generator cannot document,
  When docs generation runs,
  Then it exits non-zero.

### `REQ-HRN-013`. CI on every pull request

The system shall provide a CI workflow that runs, on each pull
request, every check named in the CI section of the tech stack.

IF any check fails, THEN the workflow shall fail.

- Given a pull request with a lint error,
  When CI runs,
  Then the workflow fails and the merge is blocked by branch
  protection (owner-only step 3).
- Given a pull request that passes every check,
  When CI runs,
  Then the workflow passes.

### `REQ-HRN-014`. Deterministic web export

The system shall produce a web export whose bytes depend only on the
commit and the pinned toolchain.

IF two clean exports of the same commit differ in any byte, THEN the
determinism check shall fail and name the differing files.

- Given one commit,
  When the export runs twice from clean directories,
  Then the hashes of every output file match.
- Given a source change,
  When the export runs again,
  Then at least one output file differs.

### `REQ-HRN-015`. Deploy `main` to the web host

WHEN a pull request merges into `main`, the system shall deploy the
web export of `main` to the host in the tech stack, through the
owner's connection on that host.

CI shall not deploy and shall not hold a host secret.

- Given a merge into `main`,
  When the host's build finishes,
  Then the website shows the shell screen.
- Given a pull request that is not merged,
  When CI runs,
  Then nothing is deployed.

### `REQ-HRN-016`. Native builds on demand

WHEN the owner runs the documented native build command for a target,
the system shall produce an installable Android build or an installable
iOS build of the shell app with the build tool in the tech stack.

CI shall not hold a signing credential.

- Given the owner's store accounts and credentials (owner-only steps 6
  to 8),
  When the owner runs the Android build command,
  Then an installable Android build results and opens to the shell
  screen.
- Given the same,
  When the owner runs the iOS build command,
  Then an installable iOS build results and opens to the shell screen.
- Given no credentials,
  When a native build command runs,
  Then it fails with a message that names the missing credential.

## Out of scope

- Any game screen, rule, or content, including the word list.
- Store listings, store review, and store submission.
- Android and iOS end-to-end tests, and native builds in CI on each
  pull request.
- Analytics, crash reporting, accounts, and online play.
- Translations of the shell screen.
- A license file.

## Owner-only steps

The agent MUST list these in the pull request of this feature and
NEVER work around them. The agent cannot perform them.

1. Approve the PRD, the spec, and the plan. Approve the tech stack in
   [tech stack](../../project/tech-stack.md). Each approval is the
   owner's exact words, logged in the status file.
2. Set the repository to allow squash merge only, with the pull
   request title as the squash commit message. Disable merge commits
   and rebase merges.
3. Protect `main`: require a pull request, require the CI checks named
   in the plan to pass, block direct pushes, and apply the rule to
   administrators.
4. Enable GitHub Actions for the repository.
5. Choose the web host and the domain. Create the host project,
   connect this repository, and set it to deploy `main`.
6. Create and hold the Google Play Console account. Set the Android
   application identifier. Hold the Android signing credentials.
7. Create and hold the Apple Developer Program account. Set the iOS
   bundle identifier. Hold the iOS signing credentials and App Store
   Connect access.
8. Create the Expo account and project that the build tool in the tech
   stack needs, and log in on the machine that runs a native build.
9. Create and store every secret that CI or the host needs. The agent
   never holds one.
10. Choose the license.
11. Review and merge every pull request.

## Open questions

Each has a recommendation. The owner decides. Answers are logged in
the status file under Inputs.

1. **Stack.** Approve the proposed stack in
   [tech stack](../../project/tech-stack.md): Expo with React Native,
   react-native-web, and TypeScript. Recommendation: approve. The
   alternative is a different one-codebase framework.
2. **TypeScript version.** TypeScript 7.0.2 exists. The pinned
   typescript-eslint and TypeDoc do not accept it. Recommendation:
   TypeScript 6.0.3.
3. **Web host and domain.** The stack proposes Cloudflare Pages.
   Recommendation: Cloudflare Pages. Any static host works. The
   domain is yours to name.
4. **Coverage threshold.** The stack proposes 100% over `src/`.
   Recommendation: 100%.
5. **Native end-to-end tests.** None are proposed for `001`.
   Recommendation: add a later feature for them once the game has
   screens worth testing on a device.
6. **Native builds in CI.** The stack proposes on-demand builds by the
   owner. Recommendation: on demand. Builds on each pull request need
   macOS runners and signing credentials in CI.
7. **Export determinism.** The Expo web export may embed content that
   changes between runs. Recommendation: the Spec gate proves it with
   two builds. If it cannot be made byte-identical, an ADR records the
   cause and you decide whether `REQ-HRN-014` is relaxed.
8. **Constitution.** The agent added three principles to
   [constitution](../../project/constitution.md): one codebase for all
   targets, pure and seeded game rules, and secrets never shown to the
   wrong player. Recommendation: keep them.
9. **Identifiers.** The app display name, the Android application
   identifier, the iOS bundle identifier, and the minimum OS versions
   are not set. Recommendation: you give them before the plan; the
   minimum versions follow the defaults of the pinned Expo version.
10. **Language.** The shell screen is English only. Recommendation:
    English for now. Decide the game's languages in the first game
    PRD.
11. **License.** Recommendation: you choose before the first public
    release. None is added until you do.
