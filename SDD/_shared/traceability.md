# Traceability

- A unit test carries `[REQ-...]` in the test name.
- An end-to-end test carries `[REQ-...]` in its name.
- Tests MUST ship in the same pull request as the implementation.
- Every requirement MUST have at least one test tagged with its REQ ID.
- Every test references a requirement.
- A pull request MUST NOT be opened until those tests pass.

A CI check for this is planned. It is not built yet.
