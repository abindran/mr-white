---
status: Ready
---

# Spec: Native preview with Maestro

This file holds shipped behavior only. Follow [workflow](../../_shared/workflow.md).

## Source PRD

[prd](../../prd/003-native-preview/prd.md). Feature `003`. Status
record: [status](status.md).

This PRD `supersedes` is empty. Feature `002` stays the live shipped
game and harness source. This feature only adds `REQ-NPV-*`. WHILE
this feature `status` is not `Delivered`, live `REQ-NPV-*` IDs come
from the PRD. WHEN this feature is `Delivered`, they come from this
Spec.

Tools and versions live only in [tech stack](../../project/tech-stack.md).
Terms live in [glossary](../../project/glossary.md). Constitution
rules live in [constitution](../../project/constitution.md).

The front matter `status` of this file is the Spec document state.
It is not the feature `status`. Feature `status` lives in the PRD and
in [status](status.md), and those two must match.
Spec document `status` values are `Draft`, `Ready`, and `Delivered`
(set only at the Deliver gate). This file's front matter MUST NEVER
be `Approved`. This Spec is `Ready`.

The owner approved this feature PRD on 2026-12-20 with the words
`Approved 003 PRD`. The owner approved this Spec on 2026-12-20 with
the words `Approved 003 spec`. Implementation of `REQ-NPV-001`
through `REQ-NPV-007` waits for Plan approval and the Plan-time
tech-stack carve-out in Open question 1, including layout items (c)
through (e).

## Shared contracts

These contracts apply to every requirement below.

### App id

The **app id** is `org.uyil.mrwhite`. It equals `android.package` and
`ios.bundleIdentifier` in `app.config.ts`.

### Maestro flow file

A **Maestro flow file** is a `.yaml` or `.yml` file under
`automation/maestro/`. Playwright case files under
`automation/cases/` are not Maestro flow files.

A **launch flow** is a Maestro flow file whose text contains
`launchApp`. Every launch flow shall contain the line
`appId: org.uyil.mrwhite`.

### Smoke flow

The **smoke flow** is `automation/maestro/smoke.yaml`.

### Screenshot names

A **named screenshot** is a Maestro `takeScreenshot` command whose
argument is one of these stable names, in this order in the smoke
flow:

1. `01-home`
2. `02-rules`
3. `03-setup`
4. `04-handoff`
5. `05-reveal`
6. `06-clue-round`

### Live UI strings

The smoke flow shall use these strings that already exist in `src/`:

- Home heading text `Mr. White` (`src/seo/constants.ts`,
  `HOME_TITLE`, rendered by `src/app/index.tsx`).
- Home control accessibility label `Start setup`.
- Home link visible text `How to play`.
- Rules heading `How to play` and link `Back to Mr. White`
  (`src/app/rules/index.tsx`).
- Setup heading `Setup` and accessibility labels `Player count`,
  `Player names`, `Civilian count`, `Undercover count`,
  `Mr White count`, and `Start session`
  (`src/screens/SetupScreen.tsx`).
- Hand-off heading `Pass the device`. The confirm control
  accessibility label is `<holder> is ready`
  (`src/screens/HandOffScreen.tsx`). The smoke flow may match that
  control with the stable substring `is ready`.
- Reveal heading `Your secret` and accessibility label
  `Hide secret` (`src/screens/RevealScreen.tsx`).
- Clue-round heading text that begins with `Clue round`,
  accessibility label `Speaking order`, and an accessibility label
  that begins with `Current speaker`
  (`src/screens/ClueRoundScreen.tsx`).

The app currently has no `testID` props. IF a control has no
`testID`, THEN the system shall not invent a `testID` selector for
it in a Maestro flow file.

### Platform fork

A Maestro flow file has a **platform fork** when any of these is
true:

- its text contains the YAML key `platform:`;
- its text contains `runOnAndroid` or `runOnIos`;
- its text contains `maestro.platform`;
- it contains a YAML `when:` mapping whose nested keys include
  `platform`, `android`, or `ios`;
- its repository-relative path contains `/android/` or `/ios/`
  under `automation/maestro/`.

A Maestro `when:` block that only checks UI visibility is not a
platform fork.

### Native-preview workflow

The **native-preview workflow** is
`.github/workflows/native-preview.yml`.

The **default CI workflow** is `.github/workflows/ci.yml`.

A workflow step **runs a REQ-HRN-016 native build** when its `run`
value contains `pnpm build:android`, `pnpm build:ios`, or
`eas build`. That is the same mechanical test as shipped
[`REQ-HRN-016`](../002-mr-white-game/spec.md).

### Built-in GitHub token

