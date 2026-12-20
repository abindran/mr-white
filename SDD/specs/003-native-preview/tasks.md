# Tasks: Native preview with Maestro

## Source spec

[spec](spec.md). Plan: [plan](plan.md).

These tasks are the ordered Implement checklist. Do not start them
until the Plan is approved and squash-merged.

## Tasks

- [ ] T1. `REQ-NPV-001` `REQ-NPV-004` `REQ-NPV-005`. Apply the
      Plan-approved tech-stack carve-out from [plan](plan.md) Open
      question 1 into
      [tech stack](../../project/tech-stack.md): Maestro CLI
      `2.14.0`, `actions/upload-artifact` SHA
      `cf430e030ddbb5b0abf93d22962f4752f3646cd9`,
      `automation/maestro/` layout and Automation rules, the
      opt-in Simulator CI carve-out, and replacement of the absolute
      `CI MUST NOT build Android or iOS binaries` sentence with the
      Plan wording that exempts `native-preview.yml` only. Do not
      edit the tech stack before those Plan approval words are
      logged.
- [ ] T2. `REQ-NPV-001` `REQ-NPV-002` `REQ-NPV-003`. Add
      `automation/maestro/smoke.yaml` (and optional
      `automation/maestro/subflows/` only if needed) matching Spec
      Shared contracts: app id `org.uyil.mrwhite`, live UI strings,
      screenshots `01-home` through `06-clue-round`, three-player
      hand-off/reveal path, no platform forks, no invented `testID`
      / YAML `id:` selectors.
- [ ] T3. `REQ-NPV-004` `REQ-NPV-005`. Add
      `.github/workflows/native-preview.yml` with
      `workflow_dispatch`, labeled `pull_request` types, Spec
      label-gate `if`, iOS `macos-latest` job steps in Spec order,
      Release Simulator build, Maestro CLI `2.14.0` from the pinned
      zip (flatten zip root `maestro/` into `$HOME/.maestro` so
      `$HOME/.maestro/bin` is on `PATH`), and
      `actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9`
      with `if: ${{ !cancelled() }}`. Leave
      `.github/workflows/ci.yml` unchanged.
- [ ] T4. `REQ-NPV-006`. Add `package.json` scripts
      `maestro:android` and `maestro:ios` that run Maestro on the
      runnable smoke flow. Keep them out of `scripts.check`.
- [ ] T5. `REQ-NPV-007`. Add `automation/maestro/README.md` for
      Android AVD/GCP DDP self-contained APK install, iOS Simulator,
      local scripts, workflow trigger, `native-preview` label, and
      `gh run download`. Pass markdownlint and Prettier.
- [ ] T6. `REQ-NPV-001` through `REQ-NPV-007`. Add tagged unit tests
      under `tests/` per the Plan verification table and Spec WHEN
      clauses.
- [ ] T7. `REQ-NPV-001` through `REQ-NPV-007`. Fresh-context code
      review (max two rounds), fix Blockers and Should-Fix findings,
      log rounds in `status.md`, then run
      `pnpm install --frozen-lockfile` and `pnpm check` to exit 0.
