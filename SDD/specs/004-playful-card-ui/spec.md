---
status: Ready
---

# Spec: Bright playful card UI

This file holds shipped behavior only. Follow [workflow](../../_shared/workflow.md).

## Source PRD

[prd](../../prd/004-playful-card-ui/prd.md). Feature `004`. Status
record: [status](status.md).

This PRD `supersedes` is empty. Feature `002` stays the live shipped
game and harness source. Feature `003` stays the native preview
source. This feature only adds `REQ-VIS-*`. WHILE this feature
`status` is not `Delivered`, live `REQ-VIS-*` IDs come from the PRD.
WHEN this feature is `Delivered`, they come from this Spec.

Tools and versions live only in [tech stack](../../project/tech-stack.md).
Terms live in [glossary](../../project/glossary.md). Constitution
rules live in [constitution](../../project/constitution.md).

The front matter `status` of this file is the Spec document state.
It is not the feature `status`. Feature `status` lives in the PRD and
in [status](status.md), and those two must match.
Spec document `status` values are `Draft`, `Ready`, and `Delivered`
(set only at the Deliver gate). This file's front matter MUST NEVER
be `Approved`. This Spec is `Ready`.

The owner approved this feature PRD on 2026-12-20 with the words
`Move to next`. Implementation of `REQ-VIS-001` through `REQ-VIS-008`
waits for Spec and Plan approvals. This Spec locks the PRD open-
question answers under Shared contracts.

## Shared contracts

These contracts apply to every requirement below.

### Visual tokens

The system shall expose one shared light-mode token set under `src/`
as plain TypeScript values consumed by `StyleSheet` (exact module
path is a Plan decision). The locked values are:

| Token                 | Value                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| `color.page`          | `#FFF7ED` (warm cream page surface)                                                                     |
| `color.card`          | `#FFFFFF` (crisp white card surface)                                                                    |
| `color.ink`           | `#172033` (dark slate primary text)                                                                     |
| `color.inkMuted`      | `#4B5568` (secondary text)                                                                              |
| `color.border`        | `#E7E0D6` (decorative card border)                                                                      |
| `color.controlBorder` | `#6B7280` (essential input and secondary-control border)                                                |
| `color.primary`       | `#FF5C3A` (coral-tangerine primary CTA fill)                                                            |
| `color.onPrimary`     | `#172033` (ink on primary CTA)                                                                          |
| `color.accentIndigo`  | `#4338CA`                                                                                               |
| `color.accentTeal`    | `#0F766E`                                                                                               |
| `color.accentAmber`   | `#B45309`                                                                                               |
| `color.chipIndigo`    | `#EEF0FF` (indigo chip fill)                                                                            |
| `color.chipTeal`      | `#E6F7F4` (teal chip fill)                                                                              |
| `color.chipAmber`     | `#FEF3C7` (amber chip fill)                                                                             |
| `radius.card`         | `20`                                                                                                    |
| `radius.pill`         | `999`                                                                                                   |
| `space.cardPadding`   | `20`                                                                                                    |
| `border.cardWidth`    | `1.5`                                                                                                   |
| `shadow.card`         | offset `{ width: 0, height: 4 }`, radius `12`, opacity `0.12`, color `#172033`, Android `elevation` `4` |
| `size.tapMin`         | `44` (density-independent pixels)                                                                       |

The default theme is light mode. Dark mode is out of scope.

### Contrast

Text and essential UI components against the immediate background
shall meet WCAG 2.2 AA:

- normal text: at least `4.5:1`
- large text and essential UI components: at least `3:1`

Large text means at least 18 point regular or 14 point bold, as in
WCAG 2.2. Primary CTA fills shall use `color.primary` with label
`color.onPrimary`. Primary CTA controls shall sit on `color.card`,
not directly on `color.page`, so the coral fill keeps at least `3:1`
against its immediate surround. Chip labels shall use the matching
accent ink on the matching chip fill. Text inputs and secondary
controls that need a visible boundary shall use
`color.controlBorder` (at least `3:1` on `color.card` and
`color.page`). Decorative `color.border` on game cards is not an
essential UI component boundary.

### Card chrome

A **game card** is a container with:

- background `color.card`
- border width `border.cardWidth` and color `color.border`
- border radius `radius.card`
- padding at least `space.cardPadding`
- elevation `shadow.card`

A **pill control** is a primary or secondary action with border radius
`radius.pill` and minimum height and width `size.tapMin`. Primary
pill fills use `color.primary` on a game card. Secondary pill and
text-input borders that are essential UI boundaries use
`color.controlBorder`.

### Motion budget

Motion is optional polish. IF motion is implemented, THEN it shall use
only built-in React Native capabilities already in the approved stack
(`StyleSheet`, `Pressable` style functions, and/or the React Native
`Animated` API already in the tech stack). No new npm animation
package.

Allowed motions, at most three total:

1. Card enter: opacity `0` → `1` and translateY `8` → `0` in at most
   `220` ms.
