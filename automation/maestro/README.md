# Maestro native preview

Starter Maestro smoke and screenshots for the Mr. White Android and
iOS apps. Flows live under `automation/maestro/`. The runnable smoke
flow is `smoke.yaml`. Maestro CLI must be `2.14.0` (host CLI; not an
npm dependency).

## Android (local)

1. Start an AVD, or connect a GCP Developer Device Platform device
   over ADB.
2. From the repo root:
   `pnpm exec expo prebuild --platform android --non-interactive`.
3. Prefer a self-contained APK that embeds the JS bundle (for example
   a Gradle release build with debug signing). Install
   `org.uyil.mrwhite` with `adb install`.
4. Plain `assembleDebug` plus live Metro is allowed only when Metro is
   running and `adb reverse tcp:8081 tcp:8081` is set.
5. Run `pnpm maestro:android`.

## iOS Simulator (local, Mac only)

1. `pnpm exec expo prebuild --platform ios --non-interactive`.
2. Build a Release Simulator `.app` with `xcodebuild` for
   `iphonesimulator` and `CODE_SIGNING_ALLOWED=NO` so the JS bundle
   is embedded.
3. Boot a Simulator, then `xcrun simctl install` the `.app`.
4. Run `pnpm maestro:ios`.

## Package scripts

- `pnpm maestro:android` — Maestro smoke on a connected Android
  device or emulator.
- `pnpm maestro:ios` — Maestro smoke on a Mac iOS Simulator.

Neither script is part of `pnpm check`.

## Opt-in GitHub Actions

Workflow: `.github/workflows/native-preview.yml`.

- Manual: Actions → Native preview → Run workflow.
- Pull requests: add the `native-preview` label (types include
  `labeled`). Jobs are label-gated; unlabeled PRs do not run the job.

Download screenshot and Maestro debug artifacts:

```bash
gh run download <run-id> -n native-preview-ios
```
