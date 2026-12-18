---
status: Approved
---

# Plan: Harness and CI

## Source spec

[spec](spec.md) for feature `001`. Status record: [status](status.md).
PRD: [prd](../../prd/001-harness-and-ci/prd.md).

The spec and Zod 4.6.7 are approved. Both rows are in the status
Approvals table, from the owner's reply `Approved` on 2026-12-18.
Tools and versions live in [tech stack](../../project/tech-stack.md).
This plan names a path, a command, or a setting when the spec says a
test reads it. It does not copy version pins into a second list.

This change is documents only. It does not add production code, a
manifest, a lockfile, or a config file. Implementation waits until
the owner approves this plan.

## Approach

Implement only `REQ-HRN-001` through `REQ-HRN-019`. Tests live in
`tests/` or `automation/cases/`, in the same change as the code they
cover. A unit test name carries `[REQ-...]`. A case `id` is the REQ
ID, and the runner adds `[<id>]` to the Playwright name and `@<id>`
as the tag. Follow [traceability](../../_shared/traceability.md).

Repository scripts are TypeScript and run as `node scripts/<file>.ts`
on Node.js 22.23.5, using its built-in type stripping. No TypeScript
runner. `erasableSyntaxOnly` is on, so the code uses type aliases and
interfaces, not enums, namespaces, or parameter properties.

### Version re-check (2026-12-18)

Every pinned version in the tech stack was read again on 2026-12-18
from the npm registry, the Node.js release index, the Expo SDK 58
docs, and GitHub releases. Peer ranges were read from each package's
`peerDependencies` for that exact version.

Every pin in the tech stack exists, and each peer range accepts the
other pins in this file. No existing pin changes. The tech stack was
not given a new version number.

Checked together, and still compatible:

- Node.js 22.23.5 is on the Node.js index (2026-11-11, LTS). It
  satisfies the `engines` ranges of Expo 58.1.1, React Native 0.88.1,
  ESLint 10.16.0, and eslint-plugin-jsdoc 65.6.3 (`^22.22.2`).
- pnpm 12.26.0 exists. Its engines accept Node.js 22.
- Expo 58.1.1 bundles the same React 19.3.0, React DOM 19.3.0, and
  React Native 0.88.1 pins, and its `~` ranges match the exact pins
  for expo-router 58.0.34, expo-constants 58.0.16, expo-linking
  58.0.17, expo-status-bar 58.0.5, react-native-screens 4.30.1,
  react-native-safe-area-context 5.11.1, `@expo/metro-runtime`
  58.0.18, react-native-web 0.21.4, and jest-expo 58.0.16.
- expo-router 58.0.34's required peers accept those exact pins.
  Optional peers that the tech stack does not name are not installed:
  `@expo/ui`, expo-symbols, react-native-worklets,
  react-native-reanimated, react-server-dom-webpack,
  react-native-gesture-handler, and
  `@react-native-masked-view/masked-view`. React DOM and
  `@testing-library/react-native` are installed because the tech stack
  names them.
- typescript-eslint 8.74.0 accepts TypeScript `>=4.8.4 <6.1.0`.
  TypeScript 6.0.3 sits inside that range. TypeDoc 0.28.20 accepts
  TypeScript `6.0.x`.
- ESLint 10.16.0 is inside the peer range of each ESLint plugin the
  tech stack keeps. The three dropped plugins still stop at ESLint 9
  or earlier.
- The package named `test-renderer` exists at 1.3.2. Its peer accepts
  React `^19.0.0`. `@testing-library/react-native` 14.1.1 accepts
  `test-renderer` `^1.0.0`. jest-expo 58.0.16 depends on
  `test-renderer` 1.3.0 for itself. That nested dependency is not a
  peer conflict with the direct pin 1.3.2.
- Zod 4.6.7 exists and has no peer dependencies. The owner approved
  it. The schema uses it.
- Playwright 1.65.2 and `@playwright/test` 1.65.2 exist. `yaml` 2.9.1,
  fast-check 4.11.0, Jest 30.5.2, `@types/jest` 30.0.0, globals
  17.15.0, Prettier 3.10.2, markdownlint-cli2 0.24.2, lefthook 2.2.4,
  and eas-cli 27.11.0 exist. Their engines accept Node.js 22.23.5.