2. Primary press: opacity `0.85` while pressed.
3. Reveal card enter: the same enter motion as (1), applied only after
   the device holder confirms hand-off.

WHILE the platform reports reduced motion (iOS/Android accessibility
reduce-motion, or web `prefers-reduced-motion: reduce`), the system
shall skip enter translations and opacity fades and shall keep press
opacity feedback only.

Hand-off screens shall not animate in a way that previews, flashes, or
implies a secret.

### Rules card density

The `/rules` route shall use:

1. one intro card with the how-to-play heading and a short overview,
2. one section card per major how-to-play block already required by
   Feature `002` (Setup, Roles, Hand-off and reveal, Clue rounds,
   Voting, Elimination, Mr. White guess, Win conditions).

Section cards shall use generous padding (`space.cardPadding` or
larger) and a clear heading hierarchy. The route shall not become a
marketing collage. Feature `002` SEO-visible copy shall remain present
in the exported HTML before any script runs.

### Automation string surface

The **automation string surface** is every visible string and
accessibility label asserted by:

- `automation/maestro/smoke.yaml`,
- Playwright cases under `automation/cases/`,
- Playwright page objects under `automation/pages/`.

That surface includes at least the Maestro smoke pins and Playwright
pins listed in the Feature `004` PRD under `REQ-VIS-007`.

### Traceability evidence

Each `REQ-VIS-*` shall have at least one tagged unit test under
`tests/` whose name carries `[REQ-VIS-…]`. Visual token exports, card
chrome constants, contrast pair checks, tap-min constants, and
label-preservation checks are unit-testable. Live Simulator
screenshots stay Validation `unavailable` until a Maestro host runs
them and are not part of `pnpm check`.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area token is `VIS`.

An ID is listed by this Spec when a heading under this Requirements
section begins with ``### `REQ-<AREA>-<NNN>` ``. A mention of an ID
outside such a heading does not list it.

### `REQ-VIS-001`. Bright playful visual tokens

The system shall provide the shared light-mode visual token set locked
under Visual tokens. Home, Setup, and every other redesigned screen
shall consume those tokens rather than one-off gray hard-codes.

WHEN a tagged unit test under `tests/` named with `[REQ-VIS-001]`
runs, the system shall fail unless the token module exports the locked
hex and numeric values for `color.page`, `color.card`, `color.ink`,
`color.inkMuted`, `color.border`, `color.controlBorder`,
`color.primary`, `color.onPrimary`, `color.accentIndigo`,
`color.accentTeal`, `color.accentAmber`, `color.chipIndigo`,
`color.chipTeal`, `color.chipAmber`, `radius.card`, `radius.pill`,
`space.cardPadding`, `border.cardWidth`, `shadow.card`, and
`size.tapMin`. The same test shall fail unless these locked pairs
meet WCAG 2.2 AA: `color.ink` on `color.page` and `color.card` at
least `4.5:1`; `color.inkMuted` on `color.page` and `color.card` at
least `4.5:1`; `color.onPrimary` on `color.primary` at least
`4.5:1`; `color.accentIndigo` on `color.chipIndigo`,
`color.accentTeal` on `color.chipTeal`, and `color.accentAmber` on
`color.chipAmber` each at least `4.5:1`; `color.primary` on
`color.card` at least `3:1`; and `color.controlBorder` on
`color.page` and `color.card` at least `3:1`.

- Given the redesigned app on web, Android, and iOS,
  When a player opens Home and Setup,
  Then both screens use the same locked light surface, accent, border,
  and pill token values.
- Given primary body text on a card surface,
  When contrast is measured against `color.card` or `color.page`,
  Then normal text meets at least `4.5:1` and large text meets at
  least `3:1`.

### `REQ-VIS-002`. Shared card chrome

The system shall present primary game content inside game cards that
match Card chrome. Primary actions shall use pill controls.

WHEN a tagged unit test under `tests/` named with `[REQ-VIS-002]`
runs, the system shall fail unless shared card and pill style values
match `radius.card`, `radius.pill`, `space.cardPadding`,
`border.cardWidth`, and `shadow.card`.

- Given Setup, Hand-off, Reveal, and Clue Round,
  When each screen renders,
  Then the primary content sits in a game card.
- Given a primary action such as Start setup or Start session,
  When it renders,
  Then it uses pill control styling from the shared tokens.

### `REQ-VIS-003`. Card redesign across game screens

The system shall apply the playful card redesign on web, Android, and
iOS to:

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
11. Rules (`/rules`), using Rules card density, with Feature `002`
    how-to-play content still present in the exported HTML before any
    script runs.

Session behavior and navigation order shall match Feature `002`. This
requirement changes presentation only. Motion, when present, shall
obey Motion budget.

