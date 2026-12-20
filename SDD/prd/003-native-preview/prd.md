---
status: Approved
supersedes: []
---

# PRD: Native preview with Maestro

Feature `003`. Status record:
[status](../../specs/003-native-preview/status.md).

## Problem

Feature `002` shipped the Full v1 game on web, Android, and iOS. Web
end-to-end coverage exists through Playwright YAML cases. Native
Android and iOS still have no on-device smoke path that an LLM or a
developer can run on demand to see screenshots of the real UI. Feature
`001` and Feature `002` deferred native end-to-end tests until the UI
was confirmed. The UI is now confirmed. Without a portable Maestro
suite and an opt-in GitHub Actions preview workflow, native visual
smoke stays manual and slow.

## Users

- The owner. Approves the PRD, the spec, and the plan, merges, and
  triggers on-demand native preview runs.
- Developers and LLMs working in this repository. They need the same
  Maestro YAML on a local Android emulator or device (including a GCP
  Developer Device Platform device over ADB) and on a Mac iOS
  Simulator, plus a labeled or dispatched CI path that uploads
  screenshots.
- Pull request reviewers. They need screenshot artifacts when a PR is
  labeled `native-preview`, without slowing every PR's default CI.

## Goals

- Shared Maestro YAML flows under `automation/maestro/` that match the
  real Mr. White native UI: visible text, accessibility labels, and
  the app identifiers from `app.config.ts` (`org.uyil.mrwhite` for both
  Android package and iOS bundle identifier). The app today has no
  `testID` props; flows shall use accessibility labels and visible
  text that already exist in `src/`, and shall not invent selectors.
  Placing Maestro under `automation/maestro/` needs a Plan-time
  tech-stack layout carve-out: today's tech stack defines
  `automation/` as Playwright-only and forbids selectors in Playwright
  case YAML. Maestro flow YAML is a separate suite and is not a
  Playwright case.
- One starter smoke-and-screenshot flow that launches the app, checks
  the home screen, opens Rules, returns, starts setup, starts a
  session, walks hand-off, reveal, and clue-round states, and captures
  named screenshots with Maestro `takeScreenshot` at each major
  screen.
- The same YAML suite runs on iOS Simulators and Android
  emulators/devices without platform-specific forks in the flow files.
- An opt-in GitHub Actions workflow
  `.github/workflows/native-preview.yml` that runs on
  `workflow_dispatch` and on `pull_request` when the PR carries the
  label `native-preview`. Default `ci.yml` stays unchanged and stays
  fast.
- An iOS Simulator job on `macos-latest` that sets up Node and pnpm
  from `.node-version` and `packageManager`, runs
  `expo prebuild --platform ios --non-interactive`, builds a Simulator
  `.app` with `xcodebuild`, boots an available iOS Simulator
  dynamically (no hardcoded Simulator display name that may be absent
  on `macos-latest`), installs the `.app`, installs Maestro, runs the
  flow(s), and uploads screenshots plus Maestro debug output as
  artifacts. Today's tech stack says CI MUST NOT build iOS binaries and
  lists Maestro under "Considered and not proposed". This Goal is
  invalid to implement until the owner approves the Plan-time
  tech-stack carve-out in Open question 1.
- Local helper `package.json` script(s) to run the Maestro suite on
  Android or iOS without breaking `pnpm check`.
- Concise `automation/maestro/README.md` for local Android (AVD or GCP
  DDP over ADB), local iOS (Mac Simulator), and how to trigger the
  workflow and download artifacts with `gh`.

## Non-goals

- Replacing Playwright web end-to-end cases.
- Running the native preview on every pull request by default.
- Store-signed release builds, `eas build`, or store submission in CI.
- Holding signing credentials or host secrets in any workflow.
- An Android emulator job in GitHub Actions in this feature (Android
  stays local or GCP DDP over ADB; iOS is the CI job).