- TypeScript 6.0.3 still has every compiler option the tech stack
  Language section lists.
- Expo docs for SDK 58 say Android 7+, `compileSdkVersion` 37,
  `targetSdkVersion` 36, iOS 16.4+, and Xcode 26.4+. React Native
  0.88.1's version catalog sets `minSdk` 24, `targetSdk` 36, and
  `compileSdk` 37. Those match the tech stack. Android 7 is API 24.
- The three actions exist as releases. CI pins the commit each tag
  points at, never the tag name. `pnpm/action-setup` v6.1.1 is an
  annotated tag, so the pin is the commit, not the tag object.
  - `actions/checkout` v7.0.1 is
    `3d3c42e5aac5ba805825da76410c181273ba90b1`.
  - `actions/setup-node` v7.2.0 is
    `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`.
  - `pnpm/action-setup` v6.1.1 is
    `73e46992e05b19abd31f2f3c20e0e7370d762115`.

One package had to be added to the tech stack to set the Android
minimum. `@expo/config-types` 58.0.3 has
`ios.deploymentTarget` and has no Android min-SDK field. Expo 58.1.1
bundles `expo-build-properties` as `~58.0.12`. The newest version in
that range is 58.0.12. Its only peer is `expo: *`, which accepts Expo
58.1.1. The tech stack lists expo-build-properties 58.0.12 as
PENDING OWNER APPROVAL. `REQ-HRN-002` can pin it only because that
line is in the tech stack. Tasks and Implement install it only after
the owner clears the pending mark. See Risks.

### Spec review round 2 wordings

The five Should-fix leftovers stay in the spec. The plan fixes the
ambiguity in the implementation rules below. None of the five needs
a further owner confirmation before Tasks.

1. Exact versions (`spec.md` requirement `REQ-HRN-002`). A manifest
   entry is exact only when it matches
   `^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.]+)?$` and the raw string does
   not contain `^`, `~`, `*`, `x`, `latest`, `>`, `<`, or
   `workspace:`. "Contains" is a substring test. A prerelease such as
   `1.2.3-experimental` matches the pattern and contains `x`, so it
   is not exact. Both sentences apply. The exclusion decides the
   overlap. Every approved pin is `MAJOR.MINOR.PATCH` and stays exact.
2. Runtime and package-manager compare (`REQ-HRN-002` and
   `REQ-HRN-015`). The install check fails and names `runtime` when
   `.node-version` and `engines.node` differ. `process.version` is
   `v` plus the pin. The install check also fails and names `runtime`
   when the running runtime, with one leading `v` removed, differs
   from the exact text of `.node-version`. `scripts/host-build.ts`
   uses that same running-runtime compare. The stored
   package-manager pin is the whole `packageManager` string. The
   compared version is the text after `pnpm@`. The running version is
   the trimmed output of `pnpm --version`. A correct checkout must be
   able to pass, and this is the compare `REQ-HRN-015` already states
   for the host script. The install check uses the same compare.
3. Game content (`REQ-HRN-001`). The shell renders one heading whose
   accessible name and text are `Mr. White`, and no other text. The
   sentence that excludes a role whose name is the app title does not
   add a screen. Feature `001` does not render a role. A later spec
   owns role reveal.
4. JSON-LD keys (`REQ-HRN-019` and `REQ-HRN-018`). The `jsonLd` check
   keeps only `expected.context` and `expected.type`. An unknown key
   still fails. The home route still emits `name` and `url`. A unit
   test in `tests/`, named with `[REQ-HRN-018]`, asserts those two
   fields. The YAML case does not gain keys.
5. Custom-code hook (`REQ-HRN-019`). `loadCases` is the load path.
   It validates the case with the Zod schema, and it scans
   `automation/runner/` and `automation/registry/` for `eval(`,
   `new Function`, or `customCode`. A `code` key fails in the schema.
   A hook string fails in the scan, and the failure names the case
   being loaded. The scenario whose When step says the schema
   validates the hook calls `loadCases`, so both rules run.