WHEN a tagged unit test under `tests/` named with `[REQ-VIS-003]`
runs, the system shall fail unless each redesigned screen module under
`src/` (Home, Rules, Setup, Hand-off, Reveal, Clue Round, Vote,
Elimination, Guess, Summary, Scoreboard) imports the shared token
module or shared card chrome styles, and unless the Rules route
source contains at least eight section-card headings matching the
Rules card density blocks.

- Given a valid three-player session on web,
  When the device holder walks Home → Setup → each Hand-off and
  Reveal → Clue Round → each Vote Hand-off and Vote (and Revote when
  tied) → Elimination → Guess when Mr. White is eliminated → Summary,
  Then each of those screens shows the shared card chrome and locked
  tokens, in Feature `002` session order.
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
decorative labels, accessibility labels, placeholders, and motion.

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

WHEN a tagged unit test under `tests/` named with `[REQ-VIS-004]`
runs, the system shall fail unless Hand-off and Clue Round render
output for a fixed fixture session contain none of that fixture's
civilian word, undercover word, or the role labels `Civilian`,
`Undercover`, and `Mr. White`, beyond the next-player name and
speaking-order names already required by Feature `002`.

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

The system shall keep primary tap targets at least `size.tapMin` by
`size.tapMin` density-independent pixels. The card layout shall remain
readable without horizontal scrolling for the main play path on common
phone widths and on desktop web.

WHEN the viewport is narrow, the system shall stack card content
vertically and keep primary actions reachable without covering the
secret or the pass instruction. WHEN the viewport is wide, the system
shall keep the same card language without turning the first viewport
into a dense dashboard of unrelated panels.

The redesign shall not add extra confirmation steps that slow
pass-and-play beyond the Feature `002` hand-off and private-step
confirms.

WHEN a tagged unit test under `tests/` named with `[REQ-VIS-005]`
runs, the system shall fail unless shared pressable style values set a
minimum height of `size.tapMin` and a minimum width of `size.tapMin`
for primary pill controls.

- Given an iPhone-width viewport on web or iOS,
  When Setup and Hand-off render,
  Then primary actions remain at least 44 by 44 and the main card
  content fits without horizontal scrolling.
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

WHEN a tagged unit test under `tests/` named with `[REQ-VIS-006]`
runs, the system shall fail unless a fixed seed and setup produce the
same player order, roles, word pair, and first-round speaking order
as the Feature `002` engine golden or unit fixtures already require.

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

The system shall keep Feature `003` Maestro smoke and the Playwright
automation string surface able to target the redesigned UI.

The redesign shall prefer preserving every string on the automation
string surface. IF the redesign must change any string or
accessibility label on that surface, THEN the same change set shall
update the affected Maestro flow, Playwright cases or page objects,
and any tagged Feature `003` unit tests that pin the old substrings,
so `pnpm check` stays green.

Native visual confirmation of the redesign shall use the opt-in
native-preview workflow (label `native-preview` or
`workflow_dispatch`). Default `ci.yml` shall not gain Maestro or
native binary steps.

WHEN a tagged unit test under `tests/` named with `[REQ-VIS-007]`
runs, the system shall fail unless the live `src/` screens still
expose every Feature `003` smoke-path accessibility label and visible
string currently pinned by `automation/maestro/smoke.yaml`
(`Mr. White`, `Start setup`, `How to play`, `Back to Mr. White`,
`Setup`, `Player count`, `Player names`, `Civilian count`,
`Undercover count`, `Mr White count`, `Start session`,
`Pass the device`, labels ending with `is ready`, `Your secret`,
`Hide secret`, headings beginning with `Clue round`,
`Speaking order`, labels beginning with `Current speaker`), and
unless Playwright page objects under `automation/pages/` still
resolve against those same live labels for the overlapping controls.

IF Implement renames any of those strings, THEN the same change set
shall update Maestro smoke, Playwright cases or page objects, and
tagged Feature `003` unit tests before that `[REQ-VIS-007]` test is
expected to pass against the new pins.

- Given the redesigned Home, Rules, Setup, Hand-off, Reveal, and Clue
  Round screens,
  When a tagged unit test reads their accessibility labels and visible
  text,
  Then every Feature `003` smoke-path pin still appears in `src/`.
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

This Spec expects no new packages. Motion shall obey Motion budget.

WHEN a tagged unit test under `tests/` named with `[REQ-VIS-008]`
runs, the system shall fail unless every direct dependency in
`package.json` is an exact pin already listed in the tech stack.

- Given `package.json` at the end of this feature,
  When its direct dependencies are compared with the tech stack,
  Then every direct dependency is an approved pin and no UI kit,
  icon-font, or theme package was added without owner approval.
- Given the redesigned screens,
  When they render on web, Android, and iOS,
  Then they use React Native primitives and `StyleSheet` (and optional
  built-in `Animated`), not an unapproved third-party UI library.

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
- Plan, tasks, and production code in this Spec gate.

## Open questions

None for the Spec gate. The PRD open questions are answered in Shared
contracts and logged in [status](status.md) under Inputs.

`status` values and transitions: [workflow](../../_shared/workflow.md).
