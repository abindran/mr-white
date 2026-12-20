# Tech stack

> **APPROVED by the owner.** The tech stack approval of 2026-12-03,
> the Zod 4.6.7 approval of 2026-12-18, and the
> expo-build-properties 58.0.12 approval of 2026-12-18 are logged,
> with the owner's exact words, in the Approvals table of the
> feature `001` status file. The
> `@react-native-async-storage/async-storage` 2.2.0 approval and the
> expo-crypto 58.0.9 approval of 2026-12-19 are logged, with the
> owner's exact words, in the Approvals table of the feature `002`
> status file. The Feature `003` Plan carve-out (Maestro CLI
> `2.14.0`, `actions/upload-artifact` v7.0.2 SHA
> `cf430e030ddbb5b0abf93d22962f4752f3646cd9`, opt-in
> `native-preview.yml` Simulator builds, and `automation/maestro/`
> layout) was approved on 2026-12-20 and is logged in the Approvals
> table of the feature `003` status file. Versions were read from the
> npm registry, the Node.js release index, the Expo documentation,
> and GitHub releases on 2026-12-03, re-checked with their peer
> ranges on 2026-12-18 at the Plan gate of feature `001`, extended
> for Feature `002` persistence and Setup entropy on 2026-12-19, and
> extended for Feature `003` native preview on 2026-12-20. A change
> to this file needs the owner's approval.

## Runtime

- MUST use Node.js 22.23.5 and pnpm 12.26.0.
- MUST pin pnpm in `packageManager` and Node.js in `engines` and in
  `.node-version`.
- MUST use exact versions. NEVER use `^` or `~`. Expo's `~` ranges are
  replaced by the exact versions below.
- MUST commit the lockfile.
- CI MUST install with `--frozen-lockfile`.

## Targets

- One codebase MUST produce the website, the Android app, and the iOS
  app.
- NEVER keep a second codebase for a target.
- The app display name MUST be "Mr. White".
- The Android application identifier and the iOS bundle identifier
  MUST both be `org.uyil.mrwhite`.
- The minimum versions are the minimums that Expo SDK 58 supports:
  Android 7 (API level 24) and iOS 16.4. Expo SDK 58 compiles against
  Android API level 37, targets API level 36, and needs Xcode 26.4 or
  newer.
- NEVER set a minimum below those. Raise a minimum only with the
  owner's approval.

## App

- MUST use Expo 58.1.1, React Native 0.88.1, React 19.3.0, and
  React DOM 19.3.0. React 19.3.0 is the version Expo 58.1.1 bundles.
- MUST use react-native-web 0.21.4 for the website.
- MUST use Expo Router 58.0.34 for navigation and for the website's
  routes.
- MUST use expo-constants 58.0.16, expo-linking 58.0.17,
  expo-status-bar 58.0.5, react-native-screens 4.30.1,
  react-native-safe-area-context 5.11.1, and `@expo/metro-runtime`
  58.0.18.
- MUST use expo-build-properties 58.0.12. The Plan gate re-check on
  2026-12-18 found that the Expo Android config has no min-SDK
  field. `android.minSdkVersion` in this package is how
  `app.config.ts` sets API level 24. The iOS minimum stays the
  built-in `ios.deploymentTarget` 16.4. The owner approved this
  dependency on 2026-12-18. The approval is the Dependency
  (expo-build-properties 58.0.12) row in the Approvals table of the
  feature `001` status file. Its peer range is `expo: *`, which
  accepts Expo 58.1.1. Expo 58.1.1 bundles it as `~58.0.12`, and
  58.0.12 is the newest version in that range.
- MUST use `@react-native-async-storage/async-storage` 2.2.0. The
  Plan gate check on 2026-12-19 for Feature `002` found that Expo
  58.1.1 `bundledNativeModules.json` pins this package to exact
  `2.2.0` (not a `~` range). The web entry uses
  `window.localStorage`. Android and iOS use the native AsyncStorage
  module. The owner approved this dependency on 2026-12-19. The
  approval is the Dependency
  (`@react-native-async-storage/async-storage` 2.2.0) row in the
  Approvals table of the feature `002` status file. Its peer range
  is `react-native: ^0.0.0-0 || >=0.65 <1.0`, which accepts React
  Native 0.88.1.
