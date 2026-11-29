---
status: Ready
supersedes: []
---

# PRD: Harness and CI

Feature `001`. Status record:
[status](../../specs/001-harness-and-ci/status.md).

## Problem

Mr. White is a pass-and-play party game that ships as a website, an
Android app, and an iOS app. The repository has no toolchain, no
tests, no CI, and no deploy path. The project rule is that no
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
- `REQ-HRN-003` added. Strict static analysis fails on any finding.
- `REQ-HRN-004` added. Lint and format fail on any finding, and ban
  comments except doc comments on public APIs.
- `REQ-HRN-005` added. A pre-commit hook runs lint and format.
- `REQ-HRN-006` added. Unit tests enforce the coverage threshold.
- `REQ-HRN-007` added. Web end-to-end tests run against a web build.
- `REQ-HRN-008` added. Traceability: every requirement has a test and
  every test has a requirement.
- `REQ-HRN-009` added. Traceability: live source of requirement IDs.
- `REQ-HRN-010` added. Traceability: which features a run checks.
- `REQ-HRN-011` added. Traceability: required files and status
  agreement.
- `REQ-HRN-012` added. API docs are generated from public APIs.
- `REQ-HRN-013` added. CI runs every check on each pull request.
- `REQ-HRN-014` added. The web build is byte-identical across builds.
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

The system shall provide a shell app with one screen that shows the
text "Mr. White" as its on-screen title and no game content, built
from one codebase for the web, Android, and iOS targets. The app
display name and the web page title shall be "Mr. White".

The Android application identifier and the iOS bundle identifier shall
both be `org.uyil.mrwhite`. The minimum Android and iOS versions shall
be the minimums named in the tech stack.

- Given a clean checkout with dependencies installed,
  When the web build runs,
  Then opening the result shows the text "Mr. White" as the on-screen
  title.
- Given the project's Android and iOS configuration files,
  When the configuration test reads them,
  Then both identifiers equal `org.uyil.mrwhite`, the display name and
  the web page title equal "Mr. White", and the minimum Android and iOS
  versions equal those in the tech stack.