A workflow **references a secret** when its text matches the
regular expression `secrets\.[A-Za-z0-9_]+` or the text
`github.token`. The only allowed matches are `secrets.GITHUB_TOKEN`
and `github.token`.

### Job gate

The **label-gate expression** is exactly:

`github.event_name == 'workflow_dispatch' || (github.event_name == 'pull_request' && contains(github.event.pull_request.labels.*.name, 'native-preview'))`

A native-preview job is **label-gated** when its `if` value equals
that expression, or equals that expression wrapped as
`${{ <expression> }}`.

### Simulator boot step

A workflow step is a **Simulator boot step** when its `run` value
matches the regular expression `simctl boot($|[^s])`. That pattern
matches `simctl boot` and does not match `simctl bootstatus`.

A Simulator boot step **hardcodes a Simulator display name** when
its `run` value contains `simctl boot` followed, on the same line,
by a quoted or unquoted token that contains `iPhone` or `iPad`.
Selecting an available Simulator whose runtime name contains
`iPhone` or `iPad`, then booting that Simulator by UDID, is not
hardcoding.

### Local Maestro scripts

The **Android Maestro script** is `pnpm maestro:android`.
The **iOS Maestro script** is `pnpm maestro:ios`.
`package.json` `scripts` shall contain the keys `maestro:android`
and `maestro:ios`.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area token is `NPV`.

An ID is listed by this Spec when a heading under this Requirements
section begins with ``### `REQ-<AREA>-<NNN>` ``. A mention of an ID
outside such a heading does not list it.

### `REQ-NPV-001`. Shared Maestro flows match the real app

The system shall provide Maestro flow YAML under
`automation/maestro/`. Every launch flow shall set the app id to
`org.uyil.mrwhite`.

The system shall target visible text or accessibility labels that
exist in `src/` at the time the flow is written, as listed under
Live UI strings.

WHEN a tagged unit test under `tests/` named with `[REQ-NPV-001]`
runs, the system shall fail the test unless
`automation/maestro/` exists, the smoke flow exists, every launch
flow contains `appId: org.uyil.mrwhite`, the smoke flow contains
`Mr. White` and `Start setup`, and `app.config.ts` sets both
`android.package` and `ios.bundleIdentifier` to `org.uyil.mrwhite`.
The test shall also fail if any Maestro flow file contains the
substring `testID` or a YAML key `id:`.

- Given `app.config.ts` and the Maestro flow files,
  When a tagged unit test compares them,
  Then every launch uses app id `org.uyil.mrwhite`.
- Given the home screen in `src/app/index.tsx`,
  When a tagged unit test reads the smoke flow,
  Then it finds `Mr. White` and `Start setup`.

### `REQ-NPV-002`. Starter smoke and screenshot flow

The system shall provide the smoke flow. The smoke flow shall, in
order:

1. Launch the app.
2. Assert the home screen (`Mr. White`, `Start setup`) and take
   screenshot `01-home`.
3. Open Rules via `How to play`, assert `How to play`, take
   screenshot `02-rules`, and return via `Back to Mr. White`.
4. Start setup via `Start setup`, assert `Setup`, take screenshot
   `03-setup`.
5. Set `Player count` to `3`, `Player names` to `Ada, Bea, Cal`,
   `Civilian count` to `2`, `Undercover count` to `0`,
   `Mr White count` to `1`, and start the session via
   `Start session`.
6. For each of the three players in reveal order, assert
   `Pass the device`, take screenshot `04-handoff` on the first
   hand-off only, confirm via a control whose accessibility label
   ends with `is ready`, assert `Your secret`, take screenshot
   `05-reveal` on the first reveal only, and dismiss via
   `Hide secret`.
7. Assert heading text that begins with `Clue round`, assert
   `Speaking order` and a label that begins with `Current speaker`,
   take screenshot `06-clue-round`, and stop.

The shipped session machine requires hand-off then reveal for every
player before `ClueRound`. The smoke flow shall not skip a player.

WHEN a tagged unit test under `tests/` named with `[REQ-NPV-002]`
runs, the system shall fail the test unless the smoke flow contains
all of these substrings: `org.uyil.mrwhite`, `Mr. White`,
`Start setup`, `How to play`, `Back to Mr. White`, `Setup`,
`Player count`, `Player names`, `Ada, Bea, Cal`, `Civilian count`,
`Undercover count`, `Mr White count`, `Start session`,
`Pass the device`, `is ready`, `Your secret`, `Hide secret`,
`Clue round`, `Speaking order`, `Current speaker`, `takeScreenshot`,
`01-home`, `02-rules`, `03-setup`, `04-handoff`, `05-reveal`, and
`06-clue-round`. The test shall fail unless those six screenshot
names appear in that order. The test shall fail unless the smoke
flow contains the setup values `3`, `Ada, Bea, Cal`, `2`, `0`, and
`1` in that order after the first `Player count` occurrence.