- MUST use expo-crypto 58.0.9. The Plan gate check on 2026-12-19 for
  Feature `002` found that Expo 58.1.1 bundles `expo-crypto` as
  `~58.0.9`. The newest version in that range is 58.0.9. Setup uses
  its `getRandomValues` API to obtain the session seed on web,
  Android, and iOS. The owner approved this dependency on
  2026-12-19. The approval is the Dependency (expo-crypto 58.0.9)
  row in the Approvals table of the feature `002` status file. Its
  peer range is `expo: *`, which accepts Expo 58.1.1.
- MUST NOT install an optional peer of Expo Router.
- MUST NOT add a state library. Game state is React state and pure
  reducers.
- NEVER use `any`.

## Website and SEO

- The website MUST be built with Expo Router static rendering
  (`web.output` set to `"static"`), so every route is a real HTML file
  that holds its content before any script runs.
- Each route MUST set its title, meta description, canonical URL, and
  Open Graph tags with the `Head` component of Expo Router 58.0.34.
- Each route MUST carry one JSON-LD block of schema.org structured
  data.
- The canonical origin is `https://mrwhite.uyil.org`.
- A repository script MUST write `sitemap.xml` from the route list
  after the export. The sitemap MUST NOT carry `lastmod` or any other
  build-time value.
- `robots.txt` MUST be a static file in `public/` that allows crawling
  and names the sitemap.
- NEVER add an SEO package. The checks above are Playwright tests with
  JavaScript turned off, so they see only the exported HTML.

## Language

- MUST use TypeScript 6.0.3 and `@types/react` 19.3.3.
- MUST set `strict`, `noUncheckedIndexedAccess`, and
  `exactOptionalPropertyTypes`.
- MUST set `noUnusedLocals`, `noUnusedParameters`,
  `noImplicitReturns`, `noFallthroughCasesInSwitch`,
  `noImplicitOverride`, `noPropertyAccessFromIndexSignature`,
  `useUnknownInCatchVariables`, `verbatimModuleSyntax`,
  `isolatedModules`, `erasableSyntaxOnly`,
  `noUncheckedSideEffectImports`, and
  `forceConsistentCasingInFileNames`.
- MUST set `allowUnreachableCode` and `allowUnusedLabels` to false.
- Repository scripts MUST be TypeScript and MUST run on Node.js 22.23.5
  with its built-in type stripping. NEVER add a TypeScript runner.
- DROPPED: TypeScript 7.0.2. The typescript-eslint 8.74.0 peer range
  is below TypeScript 6.1, and so is the TypeDoc 0.28.20 peer range.

## Tests

- MUST use Jest 30.5.2, jest-expo 58.0.16,
  `@react-native/jest-preset` 0.88.1, and `@types/jest` 30.0.0 for
  unit and component tests.
- MUST use `@testing-library/react-native` 14.1.1 and test-renderer
  1.3.2 for component tests.
- MUST use fast-check 4.11.0 for property tests of game rules.
- CI MUST enforce 100% of lines, branches, functions, and statements
  in each file under `src/`, including files no test imports. The
  `tests/` and `automation/` folders are not coverage targets. A file
  with no executable statements is not a gap.
- Unit, property, and golden tests MUST live in `tests/`. A golden test
  compares an output with a committed reference file. The owner
  decided on 2026-12-05 to keep Jest, with React Native Testing
  Library and fast-check, for `tests/`.
- MUST use Playwright 1.65.2, Chromium only, with the Page Object
  Model and YAML cases, against the static website export. See
  Automation.
- MUST serve that export with the `expo serve` command of Expo 58.1.1.
- A unit test name MUST carry `[REQ-...]`. A Playwright test MUST
  carry the `@REQ-...` tag. Follow
  [traceability](../_shared/traceability.md).
