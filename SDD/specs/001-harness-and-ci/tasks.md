# Tasks: Harness and CI

## Source spec

[spec](spec.md). Plan: [plan](plan.md).

## Tasks

- [ ] T1. `REQ-HRN-002`. Create `.node-version`, `package.json` with
      exact pins from the tech stack (`packageManager`, `engines`, every
      direct dependency including `expo-build-properties` `58.0.12` and
      `zod` `4.6.7`), and commit `pnpm-lock.yaml` from a frozen install.
- [ ] T2. `REQ-HRN-001`. Add `app.config.ts`, `eas.json`,
      `src/app/_layout.tsx`, and `src/app/index.tsx` shell screen.
- [ ] T3. `REQ-HRN-003`. Add `tsconfig.json` with every Language option
      and the typecheck file-list guard.
- [ ] T4. `REQ-HRN-004`. Add `eslint.config.ts`, Prettier config,
      `.markdownlint-cli2.yaml`, and `markdownlint-exceptions.md`.
- [ ] T5. `REQ-HRN-005`. Add `lefthook.yml` and `prepare` hook install.
- [ ] T6. `REQ-HRN-006`. Add `jest.config.ts` and coverage check
      script; pin `fast-check`.
- [ ] T7. `REQ-HRN-007` `REQ-HRN-019`. Add `automation/` tree, Zod
      schema, registries, runner, shell page object, fixtures, and
      Playwright config.
- [ ] T8. `REQ-HRN-008` `REQ-HRN-009` `REQ-HRN-010` `REQ-HRN-011`. Add
      `scripts/traceability.ts`.
- [ ] T9. `REQ-HRN-012`. Add `typedoc.json` and docs script.
- [ ] T10. `REQ-HRN-013`. Add `.github/workflows/ci.yml` with
      SHA-pinned actions and the required check steps.
- [ ] T11. `REQ-HRN-014` `REQ-HRN-018`. Add export, sitemap, robots,
      and determinism scripts.
- [ ] T12. `REQ-HRN-015`. Add `scripts/host-build.ts`.
- [ ] T13. `REQ-HRN-016`. Add native build scripts with credential
      checks.
- [ ] T14. `REQ-HRN-017`. Wire every `package.json` script and
      `pnpm check`; update `README.md` and `.gitignore`.
- [ ] T15. `REQ-HRN-001` through `REQ-HRN-019`. Add unit tests in
      `tests/` and the three YAML cases in `automation/cases/`.