- Adding `testID` props across the UI unless a flow cannot target a
  control any other way; prefer existing accessibility labels.
- Changing game rules, SEO routes, or the default `ci.yml` check set.
- Installing Maestro as a `package.json` dependency; Maestro is a host
  CLI installed where the flows run.
- Full session win-path coverage, property tests on native, or
  pixel-diff screenshot baselines in CI.

Tools and versions live only in
[tech stack](../../project/tech-stack.md). This PRD does not restate
them. Terms are in [glossary](../../project/glossary.md). Constitution
rules are in [constitution](../../project/constitution.md).

## Changes

- `REQ-NPV-001` added. Shared Maestro flows under
  `automation/maestro/` target the real native UI and app id
  `org.uyil.mrwhite`.
- `REQ-NPV-002` added. Starter smoke-and-screenshot flow covers home,
  rules, setup, session start, and key playable states with named
  screenshots.
- `REQ-NPV-003` added. The same Maestro YAML runs on iOS Simulator and
  Android emulator or device.
- `REQ-NPV-004` added. Opt-in
  `.github/workflows/native-preview.yml` on `workflow_dispatch` and on
  PRs labeled `native-preview`.
- `REQ-NPV-005` added. iOS Simulator job builds, boots, installs, runs
  Maestro, and uploads artifacts.
- `REQ-NPV-006` added. Local package scripts run Maestro on Android or
  iOS without changing `pnpm check`.
- `REQ-NPV-007` added. `automation/maestro/README.md` documents local
  and CI usage.
- `REQ-HRN-016` kept. Store and EAS native builds stay owner-on-demand.
  The opt-in native-preview workflow is not a `pnpm build:android`,
  `pnpm build:ios`, or `eas build` step, and holds no signing
  credential. Default `ci.yml` still must not run those commands. The
  Simulator `.app` path in `native-preview.yml` still needs the
  Plan-time tech-stack carve-out in Open question 1 before
  implementation.
- Feature `002` non-goal "Native Android and iOS end-to-end tests"
  stays true for full native E2E; this feature adds starter smoke and
  screenshots only, and does not supersede Feature `002`.
- Traceability: each `REQ-NPV-*` shall have at least one tagged unit
  test under `tests/` that asserts repository artifacts (flow YAML,
  workflow file, `package.json` scripts, or README). A live Maestro
  run on a Simulator is recorded as `unavailable` in Validation until
  a host with Maestro is available; it is not part of `pnpm check`.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area token is `NPV`.

An ID is listed by this PRD when a heading under this Requirements
section begins with ``### `REQ-<AREA>-<NNN>` ``. A mention of an ID
outside such a heading does not list it.

### `REQ-NPV-001`. Shared Maestro flows match the real app

The system shall provide Maestro flow YAML under
`automation/maestro/`. Every flow that launches the app shall set the
app id to `org.uyil.mrwhite`, matching `android.package` and
`ios.bundleIdentifier` in `app.config.ts`.

Flow steps shall target visible text or accessibility labels that
exist in `src/` at the time the flow is written. IF the UI exposes no
`testID` for a control, THEN the flow shall not invent a `testID`
selector for that control.

Unit tests under `tests/` tagged `[REQ-NPV-001]` shall assert the flow
directory exists and that every launch app id equals
`org.uyil.mrwhite`.

- Given `app.config.ts` and the Maestro flow files,
  When a tagged unit test compares them,
  Then every launch uses app id `org.uyil.mrwhite`.
- Given the home screen in `src/app/index.tsx`,
  When the smoke flow asserts the home screen,
  Then it uses the on-screen title `Mr. White` and the accessibility
  label `Start setup`.

### `REQ-NPV-002`. Starter smoke and screenshot flow

The system shall provide one starter Maestro flow that, in order:

1. Launches the app.
2. Asserts the home screen (`Mr. White`, accessibility label
   `Start setup`) and takes a named screenshot.
