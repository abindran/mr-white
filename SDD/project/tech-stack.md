# Tech stack

> **PROPOSAL. NOT APPROVED.** The owner has not approved this file.
> Nothing here binds until the owner approves it in writing and the
> approval is logged in the feature `001` status file. Versions were
> read from the public npm registry on 2026-11-28. They MUST be
> re-checked, with their peer ranges, at the Plan gate of feature
> `001`. A change after approval needs the owner's approval.

Decisions that still need the owner are in the feature `001` PRD,
section Open questions.

## Runtime

- MUST use Node.js 22.23.5 and pnpm 12.23.0.
- MUST pin pnpm in `packageManager` and Node.js in `engines`.
- MUST use exact versions. NEVER use `^` or `~`.
- MUST commit the lockfile.
- CI MUST install with `--frozen-lockfile`.

## Targets

- One codebase MUST produce the website, the Android app, and the iOS
  app.
- The website MUST be a static export.
- NEVER keep a second codebase for a target.

## App

- MUST use Expo 58.1.0, React Native 0.88.1, React 19.3.0, and
  React DOM 19.3.0.
- MUST use react-native-web 0.21.4 for the website.
- MUST use Expo Router 58.0.33 for navigation.
- MUST use expo-constants 58.0.16, expo-linking 58.0.17,
  expo-status-bar 58.0.5, react-native-screens 4.30.1,
  react-native-safe-area-context 5.11.1, and `@expo/metro-runtime`
  58.0.17.
- MUST NOT install an optional peer of Expo Router.
- MUST NOT add a state library. Game state is React state and pure
  reducers.
- NEVER use `any`.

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

## Tests

- MUST use Jest 30.5.2, jest-expo 58.0.16,
  `@react-native/jest-preset` 0.88.1, and `@types/jest` 30.0.0 for
  unit and component tests.
- MUST use `@testing-library/react-native` 14.1.0 and test-renderer
  1.3.1 for component tests.
- MUST use fast-check 4.11.0 for property tests of game rules.
- CI MUST enforce 100% of lines, branches, functions, and statements
  under `src/`. Files named `*.test.ts` and `*.test.tsx` are
  excluded. A file with no executable statements is not a gap.
- MUST use Playwright 1.65.1, Chromium only, with the Page Object
  Model, against the static website export.
- MUST serve that export with the `expo serve` command of Expo 58.1.0.
- Locators MUST use `getByRole`, `getByLabel`, or `getByTestId`.
- A unit test name MUST carry `[REQ-...]`. A Playwright test MUST
  carry the `@REQ-...` tag. Follow
  [traceability](../_shared/traceability.md).
- Android and iOS end-to-end tests are NOT in this stack. See the
  feature `001` PRD, section Open questions.

## Lint

- MUST use ESLint 10.16.0 and `@eslint/js` 10.0.1.
- MUST use typescript-eslint 8.74.0 with `strictTypeChecked` and
  `stylisticTypeChecked`.
- MUST use eslint-plugin-react-x 5.30.7 and eslint-plugin-react-hooks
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
- MUST use `@eslint-community/eslint-plugin-eslint-comments` 4.8.1 so
  a disable needs a description and unlimited disables fail.
- MUST set `linterOptions.reportUnusedDisableDirectives` to `error`.
- MUST use globals 17.14.0.
- MUST pass `--max-warnings 0`.
- MUST use eslint-plugin-jsdoc 65.6.0 to require a summary, `@param`,
  and `@returns` on exported functions and components. An exported
  type requires a summary only.
- MUST ban other comments with eslint-plugin-no-comments 1.2.1. Its
  `allow` list replaces the default, so the list MUST allow a TSDoc
  body and nothing else.
- MUST use Prettier 3.10.1. CI MUST run `prettier --check`.
- MUST use markdownlint-cli2 0.24.2 with every rule on, except a rule
  whose conflict with Prettier is documented.
- MUST run lefthook 2.2.4 on pre-commit.
- DROPPED: eslint-plugin-react 7.37.5. Its peer range tops out at
  ESLint 9.7.
- DROPPED: eslint-plugin-react-native-a11y 3.5.1. Its peer range tops
  out at ESLint 8.
- DROPPED: eslint-plugin-jsx-a11y 6.10.2. Its peer range tops out at
  ESLint 9. Accessibility is checked through role and label locators
  in Playwright.
- DROPPED: TypeScript 7.0.2. The typescript-eslint 8.74.0 peer range
  is below TypeScript 6.1, and so is the TypeDoc 0.28.20 peer range.

## Docs

- MUST use TypeDoc 0.28.20 to generate API docs from exported symbols
  under `src/`. CI MUST fail on any TypeDoc warning.
- MUST NOT commit generated docs.

## Validation

- MUST use `yaml` 2.9.1 to read the front matter of PRDs and status
  files in the traceability check.

## Native builds

- MUST use eas-cli 27.11.0 for installable Android and iOS builds.
- Native builds MUST run on demand, started by the owner. CI MUST NOT
  hold a signing credential.
- Store submission is not part of feature `001`.

## CI and host

- GitHub Actions MUST run on every pull request: frozen install, the
  install check, ESLint, markdownlint, `prettier --check`,
  `tsc --noEmit`, unit tests with coverage, Playwright, the
  traceability check, TypeDoc, the web export, and the determinism
  check of the web export.
- Each action MUST be pinned by full commit SHA. The proposed actions
  are `actions/checkout` v7.0.1, `actions/setup-node` v7.1.0,
  `pnpm/action-setup` v6.1.1, and `actions/upload-artifact` v7.0.2.
- CI typecheck MUST run `tsc --noEmit`.
- Host for the website: Cloudflare Pages. The owner's connection on
  that host MUST deploy `main` after merge. CI does not deploy. The
  host and the domain are an open owner decision.

## License

- No license is chosen. The owner decides. NEVER add a `LICENSE` file
  before the owner chooses.

## Considered and not proposed

- Flutter and separate native codebases: they need Dart, or three
  codebases. This stack keeps one TypeScript codebase.
- Vitest: it needs extra transforms for React Native modules. Jest
  with jest-expo is the Expo-supported runner.
- Detox and Maestro: native end-to-end runners that need a simulator
  or an emulator. Not in feature `001`.
- Oxlint: typescript-eslint `strictTypeChecked` already covers the
  type-aware rules. A second linter adds a second config to keep in
  step.
