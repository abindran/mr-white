---
status: Ready
supersedes: []
---

# PRD: Bright playful card UI

Feature `004`. Status record:
[status](../../specs/004-playful-card-ui/status.md).

## Problem

Feature `002` shipped a complete pass-and-play Mr. White game on web,
Android, and iOS. The screens work, keep secrets, and meet the harness
rules, but the visual presentation is a bare functional shell: flat
gray buttons, default text, and no shared card language. Feature `003`
added Maestro native preview so reviewers can screenshot the real UI.
Without a bright, playful, card-centric redesign, the game still looks
unfinished on phones and on the website, even though the rules and
smoke flows are ready.

## Users

- Players at one table. They share one device, need fast pass-and-play,
  and must never see another player's word on a hand-off screen.
- The device holder. The player who currently holds the shared device
  and needs large, obvious controls under thumbs.
- Website visitors. They land on `/`, read `/rules`, and start a
  session in the browser.
- The owner. Approves the PRD, the spec, and the plan, and merges.
- Developers and LLMs. They need Feature `003` Maestro flows and
  Playwright cases to keep working, or to be updated in lockstep when
  a visible string must change.

## Goals

- A bright, upbeat, high-contrast light color system with warm playful
  surfaces, lively accent colors, and strong legibility on phones and
  desktop web. Default presentation is light mode, not dark mode.
- A card-centric visual language across every game screen: Home,
  Setup (player count, player names, role distribution), Pass/Hand-off,
  Role/Word Reveal, Clue Round, Voting/Elimination, Mr. White's final
  guess, and Results/Scoreboard, plus visual polish on `/rules` that
  keeps Feature `002` SEO content present in static HTML.
- Tactile card chrome: crisp borders, soft elevation shadows, rounded
  pill controls, and clear primary actions, implemented with React
  Native `StyleSheet` and existing primitives only.
- Playful, responsive touch targets and clean layout on small mobile
  viewports (iPhone and Android) and on desktop web, without slowing
  pass-and-play or reducing clarity.
- Preserve every Feature `002` game rule, seeded determinism,
  offline-first word list and scoreboard behavior, 100% `src/`
  coverage, and zero-warning `pnpm check`.
- Stay compatible with Feature `003` Maestro flows under
  `automation/maestro/` and with Playwright cases under
  `automation/cases/`. Prefer keeping the live accessibility labels
  and visible strings those suites already assert. IF a visual change
  must rename a string those suites assert, THEN the same feature
  shall update the Maestro flow, the Playwright cases or page
  objects, and the tagged Feature `003` unit tests in the same
  change set. Native visual confirmation uses the opt-in
  `native-preview` workflow.
- Stay inside [tech stack](../../project/tech-stack.md). No new npm
  packages in this feature.

## Non-goals

- Changing Feature `002` game rules, win conditions, voting, scoring,
  word-list selection, or session state-machine order.
- Online multiplayer, accounts, backends, ads, analytics, or
  translations.
- Dark-mode theming, user-selectable themes, or brand illustration
  packs.
- New SEO routes, Open Graph images, or store listing work.
- New direct npm dependencies, UI kits, icon fonts, or animation
  libraries.
- Replacing Playwright with Maestro, or making Maestro part of
  `pnpm check`.
- Pixel-diff screenshot baselines in CI.
- Full native win-path Maestro coverage beyond Feature `003` smoke.

Tools and versions live only in
[tech stack](../../project/tech-stack.md). This PRD does not restate
them. Terms are in [glossary](../../project/glossary.md). Constitution
rules are in [constitution](../../project/constitution.md).

## Changes

- `REQ-VIS-001` added. Shared bright playful visual tokens for light
  surfaces, accents, text, borders, shadows, and pill controls.
- `REQ-VIS-002` added. Shared card chrome used as the primary layout
  container on game screens.
- `REQ-VIS-003` added. Home, Setup, Hand-off, Reveal, Clue Round,
  Voting, Elimination, Guess, Summary, Scoreboard, and Rules receive
  the playful card redesign on web, Android, and iOS.
- `REQ-VIS-004` added. Hand-off, Clue Round, and other private-step
  screens keep Feature `002` privacy: no word, role, or other secret
  leaks through layout, labels, or decorative content.
- `REQ-VIS-005` added. Touch targets and responsive layout stay clear
  and fast on small phones and desktop web.
- `REQ-VIS-006` added. Feature `002` game behavior, determinism,
  offline-first storage, SEO content rules, 100% `src/` coverage, and
  zero-warning `pnpm check` stay required.
- `REQ-VIS-007` added. Feature `003` Maestro smoke strings and
  Playwright accessible names stay compatible, or update in the same
  change set; native visual checks use `native-preview`.