- Every lint, type, format, and documentation check MUST run at its
  strictest setting, and a warning MUST be an error.
- Starter Maestro smoke and screenshots under `automation/maestro/`
  are the Feature `003` native preview path. Full native E2E remains
  out of scope. Tagged unit tests under `tests/` assert committed
  artifacts. Live Maestro runs are not part of `pnpm check`. MUST
  use Maestro CLI `2.14.0` as a host CLI. MUST NOT add Maestro as a
  `package.json` dependency.

## Repository layout

- `src/`: the app.
- `tests/`: unit, property, and golden tests, including the unit tests
  for the automation schema, the registry, and the unknown-name
  failures.
- `automation/`: Playwright automation and Maestro native preview,
  with these folders and file:
  - `cases/`: YAML cases.
  - `pages/`: page objects.
  - `components/`: component objects shared by pages.
  - `schema/`: the strict Zod schema of a case.
  - `registry/`: explicit maps from step names and check names to
    page-object methods. NEVER use reflection or dynamic lookup.
  - `runner/`: reads the cases and registers one Playwright test for
    each case.
  - `fixtures/`: Playwright fixtures.
  - `playwright.config.ts`: the Playwright config.
  - `maestro/`: Maestro flow YAML and `maestro/README.md`. Maestro
    YAML is not a Playwright case directory.

## Automation

- A case has `id` (a REQ ID), `name`, `page`, optional `extends`,
  `steps`, `checks`, and optional `tags`.
- `extends` MUST be acyclic and MUST resolve deterministically.
- A step or a check is a name, with optional data and expected values.
- NEVER put a selector or code in YAML. NEVER add a custom-code escape
  hatch. An unknown step name, check name, or key MUST fail.
- Locators MUST use accessible roles and names first. `getByTestId`
  is the fallback only.
- MUST register one Playwright test for each case.
- MUST use the HTML reporter only. MUST keep screenshots and traces on
  failure.
- MUST use `yaml` 2.9.1 to read cases, as in Validation.
- MUST use Zod 4.6.7 for the case schema, with every object schema
  strict. The owner approved this dependency on 2026-12-18. The
  approval is the Dependency (Zod 4.6.7) row in the Approvals table
  of the feature `001` status file.
- Maestro flow YAML under `automation/maestro/` MAY use Maestro
  commands and accessibility matchers. It MUST NOT invent `testID`
  selectors the app does not expose. It MUST NOT use platform forks
  as Feature `003` Spec defines them.

## Lint

- MUST use ESLint 10.16.0 and `@eslint/js` 10.0.1.
- MUST use typescript-eslint 8.74.0 with `strictTypeChecked` and
  `stylisticTypeChecked`.
- MUST use eslint-plugin-react-x 5.30.8 and eslint-plugin-react-hooks
  7.1.1 on their strictest configs.
- MUST use eslint-plugin-unicorn 80.0.0 and eslint-plugin-sonarjs
  4.2.3, each on its recommended rules.
- MUST use eslint-plugin-import-x 4.18.1 rules `no-cycle`,
  `no-default-export`, and `no-extraneous-dependencies`. Expo Router
  route files and the Expo, Jest, ESLint, and Playwright config files
  may default-export.
- MUST use eslint-plugin-promise 7.3.0, eslint-plugin-regexp 3.3.3,
  and eslint-plugin-security 4.2.1, each on its recommended rules.
- MUST use eslint-plugin-jest 29.17.2 and
  eslint-plugin-testing-library 7.16.3 on test files, each on its
  strictest config.
- MUST set `linterOptions.noInlineConfig` to true. NEVER disable a
  rule with a comment.
- MUST use globals 17.15.0.
- MUST pass `--max-warnings 0`.
- MUST lint `src/`, `tests/`, `automation/`, and the repository
  scripts, all at the same strictness.
- MUST use eslint-plugin-jsdoc 65.6.3 to require a summary, `@param`,
  and `@returns` on exported functions and components. An exported
  type requires a summary only.
- MUST ban other comments with eslint-plugin-no-comments 1.2.1. Its
  `allow` list replaces the default, so the list MUST allow a TSDoc
  body and nothing else.
