---
status: Delivered
---

# Spec: Mr. White game (Full v1)

This file holds shipped behavior only. Follow [workflow](../../_shared/workflow.md).

## Source PRD

[prd](../../prd/002-mr-white-game/prd.md). Feature `002`. Status
record: [status](status.md).

This PRD `supersedes` `SDD/prd/001-harness-and-ci/prd.md`. This
feature `status` is `Delivered`, so this Spec is the live source of
requirement IDs for this feature, as
[`REQ-HRN-009`](#req-hrn-009-live-source-of-requirement-ids)
requires. Feature `001`'s Spec is dropped from the live set because
of that `supersedes` entry.

Tools and versions live only in [tech stack](../../project/tech-stack.md).
Terms live in [glossary](../../project/glossary.md). Constitution
rules live in [constitution](../../project/constitution.md), including
the 2026-12-18 carve-out for public elimination role reveal and
end-of-session summary secrets.

The front matter `status` of this file is the Spec document state.
It is not the feature `status`. Feature `status` lives in the PRD and
in [status](status.md), and those two must match.
[`REQ-HRN-011`](#req-hrn-011-required-files-and-status-agreement)
does not compare this file's front matter with the PRD. Spec document
`status` values are `Draft`, `Ready`, and `Delivered` (set only at the
Deliver gate). This file's front matter MUST NEVER be `Approved`. This
Spec is `Delivered`.

### Preserved Feature `001` requirements

These Feature `001` IDs are re-listed under Requirements with the
exact Feature `001` Spec text for each ID, unchanged. This Spec is
`Delivered` and supersedes Feature `001`, so those IDs are live from
this Spec only:

- `REQ-HRN-002` Deterministic installs
- `REQ-HRN-003` Strict type checking
- `REQ-HRN-004` Lint and format with zero warnings
- `REQ-HRN-005` Pre-commit hook
- `REQ-HRN-006` Unit tests with enforced coverage
- `REQ-HRN-007` Web end-to-end tests
- `REQ-HRN-008` Traceability of tests
- `REQ-HRN-009` Live source of requirement IDs
- `REQ-HRN-010` Features a run checks
- `REQ-HRN-011` Required files and status agreement
- `REQ-HRN-012` API docs from exports
- `REQ-HRN-013` CI on every pull request
- `REQ-HRN-014` Deterministic web export
- `REQ-HRN-015` Deploy `main` to the web host
- `REQ-HRN-016` Native builds on demand
- `REQ-HRN-017` Local commands
- `REQ-HRN-019` YAML automation cases

Changed IDs `REQ-HRN-001` and `REQ-HRN-018` are specified in full
under Requirements and replace the Feature `001` text for those IDs.

## Shared contracts

These contracts apply to every requirement below that names them.

### Seed and PRNG

A **seed** is an integer in the inclusive range `0` through
`4294967295` (`2^32 - 1`). A seed outside that range is rejected and
no session starts.

All randomness consumed by the game engine is a pure function of:

- the session seed,
- a fixed purpose string for that draw, and
- the other inputs that requirement names (setup, alive set, round
  number, word list, excluded pair identity).

Purpose strings used by this Spec are exactly:

- `player-order` — initial player shuffle at session start
- `role-bag` — shuffle of the role multiset at session start
- `word-pair` — word-pair selection
- `speaking-order` — per-round speaking order (also keyed by round
  number)
- `tie-break` — post-revote elimination choice (also keyed by round
  number)

The same seed and the same other inputs SHALL produce the same bytes
of engine output. Different seeds with the same other inputs SHALL
differ in at least one of: player order, role assignment, word pair,
or first-round speaking order, for any valid setup whose role
distribution and word list allow more than one distinct outcome.

The concrete PRNG algorithm is chosen at Plan time and locked by
golden tests. Plan MUST NOT change the purpose strings, the seed
range, or the purity rules above.

### Setup input

A **setup input** is an object with:

- `playerCount`: integer
- `names`: array of strings, length equal to `playerCount`
- `civilians`: integer
- `undercovers`: integer
- `mrWhites`: integer in `{0, 1}`
- `seed`: seed as defined above

**Trimmed name** means the string after removing leading and trailing
Unicode whitespace (ECMAScript `trim`). Stored names and scoreboard
keys use the trimmed form. Display uses the trimmed form.

### Word-pair identity

A **word pair** is an object `{ civilianWord: string, undercoverWord: string }`.
Both strings are non-empty after trim and differ from each other when
compared with ECMAScript strict equality after trim. The curated list
SHALL use English words; the machine-checked contract is non-empty
trimmed distinct strings only.

A **pair identity** for exclusion is the pair of trimmed strings
`(civilianWord, undercoverWord)`. Two pairs match for exclusion when
both trimmed civilian words are equal and both trimmed undercover
words are equal.

### Name order

Wherever this Spec sorts players by name, the order is ascending by
trimmed name using `localeCompare(other, "en")`. That order is the
**stable name order**.

### Last word-pair record

On-device storage for the previous session's pair identity uses a
single logical document, separate from the scoreboard document:

```json
{
  "version": 1,
  "lastPair": {
    "civilianWord": "<trimmed>",
    "undercoverWord": "<trimmed>"
  }
}
```

- `version` is the integer `1`.
- `lastPair` is either a word pair object or absent/`null` when no
  prior session completed on that device.
- IF a read fails, the payload is missing, `version` is not `1`, or
  `lastPair` is present and fails the word-pair contract, THEN the
  system shall treat exclusion as absent for that read.
- IF a write of `lastPair` fails after a session ends, THEN the system
  shall keep the identity in memory for the rest of the process, shall
  show a non-blocking error, and shall retry the write when the next
  session on that process ends. A later process shall read whatever
  durable document exists.

### Session stages

A session is always in exactly one of these stages:

| Stage           | Meaning                                                         |
| --------------- | --------------------------------------------------------------- |
| `HandOffReveal` | Hand-off before a private reveal in the initial reveal sequence |
| `Reveal`        | Private reveal for one player                                   |
| `ClueRound`     | Clue round; one alive player is the current speaker             |
| `HandOffVote`   | Hand-off before a private vote                                  |
| `Vote`          | Private vote for one alive player                               |
| `HandOffRevote` | Hand-off before a private revote                                |
| `Revote`        | Private revote for one alive player                             |
| `Elimination`   | Public elimination result                                       |
| `HandOffGuess`  | Hand-off before a Mr. White guess                               |
| `Guess`         | Mr. White civilian-word guess                                   |
| `Summary`       | Session ended; winning team and summary are shown               |

`Setup` is pre-session UI, not a session stage. Scoreboard view is
reachable outside an active session and does not change session stage.

### Winning teams

The only winning-team values are `Civilians`, `Undercovers`, and
`MrWhite`. Exactly one is set when the session enters `Summary`.

### Scoreboard record

On-device scoreboard storage uses a single logical document:

```json
{
  "version": 1,
  "scores": { "<trimmedName>": <nonNegativeInteger> }
}
```

- `version` is the integer `1`.
- `scores` maps trimmed player name to a non-negative integer point
  total.
- Persistence is local to one device or one browser profile. It does
  not sync across devices or profiles.
- The concrete storage package is named at Plan time (see Open
  questions). This Spec defines the logical contract only.

IF a read fails, the payload is missing, `version` is not `1`, or
`scores` is not a string-to-non-negative-integer map, THEN the system
shall treat the scoreboard as empty (`scores: {}`) for that read and
shall not crash the app.

IF a write fails after a session awards points, THEN the system shall
keep the in-memory scoreboard that includes those points for the rest
of the app process, shall show a non-blocking error that persistence
failed, and shall retry the write on the next score change in that
process. The in-memory document wins until a write succeeds or the
process ends. A later process that starts from a failed prior write
shall read whatever durable document exists, which may omit the
failed points.

WHEN the device holder confirms reset, the system shall write
`{ "version": 1, "scores": {} }`. IF that write fails, THEN the system
shall show an error and shall not claim the reset succeeded.

### Route files

A route file is a `.tsx` file under `src/app/`. After the `.tsx`
extension is removed, no remaining path segment may start with `_` or
`+`. A file with such a segment is not a route.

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

This feature's SEO routes are `/` from `src/app/index.tsx` and
`/rules` from `src/app/rules/index.tsx`. The root layout remains
`src/app/_layout.tsx` and is not a route.

In-app screens required by `REQ-UI-*` and `REQ-SCR-002` are not
separate SEO marketing routes in this feature. They are reachable from
`/` (and from each other) on all three targets without adding a
sitemap entry.

### Accessibility names

Interactive controls SHALL expose an accessible name. Locators in
end-to-end tests SHALL prefer role and accessible name. The play-entry
brand on `/` is the accessible name of the primary heading and equals
`Mr. White`.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area tokens are `HRN`, `GAM`, `WDL`, `UI`, `SCR`, and `SEO`.

An ID is listed by this Spec when a heading under this Requirements
section begins with ``### `REQ-<AREA>-<NNN>` ``. A mention of an ID
outside such a heading does not list it. The same rule is how a PRD
lists an ID.

### `REQ-HRN-001`. App on three targets

The system shall provide one app from one codebase for the web,
Android, and iOS targets. The app display name and the web document
title of `/` shall be `Mr. White`. The home screen shall be the
play-entry landing defined in
[`REQ-SEO-001`](#req-seo-001-play-entry-landing-route).

The Android application identifier and the iOS bundle identifier shall
both be `org.uyil.mrwhite`. The minimum Android version shall be API
level 24. The minimum iOS version shall be 16.4. Those are the
minimums named in the tech stack. The system shall not set a lower
minimum.

`app.config.ts` shall set `name` to `Mr. White`, `android.package` and
`ios.bundleIdentifier` to `org.uyil.mrwhite`, the Android minimum to
API level 24, and the iOS minimum to 16.4. The web document title of
`/` shall equal `name`.

The repository shall contain `src/app/index.tsx` as the `/` route
file, `src/app/rules/index.tsx` as the `/rules` route file, and
`src/app/_layout.tsx` as the root layout. The layout is not a route.
Additional route files are allowed only when
[`REQ-HRN-018`](#req-hrn-018-indexable-website) and
[`REQ-SEO-003`](#req-seo-003-indexable-seo-routes-in-the-site-pipeline)
include their computed paths. The route list is computed from
`src/app/` using the Route files algorithm in Shared contracts.

- Given a clean checkout with dependencies installed,
  When the web export runs,
  Then opening `/` shows the text `Mr. White` as brand content on the
  play-entry landing.
- Given the project's Android and iOS configuration files,
  When the configuration test reads `app.config.ts`,
  Then both identifiers equal `org.uyil.mrwhite`, the display name and
  the web page title equal `Mr. White`, and the minimum Android and
  iOS versions equal API level 24 and 16.4.
- Given the same checkout and the owner's credentials,
  When the Android build and the iOS build run,
  Then each build opens to the play-entry experience on that target.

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

The system shall give each route a unique title, a meta description, a
canonical URL on the canonical origin `https://mrwhite.uyil.org`, the
Open Graph tags `og:title`, `og:description`, `og:type`, and `og:url`,
and one JSON-LD block of schema.org structured data.

The route list shall be computed from `src/app/` by the repository
scripts, not from a handwritten URL list, using the Route files
algorithm in Shared contracts. The website shall include at least `/`
and `/rules`. Titles shall be unique across the route list.

The canonical URL of `/` is `https://mrwhite.uyil.org/`. The canonical
URL of any other route is the origin plus the route path, with no
trailing slash. For `/rules` that URL is
`https://mrwhite.uyil.org/rules`.

`pnpm export:web` shall write `dist/sitemap.xml` from the route list
after the static export. The sitemap shall use the `urlset` namespace
`http://www.sitemaps.org/schemas/sitemap/0.9`, shall list the
canonical URL of every route once, in route-path order, and shall
contain no `lastmod`, `changefreq`, `priority`, or other entry. It
shall not be a committed handwritten file.

`public/robots.txt` shall be the source of `dist/robots.txt`. It shall
contain `User-agent: *`, `Allow: /`, and
`Sitemap: https://mrwhite.uyil.org/sitemap.xml`, and it shall contain
no `Disallow` line.

`pnpm test:seo` shall run every case whose tags include `seo`, with
JavaScript disabled. IF `dist/index.html` does not exist, THEN
`pnpm test:seo` shall fail before it starts a browser, and the output
shall contain `missing export: dist/index.html`.

IF a route lacks any required tag, THEN the SEO check shall fail and
name that route.

IF two or more routes share a title, THEN the SEO check shall fail and
name each of those routes.

IF a route's canonical URL is missing from the sitemap, THEN the SEO
check shall fail and name that route.

IF a sitemap URL is not the canonical URL of a route, THEN the SEO
check shall fail and name that URL.

Exact title, description, Open Graph, and JSON-LD values for `/` and
`/rules` are fixed in
[`REQ-SEO-001`](#req-seo-001-play-entry-landing-route),
[`REQ-SEO-002`](#req-seo-002-rules-route), and
[`REQ-SEO-003`](#req-seo-003-indexable-seo-routes-in-the-site-pipeline).

- Given the served web export and a browser with JavaScript turned
  off,
  When the SEO test opens `/` and `/rules`,
  Then each route has its title, meta description, canonical URL, and
  each required Open Graph tag in the exported HTML.
- Given each exported route,
  When the SEO test parses its JSON-LD block,
  Then the block is valid JSON with `@context` `https://schema.org`
  and a `@type`.
- Given the export,
  When the SEO test reads `sitemap.xml` and the route list,
  Then each route's canonical URL is in the sitemap once, and the
  sitemap has no other entry.
- Given the export,
  When the SEO test reads `robots.txt`,
  Then it allows crawling and names the sitemap URL.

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

### `REQ-GAM-001`. Seeded deterministic engine inputs

The system shall implement game rules as pure TypeScript functions of
their inputs. Randomness shall be the session seed defined in Shared
contracts. The same seed, the same valid setup, and the same prior
session inputs shall produce the same player shuffle, the same role
assignment, the same word pair choice, and the same speaking order for
each round.

WHEN a session is created from a valid setup and seed, the system
shall derive the initial player order with purpose `player-order` and
shall derive the role assignment with purpose `role-bag`.

WHEN a clue round starts for round number `R`, where `R` is an integer
starting at `1` for the first clue round after the initial reveal
sequence, the system shall compute that round's speaking order as a
deterministic shuffle of the alive players with purpose
`speaking-order` and inputs `(seed, R, alive players sorted in stable
name order)`. The same seed, the same alive set, and the same `R`
shall always produce the same order.

- Given the same seed and the same valid setup twice,
  When the engine creates both sessions,
  Then the player order, role of each player, word pair, and
  first-round speaking order are identical in both sessions.
- Given two different seeds and the same valid setup whose role
  distribution and word list allow more than one distinct outcome,
  When the engine creates both sessions,
  Then at least one of player order, role assignment, word pair, or
  first-round speaking order differs.
- Given the same seed, the same alive players, and round number `2`,
  When speaking order is computed twice,
  Then both results are identical.

### `REQ-GAM-002`. Setup validation

WHEN a session is created from setup input, the system shall accept
the setup only when all of the following hold:

- `playerCount` is an integer from 3 through 10 inclusive.
- `names.length` equals `playerCount`.
- Every name, after trim, is non-empty and at most 20 characters.
- The trimmed names are unique when each is compared with
  `toLocaleLowerCase("en")` against every other trimmed name.
- `civilians + undercovers + mrWhites` equals `playerCount`.
- `civilians` is at least 1.
- `mrWhites` is 0 or 1.
- `undercovers` is at least 0.
- `undercovers + mrWhites` is at least 1.
- `civilians` is strictly greater than `undercovers + mrWhites`.
- `seed` is in the seed range.

IF any rule above fails, THEN the system shall reject the setup, shall
not start a session, and shall expose a validation error suitable for
[`REQ-UI-001`](#req-ui-001-setup-screen).

- Given 4 unique trimmed names and roles 2 Civilian, 1 Undercover,
  1 Mr. White, and a valid seed,
  When setup is submitted,
  Then the system accepts the setup.
- Given 2 player names,
  When setup is submitted,
  Then the system rejects the setup.
- Given two names that differ only by letter case,
  When setup is submitted,
  Then the system rejects the setup.
- Given roles that sum to a value other than the player count,
  When setup is submitted,
  Then the system rejects the setup.
- Given 4 players and roles 1 Civilian, 2 Undercover, 1 Mr. White,
  When setup is submitted,
  Then the system rejects the setup because Civilian count is not
  strictly greater than Undercover count plus Mr. White count.
- Given 3 players and roles 3 Civilian, 0 Undercover, 0 Mr. White,
  When setup is submitted,
  Then the system rejects the setup.
- Given a seed equal to `4294967296`,
  When setup is submitted,
  Then the system rejects the setup.

### `REQ-GAM-003`. Role and word assignment

WHEN a valid setup and a seed are accepted, the system shall:

1. Take the trimmed names in the order they appear in `names`, then
   shuffle that sequence into the session player order with purpose
   `player-order`.
2. Build a role array by appending exactly `civilians` copies of
   `Civilian`, then exactly `undercovers` copies of `Undercover`, then
   exactly `mrWhites` copies of `MrWhite`, in that construction order.
   Shuffle that array with purpose `role-bag`. Assign `role[i]` to
   `playerOrder[i]` for each index `i`.
3. Choose exactly one word pair from the word list with
   [`REQ-WDL-002`](#req-wdl-002-deterministic-pair-selection-without-immediate-repeat).
4. Give every Civilian the civilian word, every Undercover the
   undercover word, and every Mr. White no word.

Every player receives exactly one role. Mr. White's word value is the
absent word (no string).

- Given a valid setup with 1 Undercover and 1 Mr. White,
  When the session starts,
  Then exactly one player is Undercover, exactly one is Mr. White,
  every other player is Civilian, Civilians share one civilian word,
  the Undercover has the undercover word of the same pair, and
  Mr. White has no word.
- Given the same seed and setup twice,
  When both sessions start,
  Then each named player receives the same role and the same word
  outcome in both sessions.

### `REQ-GAM-004`. Session state machine

WHEN a session starts, the system shall set stage to `HandOffReveal`
for the first player in player order and shall run an initial reveal
sequence once: for each player in player order, `HandOffReveal` then
`Reveal`. The initial reveal sequence shall not run again in later
rounds.

WHEN the last player dismisses `Reveal`, the system shall set
`round` to `1`, compute speaking order for round `1`, and enter
`ClueRound` with the first speaker.

WHILE the session has no winning team, each round SHALL advance in
this order:

1. `ClueRound` for every alive player in that round's speaking order.
2. `HandOffVote` / `Vote` for every alive player until every alive
   player has cast one vote.
3. Tally. IF a tie, THEN `HandOffRevote` / `Revote` as
   [`REQ-GAM-005`](#req-gam-005-voting-ties-and-revotes) defines,
   including a deterministic `tie-break` when needed.
4. `Elimination` for the selected player, as
   [`REQ-GAM-006`](#req-gam-006-elimination-and-mr-white-guess)
   defines.
5. IF the eliminated player is Mr. White, THEN `HandOffGuess` then
   `Guess`.
6. Win check after elimination and after a Mr. White guess, as
   [`REQ-GAM-007`](#req-gam-007-win-conditions) defines.

WHILE a session has no winning team after a win check, the system
shall increment `round` by 1, recompute speaking order for the new
round from the remaining alive players, and enter `ClueRound`.

IF a winning team is set, THEN the system shall enter `Summary`, shall
end the session, and shall not start another round.

A hand-off stage SHALL show no word and no role.

- Given a new accepted session,
  When the state machine starts,
  Then the stage is `HandOffReveal` for the first player and that
  hand-off shows no word and no role.
- Given every player has completed reveal,
  When the first clue round starts,
  Then every alive player appears once in the speaking order and the
  stage is `ClueRound`.
- Given an elimination that does not meet a win condition,
  When the win check runs,
  Then a new clue round starts with the remaining alive players.
- Given a win condition is met,
  When the win check runs,
  Then the stage is `Summary` with that winning team and no further
  vote runs.

### `REQ-GAM-005`. Voting, ties, and revotes

WHEN a vote stage runs, every alive player shall cast exactly one vote
for exactly one other alive player. A player shall not vote for an
eliminated player and shall not vote for themselves.

WHEN every alive player has voted, the system shall tally votes as a
map from alive player to non-negative integer count.

IF exactly one alive player has the strict highest tally, THEN the
system shall select that player for elimination and shall not run a
revote.

IF two or more alive players share the strict highest tally, THEN the
system shall run exactly one revote among only those tied players.
During the revote, every alive player shall cast exactly one vote for
exactly one of the tied players, and shall not vote for themselves.
WHEN a voter is in the tied set, that voter's legal targets are the
other tied players only.

IF the revote produces a single strict highest tally among the tied
players, THEN the system shall select that player for elimination.

IF the revote is still a tie among two or more of the tied players,
THEN the system shall select one of the still-tied players for
elimination with purpose `tie-break` and inputs
`(seed, round number, still-tied players in stable name order)`. The
same inputs shall always select the same player.

- Given three alive players A, B, and C, and votes A→B, B→C, C→B,
  When the tally runs,
  Then B is selected for elimination and no revote runs.
- Given a tie between A and B on the first vote,
  When the revote runs,
  Then every alive player may vote only for A or B, and A may not vote
  for A, and B may not vote for B.
- Given a revote that remains tied between A and B,
  When the tie-break runs with a fixed seed and round number,
  Then the selected player is the same on every run with those
  inputs.

### `REQ-GAM-006`. Elimination and Mr. White guess

WHEN a player is selected for elimination, the system shall mark that
player eliminated, shall enter `Elimination`, and shall reveal that
player's role to the table. That public role reveal is permitted by
the constitution carve-out approved on 2026-12-18 and logged in the
status file.

IF the eliminated player is not Mr. White, THEN the system shall run
the win check with no guess stage.

IF the eliminated player is Mr. White, THEN the system shall enter
`HandOffGuess` then `Guess` and shall give that player exactly one
guess at the civilian word before the win check.

WHEN the guess is submitted, the system shall compare
`guess.trim().toLocaleLowerCase("en")` to
`civilianWord.trim().toLocaleLowerCase("en")`.

IF the guess matches, THEN the system shall set `MrWhite` as the
winning team and shall enter `Summary`.

IF the guess does not match, THEN the system shall run the win check
with Mr. White eliminated and no correct guess.

- Given an eliminated Civilian,
  When elimination resolves,
  Then that player's role is shown as Civilian and no guess stage
  runs.
- Given an eliminated Mr. White and a guess equal to the civilian
  word ignoring case and surrounding spaces,
  When the guess is submitted,
  Then the system sets `MrWhite` as the winning team and ends the
  session.
- Given an eliminated Mr. White and a wrong guess,
  When the guess is submitted,
  Then Mr. White does not win by guess, and the win check runs.

### `REQ-GAM-007`. Win conditions

The winning teams are `Civilians`, `Undercovers`, and `MrWhite`.

IF every Undercover and every Mr. White is eliminated, and no
Mr. White has won by guess, THEN the system shall set `Civilians` as
the winning team.

IF at least one Undercover is alive, and the number of alive
Undercovers is greater than or equal to the number of alive Civilians,
THEN the system shall set `Undercovers` as the winning team. Alive
Mr. White players do not count as Civilians or Undercovers for this
comparison.

IF an eliminated Mr. White submits a correct guess, THEN the system
shall set `MrWhite` as the winning team, as
[`REQ-GAM-006`](#req-gam-006-elimination-and-mr-white-guess) defines.

IF exactly two players are alive and one of them is Mr. White, and the
other is not Mr. White, THEN the system shall set `MrWhite` as the
winning team.

The system shall evaluate win conditions after every elimination and
after every Mr. White guess. WHEN more than one condition could apply
in the same check, the system shall prefer a Mr. White correct-guess
win, then a Mr. White two-player win, then an Undercover win, then a
Civilian win.

- Given all Undercovers and Mr. Whites are eliminated after a wrong
  Mr. White guess,
  When the win check runs,
  Then the system sets `Civilians` as the winning team.
- Given 2 alive Undercovers and 2 alive Civilians,
  When the win check runs,
  Then the system sets `Undercovers` as the winning team.
- Given alive players Mr. White and one Civilian only,
  When the win check runs,
  Then the system sets `MrWhite` as the winning team.
- Given a correct Mr. White guess in the same check where Undercovers
  would also meet their count rule,
  When the win check runs,
  Then the system sets `MrWhite` as the winning team.

### `REQ-WDL-001`. Bundled curated word list

The system shall ship a curated word list of at least 40 word pairs
inside the app bundle as a static module under `src/`. Each pair shall
match the word-pair contract in Shared contracts. The word list shall
need no network access.

The list schema is a JSON-compatible array of objects. Each object has
exactly the keys `civilianWord` and `undercoverWord`, both strings.
Unknown keys are forbidden. Loading the list SHALL reject a pair that
fails the word-pair contract and SHALL fail startup of a session that
would read an invalid list.

- Given a device with no network,
  When a session chooses a word pair,
  Then the pair comes from the bundled list and the choice succeeds.
- Given the bundled list,
  When it is loaded,
  Then it contains at least 40 pairs, and every pair has two different
  non-empty words.

### `REQ-WDL-002`. Deterministic pair selection without immediate repeat

WHEN the engine chooses a word pair, the choice shall be a pure
function of the seed (purpose `word-pair`), the word list in its
bundled array order, and an optional excluded pair identity from the
previous session on the same device.

The previous-session excluded pair identity is read from the Last
word-pair record. IF none is stored, THEN there is no exclusion.

IF the excluded pair is present and the list has at least one other
pair, THEN the chosen pair shall not match the excluded pair
identity.

IF the excluded pair is absent, or the list has only that pair, THEN
the chosen pair shall be the deterministic selection for the seed
against the full list.

WHEN a session ends, the system shall write that session's pair
identity to the Last word-pair record on that device. Persistence
failures follow the Last word-pair record write-failure rules.

- Given seed S, list L, and excluded pair P where L has another pair,
  When selection runs twice with those inputs,
  Then both runs return the same pair, and that pair is not P.
- Given seed S and no excluded pair,
  When selection runs twice,
  Then both runs return the same pair.

### `REQ-UI-001`. Setup screen

The system shall provide a Setup screen on web, Android, and iOS where
the device holder enters the player count, the player names, and the
role distribution, then starts a session. The screen shall show a
validation error when setup is rejected by
[`REQ-GAM-002`](#req-gam-002-setup-validation) and shall not reveal any
word or role.

The Setup screen is reached from the play-entry control on `/` and
from the play-again control on the Summary screen. The Setup screen
shall not expose a seed field. WHEN the device holder starts a
session from Setup, the system shall obtain a seed by reading
cryptographic entropy once, reduce it into the seed range, and pass
that seed into the pure engine as an input. Unit and property tests
that assert determinism SHALL call the engine with an explicit seed
and shall not rely on Setup entropy.

- Given the Setup screen,
  When the device holder enters a valid setup and starts,
  Then a session begins and the first hand-off screen is shown.
- Given duplicate names on the Setup screen,
  When the device holder tries to start,
  Then the screen shows a validation error and no session begins.

### `REQ-UI-002`. Hand-off screens

WHEN the device must pass from one player to another for a private
step, the system shall show a Hand-off screen (`HandOffReveal`,
`HandOffVote`, `HandOffRevote`, or `HandOffGuess`) that names the next
player and shows no word, no role, and no other secret. The device
holder shall confirm before the private step is shown.

A secret stays hidden. The system shall not show a player's word or
role to anyone but that player, except:

- the public role reveal at elimination defined in
  [`REQ-GAM-006`](#req-gam-006-elimination-and-mr-white-guess), and
- the session summary after the session ends, defined in
  [`REQ-UI-007`](#req-ui-007-win-and-session-summary-screen), which
  may list every player's role and both words of the word pair.

Those exceptions are permitted by the constitution carve-out approved
on 2026-12-18 and logged in the status file.

- Given the next player is Ada,
  When the Hand-off screen is shown,
  Then it tells the table to pass the device to Ada and shows no word
  and no role.
- Given a Hand-off screen before reveal,
  When anyone views it without confirming,
  Then Ada's word and role stay hidden.

### `REQ-UI-003`. Private Reveal screen

WHEN a player confirms the Hand-off screen for their reveal, the
system shall enter `Reveal` and shall show that player only their own
secret: the civilian word for a Civilian, the undercover word for an
Undercover, or an explicit no-word state for Mr. White. The screen
shall not display the strings `Undercover` or `Civilian` as a role
label. Mr. White's reveal shall state that they have no word and shall
not show the civilian word or the undercover word.

WHEN the player dismisses the reveal, the system shall return to
`HandOffReveal` for the next player, or to `ClueRound` when every
player has revealed.

- Given device holder Bea is a Civilian with word `Apple`,
  When Bea confirms hand-off and opens reveal,
  Then the screen shows `Apple` and does not show any other player's
  word.
- Given device holder Cal is Mr. White,
  When Cal opens reveal,
  Then the screen shows that Cal has no word and does not show the
  civilian word.
- Given the last player dismisses reveal,
  When the flow continues,
  Then the clue-round screen is shown and no reveal stays visible.

### `REQ-UI-004`. Clue-round speaking-order screen

The system shall provide a Clue-round screen at stage `ClueRound` that
lists the speaking order of alive players for the current round and
highlights whose turn it is to give a spoken clue. Clues are spoken at
the table. The screen shall not require typed clue text. The screen
shall show no word and no role.

WHEN the device holder advances after a player's turn, the system
shall move to the next player in speaking order, or to `HandOffVote`
for the first voter when every alive player has taken a turn.

- Given alive players in speaking order Ada, Bea, Cal,
  When the clue round starts,
  Then the screen shows that order and marks Ada as the current
  speaker.
- Given the last alive player has advanced,
  When the clue round completes,
  Then the Voting hand-off screen is shown.

### `REQ-UI-005`. Voting and Revote screens

The system shall provide Voting and Revote screens at stages `Vote`
and `Revote`. Each alive player shall cast their vote through a
private flow: a Hand-off screen, then a vote screen that lists only
legal vote targets for that player, then a return to hand-off or to
the tally. The vote screen shall show no word and no role.

WHILE a revote runs, the vote targets shall be only the tied players
named by [`REQ-GAM-005`](#req-gam-005-voting-ties-and-revotes), and a
player shall not be offered themselves as a target.

- Given alive players Ada, Bea, and Cal on the Voting screen for Ada,
  When Ada votes,
  Then Ada can select Bea or Cal and cannot select Ada.
- Given a tie between Bea and Cal,
  When the Revote screen opens for Ada,
  Then Ada can select only Bea or Cal.
- Given a tie between Ada and Bea, and it is Ada's revote turn,
  When the Revote screen opens,
  Then Ada can select only Bea.

### `REQ-UI-006`. Elimination and Mr. White Guess screens

WHEN elimination resolves, the system shall show an Elimination screen
at stage `Elimination` that names the eliminated player and that
player's role using the labels `Civilian`, `Undercover`, or
`Mr. White`.

IF the eliminated player is Mr. White, THEN the system shall show a
Mr. White Guess screen at stage `Guess` where only that player enters
a guess. The guess screen shall be reached through `HandOffGuess` and
shall not show the civilian word.

IF the eliminated player is not Mr. White, THEN the system shall not
show a guess screen.

- Given Bea is eliminated and Bea is Undercover,
  When the Elimination screen shows,
  Then it names Bea and the role Undercover, and no guess screen
  follows.
- Given Cal is eliminated and Cal is Mr. White,
  When the hand-off to Cal is confirmed,
  Then the Guess screen accepts one guess and does not display the
  civilian word.

### `REQ-UI-007`. Win and Session Summary screen

WHEN a session ends with a winning team, the system shall show a Win
and Session Summary screen at stage `Summary` that names the winning
team, lists each player with their role, lists the civilian word and
the undercover word, and offers a path to the scoreboard and a path to
start a new setup. The screen shall not start another round of the
ended session.

Winning-team display strings are `Civilians`, `Undercovers`, and
`Mr. White` for values `Civilians`, `Undercovers`, and `MrWhite`.

- Given Civilians win,
  When the summary screen shows,
  Then it states that Civilians won, lists every player's role, and
  shows both words of the word pair.
- Given the summary screen,
  When the device holder chooses to play again,
  Then the Setup screen is shown for a new session.

### `REQ-UI-008`. One codebase, three targets

The system shall provide every screen required by `REQ-UI-001` through
`REQ-UI-007`, and the scoreboard screens of `REQ-SCR-002`, from one
codebase for web, Android, and iOS. Session behavior shall not differ
by target unless this Spec says so. Persistent scores are on-device per
target device or browser profile, as
[`REQ-SCR-001`](#req-scr-001-persistent-on-device-scores) defines.

- Given a valid session played on the web target,
  When the same seeded setup is played on Android,
  Then role assignment, word pair, speaking order, and win resolution
  match for the same seed and inputs.
- Given the app on iOS,
  When the device holder walks setup through summary,
  Then each required screen is reachable in the same order as on web.

### `REQ-SCR-001`. Persistent on-device scores

WHEN a session ends with a winning team, the system shall add 1 point
on the on-device scoreboard for each player whose role is on that
winning team, keyed by trimmed name:

- `Civilians` → every alive or eliminated player whose role is
  `Civilian`
- `Undercovers` → every player whose role is `Undercover`
- `MrWhite` → every player whose role is `MrWhite`

Each such player shall receive exactly 1 point for that session.
Players not on the winning team gain 0 for that session. The
scoreboard shall persist on that device across sessions and app
restarts per the Scoreboard record contract. Scores shall not sync
across devices or across browser profiles.

IF a player name has no row yet, THEN the system shall create a row
at 0 and then apply the points.

- Given Ada and Bea are Civilians and Civilians win,
  When the session ends,
  Then Ada's score and Bea's score each increase by 1 on that device,
  and other players on the losing teams gain 0 for that session.
- Given a scoreboard with Ada at 3,
  When the app restarts on the same device and the scoreboard is read,
  Then Ada's score is 3.
- Given a persistence write failure after scoring,
  When the summary remains on screen,
  Then the in-memory scores include the new points and an error is
  shown.

### `REQ-SCR-002`. View and reset scoreboard

The system shall provide a Scoreboard screen that lists each stored
player name and score, reachable from the play entry and from the
session summary. Names are listed in ascending
`localeCompare(..., "en")` order of trimmed name. The screen shall
offer a reset action that requires confirmation. The scoreboard is an
in-app screen on all targets and is not a separate SEO marketing route
in this feature.

WHEN the device holder confirms reset, the system shall clear every
stored score on that device per the Scoreboard record contract.

- Given Ada at 2 and Bea at 1,
  When the Scoreboard screen opens,
  Then it lists Ada with 2 and Bea with 1.
- Given a non-empty scoreboard,
  When the device holder confirms reset and the write succeeds,
  Then the scoreboard has no player rows.
- Given a non-empty scoreboard,
  When the device holder confirms reset and the write fails,
  Then the system shows an error, does not claim reset succeeded, and
  the listed rows remain.

### `REQ-SEO-001`. Play-entry landing route

The system shall export `/` as the play-entry landing route from
`src/app/index.tsx`. The route shall present the brand name
`Mr. White`, a short description of the pass-and-play game, a control
that starts setup, and navigation to `/rules` and to the scoreboard.
The route's visible content shall be present in the exported HTML
before any script runs.

Exact SEO values for `/`:

| Field              | Value                         |
| ------------------ | ----------------------------- |
| document title     | `Mr. White`                   |
| meta description   | `A pass-and-play party game.` |
| canonical URL      | `https://mrwhite.uyil.org/`   |
| `og:title`         | `Mr. White`                   |
| `og:description`   | `A pass-and-play party game.` |
| `og:type`          | `website`                     |
| `og:url`           | `https://mrwhite.uyil.org/`   |
| JSON-LD `@context` | `https://schema.org`          |
| JSON-LD `@type`    | `WebSite`                     |
| JSON-LD `name`     | `Mr. White`                   |
| JSON-LD `url`      | `https://mrwhite.uyil.org/`   |

- Given the served web export and a browser with JavaScript turned
  off,
  When `/` is opened,
  Then the document holds the text `Mr. White`, a short description of
  the pass-and-play game, a path to start setup, a path to `/rules`,
  and a path to the scoreboard.
- Given the web app with JavaScript on,
  When the device holder chooses to play from `/`,
  Then the Setup screen is shown.
- Given the exported `/` HTML with JavaScript off,
  When SEO tags are read,
  Then they match the table above.

### `REQ-SEO-002`. Rules route

The system shall export `/rules` as a how-to-play route from
`src/app/rules/index.tsx`. The page shall explain setup, roles,
hand-off and reveal, clue rounds, voting, elimination, the Mr. White
guess, and the win conditions in English. The content shall be present
in the exported HTML before any script runs.

Exact SEO values for `/rules`:

| Field              | Value                                                            |
| ------------------ | ---------------------------------------------------------------- |
| document title     | `How to play \| Mr. White`                                       |
| meta description   | `Setup, roles, clues, voting, and win conditions for Mr. White.` |
| canonical URL      | `https://mrwhite.uyil.org/rules`                                 |
| `og:title`         | `How to play \| Mr. White`                                       |
| `og:description`   | `Setup, roles, clues, voting, and win conditions for Mr. White.` |
| `og:type`          | `website`                                                        |
| `og:url`           | `https://mrwhite.uyil.org/rules`                                 |
| JSON-LD `@context` | `https://schema.org`                                             |
| JSON-LD `@type`    | `WebPage`                                                        |
| JSON-LD `name`     | `How to play \| Mr. White`                                       |
| JSON-LD `url`      | `https://mrwhite.uyil.org/rules`                                 |

The title and meta description SHALL differ from those of `/`.

- Given the served web export and a browser with JavaScript turned
  off,
  When `/rules` is opened,
  Then the document holds how-to-play content that names Civilian,
  Undercover, and Mr. White.
- Given `/rules`,
  When its SEO tags are read,
  Then the title and meta description are specific to the rules page
  and differ from the home page title and description, matching the
  table above.

### `REQ-SEO-003`. Indexable SEO routes in the site pipeline

The system shall register `/` and `/rules` in the repository route
list used by the web export and the sitemap scripts by placing the
route files at `src/app/index.tsx` and `src/app/rules/index.tsx`. Each
of those routes shall carry the tags defined in
[`REQ-SEO-001`](#req-seo-001-play-entry-landing-route) and
[`REQ-SEO-002`](#req-seo-002-rules-route), satisfying
[`REQ-HRN-018`](#req-hrn-018-indexable-website).

IF either route is missing from the sitemap or lacks a required tag,
THEN the SEO check shall fail and name the route.

- Given the web export,
  When `sitemap.xml` is read,
  Then it lists `https://mrwhite.uyil.org/` and
  `https://mrwhite.uyil.org/rules`.
- Given the served export and JavaScript turned off,
  When the SEO tests open `/` and `/rules`,
  Then each page exposes its title, meta description, canonical URL,
  Open Graph tags, and a JSON-LD block matching this Spec.
- Given the route list from the app directory,
  When the export pipeline runs,
  Then both `/` and `/rules` are included without hand-editing
  `sitemap.xml`.

## Out of scope

- Online multiplayer, lobbies, and spectating over a network.
- Accounts, authentication, and cross-device score sync.
- Backend servers and hosted game state.
- Paid features, advertisements, analytics, and crash reporting.
- Third-party packages not approved at Plan time.
- Typed clue capture and clue history as scored content.
- Custom player-written word pairs.
- Role counts above one Mr. White.
- Setups with zero Undercovers and zero Mr. Whites.
- Player counts outside 3 through 10.
- Languages other than English.
- Native Android and iOS end-to-end tests.
- Open Graph images and brand artwork packs.
- Changing kept Feature `001` harness requirements beyond the
  `REQ-HRN-001` and `REQ-HRN-018` text in this Spec.

## Open questions

1. **On-device persistence package.** Closed on 2026-12-19. The owner
   approved `@react-native-async-storage/async-storage` `2.2.0`. The
   exact words are logged in the status file under Approvals. The pin
   is in [tech stack](../../project/tech-stack.md).
2. **Concrete PRNG algorithm.** Closed on 2026-12-19 in the approved
   Plan. The shipped engine uses FNV-1a-32 mix strings and mulberry32
   over a `Uint32` state, locked by the Plan golden vectors.

`status` values and transitions: [workflow](../../_shared/workflow.md).