3. Opens Rules via visible text `How to play`, asserts heading
   `How to play`, takes a named screenshot, and returns via visible
   text `Back to Mr. White`.
4. Starts setup via accessibility label `Start setup`, asserts heading
   `Setup`, takes a named screenshot.
5. Fills a valid three-player setup using accessibility labels
   `Player count` with value `3`, `Player names` with
   `Ada, Bea, Cal`, `Civilian count` with `2`, `Undercover count`
   with `0`, `Mr White count` with `1`, and starts the session via
   `Start session`.
6. For each of the three players in reveal order, asserts heading
   `Pass the device`, takes a named hand-off screenshot on the first
   hand-off only, confirms via an accessibility label that ends with
   the words `is ready` (the live label is `<holder> is ready` for the
   current holder), asserts heading `Your secret`, takes a named
   reveal screenshot on the first reveal only, and dismisses via
   accessibility label `Hide secret`.
7. Asserts heading text that begins with `Clue round`, asserts
   accessibility label `Speaking order` and an accessibility label
   that begins with the words `Current speaker`, takes a named
   screenshot, and stops (does not need to finish the vote or win
   path).

Each named screenshot shall use Maestro `takeScreenshot` with a stable
name for home, rules, setup, first hand-off, first reveal, and clue
round. The shipped session machine requires hand-off then reveal for
every player before `ClueRound`; the flow shall not skip a player.

Unit tests under `tests/` tagged `[REQ-NPV-002]` shall assert the flow
YAML contains these stable substrings: app id `org.uyil.mrwhite`,
`Mr. White`, `Start setup`, `How to play`, `Back to Mr. White`,
`Setup`, `Player count`, `Player names`, `Civilian count`,
`Undercover count`, `Mr White count`, `Start session`,
`Pass the device`, `is ready`, `Your secret`, `Hide secret`,
`Clue round`, `Speaking order`, `Current speaker`, and
`takeScreenshot` names for home, rules, setup, hand-off, reveal, and
clue round. A live Simulator or emulator run that exits zero is an
owner Validation row recorded as `unavailable` until a Maestro host
runs it; it is not required for `pnpm check`.

- Given the starter flow YAML,
  When a tagged unit test reads it,
  Then it contains those stable substrings and screenshot names.
- Given a Simulator or emulator with the app installed and Maestro
  available,
  When the starter flow runs,
  Then it exits zero and writes the named screenshots the flow
  declares.

### `REQ-NPV-003`. Portable flows across platforms

The system shall keep the Maestro flow YAML free of
platform-specific branches so the same files run on an iOS Simulator
and on an Android emulator or device, including a local AVD and a GCP
Developer Device Platform device reached over ADB.

Unit tests under `tests/` tagged `[REQ-NPV-003]` shall assert the
shared smoke flow has no `platform:` or OS-only conditional keys.

- Given the files under `automation/maestro/`,
  When a tagged unit test searches them for iOS-only or Android-only
  flow forks,
  Then none exist in the shared smoke flow.
- Given the same flow files, Maestro, and a connected Android device
  or emulator with the app installed,
  When the flow runs,
  Then it targets app id `org.uyil.mrwhite` the same way as on iOS.

### `REQ-NPV-004`. Opt-in native preview workflow

The system shall provide
`.github/workflows/native-preview.yml`. WHEN a
`workflow_dispatch` event runs, or WHEN a `pull_request` event runs
and the pull request has the label `native-preview`, the workflow
shall run. WHEN a pull request lacks that label, the workflow shall
not run for that pull request.

The default CI workflow `.github/workflows/ci.yml` shall stay the
fast path and shall not gain Maestro or native binary build steps.

The native-preview workflow shall not reference a secret other than
the built-in GitHub token, shall not run `eas build`, and shall not
run `pnpm build:android` or `pnpm build:ios`.

Unit tests under `tests/` tagged `[REQ-NPV-004]` shall parse the
workflow YAML for those triggers and forbidden commands.