- Given the same checkout and the owner's credentials,
  When the Android build and the iOS build run
  ([`REQ-HRN-016`](#req-hrn-016-native-builds-on-demand)),
  Then each build opens to the same on-screen title.

### `REQ-HRN-002`. Deterministic installs

The system shall pin the SDKs, the tooling runtime, and every direct
dependency to the exact version in the tech stack, shall commit the
lockfiles that fix every other dependency, and shall provide an
install check.

IF the lockfile and the manifest disagree, THEN the frozen install
shall fail.

IF a manifest entry is not an exact version, THEN the install check
shall fail and name the entry.

IF a running SDK or tool differs from its pin, THEN the install check
shall fail and name it.

- Given a dependency range edited in the manifest and no lockfile
  update,
  When the frozen install runs,
  Then it exits non-zero and installs nothing.
- Given a manifest entry that uses `^` or `~`,
  When the install check runs,
  Then it exits non-zero and names the entry.
- Given an SDK version that differs from its pin,
  When the install check runs,
  Then it exits non-zero and names the SDK.
- Given a tooling runtime version that differs from its pin,
  When the install check runs,
  Then it exits non-zero and names the runtime.

### `REQ-HRN-003`. Strict static analysis

The system shall analyze the whole repository with the strict analyzer
settings in the tech stack.

IF the analyzer reports a finding of any severity, including an
informational one, THEN the check shall fail.

- Given a source file with a type error,
  When the analysis runs,
  Then it exits non-zero and names the file.
- Given a source file with an implicit downcast,
  When the analysis runs,
  Then it exits non-zero and names the file.
- Given a source file with an informational finding only,
  When the analysis runs,
  Then it exits non-zero.

### `REQ-HRN-004`. Lint and format with zero warnings

The system shall lint the source, the tests, the scripts, and the
Markdown with the linters in the tech stack, and shall check format
with the formatter in the tech stack.

IF any check reports a finding of any severity, THEN the check shall
fail.

IF a source file uses the `dynamic` type, THEN lint shall fail.

IF a source file holds a comment other than a doc comment on a public
declaration, including a comment that silences a lint rule, THEN the
comment check shall fail.

IF a doc comment is on a declaration that is not public, THEN the
comment check shall fail.

IF a public declaration lacks a doc comment with a summary line, THEN
lint or the comment check shall fail.

- Given a source file with a lint finding of the lowest severity,
  When lint runs,
  Then it exits non-zero.
- Given a source file that uses `dynamic`,
  When lint runs,
  Then it exits non-zero and names the line.
- Given a source file with an inline comment,
  When the comment check runs,
  Then it exits non-zero and names the line.
- Given a source file with a comment that silences a lint rule,
  When the comment check runs,
  Then it exits non-zero and names the line.
- Given a doc comment on a private function,
  When the comment check runs,
  Then it exits non-zero and names the line.
- Given a public function with no doc comment,
  When lint runs,
  Then it exits non-zero and names the function.
- Given a file that the formatter would change,
  When the format check runs,
  Then it exits non-zero.
- Given a Markdown file that breaks a Markdown lint rule,
  When lint runs,
  Then it exits non-zero and names the file.
- Given a public function whose doc comment has no summary line,
  When the comment check runs,
  Then it exits non-zero and names the function.
- Given a public function with a complete doc comment,
  When the comment check runs,
  Then it reports no finding.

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

The system shall run unit tests, widget tests, and any property tests,
and shall enforce the coverage threshold in the tech stack over each
file under `lib/`.

IF coverage of a file is below the threshold, THEN the test run shall
fail and name the file.

- Given a source file whose line coverage is below the threshold,
  When the unit tests run with coverage,
  Then the run exits non-zero and names the file.
- Given a source file under `lib/` that no test imports and that
  has executable lines,
  When the unit tests run with coverage,
  Then the run exits non-zero and names the file.
- Given tests that reach every executable line,
  When the unit tests run with coverage,
  Then the run passes.

### `REQ-HRN-007`. Web end-to-end tests

The system shall run end-to-end tests in a browser against a release
web build of the app, with the browser and driver versions in the tech
stack.

IF the browser or the driver differs from its pin, THEN the run shall
fail and name it.

- Given the release web build is served,
  When the shell test opens the site,
  Then it finds the text "Mr. White" as the title.
- Given a browser version that differs from its pin,
  When the end-to-end run starts,
  Then it exits non-zero and names the browser.
- Given a driver version that differs from its pin,
  When the end-to-end run starts,
  Then it exits non-zero and names the driver.

### `REQ-HRN-008`. Traceability of tests

The system shall provide a traceability check that implements the
rules in [traceability](../../_shared/traceability.md).

A test is a test case in any file that a test runner in the tech stack
loads. A test references a requirement ID when its name carries
`[REQ-...]`. An ID is checked against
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
- Given a test with no `[REQ-...]` in its name,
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

A diff touches a feature when the `SDD/specs/<feature>/` directory of
that feature is in the diff. The system shall not fail the check
because the spec directory of a feature that the diff does not touch
is absent from the diff.

IF the diff changes an implementation file, THEN the system shall check
every `Delivered` feature, and every feature that is not `Delivered`
whose `SDD/specs/<feature>/` directory is in the diff.

IF the diff changes an implementation file and exactly one feature is
not `Delivered`, THEN the system shall check that feature even when
its spec directory is not in the diff.

IF the diff changes no implementation file, THEN the system shall
check only the `Delivered` features, and a missing test for one of
them shall fail the check. A missing test for a feature that is not
`Delivered` shall not fail that diff.

- Given a diff that changes a file under `lib/`, one feature that is
  `Approved`, and no spec directory,
  When the check runs,
  Then it checks that feature.
- Given a diff that changes a file under `lib/`, two features that are
  not `Delivered`, and the spec directory of only one of them,
  When the check runs,
  Then it checks that one feature, and it does not fail for the other.
- Given a diff that changes only `LICENSE` and Markdown files,
  When the check runs,
  Then it treats the diff as having no implementation change.
- Given a diff that changes only a PRD under `SDD/` and a feature that
  is `Draft`,
  When the check runs,
  Then a missing test does not fail the run.
- Given a diff that changes only a PRD under `SDD/` and a `Delivered`
  feature with a live requirement that has no test,
  When the check runs,
  Then it fails and names the requirement.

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
- Given a status file with no PRD,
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

### `REQ-HRN-012`. API docs from public APIs

The system shall generate API documentation from the public
declarations under `lib/` with the generator in the tech stack.

IF the generator reports a warning, THEN the generation shall fail.

- Given a public function with a doc comment summary,
  When docs generation runs,
  Then it passes and the function is in the output.
- Given a public function whose doc comment links to a name that does
  not exist,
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

### `REQ-HRN-014`. Deterministic web build

The system shall produce a web build that does not change between
builds of the same commit, and shall provide a determinism check.

IF two clean web builds of the same commit, built in directories at
different paths on the same operating system with the same toolchain,
differ in the set of files or in any byte, THEN the determinism check
shall fail and name the differing files.

A relaxation of this requirement needs an ADR that names the tool that
forces it, and the owner's approval.

- Given one commit,
  When the web build runs twice, once in each of two clean directories
  at different paths,
  Then the hashes of every output file match.
- Given two web builds that differ in one file, or in the set of
  files,
  When the determinism check compares them,
  Then it exits non-zero and names that file.

### `REQ-HRN-015`. Deploy `main` to the web host

WHEN a pull request merges into `main`, the system shall deploy the
web build of `main` to the host in the tech stack, through the
owner's connection on that host.

The system shall not deploy from CI and shall not hold a host secret
in CI.

The repository shall contain the build command that the host runs. The
command shall install the SDK at the version in the tech stack and
build the web app.

- Given a merge into `main`,
  When the host's build finishes,
  Then the production website shows the shell title.
- Given the build command file in the repository,
  When the host-build test reads it,
  Then it exists and names the SDK version that the tech stack names.
- Given the workflow files in the repository,
  When the no-secret test scans them,
  Then none has a step that deploys, and none references a secret
  other than the built-in GitHub token.

### `REQ-HRN-016`. Native builds on demand

WHEN the owner runs the native build command for a target, the system
shall produce a build of the shell app with the build commands in the
tech stack. The repository README shall document the command. For
Android, the build is a package that installs on an Android device or
emulator. For iOS, the build is one that installs on a registered iOS
device or on the iOS simulator.

The system shall not hold a signing credential in CI and shall not
run a native build in CI.

The build command shall check the credentials first. IF a credential
the build needs is missing, THEN the build command shall fail and name
the credential.

- Given the owner's store accounts and credentials (the Google Play,
  Apple Developer, and Mac steps below),
  When the owner runs the Android build command,
  Then an Android package results and opens to the shell title.
- Given the same,
  When the owner runs the iOS build command,
  Then an iOS build results and opens to the shell title.
- Given no credentials,
  When a native build command runs,
  Then it exits non-zero and names the missing credential.
- Given the workflow files in the repository,
  When the no-secret test scans them,
  Then none runs a native build command and none references a secret
  other than the built-in GitHub token.

### `REQ-HRN-017`. Local commands

The system shall provide one command for each of lint, the static
analysis, the format check, the comment check, the unit tests, the
end-to-end tests, the
traceability check, docs generation, the web build, the install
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

- `REQ-HRN-001`, third scenario: needs the store accounts and
  credentials.
- `REQ-HRN-013`, first and third scenarios: need GitHub Actions
  enabled.
- `REQ-HRN-015`, first scenario: needs the host.
- `REQ-HRN-016`, first and second scenarios: need the store accounts
  and credentials.

The status Validation table records each as `unavailable` until then.
Every other scenario in this PRD has an automated test.

## Out of scope

- Android and iOS end-to-end tests. The owner defers them until the
  UI is confirmed.
- Native builds in CI.
- Analytics, crash reporting, accounts, and online play.
- Translations. The app is English only.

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
5. Hosting and deploy. Create the project on the host in the tech
   stack, point the subdomain of `uyil.org` at it, connect this
   repository, set its build command to the one in the repository, and
   set it to deploy `main`.
6. Google Play Console account. Create and hold it. Hold the Android
   signing credentials.
7. Apple Developer Program account. Create and hold it. Hold the iOS
   signing credentials.
8. A Mac with Xcode for iOS builds, and the machine that runs Android
   builds, set up as the tech stack says.
9. Secrets. Create and store any secret the host needs. CI holds none,
   and the agent never holds one.
10. Review and merge every pull request.

## Decisions

Recorded on 2026-11-29. They answer the open questions of the first
draft of this PRD. The owner's words are quoted in the status file,
section Inputs. These are decisions, not approvals. The PRD is not
approved.

| Topic | Decision |
| --- | --- |
| Stack | Flutter (Dart), one codebase for web, Android, and iOS. [tech stack](../../project/tech-stack.md) holds the pins and is still a proposal. |
| Language version | Moot. The earlier language-version question no longer applies. |
| Host and domain | The host named in the tech stack, on a subdomain of `uyil.org`. The subdomain is not final. The proposal is `mrwhite.uyil.org`. |
| Coverage | The proposed threshold in the tech stack is accepted. |
| Native end-to-end tests | Deferred until the UI is confirmed. |
| Native builds | Android and iOS binaries only on demand, when the owner wants to try the apps or release. CI runs analysis and tests on every pull request. |
| Determinism | Keep `REQ-HRN-014` strict. Relax it only if a tool forces it. It applies to the Flutter web build. |
| Constitution | Keep the three added principles, worded for Flutter and Dart. |
| Identifiers | Display name "Mr. White". Android application identifier and iOS bundle identifier are both `org.uyil.mrwhite`. Minimum versions are those the pinned Flutter version supports, as [tech stack](../../project/tech-stack.md) states them. |
| Language | English only. |
| License | MIT. The `LICENSE` file is added in the pull request that carries this change. |
| Implementation file | Markdown files and `LICENSE` are not implementation files for the traceability check. |
| Spec directories | Loosened. A change includes only the spec directory of each feature it touches. |

## Open questions

Each has a recommendation. The owner decides. Answers are logged in
the status file under Inputs.

1. **Subdomain.** The owner left the exact name open and proposed
   `mrwhite.uyil.org`. Recommendation: confirm that name.
2. **Deploy path.** The host does not include the SDK. Option A: the
   host's connection to this repository runs the build command in the
   repository, which installs the pinned SDK, so CI holds no host
   secret. Option B: CI builds and uploads with an API token that you
   store as a secret, which breaks the rule that CI holds no host
   secret. Recommendation: option A.
3. **Tooling runtime.** The commit hook and Markdown lint need a
   second runtime beside the app's, so the repository carries a pinned
   tooling runtime for tooling only. The app does not use it.
   Recommendation: accept. The
   alternative is no pre-commit hook and no Markdown lint, or a
   container for them.
4. **Copyright holder.** The `LICENSE` file names `abindran`, the
   GitHub owner of the repository, as the holder for 2026.
   Recommendation: give the name you want, and the agent will change
   the file.
5. **Spec directory rule.** `REQ-HRN-010` now checks a feature that is
   not `Delivered` only when its spec directory is in the diff, or
   when it is the only such feature. So an implementation change with
   several features in flight and no spec directory checks none of
   them. Recommendation: accept. The alternative is to fail such a
   change.
6. **Stack approval.** Approve the exact pins in
   [tech stack](../../project/tech-stack.md), or ask for changes.
   Recommendation: approve after the Plan gate re-checks the
   versions.
