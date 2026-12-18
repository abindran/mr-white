# Traceability

- A unit test carries `[REQ-...]` in the test name.
- A Playwright test carries the `@REQ-...` tag. Its case `id` is the
  REQ ID.
- Unit, property, and golden tests live in `tests/`.
- All Playwright automation lives in the top-level `automation/`
  folder.
- Neither folder is a coverage target.
- Tests MUST ship in the same pull request as the implementation.
- Every requirement MUST have at least one test tagged with its REQ ID.
- Every test references a requirement.
- A pull request MUST NOT be opened until those tests pass.

A CI check for this is planned. It is not built yet.