A live Simulator or emulator run that exits zero is a Validation
row recorded as `unavailable` until a host with Maestro runs it. It
is not part of `pnpm check`.

- Given the smoke flow YAML,
  When a tagged unit test reads it,
  Then it contains those stable substrings and screenshot names.
- Given a Simulator or emulator with the app installed and Maestro
  available,
  When the smoke flow runs,
  Then it exits zero and writes the named screenshots the flow
  declares.

### `REQ-NPV-003`. Portable flows across platforms

The system shall keep Maestro flow YAML free of platform forks so
the same files run on an iOS Simulator and on an Android emulator
or device, including a local AVD and a GCP Developer Device
Platform device reached over ADB.

WHEN a tagged unit test under `tests/` named with `[REQ-NPV-003]`
runs, the system shall fail the test if any Maestro flow file has a
platform fork.

- Given the files under `automation/maestro/`,
  When a tagged unit test searches them for iOS-only or Android-only
  flow forks,
  Then none exist.
- Given the same flow files, Maestro, and a connected Android device
  or emulator with the app installed,
  When the flow runs,
  Then it targets app id `org.uyil.mrwhite` the same way as on iOS.

### `REQ-NPV-004`. Opt-in native preview workflow

The system shall provide the native-preview workflow.

WHEN a `workflow_dispatch` event runs, the system shall run the
native-preview workflow.

WHEN a `pull_request` event of type `opened`, `synchronize`,
`reopened`, or `labeled` runs AND the pull request has the label
`native-preview`, the system shall run the native-preview workflow.

WHEN a `pull_request` event runs AND the pull request lacks the
label `native-preview`, the system shall not run any job of the
native-preview workflow.

The native-preview workflow `on.pull_request.types` list shall
include `opened`, `synchronize`, `reopened`, and `labeled`. Every
job in that workflow shall be label-gated.

The system shall leave `.github/workflows/ci.yml` unchanged by
this feature. The system shall keep the default CI workflow free of
Maestro, `expo prebuild`, `xcodebuild`, and Simulator boot steps.

The system shall not run a REQ-HRN-016 native build in the
native-preview workflow and shall not reference a secret other than
the built-in GitHub token.

WHEN a tagged unit test under `tests/` named with `[REQ-NPV-004]`
runs, the system shall parse both workflow files and fail unless:

- the native-preview workflow `on` mapping contains
  `workflow_dispatch`,
- `on.pull_request.types` includes `opened`, `synchronize`,
  `reopened`, and `labeled`,
- every job in the native-preview workflow is label-gated,
- the default CI workflow text does not contain `maestro`,
  `expo prebuild`, `xcodebuild`, or `simctl boot` (ASCII
  case-insensitive),
- no native-preview workflow step `run` value contains `eas build`,
  `pnpm build:android`, or `pnpm build:ios`,
- and every secret match is allowed.

- Given the native-preview workflow file,
  When a tagged unit test inspects its `on` triggers,
  Then it lists `workflow_dispatch` and `pull_request` types that
  include `labeled`.
- Given the default CI workflow and the native-preview workflow,
  When a tagged unit test compares them,
  Then the default CI workflow has no Maestro or native Simulator
  build steps, and every native-preview job is label-gated on
  `native-preview`.
- Given the native-preview workflow file,
  When a tagged unit test scans it,
  Then it references no secret other than the built-in GitHub token,
  and no step `run` value contains `eas build`, `pnpm build:android`,
  or `pnpm build:ios`.

### `REQ-NPV-005`. iOS Simulator job builds, runs, uploads

The system shall include an iOS job in the native-preview workflow
that runs on `macos-latest` and, in this order of named steps:

1. Check out the repository.
2. Set up pnpm from the repository `packageManager` field and
   Node.js from `.node-version`.
3. Install dependencies with `pnpm install --frozen-lockfile`.
4. Run `expo prebuild --platform ios --non-interactive`.
5. Build the iOS Simulator `.app` with `xcodebuild`.
6. Boot an available iOS Simulator by querying the host with
   `xcrun simctl list`, then boot that Simulator with
   `xcrun simctl boot`, without hardcoding a Simulator display
   name.
7. Install the `.app` on that Simulator.
8. Install the Maestro CLI.
9. Run the Maestro flow files under `automation/maestro/`.
10. Upload captured screenshots and Maestro debug output as workflow
    artifacts with `actions/upload-artifact`.

The system shall give every workflow step a non-empty `name`. The
system shall pin every `uses` value to a full 40-character lowercase
hex SHA, and no tag or branch. New actions beyond those already
listed in the tech stack for default CI, including
`actions/upload-artifact`, need Plan-time tech-stack approval.
Implementation of this requirement MUST wait for Open question 1
approval.

