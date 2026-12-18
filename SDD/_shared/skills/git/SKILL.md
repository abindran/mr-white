---
name: git
description: >
  MUST be loaded before any branch, commit, push, or pull request
  work. It holds every git rule and step. Other files link here and do
  not restate it.
---

# Git

This file is the only home of the git rules. The owner merges. The
AI NEVER merges.

## Rules

- NEVER commit or push directly to `main`.
- NEVER create a branch without these steps.
- NEVER open a pull request without the PR template and a review
  verdict recorded in the feature status file.
- ALWAYS squash-merge to one commit. NEVER merge-commit or
  rebase-merge. The squash commit message is the PR title.
- The AI NEVER merges, and NEVER enables auto-merge.
- NEVER merge when CI fails.
- NEVER amend a pushed commit or force-push, except
  `--force-with-lease` on a branch the AI opened, after a rebase.

## Change types

| Type          | Use for                                             |
| ------------- | --------------------------------------------------- |
| `feature`     | A new feature.                                      |
| `bugfix`      | A bug fix.                                          |
| `build`       | A dependency, build change, or third-party upgrade. |
| `enhancement` | An improvement to an existing feature.              |
| `hotfix`      | An urgent production fix.                           |
| `docs`        | A change to documents only, with no code or config. |

## Branch

1. Pick one change type from the table.
2. Build `<type>__<short_description>`.
   - Use lowercase letters, digits, and underscores only.
   - Put a double underscore after the type.
   - Separate words with a single underscore.
3. Validate the name against:

   `^(feature|bugfix|build|enhancement|hotfix|docs)__[a-z0-9]+(_[a-z0-9]+)*$`

4. Update `main`, then create the branch from that `main`.

Examples:

- `feature__three_pane_new_ui`
- `bugfix__zone12_modal_not_closed_on_transition`
- `build__ember_1_7_0_upgrade`
- `enhancement__rest_2_0`
- `docs__update_glossary`

The type and the PR title prefix MUST match.

## Commit

1. Make one commit for each logical change.
2. Write a short imperative message that says what changed.
3. Stage only the files of that change.
4. Push the branch with `git push -u origin <branch>`.

## Pull request

1. Confirm the review verdict in the feature status file. Follow
   [review](../review/SKILL.md).
   - The verdict MUST be `Pass`.
   - After the second review round, a verdict of `Changes needed`
     with no open Blocker also passes this gate. List every leftover
     Should-fix and Nit in the pull request Summary.
   - An open Blocker stops the pull request. Ask the owner.
2. Check the branch name against the Branch step.
3. Run lint and tests locally. Follow
   [traceability](../../traceability.md). A docs-only change runs the
   checks that apply and records the rest as `not applicable` in the
   Validation table.
4. Pick the template.
   - `bugfix__` and `hotfix__`: `?template=bugfix.md`.
   - Every other branch: the default template.
5. Fill every section.
   - Spec: path to the spec, or N/A.
   - Requirements: REQ IDs, or N/A.
   - Summary: why, and what. List the owner-only steps of the
     feature, and the leftover review findings.
   - Bug fix also: Current behavior, Expected behavior, Root cause.
   - QA: the spec's Given/When/Then scenarios.
   - Validation: copy the table from the feature status file. Follow
     [status](../../templates/status.md).
6. Target `main`.
7. Title: `[CHANGE_TYPE] Short description`.
   `CHANGE_TYPE` MUST be `FEATURE`, `BUGFIX`, `BUILD`,
   `ENHANCEMENT`, `HOTFIX`, or `DOCS`, and MUST match the branch
   prefix. It MUST match
   `^\[(FEATURE|BUGFIX|BUILD|ENHANCEMENT|HOTFIX|DOCS)\] \S.*$`.
   Example: `[BUILD] Decide tech stack`.
   NEVER use another title format.
8. Hand the pull request to the owner. The owner squash-merges it with
   the title as the commit message.

## Rebase

1. Fetch `main`.
2. Rebase the branch onto `origin/main`. NEVER merge `main` into the
   branch.
3. Resolve each conflict by keeping the behavior the approved spec
   names. When code and a spec disagree, stop and ask the owner.
4. Run the checks again.
5. Push with `--force-with-lease`.

## A merge landed before cleanup

The owner may squash-merge the pull request before the AI finishes.

1. Fetch `main` and check out `main`.
2. Confirm the squash commit is on `main`.
3. Delete the local branch. NEVER reuse its name.
4. If commits remain that the squash did not take, create a new branch
   from `main` for them, and open a new pull request.
5. Do not edit a `Delivered` PRD. Follow
   [workflow](../../workflow.md).