- `REQ-VIS-008` added. No unapproved packages; styling stays on
  approved React Native and Expo primitives.
- Feature `002` `REQ-UI-001` through `REQ-UI-008`, `REQ-SCR-001`,
  `REQ-SCR-002`, and `REQ-SEO-001` through `REQ-SEO-003` kept for
  screen behavior and SEO. This feature changes presentation only.
- Feature `003` `REQ-NPV-001` through `REQ-NPV-007` kept. This feature
  does not supersede Feature `002` or Feature `003`.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area token is `VIS`.

An ID is listed by this PRD when a heading under this Requirements
section begins with ``### `REQ-<AREA>-<NNN>` ``. A mention of an ID
outside such a heading does not list it.

### `REQ-VIS-001`. Bright playful visual tokens

The system shall provide one shared light-mode visual token set used
by the redesigned screens. The token set shall define:

- a warm light surface color for page backgrounds,
- a high-contrast primary text color,
- at least two lively accent colors for primary actions and
  highlights,
- card surface, border, and soft elevation shadow values,
- pill-shaped control styling for primary buttons and compact chips.

The default theme shall be bright and light. The redesign shall not
ship dark mode as the default. Contrast between text and its
immediate background shall meet the Spec-time thresholds named in
Open question 4 once the owner answers that question.

Tokens shall live in repository source under `src/` as plain TypeScript
or `StyleSheet` values. IF Plan proposes a shared tokens module path,
THEN Implement shall use that path. This docs gate does not invent
file names beyond that rule.

- Given the redesigned app on web, Android, and iOS,
  When a player opens Home and Setup,
  Then both screens use the same light surface, accent, border, and
  pill token values rather than one-off hard-coded grays.
- Given primary body text on a card surface,
  When a player reads the screen on a phone-width viewport,
  Then the text remains high-contrast against that surface.

### `REQ-VIS-002`. Shared card chrome

The system shall present primary game content inside card containers
that share one chrome pattern: rounded corners, a crisp border, a soft
elevation shadow, and internal padding large enough for thumbs.