The host-build example `pnpm@12.26.0` in the spec is a parse example,
not a second pin. `scripts/host-build.ts` contains the exact text of
`.node-version` and the exact `packageManager` string because
`REQ-HRN-015` says the file contains that text. A test fails if those
bytes drift from the two files.

The configuration test reads these `app.config.ts` fields:
`name`, `android.package`, `ios.bundleIdentifier`,
`ios.deploymentTarget`, and the plugin value
`android.minSdkVersion`. `ios.deploymentTarget` is the built-in iOS
field. `android.minSdkVersion` is the plugin field named above.

### CI check for branch protection

The workflow file is `.github/workflows/ci.yml`. The workflow `name`
is `CI`. It has one job. The job id is `ci` and the job `name` is
`ci`. There is no matrix.

Branch protection on `main` must require this status check and no
other check from this workflow:

`CI / ci`

That string is the check GitHub reports for a workflow named `CI`
with a job named `ci`. Owner-only step 3 in the PRD is this name.

The workflow runs on `pull_request` types `opened`, `synchronize`,
and `reopened`, on one runner image, `ubuntu-latest`. Checkout uses
`fetch-depth: 0`. The only actions are the three SHAs above. The
setup-node step sets `node-version-file` to `.node-version`, so the
job uses Node.js 22.23.5 before `pnpm install:check`. The pnpm setup
step reads `packageManager` and takes no separate version input.
Every step has a non-empty `name`. The step `run` values are only:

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

No step and no job sets `continue-on-error`. No `run` ignores a
failure or matches the deploy pattern in `REQ-HRN-013`. The file
does not reference a secret. It does not run the pre-commit hook,
`scripts/host-build.ts`, `pnpm build:android`, `pnpm build:ios`, or
`eas build`. A unit test parses the workflow with `yaml` and fails
on any of those breaks, including a job `continue-on-error` set to
`true`.

### `REQ-HRN-001`. Shell app

One Expo codebase. `app.config.ts` exports `name` `Mr. White`, `slug`
`mr-white` (the Expo config type requires `slug`), `android.package`
and `ios.bundleIdentifier` `org.uyil.mrwhite`,
`ios.deploymentTarget` `16.4`, `web.output` `static`, and the
`expo-build-properties` plugin with `android.minSdkVersion` 24.
Compile SDK 37 and target SDK 36 stay on the React Native 0.88
template defaults. The spec does not ask the config file to repeat
them.

Routes: `src/app/index.tsx` only, plus `src/app/_layout.tsx`. The
screen is one heading, accessible name `Mr. White`, and no other
text. The web document title equals `name`.

Tests: a configuration test reads the fields above; a case with id
`REQ-HRN-001` opens `/` and finds the heading. The Android and iOS
launch scenario stays `unavailable` until the owner-only accounts
exist.

### `REQ-HRN-002`. Deterministic installs

`.node-version` and `package.json` `engines.node` are `22.23.5`.
`packageManager` is `pnpm@12.26.0`. Every direct dependency is an
exact version from the tech stack, including expo-build-properties
58.0.12 once the owner clears its pending mark. The lockfile is
committed. `pnpm install:check` is `node scripts/install-check.ts`.
It applies the exact-version rule and the runtime and
package-manager compare above, including a failure that names
`runtime` when the two runtime pin fields differ.
`pnpm install --frozen-lockfile` is the frozen install. The
frozen-install failure test runs it in a temp tree with a range edit
and no lockfile update, and asserts a non-zero exit and an unchanged
`node_modules`.

### `REQ-HRN-003`. Strict type checking

`tsconfig.json` turns on every Language option in the tech stack.
`include` is every `.ts` and `.tsx` file. `exclude` is only
`node_modules/`, `dist/`, `coverage/`, `docs/api/`, and
`playwright-report/`. `pnpm typecheck` runs `tsc --noEmit` and then
checks that every `.ts` and `.tsx` file outside those directories is
in `tsc --listFilesOnly`. A file that is missing fails the command
and the output names the file.

### `REQ-HRN-004`. Lint and format