- Given `.github/workflows/native-preview.yml`,
  When a tagged unit test inspects its `on` triggers,
  Then it lists `workflow_dispatch` and `pull_request` with the label
  filter `native-preview`.
- Given `.github/workflows/ci.yml` and
  `.github/workflows/native-preview.yml`,
  When a tagged unit test compares them,
  Then `ci.yml` has no Maestro or native Simulator build steps, and
  `native-preview.yml` is the only workflow that declares the
  `native-preview` label filter.
- Given the native-preview workflow file,
  When a tagged unit test scans it,
  Then it references no secret other than the built-in GitHub token,
  and its steps do not contain `eas build`, `pnpm build:android`, or
  `pnpm build:ios`.

### `REQ-NPV-005`. iOS Simulator job builds, runs, uploads

The native-preview workflow shall include an iOS job that runs on
`macos-latest` and, in order:

1. Checks out the repository.
2. Sets up pnpm from the repository `packageManager` field and Node.js
   from `.node-version`.
3. Installs dependencies with the frozen lockfile.
4. Runs `expo prebuild --platform ios --non-interactive`.
5. Builds the iOS Simulator `.app` with `xcodebuild`.
6. Boots an available iOS Simulator by querying the host for a usable
   device UDID or runtime, without hardcoding a Simulator display name
   that may be absent on `macos-latest`.
7. Installs the `.app` on that Simulator.
8. Installs the Maestro CLI.
9. Runs the Maestro flow(s) under `automation/maestro/`.
10. Uploads captured screenshots and Maestro debug output as workflow
    artifacts with `actions/upload-artifact`.

Every workflow step shall have a non-empty `name`. Actions shall be
pinned by full commit SHA. New actions beyond those already listed in
the tech stack for default CI need Plan-time tech-stack approval,
including `actions/upload-artifact`. Implementation of this
requirement MUST wait for Open question 1 approval.

Unit tests under `tests/` tagged `[REQ-NPV-005]` shall assert the iOS
job runs on `macos-latest`, names the prebuild, xcodebuild, Maestro,
and upload-artifact steps, and does not hardcode a single Simulator
display name as the only boot target.

- Given a successful native-preview run on `macos-latest`,
  When the job finishes,
  Then screenshot and Maestro debug artifacts are available to
  download.
- Given the iOS job definition,
  When a tagged unit test inspects Simulator selection,
  Then it does not hardcode a single Simulator display name as the
  only boot target.

### `REQ-NPV-006`. Local Maestro package scripts

The system shall provide one or more `package.json` scripts that run
the Maestro suite against a connected Android device or emulator, or
against a Mac iOS Simulator, using the shared YAML under
`automation/maestro/`.

Those scripts shall not be part of `pnpm check`. IF `pnpm check`
runs, THEN it shall not invoke Maestro or native Simulator builds.

Unit tests under `tests/` tagged `[REQ-NPV-006]` shall assert the
Maestro script names exist and that `scripts.check` does not invoke
them.

- Given `package.json`,
  When a tagged unit test inspects `scripts.check`,
  Then it does not call the Maestro scripts.
- Given Maestro installed and a device or Simulator with the app,
  When the documented local script runs,
  Then it invokes Maestro on `automation/maestro/` flows.

### `REQ-NPV-007`. Maestro usage documentation

The system shall provide `automation/maestro/README.md` that
explains, briefly:

1. How to run the flows locally on Android (AVD or GCP Developer
   Device Platform over ADB).
2. How to run the flows locally on a Mac iOS Simulator.
3. How to trigger `.github/workflows/native-preview.yml` and download
   screenshot artifacts with the `gh` CLI.

The file shall pass the repository markdown lint and format checks.

Unit tests under `tests/` tagged `[REQ-NPV-007]` shall assert the
README names the local scripts, the workflow path, the
`native-preview` label, and a `gh` artifact download command.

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

## Owner-only steps