Primary actions shall use pill-shaped controls from
[`REQ-VIS-001`](#req-vis-001-bright-playful-visual-tokens). Cards are
the intentional interaction and content containers for this feature;
they are not decorative empty boxes around every paragraph on `/rules`.

- Given Setup, Hand-off, Reveal, and Clue Round,
  When each screen renders,
  Then the primary content sits in a card that uses the shared border,
  radius, shadow, and padding pattern.
- Given a primary action such as Start setup or Start session,
  When it renders,
  Then it uses the shared pill control styling.

### `REQ-VIS-003`. Card redesign across game screens

The system shall apply the playful card redesign on web, Android, and
iOS to all of the following:

1. Home play-entry landing (`/`).
2. Setup, including player count, player names, and role distribution.
3. Pass/Hand-off.
4. Role/Word Reveal.
5. Clue Round.
6. Voting and Revote.
7. Elimination.
8. Mr. White's final guess.
9. Session summary (Results).
10. Scoreboard.
11. Rules (`/rules`), with Feature `002` how-to-play content still
    present in the exported HTML before any script runs.

Session behavior and navigation order shall match Feature `002`. This
requirement changes presentation only.

- Given a valid three-player session on web,
  When the device holder walks Home → Setup → each Hand-off and
  Reveal → Clue Round → each Vote Hand-off and Vote (and Revote when
  tied) → Elimination → Guess when Mr. White is eliminated → Summary,
  Then each of those screens shows the shared card chrome and light
  playful tokens, in Feature `002` session order.
- Given the served web export with JavaScript turned off,
  When `/` and `/rules` open,
  Then each page still holds its Feature `002` visible SEO content,
  including the brand text `Mr. White` on `/` and how-to-play content
  that names Civilian, Undercover, and Mr. White on `/rules`.
- Given the same session seed and setup on Android and on iOS,
  When those targets render the same stage,
  Then presentation follows the same token and card rules as web.

### `REQ-VIS-004`. Privacy-preserving hand-off and private steps

WHILE a Hand-off screen is visible, the system shall show no word, no
role, and no other secret, including in card titles, helper text,
decorative labels, accessibility labels, and placeholders.

WHILE a Clue Round screen is visible, the system shall show no word
and no role, matching Feature `002` `REQ-UI-004`. Card chrome,
speaking-order lists, and decorations shall not reveal a word or role.

WHEN a private Reveal, Vote, Revote, or Guess step is shown, the
system shall show only the secrets Feature `002` already permits for
that step. The redesign shall not expose another player's word or an
upcoming player's word through layout previews, stacked cards, or
animations.

The constitution carve-out for public elimination roles and end-of-
session summary roles and words remains in force.

- Given the next player is Ada and the Hand-off screen is shown,
  When anyone views that screen without confirming,
  Then Ada's word and role stay hidden, and the card content names the
  pass target without revealing a secret.
- Given Bea is on the Reveal screen with word "Apple",
  When Bea views the reveal card,
  Then the card shows Bea's own secret only and does not show another
  player's word.
- Given the Clue Round screen for alive players,
  When the speaking-order card is shown,
  Then it highlights the current speaker and shows no word and no
  role.

### `REQ-VIS-005`. Touch targets and responsive layout

The system shall keep primary tap targets large enough for thumbs on
small mobile viewports and shall keep the card layout readable without
horizontal scrolling for the main play path on common phone widths and
on desktop web.

WHEN the viewport is narrow, the system shall stack card content
vertically and keep primary actions reachable without covering the
secret or the pass instruction. Primary tap targets shall meet the
Spec-time minimum named in Open question 4 once the owner answers
that question. WHEN the viewport is wide, the system shall keep the
same card language without turning the first viewport into a dense
dashboard of unrelated panels.

The redesign shall not add extra confirmation steps that slow
pass-and-play beyond the Feature `002` hand-off and private-step
confirms.

- Given an iPhone-width viewport on web or iOS,
  When Setup and Hand-off render,
  Then primary actions remain tappable and the main card content fits
  without horizontal scrolling.
- Given a desktop-width web viewport,
  When Home and Clue Round render,
  Then each screen still reads as one clear play surface with the
  shared card language, not a multi-widget dashboard.

### `REQ-VIS-006`. Preserve Feature `002` behavior and harness

The system shall keep Feature `002` game rules, seeded determinism,
offline word-list and scoreboard behavior, and SEO route contracts
unchanged. The redesign shall not alter engine outputs for a fixed
seed and setup.

CI and local `pnpm check` shall continue to enforce 100% of lines,
branches, functions, and statements under `src/`, and shall fail on
any lint, type, format, or documentation warning.

- Given the same seed and the same valid setup twice after the
  redesign,
  When both sessions are created,
  Then player order, roles, word pair, and first-round speaking order
  match across both sessions exactly as Feature `002` requires.
- Given a clean checkout with dependencies installed,
  When `pnpm check` runs after the redesign lands,
  Then the command exits zero with zero warnings and with full `src/`
  coverage.

### `REQ-VIS-007`. Maestro and Playwright compatibility

The system shall keep Feature `003` Maestro smoke under
`automation/maestro/smoke.yaml` and the Playwright cases and page
objects under `automation/` able to target the redesigned UI.

The redesign shall prefer preserving every live visible string and
accessibility label those suites already assert. That surface includes
at least:

- Maestro smoke pins: `Mr. White`, `Start setup`, `How to play`,
  `Back to Mr. White`, `Setup`, `Player count`, `Player names`,
  `Civilian count`, `Undercover count`, `Mr White count`,
  `Start session`, `Pass the device`, labels ending with `is ready`,
  `Your secret`, `Hide secret`, headings that begin with `Clue round`,
  `Speaking order`, and labels that begin with `Current speaker`
- Playwright page-object pins beyond the smoke list, including
  `Open scoreboard`, `Next speaker`, headings `Vote` and `Revote`,
  labels that begin with the word `Voter`, buttons that begin with
  `Vote for`, heading `Eliminated`, labels matching eliminated-player
  role reveal text, `Continue after elimination`, heading
  `Mr. White guess`, `Civilian word guess`, `Submit guess`, heading
  `Session summary`, heading `Scoreboard`, `No scores yet`,
  `Reset scoreboard`, `Confirm reset scoreboard`,
  `Cancel reset scoreboard`, `New setup`, `Players and roles`, labels
  that begin with `Pass the device to`, labels that begin with
  `Civilian word`, labels that begin with `Undercover word`, and
  labels that end with the word `won`

IF the redesign must change any string or accessibility label that
Maestro smoke, a Playwright case, or a Playwright page object asserts,
THEN the same change set shall update those automation files and any
tagged Feature `003` unit tests that pin the old substrings, so
`pnpm check` stays green.

Native visual confirmation of the redesign shall use the opt-in
`.github/workflows/native-preview.yml` path (label `native-preview`
or `workflow_dispatch`). Default `ci.yml` shall not gain Maestro or
native binary steps.

- Given `automation/maestro/smoke.yaml` after the redesign,
  When a tagged unit test reads the flow YAML,
  Then every launch still uses app id `org.uyil.mrwhite`, and the flow
  still contains the smoke-path substrings Feature `003` already pins
  for Home, Rules, Setup, Hand-off, Reveal, and Clue Round.
- Given a pull request that only changes presentation tokens and
  card chrome without renaming asserted strings,
  When Playwright cases and Maestro smoke unit assertions run,
  Then they pass without edits to those suites.
- Given the owner wants native screenshots of the redesign,
  When the `native-preview` workflow runs,
  Then it remains the opt-in path for Simulator screenshots.

### `REQ-VIS-008`. No unapproved packages

The system shall implement the redesign with the approved Expo,
React Native, and React Native Web stack only. IF a proposed styling
approach needs a new direct npm dependency, THEN Implement shall not
install it until the owner approves an exact version in the tech
stack at Plan time.

This docs gate installs no packages. Animation, if any, shall use
built-in React Native capabilities already available through the
approved stack, or shall be omitted.

- Given `package.json` at the end of this feature,
  When its direct dependencies are compared with the tech stack,
  Then every direct dependency is an approved pin and no UI kit,
  icon-font, or theme package was added without owner approval.
- Given the redesigned screens,
  When they render on web, Android, and iOS,
  Then they use React Native primitives and `StyleSheet` (or an
  owner-approved Plan equivalent already in the tech stack), not an
  unapproved third-party UI library.

## Out of scope

- Changing Feature `002` engine rules, scoring math, or word-list
  contents.
- Dark mode, theme pickers, and per-player skins.
- New SEO marketing routes beyond `/` and `/rules`.
- Open Graph images and illustration packs.
- New npm dependencies unless the owner approves a Plan-time pin.
- Making Maestro part of `pnpm check`.
- Pixel-diff screenshot gating in CI.
- Online multiplayer and accounts.

## Owner-only steps

The agent MUST list these in the Summary section of each pull request
of this feature and NEVER work around them. The agent cannot perform
them.

1. Approve the PRD, the spec, and the plan. Each approval is the
   owner's exact words, logged in the status file.
2. Approve any new direct dependency named at Plan time before it is
   installed. The recommendation is to need none.
3. Squash-only merge of each pull request of this feature.
4. Review and merge every pull request.
5. Trigger or label `native-preview` when native screenshots of the
   redesign are wanted.

## Decisions

These are proposed defaults. The PRD approval accepts or replaces
them. Answers to open questions are logged in the status file under
Inputs.

| Topic               | Decision                                                                                                                                                                                           |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supersedes          | Empty. Feature `002` stays the live shipped game source. Feature `003` stays the native preview source. This feature only adds `REQ-VIS-*`.                                                        |
| Visual direction    | Bright light mode: warm playful page surfaces, crisp white cards, lively non-purple accents, high-contrast text, pill primary actions.                                                             |
| Card role           | Cards are the shared content and interaction chrome for game screens. Rules may use lighter card sections without wrapping every paragraph.                                                        |
| Privacy             | Hand-off and Clue Round stay secret-free. Private steps show only Feature `002` secrets.                                                                                                           |
| Automation          | Prefer preserving Maestro and Playwright strings. Rename only with same-PR suite updates.                                                                                                          |
| Native verification | Opt-in `native-preview` workflow; not default CI.                                                                                                                                                  |
| Packages            | No new packages expected. StyleSheet tokens under `src/`.                                                                                                                                          |
| Scope boundary      | Presentation only. Engine, persistence, and SEO contracts stay Feature `002`.                                                                                                                      |
| Traceability        | Each `REQ-VIS-*` gets tagged tests at Implement. Visual token and label-preservation checks are unit-testable; live Simulator screenshots stay Validation `unavailable` until a Maestro host runs. |

## Open questions

Each has a recommendation. The owner decides. Answers are logged in
the status file under Inputs.

1. **Exact accent palette.** Recommendation: pick two lively accents at
   Spec or Plan (for example a sunny coral primary and a sky secondary)
   that avoid purple-on-white and cream-plus-terracotta defaults, and
   lock hex values in the Spec so Implement is not inventing brand
   colors.
2. **Motion budget.** Recommendation: allow at most two or three light
   built-in transitions (for example card enter opacity/translate and
   primary-button press opacity) using React Native only; skip motion
   if it risks secret flicker on hand-off or reveal.
3. **Rules page card density.** Recommendation: one intro card plus
   section cards for major how-to-play blocks, without turning `/rules`
   into a marketing collage, and without removing SEO-visible copy.
4. **Contrast and tap-target thresholds.** Recommendation: at Spec
   time, lock a text-to-background contrast rule of at least WCAG 2.2
   AA (4.5:1 for body text, 3:1 for large text) against the card and
   page surfaces, and a minimum primary tap target of 44 by 44
   density-independent pixels, so Implement is not inventing a11y
   thresholds.
