# Tech stack

> **PROPOSAL. NOT APPROVED.** The owner chose Flutter on 2026-11-29
> and has not yet approved the exact pins below. Nothing here binds
> until the owner approves this file in writing and the approval is
> logged in the feature `001` status file. Versions were read from
> `releases_linux.json` of the Flutter release site, from pub.dev,
> from the Chrome for Testing feed, and from the npm registry on
> 2026-11-29. They MUST be re-checked, with their constraints, at the
> Plan gate of feature `001`. A change after approval needs the
> owner's approval.

Decisions that still need the owner are in the feature `001` PRD,
section Open questions.

## Targets

- One Flutter codebase MUST produce the website, the Android app, and
  the iOS app.
- NEVER keep a second codebase for a target.
- The app display name MUST be "Mr. White".
- The Android application identifier and the iOS bundle identifier
  MUST both be `org.uyil.mrwhite`.
- The minimum supported versions are the minimums that Flutter 3.50.1
  supports:
  - Android: API level 24 (Android 7.0).
  - iOS: 15.
  - Web: Chrome and Edge, latest 2 versions; Firefox, latest 2
    versions; Safari 15.6 and newer.
- NEVER set a minimum below those. Raise a minimum only with the
  owner's approval.

## SDK and dependencies

- MUST use Flutter 3.50.1 (stable, released 2026-11-20) with Dart
  3.14.0, which ships with it.
- MUST pin both in `pubspec.yaml` `environment`.
- MUST use exact versions for every package. NEVER use `^`, a range,
  `any`, or a path or git dependency.
- MUST commit `pubspec.lock`.
- CI MUST install with `flutter pub get --enforce-lockfile`.
- MUST use only these packages, and only where a requirement needs
  them: `flutter_test` and `integration_test` (both from the Flutter
  SDK), kiri_check 1.4.0, very_good_analysis 11.0.0, analyzer 14.7.0,
  yaml 3.1.4, path 1.9.1, args 2.7.0, and crypto 3.0.8.
- MUST NOT add a state-management package, a router package, or a
  mocking package. Game state is plain Flutter state and pure
  functions. Navigation is the Flutter Navigator.
- MUST build the web app so it requests nothing at run time from a
  host other than its own. The exact build flags are chosen at the
  Plan gate.

## Language

- Dart 3.14.0 with sound null safety.
- MUST set the analyzer language options `strict-casts`,
  `strict-inference`, and `strict-raw-types` to true.
- NEVER use the `dynamic` type.
- Repository scripts MUST be Dart, live under `tool/`, and run with
  `dart run`. NEVER add a script runner.

## Tests

- MUST use `flutter_test` for unit tests and widget tests, run with
  `flutter test --coverage`.
- MUST use kiri_check 1.4.0 for property tests of game rules.
  glados 1.1.7 was last published on 2023-12-04 and is not proposed.
- CI MUST enforce 100% of executable lines in each file under `lib/`,
  counting every Dart file under `lib/` whether or not a test imports
  it. A check script in `tool/` reads `coverage/lcov.info` and fails
  below the threshold. A file with no executable line is not a gap.
- Branch coverage is not enforced. The default coverage output is
  line data. The Plan gate may add branch data if Flutter 3.50.1
  provides it.
- MUST use `integration_test` from the Flutter SDK with
  `flutter drive` for web end-to-end tests, against a release web
  build.
- MUST run those tests in Chrome for Testing 158.0.8127.88 with
  ChromeDriver 158.0.8127.88.
- A test name MUST carry `[REQ-...]`, for unit, widget, property, and
  end-to-end tests alike. Follow
  [traceability](../_shared/traceability.md).
- Android and iOS end-to-end tests are NOT in this stack. The owner
  defers them until the UI is confirmed.

## Analysis and lint

- MUST run `flutter analyze --fatal-infos --fatal-warnings`. Any
  finding of any severity fails the run.
- MUST use very_good_analysis 11.0.0 as the base rule set, included
  from `analysis_options.yaml`.
- MUST enable, on top of it, `avoid_dynamic_calls`,
  `avoid_annotating_with_dynamic`, `public_member_api_docs`,
  `unawaited_futures`, `avoid_print`, and `prefer_final_locals`, where
  the base set does not already enable them.