`pnpm lint` runs ESLint, then markdownlint-cli2. `pnpm format:check`
runs `prettier --check`. ESLint is a flat config, `eslint.config.ts`,
with `linterOptions.noInlineConfig` true and `--max-warnings 0`. It
covers `src/`, `tests/`, `automation/`, `scripts/`, `app.config.ts`,
`eslint.config.ts`, and `jest.config.ts`. The plugins and the
strictest or recommended configs are the ones in the tech stack.
`any` fails. Comments fail except a `/**` block that whitespace alone
separates from an export. Exported functions and components need a
summary, one described `@param` per parameter, and a described
`@returns`. Exported types need a summary only. Default export is
allowed only for the files `REQ-HRN-004` names.

Markdownlint enables every rule. A rule is turned off only when both
`.markdownlint-cli2.yaml` and `markdownlint-exceptions.md` name it,
and the row's conflict is `Prettier` or `Markdown tables`. The
Implement gate records a row only for a rule that actually conflicts.
The configuration test fails a disabled rule with no row.

### `REQ-HRN-005`. Pre-commit hook

`lefthook.yml` at the repo root. On `pre-commit` it runs `pnpm lint`
on the staged `.ts`, `.tsx`, and `.md` files, and `pnpm format:check`
on the staged files Prettier formats. It does not run the type check,
the tests, the export, or traceability. `package.json` `prepare` runs
the hook install. The README says `git commit --no-verify` and
`LEFTHOOK=0` skip the hook, and that CI still runs lint and format.
The hook adds no skip flag of its own.

### `REQ-HRN-006`. Unit tests and coverage

`pnpm test` runs Jest on `tests/**/*.test.ts` and
`tests/**/*.test.tsx` with coverage, then a coverage script. The
script reads `coverage/coverage-final.json` and fails if any file
under `src/` with executable statements is under 100% lines,
branches, functions, or statements. It names that file. A file with
no executable statements is not a gap. `tests/` and `automation/` are
not collected. `coverage/` is gitignored. `fast-check` is a direct
exact dependency. No property test is added. A configuration test
fails if `fast-check` is absent from `package.json`. A file under
`tests/` can import it.

### `REQ-HRN-007`. Web end-to-end tests

`pnpm test:e2e` serves `dist/` with the Expo 58.1.1 serve command and
runs Playwright. One project, `chromium`, and no other browser. Cases
load only from `automation/cases/`. One test per case file. The HTML
reporter is the only reporter. Screenshots and traces are kept only
on failure, under `playwright-report/`, which is gitignored. The
shell heading locator is the heading role and the name `Mr. White`.
If `dist/index.html` is missing, the command exits non-zero before a
browser starts, and the output contains
`missing export: dist/index.html`.

The `automation/` tree is only the folders `REQ-HRN-007` lists.
`automation/components/` contains `.gitkeep` and nothing else.

### `REQ-HRN-008` through `REQ-HRN-011`. Traceability

`pnpm traceability` is `node scripts/traceability.ts`. It uses `yaml`
2.9.1 for front matter.

The check counts a `test` or `it` once, and only in a file the unit
runner loads: `tests/**/*.test.ts` and `tests/**/*.test.tsx`. A
helper under `tests/` that the runner does not load is not a test.
It counts each `automation/cases/*.yaml` file once. The Playwright
test registered for a case is not a second test. A unit test
references an
ID only when the name contains `[REQ-AREA-NNN]` with the brackets and
the ID matches `REQ-[A-Z]+-[0-9]{3}`. A tag `@REQ-AREA-NNN` also
counts. A case `id` is the ID without brackets.

Live IDs come from the PRD while feature `status` is not `Delivered`,
and from the spec when it is. A heading lists an ID only under
Requirements and only when it begins with the heading form in the
spec. A superseded spec is dropped when a later `Delivered` feature's
PRD `supersedes` list contains that PRD path. Paths use `/`.

The base ref is `origin/main`, else `main`, else the check fails and
names `main`. The diff is `git diff --name-only --no-renames` from
`git merge-base HEAD <base ref>` to `HEAD`. The check does not fetch.
An implementation file is any changed path that is not `LICENSE`,
does not end in `.md`, and does not start with `SDD/`. The comparison
is case-sensitive. A diff touches a feature when a path equals
`SDD/specs/<feature>` or starts with `SDD/specs/<feature>/`.

