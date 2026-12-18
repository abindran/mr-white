# Mr. White

Pass-and-play party game for the website, Android, and iOS from one
codebase.

## Runtime

- Node.js version: see `.node-version` (`22.23.5`)
- Package manager: `pnpm@12.26.0` (`packageManager` in `package.json`)

## Checks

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

## Native builds

- Android APK: `pnpm build:android`
- iOS simulator: `pnpm build:ios`
- iOS device: `pnpm build:ios -- --device`

Native builds are on demand. CI does not run them and does not hold
signing credentials.

## Host build

Cloudflare Pages build command:

```bash
node scripts/host-build.ts
```

## Pre-commit hook

`pnpm install` installs the lefthook pre-commit hook. The hook runs
lint and the format check on staged files. It does not run the type
check, tests, web export, or traceability check.

`git commit --no-verify` and `LEFTHOOK=0` skip the hook. CI still runs
lint and the format check.
