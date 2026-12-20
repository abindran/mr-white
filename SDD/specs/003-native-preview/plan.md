---
status: Ready
---

# Plan: Native preview with Maestro

## Source spec

[spec](spec.md) for feature `003`. Status record: [status](status.md).
PRD: [prd](../../prd/003-native-preview/prd.md).

The Spec is approved. The approval row is in the status Approvals
table, from the owner's reply `Approved 003 spec` on 2026-12-20.
Tools and versions live in [tech stack](../../project/tech-stack.md).
This plan names a path, a command, or a setting when the Spec says a
test reads it. It does not copy existing version pins into a second
list.

This change is documents only for the Plan gate. It proposes the
tech-stack carve-out below and the ordered tasks. It does not edit
[tech stack](../../project/tech-stack.md) in this docs gate. It does
not add Maestro YAML, a workflow file, `package.json` scripts, or
unit tests in this docs gate. After the owner approves this Plan and
the carve-out pins, Tasks and Implement apply the tech-stack edits
and the production files.

Feature `status` stays `Approved` in the PRD and in [status](status.md)
to match
[`REQ-HRN-011`](../002-mr-white-game/spec.md#req-hrn-011-required-files-and-status-agreement).
This plan's front matter `status` is `Ready`. Spec document front
matter stays `Ready`.

## Approach

Implement the live Feature `003` requirement IDs from the approved
PRD and Spec: `REQ-NPV-001` through `REQ-NPV-007`. Feature `002`
stays the live shipped game and harness source. This feature does
not supersede Feature `002` and does not re-list kept HRN IDs.

Tests live in `tests/`, in the same change as the files they cover.
A unit test name carries `[REQ-...]`. Follow
[traceability](../../_shared/traceability.md). Live Maestro Simulator
runs stay Validation `unavailable` until a host with Maestro runs
them. They are not part of `pnpm check`.

Prefer thin `package.json` script entries that call the Maestro CLI
directly when no TypeScript helper is required.

### Open question resolutions

#### 1. Tech-stack carve-out for opt-in Simulator builds and Maestro

Checked on 2026-12-20 against the Maestro GitHub releases page and
the Actions `upload-artifact` tags. These edits are **proposed**
only. They MUST NOT land in
[tech stack](../../project/tech-stack.md) until the owner approves
this Plan and those pins. After approval, Tasks T1 applies the exact
wording below.

| Field                     | Value                                                     |
| ------------------------- | --------------------------------------------------------- |
| Maestro CLI pin           | `2.14.0` (release tag `cli-2.14.0`, published 2026-12-14) |
| Maestro install           | Host CLI from pinned `cli-2.14.0/maestro.zip`             |
| npm dependency            | None. Maestro is not added to `package.json`.             |
| `actions/upload-artifact` | v7.0.2 at SHA `cf430e030ddbb5b0abf93d22962f4752f3646cd9`  |
| Default CI workflow       | `.github/workflows/ci.yml` stays unchanged                |
| Opt-in workflow           | `.github/workflows/native-preview.yml` only               |
| Android job in Actions    | Not in this feature                                       |

`actions/upload-artifact` v7.0.2 is the newest release tag on that
repository as of 2026-12-20 (published 2026-10-07) and supports
Node 24 runners used by current GitHub-hosted images. The SHA is
the `v7.0.2` tag commit object.

Proposed tech-stack wording after Plan approval:

1. **Tests.** Replace the Android/iOS end-to-end deferral with:
   starter Maestro smoke and screenshots under `automation/maestro/`
   are the Feature `003` native preview path. Full native E2E remains
   out of scope. Tagged unit tests under `tests/` assert committed
   artifacts. Live Maestro runs are not part of `pnpm check`. MUST
   use Maestro CLI `2.14.0` as a host CLI. MUST NOT add Maestro as a
   `package.json` dependency.
2. **Repository layout.** Keep Playwright under `automation/` as
   today. Add `automation/maestro/` for Maestro flow YAML and
   `automation/maestro/README.md`. Maestro YAML is not a Playwright
   case directory.
3. **Automation.** Keep Playwright case rules (no selectors in
   Playwright YAML). Add: Maestro flow YAML under
   `automation/maestro/` MAY use Maestro commands and accessibility
   matchers. It MUST NOT invent `testID` selectors the app does not
   expose. It MUST NOT use platform forks as the Spec defines them.
4. **Native builds.** Keep owner-on-demand EAS builds and the ban on
   `pnpm build:android`, `pnpm build:ios`, and `eas build` in every
   workflow. Add: the opt-in `native-preview.yml` MAY build an
   unsigned iOS Simulator `.app` with `expo prebuild` and
   `xcodebuild` on `macos-latest` when dispatched or when a PR has
   the `native-preview` label. Default `ci.yml` MUST NOT do that.
5. **CI and host.** Replace the absolute sentence
   `CI MUST NOT build Android or iOS binaries` with: default
   `.github/workflows/ci.yml` MUST NOT build Android or iOS
   binaries; the opt-in `.github/workflows/native-preview.yml` MAY
   build an unsigned iOS Simulator `.app` only (no store signing
   credential) as Feature `003` defines. Keep default PR CI free of
   native binaries otherwise. Add `actions/upload-artifact` v7.0.2
   at SHA `cf430e030ddbb5b0abf93d22962f4752f3646cd9` to the allowed
   SHA-pinned Actions list for the native-preview workflow only.
6. **Considered and not proposed.** Remove Maestro from the deferred
   Detox/Maestro bullet. Keep Detox deferred. State Maestro CLI
   `2.14.0` is the Feature `003` starter native preview runner.

#### 2. Maestro CLI version pin

Pin Maestro CLI `2.14.0`. Local and CI install MUST download the
pinned zip directly (do not pipe an unpinned latest installer as the
only fetch):

```bash
export MAESTRO_VERSION=2.14.0
curl --fail --location --silent --show-error \
  "https://github.com/mobile-dev-inc/maestro/releases/download/cli-${MAESTRO_VERSION}/maestro.zip" \
  -o /tmp/maestro.zip
# Zip root is `maestro/` (so `maestro/bin/maestro`). Flatten into
# `$HOME/.maestro` so PATH stays `$HOME/.maestro/bin`.
rm -rf "$HOME/.maestro" /tmp/maestro-extract
unzip -q /tmp/maestro.zip -d /tmp/maestro-extract
mkdir -p "$HOME/.maestro"
mv /tmp/maestro-extract/maestro/* "$HOME/.maestro/"
export PATH="$HOME/.maestro/bin:$PATH"
maestro --version
```

`cli-2.14.0/maestro.zip` places the CLI at `maestro/bin/maestro`
inside the archive. Unzipping straight into `$HOME/.maestro` leaves
the binary at `$HOME/.maestro/maestro/bin/maestro` and breaks a
`$HOME/.maestro/bin` PATH. Always flatten as above, or set
`PATH` to the nested `maestro/bin` directory after unzip.

Alternatively, with `MAESTRO_VERSION` already exported in the
shell (so the installer process inherits it):

```bash
export MAESTRO_VERSION=2.14.0
curl -Ls "https://get.maestro.mobile.dev" | bash
```

is allowed only when that script still downloads
`cli-$MAESTRO_VERSION/maestro.zip`. Do not write
`MAESTRO_VERSION=2.14.0 curl ... | bash`: the assignment scopes to
`curl` only and does not reach `bash`. Prefer the direct zip path
in CI. Do not install an unpinned latest.

#### 3. Android debug APK helper for local Maestro

Document in `automation/maestro/README.md` (no Actions Android job):

1. Start an AVD or connect a GCP Developer Device Platform device
   over ADB.
2. From the repo root, run
   `pnpm exec expo prebuild --platform android --non-interactive`.
3. Build a self-contained debug APK that embeds the JS bundle (Expo
   / Gradle release-like debug or `assembleRelease` with debug
   signing as documented in the README). Plain
   `assembleDebug` + live Metro is allowed only when Metro is running
   and `adb reverse tcp:8081 tcp:8081` is set; CI does not use that
   path.
4. Install `org.uyil.mrwhite` and run `pnpm maestro:android`.

iOS local path: Mac only, Simulator, `expo prebuild --platform ios`,
`xcodebuild` Release for `iphonesimulator` with signing disabled,
`simctl install`, then `pnpm maestro:ios`.

### Implementation shape

#### `REQ-NPV-001` through `REQ-NPV-003`. Maestro flows

Add only runnable flow files under `automation/maestro/`. The smoke
flow is `automation/maestro/smoke.yaml`. Shared contracts from the
Spec apply: app id `org.uyil.mrwhite`, live UI strings, screenshot
names `01-home` through `06-clue-round`, no platform forks, no
invented `testID` / YAML `id:` selectors.

Do not place shared fragments that Maestro would execute as top-level
flows next to `smoke.yaml`. IF a shared fragment is needed, THEN put
it under `automation/maestro/subflows/` and invoke it only via
Maestro `runFlow`, and point `maestro test` at
`automation/maestro/smoke.yaml` (or a Maestro `config.yaml` that
lists only runnable flows).

Smoke path (three players `Ada, Bea, Cal`, civilians `2`,
undercovers `0`, Mr. White `1`):

1. `launchApp` with `appId: org.uyil.mrwhite`.
2. Assert home (`Mr. White`, `Start setup`), `takeScreenshot`
   `01-home`.
3. Tap `How to play`, assert `How to play`, screenshot `02-rules`,
   tap `Back to Mr. White`.
4. Tap `Start setup`, assert `Setup`, screenshot `03-setup`.
5. Set `Player count` to `3`, `Player names` to `Ada, Bea, Cal`,
   `Civilian count` to `2`, `Undercover count` to `0`,
   `Mr White count` to `1`, and tap `Start session`.
6. For each of three players: assert `Pass the device`; on first
   hand-off only, screenshot `04-handoff`; tap a control matching
   `is ready`; assert `Your secret`; on first reveal only,
   screenshot `05-reveal`; tap `Hide secret`.
7. Assert `Clue round`, `Speaking order`, `Current speaker`;
   screenshot `06-clue-round`; stop.

#### `REQ-NPV-004` and `REQ-NPV-005`. Native-preview workflow

Add `.github/workflows/native-preview.yml` only. Leave
`.github/workflows/ci.yml` unchanged.

Triggers:

- `workflow_dispatch`
- `pull_request` types `opened`, `synchronize`, `reopened`,
  `labeled`

Every job `if` equals the Spec label-gate expression (with or
without `${{ }}`).

iOS job on `macos-latest`, named steps in Spec order. Reuse the same
full 40-character lowercase hex SHAs already pinned in
`.github/workflows/ci.yml` for `actions/checkout`,
`pnpm/action-setup`, and `actions/setup-node` (those SHAs are the
authoritative pins; the tech stack records the version tags).

1. Checkout.
2. Setup pnpm and Node from `.node-version`.
3. `pnpm install --frozen-lockfile`.
4. `pnpm exec expo prebuild --platform ios --non-interactive`.
5. Build a self-contained Simulator `.app` with `xcodebuild`
   `-configuration Release -sdk iphonesimulator` and
   `CODE_SIGNING_ALLOWED=NO` (or equivalent that embeds the JS
   bundle so Maestro needs no Metro server).
6. Discover a bootable Simulator via `xcrun simctl list`, boot by
   UDID with `xcrun simctl boot`, then wait with
   `xcrun simctl bootstatus <udid> -b`. Do not put an `iPhone` or
   `iPad` token on the `simctl boot` line.
7. `xcrun simctl install` of the `.app`.
8. Install Maestro CLI `2.14.0` from the pinned zip using the
   flatten-into-`$HOME/.maestro` steps above. Rely on preinstalled
   runner Java or Homebrew `openjdk` if needed. Do not add
   `actions/setup-java` or any other Action beyond the allowed list.
   Ensure `PATH` includes `$HOME/.maestro/bin` and
   `maestro --version` reports `2.14.0`.
9. `maestro test automation/maestro/smoke.yaml` (or the config that
   lists only runnable flows) with `--debug-output` written under a
   known directory such as `maestro-debug/`.
10. `actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9`
    for screenshots and Maestro debug output, with
    `if: ${{ !cancelled() }}` so artifacts still upload when Maestro
    fails.

No `eas build`, `pnpm build:android`, or `pnpm build:ios`. No secret
other than the built-in GitHub token.

#### `REQ-NPV-006`. Local package scripts

Add to `package.json` `scripts`:

- `maestro:android`: runs Maestro against the runnable smoke flow
  (for example `maestro test automation/maestro/smoke.yaml`).
- `maestro:ios`: same suite for a Mac Simulator.

Do not add either script to `scripts.check`.

#### `REQ-NPV-007`. README

Add `automation/maestro/README.md` covering Android (AVD / GCP DDP
over ADB + self-contained APK or Metro+reverse), iOS Simulator,
`pnpm maestro:android`, `pnpm maestro:ios`, triggering
`.github/workflows/native-preview.yml`, the `native-preview` label,
and `gh run download`. Pass markdownlint and Prettier.

### Verification and test strategy

| REQ ID        | Unit test focus (`tests/`, `[REQ-...]`)                                                        | Live Maestro  |
| ------------- | ---------------------------------------------------------------------------------------------- | ------------- |
| `REQ-NPV-001` | flow dir, smoke exists, launch `appId`, home strings, config package/bundle, no `testID`/`id:` | —             |
| `REQ-NPV-002` | smoke substrings, screenshot order, setup values                                               | `unavailable` |
| `REQ-NPV-003` | no platform forks in any Maestro flow file                                                     | —             |
| `REQ-NPV-004` | triggers, types, label-gate, ci.yml clean, no forbidden builds/secrets                         | —             |
| `REQ-NPV-005` | macos-latest, step order/commands, non-empty names, SHA pins, no hardcode boot                 | `unavailable` |
| `REQ-NPV-006` | `maestro:android` / `maestro:ios` exist; `check` omits Maestro/native builds                   | —             |
| `REQ-NPV-007` | README names scripts, workflow, label, `gh run download`                                       | —             |

Suggested unit files (Implement may split or rename as long as tags
match):

- `tests/maestro-flows.test.ts` for `REQ-NPV-001` through
  `REQ-NPV-003`
- `tests/native-preview-workflow.test.ts` for `REQ-NPV-004` and
  `REQ-NPV-005`
- `tests/maestro-scripts.test.ts` for `REQ-NPV-006`
- `tests/maestro-readme.test.ts` for `REQ-NPV-007`

Parse workflow YAML with the existing `yaml` dependency. Do not add
npm packages.

### Owner-only steps

1. Approve this Plan and the proposed tech-stack carve-out pins
   (Maestro CLI `2.14.0`, `actions/upload-artifact`
   `cf430e030ddbb5b0abf93d22962f4752f3646cd9`). Example words:
   `Approved 003 Plan` and
   `Approved Maestro 2.14.0 and upload-artifact cf430e030ddbb5b0abf93d22962f4752f3646cd9`.
2. Create or confirm the GitHub label `native-preview`.
3. Squash-merge Plan and later Implement PRs.
4. Review and merge every pull request.

## Risks

- `macos-latest` Simulator availability changes over time. Mitigate
  with dynamic `simctl list` + UDID boot + `bootstatus`, never a
  fixed display name on the boot line.
- Maestro install needs Java on the runner. Mitigate with preinstalled
  runner Java or Homebrew `openjdk` only. Do not add
  `actions/setup-java`.
- Debug Simulator builds need a JS bundle without Metro. Mitigate with
  Release `iphonesimulator` builds that embed the bundle.
- Expo prebuild and `xcodebuild` on CI are slower and flakier than
  web CI. Mitigate by keeping them out of default `ci.yml` and
  label-gating the opt-in workflow.
- Editing tech-stack without owner approval is forbidden. Mitigate by
  keeping proposed wording in this Plan until Plan approval, then
  applying it in Tasks T1.
- Spec PR #13 may still be open when this Plan PR opens. Mitigate by
  basing the Plan branch on the Spec branch tip and stacking or
  rebasing onto `main` after Spec merges.

`status` values and transitions: [workflow](../../_shared/workflow.md).
