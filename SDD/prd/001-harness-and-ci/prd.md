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
- Every check runs in CI, and CI must pass before merge. Lint, type
  check, and tests also run locally.
- Every requirement has a test, and every test has a requirement.
- The same inputs produce the same bytes.
- The owner-only steps are listed here and repeated in the pull
  request. The agent never works around them.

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
- `REQ-HRN-017` added. One documented local command per check, and
  one command for all of them.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area token is `HRN`. The feature does not change shipped behavior,
so `supersedes` is empty.

An ID is listed by a PRD or a spec when a heading under that
document's Requirements section begins with ``### `REQ-<AREA>-<NNN>` ``.
An ID that a PRD marks `removed` in Changes has no such heading.

### `REQ-HRN-001`. Shell app on three targets

The system shall provide a shell app with one screen that shows a
heading with the text "Mr. White" and no game content, built from one
codebase for the web, Android, and iOS targets.

- Given a clean checkout with dependencies installed,
  When the web export runs,
  Then a static site results, and opening it shows a heading with the
  text "Mr. White".
- Given the same checkout and the owner's credentials,
  When the Android build and the iOS build run
  ([`REQ-HRN-016`](#req-hrn-016-native-builds-on-demand)),
  Then each build opens to the same heading.

### `REQ-HRN-002`. Deterministic installs

The system shall pin the runtime, the package manager, and every
direct dependency to the exact version in the tech stack, shall commit
a lockfile that fixes every other dependency, and shall provide an
install check.

IF the lockfile and the manifest disagree, THEN the frozen install
shall fail.

IF a manifest entry is not an exact version, THEN the install check
shall fail and name the entry.

IF the running runtime or package manager differs from its pin, THEN
the install check shall fail and name it.

- Given a dependency range edited in the manifest and no lockfile
  update,
  When the frozen install runs,
  Then it exits non-zero and installs nothing.
- Given a manifest entry that uses `^` or `~`,
  When the install check runs,
  Then it exits non-zero and names the entry.
- Given a runtime version that differs from the pin,
  When the install check runs,
  Then it exits non-zero and names the runtime.
- Given a package manager version that differs from the pin,
  When the install check runs,
  Then it exits non-zero and names the package manager.

### `REQ-HRN-003`. Strict type checking

The system shall type-check the whole repository with the strict
settings in the tech stack.

IF the type check reports any error, THEN the check shall fail.

- Given a source file with a type error,
  When the type check runs,
  Then it exits non-zero and names the file.

### `REQ-HRN-004`. Lint and format with zero warnings

The system shall lint the source, the tests, the scripts, and the
Markdown with the linters in the tech stack, and shall check format
with the formatter in the tech stack.

IF any check reports a warning or an error, THEN the check shall
fail.

IF a source file uses the `any` type, THEN lint shall fail.

IF a source file holds a comment other than a TSDoc comment on an
export, THEN lint shall fail.

IF an exported function or component lacks a TSDoc summary, `@param`,
or `@returns`, THEN lint shall fail.

- Given a source file with a warning-level lint finding,
  When lint runs,
  Then it exits non-zero.
- Given a source file that uses `any`,
  When lint runs,
  Then it exits non-zero and names the line.
- Given a source file with an inline comment,
  When lint runs,
  Then it exits non-zero and names the line.
- Given an exported function with no TSDoc,
  When lint runs,
  Then it exits non-zero and names the function.
- Given a file that the formatter would change,
  When the format check runs,
  Then it exits non-zero.
- Given a Markdown file that breaks a Markdown lint rule,
  When lint runs,
  Then it exits non-zero and names the file.
- Given an exported function with a complete TSDoc comment,
  When lint runs,
  Then it reports no comment finding.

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

The system shall run unit tests, component tests, and any property
tests, and shall enforce the coverage threshold in the tech stack over
each file under `src/`.

IF coverage of a file is below the threshold, THEN the test run shall
fail and name the file.

- Given a source file with a branch no test reaches,
  When the unit tests run with coverage,
  Then the run exits non-zero and names the file.
- Given a source file under `src/` that no test imports,
  When the unit tests run with coverage,
  Then the run exits non-zero and names the file.
- Given tests that reach every line, branch, function, and statement,
  When the unit tests run with coverage,
  Then the run passes.

### `REQ-HRN-007`. Web end-to-end tests

The system shall run end-to-end tests in a browser against the static
web export.

IF no web export exists, THEN the run shall fail and name the missing
export.

- Given the web export is served,
  When the shell test opens the site,
  Then it finds a heading with the text "Mr. White".
- Given no web export exists,
  When the end-to-end run starts,
  Then it exits non-zero and names the missing export.

### `REQ-HRN-008`. Traceability of tests

The system shall provide a traceability check that implements the
rules in [traceability](../../_shared/traceability.md).

A test is a test case in any file that a test runner in the tech stack
loads. A test references a requirement ID when its name carries
`[REQ-...]` or it carries the tag `@REQ-...`. An ID is checked against
the live sources of every feature, whether or not that feature is
checked in the run.

IF a live requirement of a checked feature has no test tagged with its
ID, THEN the system shall fail the check and name the ID.

IF a test references no requirement ID, THEN the system shall fail the
check and name the test.

IF a test references an ID that no live source lists, THEN the system
shall fail the check and name the test and the ID.

- Given a live requirement with no tagged test,
  When the check runs on a diff that changes an implementation file
  (defined in [`REQ-HRN-010`](#req-hrn-010-features-a-run-checks)),
  Then it fails and names the requirement.
- Given a test with no `[REQ-...]` or `@REQ-...` tag,
  When the check runs,
  Then it fails and names the test.
- Given a test tagged with a retired ID,
  When the check runs,
  Then it fails and names the test and the ID.

### `REQ-HRN-009`. Live source of requirement IDs

The system shall read every feature PRD under `SDD/prd/` in the
traceability check.

WHILE a feature `status` is not `Delivered`, the system shall take the
requirement IDs of that feature from its PRD.

WHILE a feature `status` is `Delivered`, the system shall take them
from its spec.

An ID is live when the live source lists it, and retired when it does
not. A superseded spec is not a live source. WHEN a later feature is
`Delivered` and its PRD `supersedes` another, the system shall drop
the other spec from the live set. A test for an ID that only the
dropped spec lists therefore fails the check, so the superseding spec
has to list every unchanged ID it keeps.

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
- Given a test for an ID that only the superseded spec lists,
  When the check runs,
  Then it fails and names the test and the ID.

### `REQ-HRN-010`. Features a run checks

The diff of a run is the pull request head against its merge base with
`main`. A changed file is an implementation file unless it is under
`SDD/`, is a Markdown file, or is the `LICENSE` file.

IF the diff changes an implementation file, THEN the system shall check
every `Delivered` feature, and every feature that is not `Delivered`
whose `SDD/specs/<feature>/` directory is in the diff.

IF the diff changes an implementation file and exactly one feature is
not `Delivered`, THEN the system shall check that feature even when
its spec directory is not in the diff.

IF the diff changes an implementation file, several features are not
`Delivered`, and the spec directory of one of them is not in the
diff, THEN the system shall fail the check and name every such
feature.

IF the diff changes no implementation file, THEN the system shall
check only the `Delivered` features, and a missing test for one of
them shall fail the check. A missing test for a feature that is not
`Delivered` shall not fail that diff.

- Given a diff that changes a file under `src/` and one feature that
  is `Approved`,
  When the check runs,
  Then it checks that feature.
- Given a diff that changes only a PRD under `SDD/` and a feature that
  is `Draft`,
  When the check runs,
  Then a missing test does not fail the run.
- Given a diff that changes a file under `src/`, two features that are
  not `Delivered`, and a spec directory that is not in the diff for
  one of them,
  When the check runs,
  Then it fails and names that feature.

### `REQ-HRN-011`. Required files and status agreement

IF `SDD/_shared/traceability.md`, `SDD/AI_ROOT.md`, or
`SDD/project/tech-stack.md` is missing, THEN the system shall fail the
check.

IF a feature PRD has no `SDD/specs/<feature>/status.md`, or a
`status.md` has no PRD, THEN the system shall fail the check.

IF the `status` in a feature status file differs from the `status` of
its PRD, THEN the system shall fail the check and name the feature.

IF a `status` value is not `Draft`, `Ready`, `Approved`, or
`Delivered`, THEN the system shall fail the check and name the file.

IF a feature `status` is `Delivered` and its spec is missing, THEN the
system shall fail the check. WHILE a feature `status` is not
`Delivered`, a missing spec shall not fail the check.

IF `SDD/decisions/` or an ADR is missing, THEN the system shall not
fail the check for that reason.

- Given a missing `SDD/project/tech-stack.md`,
  When the check runs,
  Then it fails and names the file.
- Given a feature PRD with no status file,
  When the check runs,
  Then it fails and names the feature.
- Given a PRD with `status: Done`,
  When the check runs,
  Then it fails and names the file.
- Given a PRD with `status: Approved` and a status file with
  `status: Ready`,
  When the check runs,
  Then it fails and names the feature.
- Given a `Delivered` feature with no `spec.md`,
  When the check runs,
  Then it fails.
- Given no ADR files and no `SDD/decisions/` directory,
  When the check runs,
  Then it does not fail for that reason.

### `REQ-HRN-012`. API docs from exports

The system shall generate API documentation from the exported symbols
under `src/` with the generator in the tech stack.

IF the generator reports a warning, THEN the generation shall fail.

- Given an exported function with a TSDoc summary,
  When docs generation runs,
  Then it passes and the function is in the output.
- Given an exported function whose signature uses a type that is not
  exported,
  When docs generation runs and the generator warns,
  Then it exits non-zero.

### `REQ-HRN-013`. CI on every pull request

WHEN a pull request is opened or updated, the system shall run a CI
workflow that runs every check required by `REQ-HRN-002` through
`REQ-HRN-004`, `REQ-HRN-006` through `REQ-HRN-012`, and `REQ-HRN-014`,
and the steps the CI section of the tech stack names.

IF any check fails, THEN the workflow shall fail.

- Given a pull request with a lint error,
  When CI runs,
  Then the workflow fails.
- Given the workflow file,
  When the workflow test parses it,
  Then every required check is a step, and no step ignores a failure.
- Given a pull request that passes every check,
  When CI runs,
  Then the workflow passes.

The merge block on a failed run is the owner-only branch protection
step.

### `REQ-HRN-014`. Deterministic web export

The system shall produce a web export whose bytes depend only on the
commit and the pinned toolchain.

IF two clean exports of the same commit, built in directories at
different paths on the same operating system with the same toolchain,
differ in the set of files or in any byte, THEN the determinism check
shall fail and name the differing files.

- Given one commit,
  When the export runs twice, once in each of two clean directories at
  different paths,
  Then the hashes of every output file match.
- Given two exports that differ in one file, or in the set of files,
  When the determinism check compares them,
  Then it exits non-zero and names that file.

### `REQ-HRN-015`. Deploy `main` to the web host

WHEN a pull request merges into `main`, the system shall deploy the
web export of `main` to the host in the tech stack, through the
owner's connection on that host.

The system shall not deploy from CI and shall not hold a host secret
in CI.

- Given a merge into `main`,
  When the host's build finishes,
  Then the production website shows the shell heading.
- Given the workflow files in the repository,
  When the no-secret test scans them,
  Then none has a step that deploys, and none references a secret
  other than the built-in GitHub token.

### `REQ-HRN-016`. Native builds on demand

WHEN the owner runs the native build command for a target, which the
repository README documents, the system shall produce a build of the shell app with the build tool
in the tech stack. For Android, the build is a package that installs
on an Android device or emulator. For iOS, the build is one that
installs on a registered iOS device or on the iOS simulator.

The system shall not hold a signing credential in CI.

The build command shall check the credentials first. IF a credential
the build needs is missing, THEN the build command shall fail and name
the credential.

- Given the owner's store accounts and credentials (the Google Play,
  Apple Developer, and build tool account steps below),
  When the owner runs the Android build command,
  Then an Android package results and opens to the shell heading.
- Given the same,
  When the owner runs the iOS build command,
  Then an iOS build results and opens to the shell heading.
- Given no credentials,
  When a native build command runs,
  Then it exits non-zero and names the missing credential.
- Given the workflow files in the repository,
  When the no-secret test scans them,
  Then none runs the native build command and none references a secret
  other than the built-in GitHub token.

### `REQ-HRN-017`. Local commands

The system shall provide one command for each of lint, the format
check, the type check, the unit tests, the end-to-end tests, the
traceability check, docs generation, the web export, the install
check, and the determinism check, and one command that runs all of
them. The repository README shall document them.

The CI workflow shall run the same commands.

IF any check in the all-checks command fails, THEN that command shall
exit non-zero.

- Given a clean checkout,
  When the all-checks command runs,
  Then it runs every check and exits zero when every check passes.
- Given a lint error,
  When the all-checks command runs,
  Then it exits non-zero.
- Given the workflow file,
  When the workflow test parses it,
  Then every check step runs a command that the README documents.

### Owner-dependent scenarios

These scenarios cannot run before the owner completes the matching
owner-only steps:

- `REQ-HRN-001`, second scenario: needs the store accounts and
  credentials.
- `REQ-HRN-013`, first and third scenarios: need GitHub Actions
  enabled.
- `REQ-HRN-015`, first scenario: needs the host.
- `REQ-HRN-016`, first and second scenarios: need the store accounts
  and credentials.

The status Validation table records each as `unavailable` until then.
Every other scenario in this PRD has an automated test.

## Out of scope

- Android and iOS end-to-end tests.
- Native builds in CI on each pull request.
- Analytics, crash reporting, accounts, and online play.
- Translations of the shell screen.
- A license file.

## Owner-only steps

The agent MUST list these in the Summary section of each pull request
of this feature and NEVER work around them. The agent cannot perform
them.

1. Approve the PRD, the spec, and the plan. Approve the tech stack in
   [tech stack](../../project/tech-stack.md). Each approval is the
   owner's exact words, logged in the status file.
2. Squash-only merge. Set the repository to allow squash merge only,
   with the pull request title as the squash commit message. Disable
   merge commits and rebase merges.
3. Branch protection. Protect `main`: require a pull request, require
   the CI checks named in the plan to pass, block direct pushes, and
   apply the rule to administrators.
4. Enable GitHub Actions for the repository.
5. Hosting and deploy. Choose the web host and the domain. Create the
   host project, connect this repository, and set it to deploy `main`.
6. Google Play Console account. Create and hold it. Set the Android
   application identifier. Hold the Android signing credentials.
7. Apple Developer Program account. Create and hold it. Set the iOS
   bundle identifier. Hold the iOS signing credentials.
8. Build tool account. Create the account and project that the native
   build tool in the tech stack needs, and log in on the machine that
   runs a native build.
9. Secrets. Create and store any secret the host or the native build
   tool needs. CI holds none, and the agent never holds one.
10. Choose the license.
11. Review and merge every pull request.

## Open questions

Each has a recommendation. The owner decides. Answers are logged in
the status file under Inputs.

1. **Stack.** Approve the proposed stack in
   [tech stack](../../project/tech-stack.md), or name another that
   serves all three targets from one codebase. Recommendation:
   approve the proposal.
2. **Language version.** The proposed stack records why it does not
   take the newest TypeScript major version. Recommendation: accept
   that choice.
3. **Web host and domain.** The proposed stack names a host.
   Recommendation: accept it. Any static host works. The domain is
   yours to name.
4. **Coverage threshold.** The proposed stack sets one. Recommendation:
   accept it.
5. **Native end-to-end tests.** None are proposed for this feature.
   Recommendation: add a later feature for them once the game has
   screens worth testing on a device.
6. **Native builds in CI.** The proposed stack has the owner start
   native builds on demand. Recommendation: on demand. Builds on each
   pull request need macOS runners and signing credentials in CI.
7. **Export determinism.** The web export may embed content that
   changes between runs. Recommendation: the tests of `REQ-HRN-014`
   prove it at the Implement and Tests gates. If the export cannot be
   made byte-identical, an ADR records the cause and you decide
   whether `REQ-HRN-014` is relaxed.
8. **Constitution.** The agent added three principles to
   [constitution](../../project/constitution.md): one codebase for all
   targets, pure and seeded game rules, and secrets never shown to the
   wrong player. Recommendation: keep them.
9. **Identifiers.** The app display name, the Android application
   identifier, the iOS bundle identifier, and the minimum OS versions
   are not set. Recommendation: you give them before the plan. The
   minimum versions follow the defaults of the framework version in
   the tech stack.
10. **Language.** The shell screen is English only. Recommendation:
    English for now. Decide the game's languages in the first game
    PRD.
11. **License.** Recommendation: you choose before the first public
    release. None is added until you do.
12. **Implementation file.** `REQ-HRN-010` counts any changed file
    outside `SDD/` as implementation, except Markdown files and
    `LICENSE`. The owner's earlier project counted any file outside
    `SDD/`. Recommendation: keep the exception, so a README edit does
    not demand tests.
13. **Strictness of `REQ-HRN-010`.** With several features that are
    not `Delivered`, an implementation diff fails unless every one of
    their spec directories is in the diff. The owner's earlier project
    had this rule. It can block unrelated work while several features
    are in flight. Recommendation: keep it, and relax it only if it
    blocks work in practice.