- A rule of the base set may be off only with a written reason in an
  ADR.
- MUST NOT use `// ignore:` or `// ignore_for_file:` comments, and
  MUST NOT use `analysis_options.yaml` to silence a rule on a path.
- MUST check format with
  `dart format --output=none --set-exit-if-changed .`.
- MUST ban every comment other than a doc comment (`///`) on a public
  declaration, with a check script in `tool/` that uses analyzer
  14.7.0 to read comment tokens. The script MUST also fail on a doc
  comment on a declaration that is not public, and on a doc comment
  with no summary line.

## Docs

- MUST use `dart doc` from Dart 3.14.0 to generate API docs for the
  public declarations under `lib/`. CI MUST fail on any warning from
  it, including a broken link.
- MUST NOT commit generated docs.

## Tooling

- Node.js is used for repository tooling only, never for the app.
- MUST use Node.js 22.23.5 and the npm that ships with it.
- MUST use lefthook 2.2.4 and markdownlint-cli2 0.24.2, pinned with
  exact versions in `package.json`.
- MUST commit `package-lock.json`. CI MUST install with `npm ci`.
- MUST use markdownlint-cli2 with every rule on, except a rule whose
  conflict with Markdown tables or the glossary layout is documented.
- MUST run lefthook on pre-commit, and the hook MUST run the format
  check, the analyzer, the comment check, and markdownlint on staged
  files.

## Validation

- Check scripts in `tool/` MUST read the front matter of PRDs and
  status files with yaml 3.1.4, files with path 1.9.1, command-line
  arguments with args 2.7.0, and hash files with crypto 3.0.8.

## Native builds

- Native builds MUST run on demand, started by the owner, with
  `flutter build appbundle` or `flutter build apk` for Android and
  `flutter build ipa` for iOS. CI MUST NOT run them, and MUST NOT hold
  a signing credential.
- The Android build needs a JDK, the Android SDK, and the Gradle and
  Android Gradle Plugin versions that Flutter 3.50.1 generates. The
  iOS build needs macOS and Xcode. The exact pins for these are set at
  the Plan gate, before the native-build requirement is implemented.
  CI installs none of them.
- Store submission is not part of feature `001`.

## CI and host

- GitHub Actions MUST run on every pull request: Flutter and Node.js
  setup, frozen installs, the install check, `flutter analyze`, the
  format check, the comment check, markdownlint, unit and widget tests
  with coverage and the coverage check, web end-to-end tests, the
  traceability check, `dart doc`, the web build, and the determinism
  check of the web build.
- CI MUST NOT build Android or iOS binaries.
- Each action MUST be pinned by full commit SHA. The proposed actions
  are `actions/checkout` v7.0.1, `actions/setup-node` v7.1.0, and
  `subosito/flutter-action` v2.23.0 with `flutter-version: 3.50.1`.
- Host for the website: Cloudflare Pages, on a subdomain of
  `uyil.org`. The proposed name is `mrwhite.uyil.org`. The owner's
  connection on that host MUST deploy `main` after merge. CI does not
  deploy. The subdomain and the deploy path are open owner decisions.
- The proposed deploy path is a build command, kept in the repository,
  that installs Flutter 3.50.1 and builds the web app on the host's
  build service.
- Chrome for Testing, ChromeDriver, and `dart doc` on a Flutter
  package are re-checked at the Plan gate.

## License

- MUST use the MIT license. The `LICENSE` file is at the repository
  root.

## Considered and not proposed

- Expo, React Native, and TypeScript: the owner chose Flutter on
  2026-11-29.
- glados: unmaintained, see Tests.
- very_good_cli: its test command can enforce coverage, but it adds a
  global tool. A short script in `tool/` does the same with no extra
  install.
- flutter_lints 6.0.0 and lints 6.1.0: weaker than very_good_analysis
  11.0.0.
- Playwright: it cannot find widgets in a Flutter canvas without extra
  work. `integration_test` drives the widget tree directly.
- Android and iOS end-to-end runners: deferred by the owner.