WHEN a tagged unit test under `tests/` named with `[REQ-NPV-005]`
runs, the system shall fail the test unless:

- the iOS job `runs-on` value is `macos-latest`,
- the job steps, in order, have `uses` or `run` text covering
  `actions/checkout`, `pnpm/action-setup`, `actions/setup-node`,
  `pnpm install --frozen-lockfile`,
  `expo prebuild --platform ios --non-interactive`, `xcodebuild`,
  `simctl list`, `simctl boot`, `simctl install`, Maestro CLI
  install, a Maestro run whose text contains `automation/maestro`,
  and `actions/upload-artifact`,
- every step has a non-empty `name`,
- every `uses` value ends with `@` plus 40 lowercase hex digits,
- and no Simulator boot step hardcodes a Simulator display name.

- Given a successful native-preview run on `macos-latest`,
  When the job finishes,
  Then screenshot and Maestro debug artifacts are available to
  download.
- Given the iOS job definition,
  When a tagged unit test inspects Simulator selection,
  Then no Simulator boot step hardcodes a Simulator display name.

### `REQ-NPV-006`. Local Maestro package scripts

The system shall provide `pnpm maestro:android` and
`pnpm maestro:ios`. Each script shall invoke the Maestro CLI on
files under `automation/maestro/`.

The system shall keep `pnpm check` free of those scripts, Maestro,
and native Simulator builds.

WHEN a tagged unit test under `tests/` named with `[REQ-NPV-006]`
runs, the system shall fail the test unless `package.json`
`scripts` contains `maestro:android` and `maestro:ios`, each of
those script values contains `maestro` and `automation/maestro`,
and `scripts.check` does not contain `maestro`, `maestro:android`,
`maestro:ios`, `expo prebuild`, or `xcodebuild`.

- Given `package.json`,
  When a tagged unit test inspects `scripts.check`,
  Then it does not call the Maestro scripts.
- Given Maestro installed and a device or Simulator with the app,
  When the documented local script runs,
  Then it invokes Maestro on `automation/maestro/` flows.

### `REQ-NPV-007`. Maestro usage documentation

The system shall provide `automation/maestro/README.md`. The file
shall explain, briefly:

1. How to run the flows locally on Android (AVD or GCP Developer
   Device Platform over ADB), including `pnpm maestro:android`.
2. How to run the flows locally on a Mac iOS Simulator, including
   `pnpm maestro:ios`.
3. How to trigger the native-preview workflow and download
   screenshot artifacts with the `gh` CLI.

The file shall pass `pnpm lint` and `pnpm format:check`.

WHEN a tagged unit test under `tests/` named with `[REQ-NPV-007]`
runs, the system shall fail the test unless the README contains
`pnpm maestro:android`, `pnpm maestro:ios`,
`.github/workflows/native-preview.yml`, `native-preview`, and
`gh run download`.

- Given `automation/maestro/README.md`,
  When `pnpm lint` and `pnpm format:check` run,
  Then that file does not cause either check to fail.
- Given the README,
  When a tagged unit test reads it,
  Then it names the local scripts, the workflow file, the
  `native-preview` label, and a `gh` artifact download example.

## Out of scope

- Default-CI native builds on every pull request.
- Android emulator jobs in GitHub Actions.
- EAS cloud builds and store signing in CI.
- Pixel-diff or screenshot baseline gating in CI.
- Replacing or rewriting Playwright cases under `automation/cases/`.
- Full native win-path and revote coverage.
- New direct npm dependencies unless Plan names and the owner
  approves them.
- Changing Feature `002` shipped game behavior.
- Editing the tech stack in this Spec gate. That carve-out is a
  Plan-time owner approval.

## Open questions

1. **Tech-stack carve-out for opt-in Simulator builds and Maestro.**
   Still open. Today's tech stack says CI MUST NOT build Android or
   iOS binaries, lists Maestro under "Considered and not proposed",
   defines `automation/` as Playwright-only, forbids selectors in
   Playwright case YAML, and states under Tests that Android and
   iOS end-to-end tests are not in the stack. Plan must propose
   exact tech-stack wording for items (a) through (e) in the PRD.
   Implementation of Goals that need the carve-out MUST wait for
   that approval.
2. **Maestro CLI version pin.** Still open. Recommendation: pin an
   exact Maestro CLI version in the Plan and in the workflow
   install step.
3. **Android debug APK helper for local Maestro.** Still open.
   Recommendation: at Plan time, document a local unsigned debug
   install path for Android Maestro runs, without putting an
   Android emulator job in Actions.

`status` values and transitions: [workflow](../../_shared/workflow.md).