The agent MUST list these in the Summary section of each pull request
of this feature and NEVER work around them. The agent cannot perform
them.

1. Approve the PRD, the spec, and the plan. Each approval is the
   owner's exact words, logged in the status file.
2. Approve the Plan-time tech-stack updates that this feature needs:
   Maestro as the native smoke runner, the opt-in Simulator build
   carve-out for `native-preview.yml`, and any new SHA-pinned Actions
   such as `actions/upload-artifact`.
3. Create or confirm the GitHub label `native-preview` on the
   repository if it does not exist.
4. Squash-only merge of each pull request of this feature.
5. Review and merge every pull request.

## Decisions

These are proposed defaults. The PRD approval accepts or replaces
them. Answers to open questions are logged in the status file under
Inputs.

| Topic                  | Decision                                                                                                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supersedes             | Empty. Feature `002` stays the live shipped game and harness source. This feature only adds `REQ-NPV-*`.                                                                     |
| App id                 | `org.uyil.mrwhite` for Android and iOS, from `app.config.ts`.                                                                                                                |
| Selectors              | Accessibility labels and visible text already in `src/`. No new `testID` sweep.                                                                                              |
| Smoke path             | Home → Rules → Setup → Start session → Hand-off → Reveal → Clue round, with named screenshots.                                                                               |
| CI default             | `.github/workflows/ci.yml` unchanged; no Maestro there.                                                                                                                      |
| Native preview trigger | `workflow_dispatch` and PRs labeled `native-preview`.                                                                                                                        |
| CI platforms           | iOS Simulator job only in Actions. Android is local or GCP DDP over ADB.                                                                                                     |
| Build path in Actions  | `expo prebuild` + `xcodebuild` Simulator `.app`. Not `pnpm build:ios`, not `eas build`.                                                                                      |
| Secrets                | Built-in GitHub token only. No signing credentials.                                                                                                                          |
| Maestro install        | Host CLI (install script or documented binary), not a `package.json` dependency. Version pinned at Plan time.                                                                |
| `pnpm check`           | Unchanged membership; Maestro scripts stay outside it.                                                                                                                       |
| Traceability           | Each `REQ-NPV-*` has tagged `tests/` assertions on committed artifacts. Live Maestro runs are Validation `unavailable` until a host exists.                                  |
| `automation/maestro/`  | Separate from Playwright cases; Plan updates tech-stack Repository layout and Automation rules so Maestro YAML may use Maestro selectors without weakening Playwright rules. |

## Open questions

Each has a recommendation. The owner decides. Answers are logged in
the status file under Inputs.

1. **Tech-stack carve-out for opt-in Simulator builds and Maestro.**
   Today's tech stack says CI MUST NOT build Android or iOS binaries,
   lists Maestro under "Considered and not proposed", defines
   `automation/` as Playwright-only, forbids selectors in Playwright
   case YAML, and states under Tests that Android and iOS end-to-end
   tests are not in the stack. This feature needs Plan-time wording
   that (a) keeps default `ci.yml` free of native binaries, (b) allows
   `native-preview.yml` to build an unsigned iOS Simulator `.app` and
   run Maestro, (c) adds `automation/maestro/` to the repository
   layout, (d) states that Maestro flow YAML may use Maestro commands
   and accessibility matchers without changing Playwright case rules,
   and (e) replaces the Tests deferral with starter Maestro smoke and
   screenshots as the approved native preview path (still not full
   native E2E). Recommendation: approve that carve-out at Plan time
   with exact tech-stack edits. Implementation of Goals that need the
   carve-out MUST wait for that approval.
2. **Maestro CLI version pin.** Recommendation: pin an exact Maestro
   CLI version in the Plan and in the workflow install step so CI is
   reproducible.
3. **Android debug APK helper for local Maestro.** Recommendation: at
   Plan time, document a local unsigned debug install path for
   Android Maestro runs (for example Expo prebuild + Gradle debug),
   without putting an Android emulator job in Actions.
