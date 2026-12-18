---
status: Delivered
---

# Spec: Harness and CI

This file holds shipped behavior only. Follow [workflow](../../_shared/workflow.md).

## Source PRD

[prd](../../prd/001-harness-and-ci/prd.md). Feature `001`. Status
record: [status](status.md).

The copyright line in [LICENSE](../../../LICENSE) is
`Copyright (c) 2026 abindran`. The owner's words "Abindran is fine"
approve that holder. This spec uses `abindran`.

Tools and versions live only in [tech stack](../../project/tech-stack.md).
This spec names a command, a path, or a setting when a test has to
read it. It does not copy the version pins.

This spec is the shipped behavior for feature `001`. API docs run as
`pnpm run docs` per [ADR-0001](../../decisions/ADR-0001-pnpm-run-docs.md).

The front matter `status` of this file is the spec document state.
It is not the feature `status`. Feature `status` lives in the PRD and
in [status](status.md), and those two must match.
[`REQ-HRN-011`](#req-hrn-011-required-files-and-status-agreement)
does not compare this file's front matter with the PRD.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area token is `HRN`.

An ID is listed by this spec when a heading under this Requirements
section begins with ``### `REQ-<AREA>-<NNN>` ``. A mention of an ID
outside such a heading does not list it. The same rule is how a PRD
lists an ID.

Output names a thing when the output contains the identifier this
spec gives for it. That identifier is a requirement ID, a
repository-relative path, a feature directory name, a route path, a
case `name`, a credential name, a key, the word `runtime`, the words
`package manager`, a line number, a function or export name, a
Markdown rule id, a workflow step `name`, or a secret name such as
`secrets.CLOUDFLARE_API_TOKEN`.

### `REQ-HRN-001`. Shell app on three targets

The system shall provide a shell app with one screen that shows the
text "Mr. White" as its on-screen title and no game content, built
from one codebase for the web, Android, and iOS targets. The app
display name and the web page title shall be "Mr. White".

Game content is a role name other than the app title, a word pair, a
vote, a score, or a game rule. The on-screen title "Mr. White" is not
game content. The shell screen shall not show game content.

The on-screen title is the accessible name of the only heading on the
shell screen.

The Android application identifier and the iOS bundle identifier shall
both be `org.uyil.mrwhite`. The minimum Android version shall be API
level 24, and the minimum iOS version shall be 16.4. Those are the
minimums named in the tech stack. The system shall not set a lower
minimum.

`app.config.ts` shall set `name` to `Mr. White`, `android.package` and
`ios.bundleIdentifier` to `org.uyil.mrwhite`, the Android minimum to
API level 24, and the iOS minimum to 16.4. The web document title
shall equal `name`.

The repository shall contain `src/app/index.tsx` as the only route
file, and `src/app/_layout.tsx` as the root layout. The layout is not
a route. The route list is defined in
[`REQ-HRN-018`](#req-hrn-018-indexable-website).

- Given a clean checkout with dependencies installed,
  When the web export runs,
  Then opening the result shows the text "Mr. White" as the on-screen
  title, and the screen does not show game content.
- Given the project's Android and iOS configuration files,
  When the configuration test reads `app.config.ts`,
  Then both identifiers equal `org.uyil.mrwhite`, the display name and
  the web page title equal "Mr. White", and the minimum Android and iOS
  versions equal API level 24 and 16.4.
- Given the same checkout and the owner's credentials,
  When the Android build and the iOS build run
  ([`REQ-HRN-016`](#req-hrn-016-native-builds-on-demand)),
  Then each build opens to the same on-screen title.

### `REQ-HRN-002`. Deterministic installs

The system shall pin the runtime, the package manager, and every
direct dependency to the exact version in the tech stack, shall commit
a lockfile that fixes every other dependency, and shall provide an
install check.

The runtime pin shall be the same exact version in `.node-version` and
in `package.json` `engines.node`. The package manager pin shall be
`package.json` `packageManager`.

An exact version matches `^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.]+)?$`.
A version that contains `^`, `~`, `*`, `x`, `latest`, `>`, `<`, or
`workspace:` is not exact.

The install check is `pnpm install:check`. It shall read the pins and
the running runtime and package manager. It shall read every entry in
each of `dependencies`, `devDependencies`, `optionalDependencies`, and
`peerDependencies` that is present.

The frozen install is `pnpm install --frozen-lockfile`.

IF the lockfile and the manifest disagree, THEN the frozen install
shall fail and leave `node_modules` unchanged.

IF a manifest entry is not an exact version, THEN the install check
shall fail and name the entry.

IF the running runtime differs from its pin, or the two runtime pin
fields differ, THEN the install check shall fail and name the runtime.

IF the running package manager differs from its pin, THEN the install
check shall fail and name the package manager.

- Given a dependency range edited in the manifest and no lockfile
  update,
  When the frozen install runs,
  Then it exits non-zero and leaves `node_modules` unchanged.
- Given a manifest entry that uses `^` or `~`,
  When the install check runs,
  Then it exits non-zero and names the entry.
- Given a runtime version that differs from its pin,
  When the install check runs,
  Then it exits non-zero and names the runtime.
- Given a package manager version that differs from its pin,
  When the install check runs,
  Then it exits non-zero and names the package manager.
- Given `.node-version` and `engines.node` set to two different
  versions,
  When the install check runs,
  Then it exits non-zero and names the runtime.

### `REQ-HRN-003`. Strict type checking

The system shall type-check every `.ts` and `.tsx` file in the working
tree with the strict settings in the tech stack. The type check
command is `pnpm typecheck`, and it shall run `tsc --noEmit`.

The type check shall exclude only paths under `node_modules/`,
`dist/`, `coverage/`, `docs/api/`, and `playwright-report/`. A `.ts`
or `.tsx` file outside those directories shall be part of the
TypeScript project.

The project shall turn on every compiler option the tech stack
Language section requires, including `noUncheckedIndexedAccess`.

IF the type check reports any error, THEN the check shall fail and
name the file.

IF a `.ts` or `.tsx` file outside the excluded directories is not part
of the project, THEN the type check shall fail and name the file.

- Given a source file with a type error,
  When the type check runs,
  Then it exits non-zero and names the file.
- Given a source file that reads an indexed value as defined without
  a check,
  When the type check runs,
  Then it exits non-zero and names the file.
- Given a `.ts` file at the repository root, outside `src/`, `tests/`,
  `automation/`, and `scripts/`, with a type error,
  When the type check runs,
  Then it exits non-zero and names the file.

### `REQ-HRN-004`. Lint and format with zero warnings

The system shall lint the source, the tests, the automation, the
scripts, and the Markdown with the linters in the tech stack, and
shall check format with the formatter in the tech stack.

`pnpm lint` shall run the TypeScript linter and the Markdown linter.
`pnpm format:check` shall run the formatter in check mode. IF either
command reports a warning or an error, THEN that command shall fail.

The TypeScript linter shall cover every `.ts` and `.tsx` file under
`src/`, `tests/`, `automation/`, and `scripts/`, and the root config
files `app.config.ts`, `eslint.config.ts`, and `jest.config.ts`, at
the same strictness. The Markdown linter shall cover every `.md` file
except paths under `node_modules/`, `dist/`, `coverage/`, `docs/api/`,
and `playwright-report/`.

IF a linted TypeScript file uses the `any` type, THEN lint shall fail
and name the line. This includes tests, automation, and scripts.

IF a linted TypeScript file holds a comment other than a TSDoc comment
on an export, including a comment that disables a lint rule, THEN lint
shall fail and name the line. A TSDoc comment is a block comment that
starts with `/**`. It documents an export only when whitespace alone
separates it from an `export` declaration. A `//` comment, a `/*`
comment, a JSX comment, and a TSDoc comment that does not document an
export shall fail.

The comment ban shall not apply to `.md`, `.yaml`, `.yml`, `.json`,
`LICENSE`, or files under `public/`.

IF an exported function or component lacks a TSDoc summary, a `@param`
tag for each parameter, or a `@returns` tag, THEN lint shall fail and
name the function. A function with no parameters shall have no
`@param` tag. A function whose return type is `void` or `Promise<void>`
shall still have a `@returns` tag. Each `@param` tag shall name one
parameter and shall have a description. The `@returns` tag shall have
a description.

IF an exported type alias, interface, enum, or class lacks a TSDoc
summary, THEN lint shall fail and name the export. Those exports shall
not require `@param` or `@returns`. A method of a class is not an
export. TSDoc on a method shall fail the comment ban.

An exported value that is not a function and not a type may omit
TSDoc. IF it has TSDoc, that TSDoc is allowed.

These files may default-export, and only these: files under `src/app/`
that Expo Router requires to default-export, `app.config.ts`,
`eslint.config.ts`, `jest.config.ts`, and
`automation/playwright.config.ts`. Any other default export shall fail
lint.

The Markdown linter shall enable every rule. It may turn a rule off
only when `.markdownlint-cli2.yaml` and
`markdownlint-exceptions.md` both record that rule. Each row of
`markdownlint-exceptions.md` shall name one rule id and one conflict,
and the conflict shall be `Prettier` or `Markdown tables`. A disabled
rule with no such row shall fail the configuration test.

The linter configuration shall set `linterOptions.noInlineConfig` to
true. IF that option is not true, THEN the configuration test shall
fail.

- Given a source file with a warning-level lint finding,
  When lint runs,
  Then it exits non-zero.
- Given a source file that uses `any`,
  When lint runs,
  Then it exits non-zero and names the line.
- Given a test file that uses `any`,
  When lint runs,
  Then it exits non-zero and names the line.
- Given a source file with an inline comment,
  When lint runs,
  Then it exits non-zero and names the line.
- Given a source file with a comment that disables a lint rule,
  When lint runs,
  Then it exits non-zero and names the line.
- Given a TSDoc comment on a function that is not exported,
  When lint runs,
  Then it exits non-zero and names the line.
- Given an exported function with no TSDoc,
  When lint runs,
  Then it exits non-zero and names the function.
- Given an exported function with a summary, a `@param` tag for each
  parameter, and no `@returns` tag,
  When lint runs,
  Then it exits non-zero and names the function.
- Given an exported function with two parameters and one `@param` tag,
  When lint runs,
  Then it exits non-zero and names the function.
- Given an exported type alias with a TSDoc summary and no `@param`
  tag,
  When lint runs,
  Then lint reports no `@param` finding for that alias.
- Given an exported function with a complete TSDoc comment,
  When lint runs,
  Then it reports no comment finding.
- Given `src/app/index.tsx` with a default export and TSDoc on that
  export,
  When lint runs,
  Then it does not report a default-export finding.
- Given a YAML case file that contains a `#` comment,
  When lint runs,
  Then the comment ban does not report that file.
- Given a file that the formatter would change,
  When the format check runs,
  Then it exits non-zero.
- Given a Markdown file that breaks a Markdown lint rule,
  When lint runs,
  Then it exits non-zero and names the file.
- Given a Markdown rule turned off in the Markdown config with no row
  in `markdownlint-exceptions.md`,
  When the configuration test runs,
  Then it exits non-zero and names the rule.

### `REQ-HRN-005`. Pre-commit hook

WHEN a commit is made, the system shall run lint and the format check
on the staged files through the hook in the tech stack.

The hook configuration shall be `lefthook.yml` at the repository root.
`package.json` `prepare` shall run the hook tool's install command.
WHEN `pnpm install` exits zero, `.git/hooks/pre-commit` shall exist and
shall invoke that hook.

On a commit, the hook shall run `pnpm lint` limited to the staged
`.ts`, `.tsx`, and `.md` files, and `pnpm format:check` limited to the
staged files the formatter formats. The hook shall not run the type
check, the tests, the web export, or the traceability check.

IF either check fails, THEN the system shall reject the commit and
show the error.

`git commit --no-verify` and `LEFTHOOK=0` skip the hook. The README
shall say that both skip the hook, and that CI still runs lint and the
format check. The hook shall not add a skip flag of its own.

- Given a clean checkout,
  When `pnpm install` finishes,
  Then `.git/hooks/pre-commit` exists and invokes the hook.
- Given a staged file with a lint error,
  When `git commit` runs,
  Then the commit is rejected and the error is shown.
- Given a staged TypeScript file and a passing lint and format check,
  When the hook runs,
  Then it runs lint and the format check and does not run the type
  check.
- Given a clean staged file,
  When `git commit` runs,
  Then the commit succeeds.
- Given a staged file with a lint error,
  When `git commit --no-verify` runs,
  Then the commit is created, and `pnpm lint` still exits non-zero on
  that file.

### `REQ-HRN-006`. Unit tests with enforced coverage

The system shall run unit tests, component tests, and any property
tests, and shall enforce the coverage threshold in the tech stack over
each file under `src/`. The command is `pnpm test`.

The threshold is 100% of lines, branches, functions, and statements,
measured per file, not as a repository total. The `tests/` and
`automation/` folders are not coverage targets. Unit, property, and
golden tests live in `tests/`. The runner shall load
`tests/**/*.test.ts` and `tests/**/*.test.tsx`.

A file under `src/` with no executable statements is not a coverage
gap. A file under `src/` with executable statements that no test
imports is a gap.

`coverage/` shall be listed in `.gitignore`.

This feature adds no property test. `fast-check`, the property-test
library in the tech stack, shall be a direct dependency at its exact
version. A configuration test shall fail if `fast-check` is absent
from `package.json`. A file under `tests/` shall be able to import
`fast-check` without a type error or a lint error.

IF coverage of a file is below the threshold, THEN the test run shall
fail and name the file.

- Given a source file whose coverage is below the threshold,
  When the unit tests run with coverage,
  Then the run exits non-zero and names the file.
- Given a source file under `src/` that no test imports and that
  has executable statements,
  When the unit tests run with coverage,
  Then the run exits non-zero and names the file.
- Given a file under `src/` that has no executable statements,
  When the unit tests run with coverage,
  Then the coverage check does not count it.
- Given tests that reach every line, branch, function, and statement,
  When the unit tests run with coverage,
  Then the run passes.
- Given a file under `tests/` or `automation/` that no test reaches,
  When the unit tests run with coverage,
  Then the coverage check does not count it.
- Given `package.json` with `fast-check` removed,
  When the configuration test runs,
  Then it exits non-zero and names `fast-check`.

### `REQ-HRN-007`. Web end-to-end tests

The system shall run end-to-end tests in Chromium only, against the
static web export. The command is `pnpm test:e2e`.

All Playwright automation shall live in the top-level `automation/`
folder, in only these places:

- `automation/cases/`: YAML cases.
- `automation/pages/`: page objects.
- `automation/components/`: component objects shared by pages. This
  feature has no component object. The directory shall exist and shall
  contain `automation/components/.gitkeep`.
- `automation/schema/`: the strict case schema.
- `automation/registry/`: explicit maps from step names and check
  names to page-object methods.
- `automation/runner/`: reads the cases and registers one Playwright
  test for each case.
- `automation/fixtures/`: Playwright fixtures.
- `automation/playwright.config.ts`: the Playwright config.

The end-to-end run shall load cases only from `automation/cases/` and
shall not load a test file from any other directory.

The system shall run one test for each case file in
`automation/cases/`. The Playwright config shall define one project,
named `chromium`, using Chromium, and no other browser.

The system shall keep the screenshot and the trace of a failed test,
and shall write an HTML report and no other report. The report folder
is `playwright-report/`. The reporter list shall be the HTML reporter
only. Screenshots shall be kept only on failure. Traces shall be kept
only on failure. `playwright-report/` shall be listed in `.gitignore`.

Locators shall use accessible roles and names first, and a test ID only
when no role and name fits. The shell heading locator shall use the
heading role and the name "Mr. White".

The run shall serve `dist/` with the serve command in the tech stack.

IF `dist/index.html` does not exist, THEN the run shall fail before it
starts a browser, and the output shall contain
`missing export: dist/index.html`.

- Given the web export is served,
  When the shell case runs,
  Then it finds the text "Mr. White" as the on-screen title.
- Given no web export exists,
  When the end-to-end run starts,
  Then it exits non-zero and the output contains
  `missing export: dist/index.html`.
- Given three case files in `automation/cases/`,
  When the end-to-end run lists its tests,
  Then it lists three tests, one for each case.
- Given a case file outside `automation/cases/`,
  When the end-to-end run lists its tests,
  Then it does not load that file.
- Given a failing case,
  When the run ends,
  Then `playwright-report/` holds an HTML report, a screenshot, and a
  trace for that case, and the reporter list has no other report
  format.

### `REQ-HRN-008`. Traceability of tests

The system shall provide a traceability check that implements the
rules in [traceability](../../_shared/traceability.md) and the rules
in this requirement,
[`REQ-HRN-009`](#req-hrn-009-live-source-of-requirement-ids),
[`REQ-HRN-010`](#req-hrn-010-features-a-run-checks), and
[`REQ-HRN-011`](#req-hrn-011-required-files-and-status-agreement).
The command is `pnpm traceability`.

A unit test is a `test` or `it` case in a file under `tests/` that the
unit test runner loads. A case file in `automation/cases/` is a test.
The Playwright test the runner registers for that case is the same
test, not a second test. The check shall count the case file once.

A unit test references a requirement ID only when its name contains
`[REQ-AREA-NNN]`, brackets included, and the ID matches
`REQ-[A-Z]+-[0-9]{3}`. A name that contains the ID without those
brackets does not reference it. A test also references a requirement
ID when it carries the tag `@REQ-AREA-NNN` with that same ID form.
The `id` of a case is the ID without brackets. The runner shall put
`[<id>]` in the Playwright test name and shall add the tag `@<id>`.

An ID is checked against the live sources of every feature, whether or
not that feature is checked in the run. The missing-test rule below
applies only to features the run checks, as
[`REQ-HRN-010`](#req-hrn-010-features-a-run-checks) defines. The rules
for a test with no ID, and for an ID that no live source lists, apply
on every run.

IF a live requirement of a checked feature has no test tagged with its
ID, THEN the system shall fail the check and name the ID.

IF a test references no requirement ID, THEN the system shall fail the
check and name the test.

IF a test references an ID that no live source lists, THEN the system
shall fail the check and name the test and the ID.

[traceability](../../_shared/traceability.md) names `pnpm traceability`
as the CI check for these rules.

- Given a live requirement with no tagged test,
  When the check runs on a diff that changes an implementation file
  (defined in [`REQ-HRN-010`](#req-hrn-010-features-a-run-checks)),
  Then it fails and names the requirement.
- Given a test with no `[REQ-...]` in its name and no `@REQ-...` tag,
  When the check runs,
  Then it fails and names the test.
- Given a test tagged with a retired ID,
  When the check runs,
  Then it fails and names the test and the ID.
- Given a unit test whose name contains `REQ-HRN-001` and does not
  contain `[REQ-HRN-001]`,
  When the check runs,
  Then it treats that test as referencing no requirement ID and names
  the test.

### `REQ-HRN-009`. Live source of requirement IDs

The system shall read every feature PRD under `SDD/prd/` in the
traceability check. It shall parse front matter with the YAML library
in the tech stack.

WHILE a feature `status` is not `Delivered`, the system shall take the
requirement IDs of that feature from its PRD.

WHILE a feature `status` is `Delivered`, the system shall take them
from its spec.

An ID is live when the live source lists it, and retired when it does
not. A heading lists an ID only when it is under that document's
Requirements section and begins with
``### `REQ-<AREA>-<NNN>` ``. A superseded spec is not a live source.
WHEN a later feature is `Delivered` and its PRD `supersedes` list
contains another feature's PRD path, the system shall drop that other
spec from the live set. Paths are repository-relative and use `/`.
A test for an ID that only the dropped spec lists therefore fails the
check, so the superseding spec has to list every unchanged ID it
keeps.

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

WHEN the traceability check starts, the system shall resolve the base
ref. IF `origin/main` exists, the base ref shall be `origin/main`.
IF `origin/main` does not exist AND `main` exists, the base ref shall
be `main`. IF neither exists, the check shall fail and name `main`.

The merge base shall be `git merge-base HEAD <base ref>`. IF that
command fails, the check shall fail and name `main`. The diff shall be
`git diff --name-only --no-renames <merge-base> HEAD`. The check shall
not fetch. CI shall fetch the full history of `main` before the check,
as [`REQ-HRN-013`](#req-hrn-013-ci-on-every-pull-request) requires, so
`origin/main` exists there.

WHEN local `main` is absent and `origin/main` is present, the check
shall use `origin/main` and shall not fail because local `main` is
absent.

A changed path is not an implementation file when it equals `LICENSE`,
or it ends with `.md`, or it starts with `SDD/`. Every other changed
path is an implementation file. The comparison is case-sensitive.

A diff touches a feature when a changed path equals
`SDD/specs/<feature>` or starts with `SDD/specs/<feature>/`. The
system shall not fail the check because the spec directory of a
feature that the diff does not touch is absent from the diff.

WHEN the diff changes an implementation file, the system shall check
every feature whose `status` is `Delivered`, and every feature whose
`status` is not `Delivered` and whose spec directory the diff touches.
A `Delivered` feature stays in that set even when the diff also
touches a feature that is not `Delivered`.

IF the diff changes an implementation file, at least one feature is
not `Delivered`, and the diff touches none of the features that are
not `Delivered`, THEN the system shall fail the check and name each
feature that is not `Delivered`.

IF the diff changes no implementation file, THEN the system shall
check only the `Delivered` features for missing tests. A missing test
for one of them shall fail the check. A missing test for a feature
that is not `Delivered` shall not fail that diff.

- Given a diff that changes a file under `src/`, one feature that is
  `Approved`, and its spec directory,
  When the check runs,
  Then it checks that feature.
- Given a diff that changes a file under `src/`, one feature that is
  `Approved`, and no spec directory,
  When the check runs,
  Then it fails and names that feature.
- Given a diff that changes a file under `src/`, two features that are
  not `Delivered`, and the spec directory of only one of them,
  When the check runs,
  Then it checks that one feature, and it does not fail for the other.
- Given a diff that changes a file under `src/`, one `Delivered`
  feature, two features that are not `Delivered`, and the spec
  directory of only one of those two,
  When the check runs,
  Then it checks the `Delivered` feature and the touched feature, and
  it does not fail for the untouched feature.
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
- Given a repository with no local `main` and no `origin/main`,
  When the check runs,
  Then it fails and names `main`.
- Given a repository with no local `main` and with `origin/main`,
  When the check runs,
  Then it uses `origin/main` as the base ref and does not fail because
  local `main` is absent.

### `REQ-HRN-011`. Required files and status agreement

IF `SDD/_shared/traceability.md`, `SDD/AI_ROOT.md`, or
`SDD/project/tech-stack.md` is missing, THEN the system shall fail the
check and name the file.

IF a feature PRD has no `SDD/specs/<feature>/status.md`, or a
`status.md` has no PRD, THEN the system shall fail the check and name
the feature. The feature name is the directory name under `SDD/prd/`
or `SDD/specs/`.

IF the `status` in a feature status file differs from the `status` of
its PRD, THEN the system shall fail the check and name the feature.
The feature status file is `SDD/specs/<feature>/status.md` only. The
front matter of `spec.md` is not the feature `status`, and a difference
between `spec.md` and the PRD shall not fail the check.

The status-value rule applies only to `SDD/prd/<feature>/prd.md` and
`SDD/specs/<feature>/status.md`. It does not apply to `spec.md`,
`SDD/AI_ROOT.md`, `SDD/project/tech-stack.md`, or any other file.
IF the `status` of a PRD or a feature status file is not `Draft`,
`Ready`, `Approved`, or `Delivered`, or that file's front matter has
no `status` key, THEN the system shall fail the check and name the
file.

IF a feature `status` is `Delivered` and its spec is missing, THEN the
system shall fail the check and name the feature. WHILE a feature
`status` is not `Delivered`, a missing spec shall not fail the check.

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
- Given a PRD with `status: Approved`, a status file with
  `status: Approved`, and a spec file with `status: Ready`,
  When the check runs,
  Then it does not fail because of the spec file front matter.
- Given a `Delivered` feature with no `spec.md`,
  When the check runs,
  Then it fails and names the feature.
- Given no ADR files and no `SDD/decisions/` directory,
  When the check runs,
  Then it does not fail for that reason.
- Given `SDD/AI_ROOT.md` and `SDD/project/tech-stack.md` with no
  `status` key,
  When the check runs,
  Then it does not fail for those files.

### `REQ-HRN-012`. API docs from exports

The system shall generate API documentation from the exported symbols
under `src/` with the generator in the tech stack. The command is
`pnpm run docs`. The output directory shall be `docs/api/`, and that
directory shall be listed in `.gitignore`. The system shall not commit
generated docs.

IF the generator reports a warning, or exits non-zero, THEN the
command shall fail.

- Given an exported function with a TSDoc summary,
  When docs generation runs,
  Then it passes and the function is in the output.
- Given an exported function whose signature uses a type that is not
  exported,
  When docs generation runs and the generator warns,
  Then it exits non-zero.

### `REQ-HRN-013`. CI on every pull request

WHEN a pull request is opened, synchronized, or reopened, the system
shall run the workflow `.github/workflows/ci.yml`. GitHub Actions is
the CI service that runs that workflow. The built-in GitHub token is
`secrets.GITHUB_TOKEN`, also available as `github.token`.

The workflow shall run on one runner image. It shall check out the
repository with `fetch-depth: 0` so the merge base in
[`REQ-HRN-010`](#req-hrn-010-features-a-run-checks) can be computed.

The workflow shall use only these actions, each pinned to a full
40-character lowercase hex SHA, and no tag or branch: the checkout,
Node setup, and pnpm setup actions named in the tech stack. Every step
shall have a non-empty `name`.

The workflow shall run these commands as step `run` values, and no
other check commands:

- `pnpm install --frozen-lockfile`
- `pnpm install:check`
- `pnpm lint`
- `pnpm format:check`
- `pnpm typecheck`
- `pnpm test`
- `pnpm export:web`
- `pnpm determinism`
- `pnpm test:e2e`
- `pnpm test:seo`
- `pnpm traceability`
- `pnpm run docs`

Before `pnpm test:e2e`, the workflow shall run
`pnpm exec playwright install --with-deps chromium` so Chromium is
present on the runner. That step is not a check command.

`pnpm test` shall include the unit tests of
[`REQ-HRN-019`](#req-hrn-019-yaml-automation-cases). `pnpm test:e2e`
and `pnpm test:seo` shall exercise that requirement's cases.
`pnpm test:seo` sets `SEO_NO_JS=1` so the one `chromium` project runs
with JavaScript disabled and only `@seo` cases. The workflow shall not
run the pre-commit hook, the host build script, or a native build.

A step ignores a failure when the step or its job sets
`continue-on-error` to `true`, or when the step `run` string matches
`\|\|\s*(true|:|exit\s+0)\b` or `;\s*exit\s+0\b`.

A step is a deploy step when its `run` value or its `uses` value
matches, case-insensitively,
`wrangler|cloudflare|eas[\s-]build|eas[\s-]submit|fastlane`.
`pnpm export:web` is not a deploy step.

A secret reference is a match of `secrets\.[A-Za-z0-9_]+` or the
string `github.token`. The only allowed secret references are
`secrets.GITHUB_TOKEN` and `github.token`.

IF any check fails, THEN the workflow shall fail.

IF any step ignores a failure, is a deploy step, references a secret
other than the built-in GitHub token, or uses an action that is not
one of the three pinned actions, THEN the workflow test shall fail and
name the step or the secret.

The merge block on a failed run is the owner-only branch protection
step.

- Given a pull request with a lint error,
  When CI runs,
  Then the workflow fails.
- Given the workflow file,
  When the workflow test parses it,
  Then every required check is a step, and no step ignores a failure.
- Given a step with `continue-on-error: true`,
  When the workflow test parses it,
  Then it fails and names the step.
- Given a step whose `run` is `pnpm lint || true`,
  When the workflow test parses it,
  Then it fails and names the step.
- Given a step whose `run` contains `wrangler`,
  When the workflow test parses it,
  Then it fails and names the step.
- Given a step that references `secrets.CLOUDFLARE_API_TOKEN`,
  When the workflow test parses it,
  Then it fails and names that secret.
- Given a pull request that passes every check,
  When CI runs,
  Then the workflow passes.

### `REQ-HRN-014`. Deterministic web export

The system shall produce a web export that does not change between
builds of the same commit, and shall provide a determinism check.
The export command is `pnpm export:web`. The determinism command is
`pnpm determinism`. `dist/` shall be listed in `.gitignore`.

`pnpm export:web` shall write the static site to `dist/`, including
`dist/index.html`, `dist/sitemap.xml`, and `dist/robots.txt`. IF any
of those files is missing when the command finishes, THEN it shall
fail and name the missing path. The export shall not embed an absolute
path, a timestamp, or a random build id. Metro module ids shall be
stable across absolute project paths
(`scripts/stable-module-id.cjs` via `metro.config.cjs`). After the
static export, `scripts/normalize-export.ts` shall rewrite asset paths
that embed absolute filesystem prefixes so the bytes stay path-stable.

`pnpm determinism` shall build two clean exports of the same commit, in
two directories at different absolute paths, on the same operating
system, with the same toolchain. It shall compare the set of relative
paths under each `dist/` and the SHA-256 bytes of each file.

IF the two exports differ in the set of files or in any byte, THEN the
determinism check shall fail and name each differing relative path.
The export includes `sitemap.xml` and `robots.txt`.

A relaxation of this requirement needs an ADR that names the tool that
forces it, and the owner's approval. This feature does not add that
ADR.

- Given one commit,
  When the export runs twice, once in each of two clean directories at
  different paths,
  Then the hashes of every output file match.
- Given two exports that differ in one file, or in the set of files,
  When the determinism check compares them,
  Then it exits non-zero and names that file.

### `REQ-HRN-015`. Deploy `main` to the web host

WHEN a pull request merges into `main`, the system shall deploy the
web export of `main` to the host in the tech stack, at the domain in
the tech stack, through the owner's connection on that host.

The deploy path is the host's build service. The owner chose that path
on 2026-12-03. The system shall not deploy from CI and shall not hold
a host secret in CI. There is no second deploy path.

The repository shall contain `scripts/host-build.ts`. That file shall
contain the exact text of `.node-version`, the exact `packageManager`
string from `package.json` (including the `pnpm@` prefix), the string
`pnpm install --frozen-lockfile`, and the string `pnpm export:web`.

The runtime pin compared at run time is the exact text of
`.node-version`, with no `v` prefix. The package manager pin compared
at run time is the version after `pnpm@` in `packageManager`. For the
string `pnpm@12.26.0`, that version is `12.26.0`.

WHEN the host runs `node scripts/host-build.ts`, the script shall
check the running runtime against the runtime pin and the running
package manager against the package manager pin before it installs.
IF the runtime does not match, THEN the script shall exit non-zero,
name the runtime, and shall not install or export. IF the package
manager does not match, THEN the script shall exit non-zero, name the
package manager, and shall not install or export. WHEN both match, the
script shall run the frozen install. IF that install exits non-zero,
the script shall return that status and shall not export. WHEN the
install exits zero, the script shall run `pnpm export:web` and return
that command's exit status.

The CI web export step shall run `pnpm export:web`. It shall not run
`scripts/host-build.ts`. The README shall document the host build
command as `node scripts/host-build.ts`.

- Given a merge into `main`,
  When the host's build finishes,
  Then the production website shows the shell title.
- Given `scripts/host-build.ts` and the CI workflow,
  When the host-build test reads them,
  Then the script names the pinned runtime and package manager
  versions, both files contain `pnpm export:web`, and the workflow
  does not run `scripts/host-build.ts`.
- Given a running runtime that differs from `.node-version`,
  When `node scripts/host-build.ts` runs,
  Then it exits non-zero, names the runtime, and does not install or
  export.
- Given the workflow files in the repository,
  When the no-secret test scans them,
  Then none has a deploy step, as
  [`REQ-HRN-013`](#req-hrn-013-ci-on-every-pull-request) defines it,
  and none references a secret other than the built-in GitHub token.

### `REQ-HRN-016`. Native builds on demand

WHEN the owner runs the native build command for a target, the system
shall produce a build of the shell app with the build tool in the tech
stack. The commands are `pnpm build:android` and `pnpm build:ios`.
The repository README shall document them.

`pnpm build:android` shall produce an APK that installs on an Android
device or emulator. `pnpm build:ios` shall produce a simulator build.
`pnpm build:ios -- --device` shall produce a build that installs on a
registered iOS device.

The system shall not hold a signing credential in CI and shall not
run a native build in CI. A workflow step runs a native build when its
`run` value contains `pnpm build:android`, `pnpm build:ios`, or
`eas build`.

The build command shall check the credentials it needs before it
starts a build. IF one is missing, THEN the command shall exit
non-zero and the output shall contain `missing credential: <name>`,
naming the first missing credential. It shall not start the build.

`pnpm build:android` shall check, in order, `Expo account`, then
`Android keystore`. The keystore is the signing credential for
`org.uyil.mrwhite`. The command shall not check a Google Play
credential. Store submission is out of scope.

`pnpm build:ios` shall check `Expo account` only.
`pnpm build:ios -- --device` shall check, in order, `Expo account`,
then `Apple Developer certificate`, then `iOS provisioning profile`
for `org.uyil.mrwhite`.

`Expo account` is missing when the build tool's account query does not
return an account. `Android keystore` is missing when the build tool
reports no keystore for `org.uyil.mrwhite`. `Apple Developer
certificate` is missing when the build tool reports no Apple
certificate. `iOS provisioning profile` is missing when the build tool
reports no profile for `org.uyil.mrwhite`.

The repository shall not contain these credentials.

- Given the owner's store accounts and credentials (the Google Play,
  Apple Developer, and build tool account steps in the PRD),
  When the owner runs `pnpm build:android`,
  Then an Android package results and opens to the shell title.
- Given the same,
  When the owner runs `pnpm build:ios`,
  Then an iOS build results and opens to the shell title.
- Given no credentials,
  When a native build command runs,
  Then it exits non-zero and names the missing credential.
- Given no Expo account,
  When `pnpm build:android` or `pnpm build:ios` runs,
  Then it exits non-zero and the output contains
  `missing credential: Expo account`.
- Given an Expo account and no Android keystore,
  When `pnpm build:android` runs,
  Then it exits non-zero and the output contains
  `missing credential: Android keystore`.
- Given an Expo account and no Apple Developer certificate,
  When `pnpm build:ios -- --device` runs,
  Then it exits non-zero and the output contains
  `missing credential: Apple Developer certificate`.
- Given the workflow files in the repository,
  When the no-secret test scans them,
  Then none runs a native build command and none references a secret
  other than the built-in GitHub token.

### `REQ-HRN-017`. Local commands

The system shall provide the commands in this table, and the README
shall document each row. CI shall run the same check commands, as
[`REQ-HRN-013`](#req-hrn-013-ci-on-every-pull-request) lists them.

| Check                               | Command                          |
| ----------------------------------- | -------------------------------- |
| Frozen install                      | `pnpm install --frozen-lockfile` |
| Install check                       | `pnpm install:check`             |
| Lint                                | `pnpm lint`                      |
| Format check                        | `pnpm format:check`              |
| Type check                          | `pnpm typecheck`                 |
| Unit, component, and property tests | `pnpm test`                      |
| End-to-end tests                    | `pnpm test:e2e`                  |
| SEO check                           | `pnpm test:seo`                  |
| Traceability check                  | `pnpm traceability`              |
| Docs generation                     | `pnpm run docs`                  |
| Web export                          | `pnpm export:web`                |
| Determinism check                   | `pnpm determinism`               |
| All checks                          | `pnpm check`                     |

`pnpm check` shall run, in this order: `pnpm install:check`,
`pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`,
`pnpm export:web`, `pnpm determinism`, `pnpm test:e2e`,
`pnpm test:seo`, `pnpm traceability`, and `pnpm run docs`. It shall not
run a native build or the host build script.

IF any check in that list fails, THEN `pnpm check` shall exit non-zero
and shall not run the later commands.

- Given a clean checkout,
  When `pnpm check` runs,
  Then it runs every check in the order above and exits zero when
  every check passes.
- Given a lint error,
  When `pnpm check` runs,
  Then it exits non-zero.
- Given the workflow file,
  When the workflow test parses it,
  Then every check step runs a command that the README documents.

### `REQ-HRN-018`. Indexable website

The system shall export every website route as its own HTML file whose
content is present before any script runs. The SEO command is
`pnpm test:seo`. It shall serve `dist/` and run Chromium with
JavaScript disabled.

The route list shall be computed from `src/app/`, not from a
handwritten URL list. A route file is a `.tsx` file under `src/app/`.
After the `.tsx` extension is removed, no remaining path segment may
start with `_` or `+`. A file with such a segment is not a route.

The route path of a route file is computed from its path relative to
`src/app/`, in this order:

1. Remove the `.tsx` extension. `src/app/index.tsx` leaves `index`.
   `src/app/rules/index.tsx` leaves `rules/index`.
   `src/app/(site)/about.tsx` leaves `(site)/about`.
2. Remove every segment wrapped in parentheses. `(site)/about` leaves
   `about`. `(site)/index` leaves `index`.
3. If the remaining path is `index`, or it ends with `/index`, remove
   that `index` suffix. `index` leaves an empty path. `rules/index`
   leaves `rules`.
4. Prefix `/`. An empty path becomes `/`. Any other remaining path
   becomes `/` plus that path.

`src/app/index.tsx` is therefore the route `/`. This feature has that
one route and no other.

The canonical origin is the origin in the tech stack. The canonical
URL of `/` is `https://mrwhite.uyil.org/`. The canonical URL of any
other route is the origin plus the route path, with no trailing slash.

The home route shall set:

- document title `Mr. White`
- meta description `A pass-and-play party game.`
- canonical URL `https://mrwhite.uyil.org/`
- `og:title` `Mr. White`
- `og:description` `A pass-and-play party game.`
- `og:type` `website`
- `og:url` `https://mrwhite.uyil.org/`
- one JSON-LD block whose object is `@context` `https://schema.org`,
  `@type` `WebSite`, `name` `Mr. White`, and `url`
  `https://mrwhite.uyil.org/`

Titles shall be unique across the route list. Each route shall have
those tags, with that route's own canonical URL and `og:url`.

`pnpm export:web` shall write `dist/sitemap.xml` from the route list
after the static export. The sitemap shall use the `urlset` namespace
`http://www.sitemaps.org/schemas/sitemap/0.9`, shall list the canonical
URL of every route once, in route-path order, and shall contain no
`lastmod`, `changefreq`, `priority`, or other entry. It shall not be a
committed handwritten file.

`public/robots.txt` shall be the source of `dist/robots.txt`. It shall
contain `User-agent: *`, `Allow: /`, and
`Sitemap: https://mrwhite.uyil.org/sitemap.xml`, and it shall contain
no `Disallow` line.

`pnpm test:seo` shall run every case whose tags include `seo`, with
JavaScript disabled. Those cases are the SEO tests. The cases live in
`automation/cases/` and use id `REQ-HRN-018`. IF `dist/index.html`
does not exist, THEN `pnpm test:seo` shall fail before it starts a
browser, and the output shall contain `missing export: dist/index.html`.

IF a route lacks any required tag, THEN the SEO check shall fail and
name that route.

IF two or more routes share a title, THEN the SEO check shall fail and
name each of those routes.

IF a route's canonical URL is missing from the sitemap, THEN the SEO
check shall fail and name that route.

IF a sitemap URL is not the canonical URL of a route, THEN the SEO
check shall fail and name that URL.

- Given the served web export and a browser with JavaScript turned
  off,
  When the SEO test opens the home route,
  Then it finds the text "Mr. White", the title, the meta description,
  the canonical URL, and each Open Graph tag.
- Given the exported home route,
  When the SEO test parses its JSON-LD block,
  Then the block is valid JSON with `@context` `https://schema.org`
  and `@type` `WebSite`.
- Given `src/app/index.tsx` and no other route file,
  When the SEO test computes the route list,
  Then the list is `/` only, computed from `src/app/`.
- Given the export,
  When the SEO test reads `sitemap.xml` and the route list,
  Then each route's canonical URL is in the sitemap once, and the
  sitemap has no other entry.
- Given the export,
  When the SEO test reads `robots.txt`,
  Then it allows crawling and names the sitemap URL.
- Given a route with no meta description,
  When the SEO check runs,
  Then it exits non-zero and names the route.
- Given two routes with the same title,
  When the SEO check runs,
  Then it exits non-zero and names both routes.
- Given a sitemap URL that is not a route's canonical URL,
  When the SEO check runs,
  Then it exits non-zero and names that URL.

### `REQ-HRN-019`. YAML automation cases

The system shall describe each end-to-end case as one YAML file in
`automation/cases/`. The schema lives in `automation/schema/`. The
page, step, and check registries live in `automation/registry/`. The
runner lives in `automation/runner/`. Page objects live in
`automation/pages/`. Shared component objects live in
`automation/components/`. Fixtures live in `automation/fixtures/`.
The Playwright config is `automation/playwright.config.ts`.

A case file is one YAML 1.2 document, parsed with the YAML library in
the tech stack, with no custom tags. The file name ends in `.yaml`.

A case has an `id` that matches `^REQ-[A-Z]+-[0-9]{3}$`, a `name`, a
`page`, optional `extends`, `steps`, `checks`, and optional `tags`.
`steps` and `checks` are arrays. `tags`, when present, is an array of
strings. `name` is a non-empty string and is unique among cases.
`page` is a non-empty string and is a key of the page registry.
`extends`, when present, is the `name` of another case. It is not a
file path. The allowed top-level keys are those seven names and no
others.

A step or a check has a `name` and optional `data` and `expected`.
Those are the only allowed keys on a step or a check. `data` and
`expected`, when present, are mappings. Each mapping value is a
string, except `expected.urls` on the `sitemap` check, which is a
sequence of strings. An unknown key inside `data` or `expected` shall
fail and name the case and the key.

The strict schema is the one the tech stack Automation section
describes. The owner approved Zod 4.6.7 on 2026-12-18. That approval
is the Dependency (Zod 4.6.7) row in the Approvals table of
[status](status.md). See
[Open questions](#open-questions). The failures below are required
whether the schema library is that dependency or a hand-written
validator.

The runner shall map each step name and each check name through an
explicit registry and shall not use reflection. Each registry is a
const object with string-literal keys. Each value is a direct
reference to a page-object method. The runner shall look up a name
only as an own key of that object. It shall not enumerate page-object
methods to discover a step or a check.

Feature `001` registers one page, `shell`, implemented by
`automation/pages/shell.ts`.

Feature `001` registers the step `open`. Its `data` is required and
has the only key `path`, a string. It has no `expected`.

Feature `001` registers these checks. Each has `expected` required
and no `data`:

- `heading`: `expected.name`, a string.
- `title`: `expected.text`, a string.
- `meta`: `expected.name` and `expected.content`, both strings.
- `canonical`: `expected.href`, a string.
- `openGraph`: `expected.title`, `expected.description`,
  `expected.type`, and `expected.url`, all strings.
- `jsonLd`: `expected.context` and `expected.type`, both strings.
- `sitemap`: `expected.urls`, a sequence of strings.
- `robots`: `expected.sitemap`, a string.

A later feature may register more names in its own spec. A name that
is not an own key of the registry is unknown. A step or check that
includes a key its registered shape does not allow shall fail and
name the case and the key.

IF a case has an unknown key, an unknown step name, an unknown check
name, or an unknown page, THEN the system shall fail and name the case
and the unknown name.

IF a case holds a `selector`, `code`, `hook`, `script`, or `eval` key
at any depth, THEN the system shall fail and name the case.

IF the runner or a registry names a custom-code hook, THEN loading a
case shall fail and name that case. A custom-code hook is the text
`eval(`, `new Function`, or `customCode` in `automation/runner/` or
`automation/registry/`.

IF `extends` forms a cycle or names a missing case, THEN the system
shall fail and name the case. On a cycle, the named case is the one
whose `name` is lexicographically smallest in the cycle.

The system shall resolve `extends` in the same order every time. It
shall read case files in ascending lexicographic order of the relative
path. Resolved `steps`
shall be the ancestors' steps from the root through the child,
concatenated in that order. Resolved `checks` shall be concatenated
the same way. The child's `id`, `name`, and `page` shall win. Resolved
`tags` shall be the unique union of the tags on the child and its
ancestors, sorted in ascending lexicographic order. The runner shall
register tests in ascending lexicographic order of resolved `name`.

IF two case files share a `name`, THEN the system shall fail and name
both paths.

Unit tests for the schema, the registry, and the unknown-name failures
shall live in `tests/`.

- Given a case with an unknown step name,
  When the case is loaded,
  Then it fails and names the case and the step.
- Given a case with an unknown check name,
  When the case is loaded,
  Then it fails and names the case and the check.
- Given a case with an unknown key,
  When the schema validates it,
  Then it fails and names the case and the key.
- Given a case with a `code` key or a custom-code hook,
  When the schema validates it,
  Then it fails and names the case.
- Given a case with a `selector` key,
  When the schema validates it,
  Then it fails and names the case.
- Given two cases that extend each other,
  When the cases are resolved,
  Then it fails and names the lexicographically smallest case in the
  cycle.
- Given a case that extends a case that does not exist,
  When the cases are resolved,
  Then it fails and names the case.
- Given the same cases resolved twice,
  When the results are compared,
  Then they are identical.
- Given the automation tree,
  When the layout test lists it,
  Then cases are only under `automation/cases/`, the schema, registry,
  runner, pages, components, and fixtures are only in the folders named
  above, and `automation/components/.gitkeep` is present.

### Owner-dependent scenarios

These scenarios cannot run before the owner completes the matching
owner-only steps in the PRD:

- [`REQ-HRN-001`](#req-hrn-001-shell-app-on-three-targets), third
  scenario: needs the store accounts and credentials.
- [`REQ-HRN-013`](#req-hrn-013-ci-on-every-pull-request), the scenario
  where CI runs on a pull request with a lint error, and the scenario
  where CI runs on a pull request that passes: need GitHub Actions
  enabled.
- [`REQ-HRN-015`](#req-hrn-015-deploy-main-to-the-web-host), first
  scenario: needs the host.
- [`REQ-HRN-016`](#req-hrn-016-native-builds-on-demand), first and
  second scenarios: need the store accounts and credentials.

The status Validation table records each as `unavailable` until then.
Every other scenario in this spec has an automated test.

## Out of scope

- Game rules, word pairs, roles, voting, scoring, or any game screen.
- Online multiplayer.
- Store listings and store submission, including a Google Play API
  credential on the native build command.
- Android and iOS end-to-end tests. The owner defers them until the
  UI is confirmed.
- Native builds in CI.
- Analytics, crash reporting, accounts, and online play.
- Translations. The app is English only.
- An Open Graph image. It needs brand artwork, which a later feature
  adds.
- Website content beyond the shell: rules, how to play, and store
  links come with the game features.

## Open questions

1. **Zod 4.6.7.** Closed on 2026-12-18. The owner replied `Approved`,
   and the status file logs that reply as the Dependency (Zod 4.6.7)
   approval. [tech stack](../../project/tech-stack.md) no longer marks
   Zod pending. The plan installs Zod 4.6.7. The strict-schema
   failures in
   [`REQ-HRN-019`](#req-hrn-019-yaml-automation-cases) stay as written.

`status` values and transitions: [workflow](../../_shared/workflow.md).
