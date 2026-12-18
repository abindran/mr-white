# ADR-0001: API docs command is `pnpm run docs`

## Status

Accepted.

## Context

Feature `001` (`REQ-HRN-012`, `REQ-HRN-013`, `REQ-HRN-017`) names
the API documentation command as `pnpm docs`. The tech stack pins
`pnpm@12.26.0`. In that release, bare `pnpm docs` is a built-in
command that opens a package's documentation in the browser. It does
not run the repository `docs` script in `package.json`.

The TypeDoc script remains named `docs` in `package.json`. The only
way to invoke that script under the pinned package manager is
`pnpm run docs`.

## Decision

The repository API-docs command is `pnpm run docs`. Spec, plan, CI,
`pnpm check`, README, and tests use that form. Bare `pnpm docs` is
not the harness docs command.

## Consequences

- Docs generation, CI, and `pnpm check` call `pnpm run docs`.
- Spec and plan wording for Feature `001` match that command.
- Future features that need API docs generation use `pnpm run docs`
  unless a later ADR changes the package manager or command name.