When the diff has an implementation file, the check includes every
`Delivered` feature and every not-`Delivered` feature the diff
touches. If at least one feature is not `Delivered` and the diff
touches none of those, the check fails and names each of them. When
the diff has no implementation file, only `Delivered` features are
checked for missing tests.

`REQ-HRN-011` compares `status` on the PRD and on
`SDD/specs/<feature>/status.md` only. `spec.md` front matter is not
the feature status. The allowed values are `Draft`, `Ready`,
`Approved`, and `Delivered`. A missing `SDD/decisions/` directory or
a missing ADR does not fail the check. A `Delivered` feature with no
spec fails. A feature that is not `Delivered` may lack a spec.

The sentence in `SDD/_shared/traceability.md` that says the CI check
is not built stays until the Deliver gate, which updates it.

### `REQ-HRN-012`. API docs

`pnpm run docs` runs TypeDoc on the exports under `src/` and writes
`docs/api/`. Any warning or non-zero exit fails the command.
`docs/api/` is gitignored. Generated docs are not committed. Bare
`pnpm docs` is reserved by pnpm `12.26.0`; see
[ADR-0001](../../decisions/ADR-0001-pnpm-run-docs.md).

### `REQ-HRN-013`. CI

The workflow in the CI section above. The two scenarios that need a
live GitHub Actions run stay `unavailable` until the owner enables
Actions. The workflow-file scenarios are unit tests and run locally.

### `REQ-HRN-014`. Deterministic web export

`pnpm export:web` writes `dist/`, including `dist/index.html`,
`dist/sitemap.xml`, and `dist/robots.txt`. A missing one of those
fails the command and names the path. The export embeds no absolute
path, timestamp, or random build id. `dist/` is gitignored.

`pnpm determinism` builds two exports of the same commit in two temp
directories at different absolute paths, on the same runner, and
compares relative paths and SHA-256 bytes. It does not delete the
workspace `dist/`, so the later end-to-end steps still have an
export. A difference fails the command and names each relative path.

The requirement stays strict. This feature adds no ADR. If a tool
embeds bytes that cannot be removed, Implement stops for an ADR and
the owner's decision, as the spec already says.

### `REQ-HRN-015`. Deploy

No CI deploy and no host secret. `scripts/host-build.ts` contains the
pin text, checks the running runtime and package manager with the
compare above, then runs `pnpm install --frozen-lockfile`, then
`pnpm export:web`. A mismatch exits non-zero, names `runtime` or
`package manager`, and does not install or export. A failed install
returns that status and does not export. The CI export step runs
`pnpm export:web` and does not run the host script. The README
documents `node scripts/host-build.ts`. The production scenario stays
`unavailable` until the owner connects the host.

### `REQ-HRN-016`. Native builds

`eas.json` defines the build profiles. `pnpm build:android` runs
eas-cli with the profile that produces an APK.
`pnpm build:ios` runs eas-cli with the profile that produces an iOS
simulator build. `pnpm build:ios -- --device` runs eas-cli with the
profile that produces a build for a registered iOS device. The
commands are not in CI and not in `pnpm check`. The credential
checks run first, in the order and with the names `REQ-HRN-016`
lists. A missing credential exits non-zero, prints
`missing credential: <name>`, and does not start a build. The
repository does not contain credentials. The README documents both
commands, including `pnpm build:ios -- --device`. The launch
scenarios stay `unavailable`. Tests stub each credential query the
spec names: no Expo account fails both commands with
`missing credential: Expo account`; an Expo account and no Android
keystore fails `pnpm build:android` with
`missing credential: Android keystore`; an Expo account and no Apple
Developer certificate fails `pnpm build:ios -- --device` with
`missing credential: Apple Developer certificate`; an Expo account
and a certificate, with no provisioning profile, fails that device
command with `missing credential: iOS provisioning profile`.

### `REQ-HRN-017`. Local commands