- MUST use Prettier 3.10.2. CI MUST run `prettier --check`.
- MUST use markdownlint-cli2 0.24.2 with every rule on, except a rule
  whose conflict with Prettier or with Markdown tables is documented.
- MUST run lefthook 2.2.4 on pre-commit.
- DROPPED: eslint-plugin-react 7.37.5. Its peer range tops out at
  ESLint 9.7.
- DROPPED: eslint-plugin-react-native-a11y 3.5.1. Its peer range tops
  out at ESLint 8.
- DROPPED: eslint-plugin-jsx-a11y 6.10.2. Its peer range tops out at
  ESLint 9. Accessibility is checked through role and label locators
  in Playwright.

## Docs

- MUST use TypeDoc 0.28.20 to generate API docs from exported symbols
  under `src/`. CI MUST fail on any TypeDoc warning.
- MUST NOT commit generated docs.

## Validation

- MUST use `yaml` 2.9.1 to read the front matter of PRDs and status
  files in the traceability check.

## Native builds

- MUST use eas-cli 27.11.0 for Android and iOS builds.
- Native builds MUST run on demand, started by the owner, when the
  owner wants to try the apps or release. CI MUST NOT hold a store
  signing credential. Keep the ban on `pnpm build:android`,
  `pnpm build:ios`, and `eas build` in every workflow. The opt-in
  `native-preview.yml` MAY build an unsigned iOS Simulator `.app`
  with `expo prebuild` and `xcodebuild` on `macos-latest` when
  dispatched or when a PR has the `native-preview` label. Default
  `ci.yml` MUST NOT do that.
- Store submission is not part of feature `001`.

## CI and host

- GitHub Actions MUST run on every pull request: frozen install, the
  install check, ESLint, markdownlint, `prettier --check`,
  `tsc --noEmit`, unit tests with coverage, Playwright (including the
  SEO checks), the traceability check, TypeDoc, the web export, and
  the determinism check of the web export.
- Default `.github/workflows/ci.yml` MUST NOT build Android or iOS
  binaries; the opt-in `.github/workflows/native-preview.yml` MAY
  build an unsigned iOS Simulator `.app` only (no store signing
  credential) as Feature `003` defines.
- Each action MUST be pinned by full commit SHA. The actions for
  default CI are `actions/checkout` v7.0.1, `actions/setup-node`
  v7.2.0, and `pnpm/action-setup` v6.1.1. The native-preview
  workflow MAY also use `actions/upload-artifact` v7.0.2 at SHA
  `cf430e030ddbb5b0abf93d22962f4752f3646cd9`.
- Host for the website: Cloudflare Pages at `mrwhite.uyil.org`. The
  owner's connection on that host MUST deploy `main` after merge.
- The deploy path is the Cloudflare Pages build service,
  running a build command kept in the repository with the pinned
  Node.js and pnpm. CI does not deploy and holds no host secret. The
  owner chose this deploy path on 2026-12-03.

## License

- MUST use the MIT license. The `LICENSE` file is at the repository
  root.

## Considered and not proposed

- Flutter: its website renders to a canvas, so search engines see
  little real HTML. The owner values native app performance and
  website SEO, and chose React Native on 2026-12-03.
- Kotlin Multiplatform with Compose Multiplatform: its website also
  renders to a canvas (Kotlin/Wasm or Kotlin/JS), which is poor for
  SEO, and the playable web game would need a second, separately
  built landing page. The owner chose React Native on 2026-12-03.
- Separate native codebases: three codebases for three targets.
- Vitest: it needs extra transforms for React Native modules. Jest
  with jest-expo is the Expo-supported runner.
- Detox: native end-to-end runner that needs a simulator or an
  emulator. Deferred by the owner. Maestro CLI `2.14.0` is the
  Feature `003` starter native preview runner under
  `automation/maestro/`.
- Oxlint: typescript-eslint `strictTypeChecked` already covers the
  type-aware rules. A second linter adds a second config to keep in
  step.