`package.json` scripts are the commands in the `REQ-HRN-017` table.
`pnpm check` does not follow that table's row order. It runs, with
`&&`, in this order: `pnpm install:check`, `pnpm lint`,
`pnpm format:check`, `pnpm typecheck`, `pnpm test`,
`pnpm export:web`, `pnpm determinism`, `pnpm test:e2e`,
`pnpm test:seo`, `pnpm traceability`, and `pnpm run docs`. Export runs
before the browser commands, so a clean checkout can exit zero. It
does not run the frozen install, the native builds, or the host
script. The first failure stops the chain. The README documents
every table row. The workflow test asserts each CI check step's
`run` is a command the README documents.

### `REQ-HRN-018`. Indexable website

The route list is computed from `src/app/` by the four steps in the
spec. Unit tests feed those steps the spec's examples (`index`,
`rules/index`, `(site)/about`) and expect `/`, `/rules`, and
`/about`. This feature's only route file is `src/app/index.tsx`, so
the only route is `/`.

The home route sets the title, description, canonical URL, Open Graph
tags, and the one JSON-LD object to the values `REQ-HRN-018` lists.
`pnpm export:web` writes `sitemap.xml` from that route list after the
static export: the `urlset` namespace in the spec, each canonical URL
once, route-path order, and no `lastmod`, `changefreq`, or
`priority`. `public/robots.txt` is the source of `dist/robots.txt`
and contains the three lines the spec lists and no `Disallow` line.

`pnpm test:seo` serves `dist/` and runs only cases whose tags include
`seo`, in Chromium with JavaScript disabled. Those cases use id
`REQ-HRN-018`. A missing `dist/index.html` fails before a browser
starts, with the same missing-export output as `REQ-HRN-007`.

### `REQ-HRN-019`. YAML cases

Zod 4.6.7, strict object schemas. The case shape, the step `open`,
and the checks `heading`, `title`, `meta`, `canonical`, `openGraph`,
`jsonLd`, `sitemap`, and `robots` are exactly the keys in the spec.
One page, `shell`, in `automation/pages/shell.ts`. Registries are
const objects with string-literal keys and direct method references.
Lookup is an own-key read. No reflection.

`extends` is a case `name`, not a path. Files are read in ascending
relative-path order. Cycles fail and name the lexicographically
smallest `name` in the cycle. Resolved steps and checks concatenate
from the root through the child. The child's `id`, `name`, and `page`
win. Tags are the unique union, sorted ascending. Tests register in
ascending resolved `name`. Duplicate names fail and name both paths.

Forbidden keys `selector`, `code`, `hook`, `script`, and `eval` fail
at any depth. The hook scan is the rule in the wordings section.
Schema, registry, and unknown-name tests live in `tests/`.

Feature `001` ships these cases, and no others:

- id `REQ-HRN-001`, page `shell`, step `open` with path `/`, check
  `heading` with name `Mr. White`.
- id `REQ-HRN-007`, page `shell`, step `open` with path `/`, check
  `heading` with name `Mr. White`.
- id `REQ-HRN-018`, tags include `seo`, page `shell`, step `open`
  with path `/`, check `heading` with name `Mr. White`, then the
  title, meta description, canonical URL, Open Graph tags, JSON-LD
  context and type, sitemap URLs, and robots sitemap URL. `name` and
  `url` inside JSON-LD stay on the unit test from the wordings
  section.

### Deliver

At Deliver, set the feature `status` to `Delivered` and move the live
ID source to the spec, as the workflow requires. Update the one
sentence in `SDD/_shared/traceability.md` that says the CI check is
not built, so it names `pnpm traceability`. Do that in the Deliver
change, not in this plan change.

## Risks

expo-build-properties 58.0.12 is listed in the tech stack as
PENDING OWNER APPROVAL. `REQ-HRN-001` says `app.config.ts` sets the
Android minimum to API 24, and Expo's Android config has no field
for it. The plan uses plugin key `android.minSdkVersion`. Tasks and
Implement must not install the package until the owner approves the
pin. The exact words to log are `Approved expo-build-properties
58.0.12`. If the owner rejects the pin, this plan is revised before
Tasks. No other pin change is recommended.

`REQ-HRN-014` can still fail if the Expo export embeds a path or a
clock. The plan does not relax the check. A failed attempt to remove
that input stops for an ADR and the owner, which the spec already
requires.

`status` values and transitions: [workflow](../../_shared/workflow.md).
