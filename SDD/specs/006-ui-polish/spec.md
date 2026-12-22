---
status: Ready
---

# Spec: UI polish for key play screens

This file holds shipped behavior only. Follow [workflow](../../_shared/workflow.md).

## Source PRD

[prd](../../prd/006-ui-polish/prd.md). Feature `006`.
Status record: [status](status.md).

This PRD `supersedes` is empty. Feature `002` stays the live shipped
game and harness source. Feature `003` stays the native preview
source. Feature `004` stays the visual token and card chrome source.
Feature `005` stays the usability, privacy, and accessibility source.
This feature adds `REQ-POL-*` and amends Feature `005` `REQ-UX-006`,
`REQ-UX-007`, `REQ-UX-014`, and `REQ-UX-015` as the PRD Changes list.
WHILE this feature `status` is not `Delivered`, live `REQ-POL-*` IDs
come from the PRD. WHEN this feature is `Delivered`, they come from
this Spec.

Tools and versions live only in [tech stack](../../project/tech-stack.md).
Terms live in [glossary](../../project/glossary.md). Constitution
rules live in [constitution](../../project/constitution.md).

The front matter `status` of this file is the Spec document state.
It is not the feature `status`. Feature `status` lives in the PRD and
in [status](status.md), and those two must match.
Spec document `status` values are `Draft`, `Ready`, and `Delivered`
(set only at the Deliver gate). This file's front matter MUST NEVER
be `Approved`.

The owner approved this feature PRD on 2026-12-22, including the four
Open questions defaults. Implementation of `REQ-POL-001` through
`REQ-POL-011` waits for Spec and Plan approvals. This Spec locks those
answers under Shared contracts.

## Shared contracts

These contracts apply to every requirement below. Feature `004`
Shared contracts (visual tokens, contrast, card chrome, motion
budget) and Feature `005` Shared contracts (safe-area, thumb zone,
Reveal interaction, Vote confirm, role chips, privacy copy) remain in
force unless a requirement below explicitly restyles a named control.

### Additional polish tokens

The system shall expose these additional tokens beside Feature `004`
and Feature `005` tokens (exact module path is a Plan decision):

| Token              | Value                                          |
| ------------------ | ---------------------------------------------- |
| `color.chipCoral`  | `#FFE4DC` (reveal spotlight fill, vote select) |
| `type.homeTitle`   | font size `32`, font weight `800`              |
| `type.hero`        | font size `28`, font weight `800`              |
| `type.secret`      | font size `36`, font weight `800`              |
| `type.header`      | font size `24`, font weight `800`              |
| `space.row`        | `12`                                           |
| `space.spotlight`  | padding `16`                                   |
| `radius.spotlight` | `16`                                           |
| `size.homeAccent`  | width `48`, height `4`                         |
| `border.selected`  | `3`                                            |

`color.ink` on `color.chipCoral` shall meet at least `4.5:1`.
`color.inkMuted` on `color.chipCoral` shall meet at least `4.5:1`.
`color.controlBorder` on `color.chipCoral` shall meet at least `3:1`.
Existing Feature `004` / `005` contrast pairs stay in force.
Primary pill fills shall sit on `color.card`, not on
`color.chipCoral`.

### Vertical balance layout

WHILE Hand-off, Reveal, Clue Round, Vote, Revote, or Eliminated is
shown, the play stage shall:

1. keep the shared `ScreenShell` scrollable (`ScrollView` with
   `flexGrow: 1` content),
2. give the stage container `flexGrow: 1`,
3. place the focal game card or hero in a region with `flexGrow: 1`
   and `justifyContent: "center"`,
4. keep the Feature `005` `ThumbZoneFooter` after that region so the
   primary CTA stays in the lower thumb zone on a `color.card`
   surface,
5. keep Feature `005` safe-area top inset.

WHEN content plus footer exceeds the viewport, the shell shall
scroll; centering shall not clip the heading, secret, or CTA.

WHILE the Home landing is shown, the `ScreenShell` column shall use
`flexGrow: 1` and `justifyContent: "center"` so the entry card sits
toward the vertical middle on short viewports. Home shall not gain a
`ThumbZoneFooter`. `Start setup` shall remain inside the entry card.

### Locked Hand-off and Eliminated heroes

Hand-off shall keep heading `Pass the device`, pass instruction
`Pass the device to <Name>`, Feature `005` purpose line, and
`Player X of Y` progress cue. The pass instruction shall use
`type.hero` and centered alignment inside the focal card. Purpose and
progress stay in that card. Hand-off shall show no word and no role.

Eliminated shall use the hero copy pattern in Eliminated hero copy.
Continue stays in the thumb-zone footer at `size.tapMin`.

### Locked Reveal spotlight

Reveal shall keep Feature `005` holder cue `<Name>, your secret`,
labels `Hold to reveal`, `Show secret`, and `Hide secret`, re-cover
rules, and omission of Civilian/Undercover role labels.

Inside the Reveal `GameCard` on `color.card`:

- holder cue uses `type.header`, centered,
- a spotlight panel uses `color.chipCoral` fill, `space.spotlight`
  padding, `radius.spotlight`, and centered content,
- WHILE covered, the panel shows visible text `Secret covered` in
  `color.inkMuted` with accessibility label `Secret covered`,
- WHILE revealed, the panel shows the holder's secret in `type.secret`
  and `color.ink`, with accessibility label `Your secret is <secret>`,
- `Hold to reveal` uses primary pill chrome on the `color.card`
  surface below the spotlight panel (not on `color.chipCoral`),
- `Show secret` uses secondary pill chrome on that same `color.card`
  surface,
- `Hide secret` remains the thumb-zone primary advance control.

Hand-off shall still never show the secret.

### Locked Clue Round hierarchy

Clue Round shall keep heading that begins with `Clue round`, visible
`Speaker X of Y`, visible `Current speaker: <Name>`, accessibility
label `Speaking order`, and accessibility label
`Current speaker <Name>`.

The current speaker shall appear both in a spotlight panel and as a
structured speaking-order row. The spotlight panel shall use
`color.chipAmber` fill, `color.accentAmber` ink, prefix `→`,
`type.hero` name treatment, `space.spotlight` padding, and
`radius.spotlight`.

Each speaking-order entry shall be a structured row with
`flexDirection: "row"`, `alignItems: "center"`,
`justifyContent: "space-between"`, gap `space.row`, and minimum
height `size.tapMin` when the row is not itself a tap target. Player
name sits on the left in `color.ink`. Status pill sits on the right
with `radius.pill`, horizontal padding `12`, vertical padding `6`,
and exact visible text:

| State    | Pill text  | Fill              | Ink                 | Border                |
| -------- | ---------- | ----------------- | ------------------- | --------------------- |
| current  | `Speaking` | `color.chipAmber` | `color.accentAmber` | none                  |
| spoken   | `Spoken`   | `color.card`      | `color.inkMuted`    | `color.controlBorder` |
| upcoming | `Upcoming` | `color.card`      | `color.ink`         | `color.controlBorder` |

Status shall never rely on color alone. Accessibility labels
`<Name> current speaker`, `<Name> already spoken`, and
`<Name> upcoming` shall remain. Visible strings `Name (upcoming)` and
`Name (spoken)` shall be removed. Clue Round shall show no word and
no role.

### Locked Vote selected highlight

Vote and Revote shall keep Feature `005` outlined choice rows,
`Vote for <Name>` labels, check-mark plus thicker border selected
cues, `accessibilityState.selected`, and select-then-`Confirm vote`.

WHEN a candidate is selected, that row shall also use
`color.chipCoral` fill, `color.controlBorder` at `border.selected`,
and `color.ink` label text. Unselected rows keep `color.card` fill
and `border.cardWidth`. Selected rows shall not use `color.primary`
fill. One tap on a candidate alone shall not cast.

### Locked Summary rows and words pair

Each Summary player entry shall be one row with the player name on
the left in `color.ink` and the Feature `005` `RoleChip` on the right.
The row shall not also show plain-text role copy such as
`<Name>: <Role>`. Row accessibility label shall remain
`<Name> <Role label>`. Heading pin `Players and roles` shall remain.

The civilian and undercover words shall sit in one words-pair panel
with `color.page` fill, `color.border` width `border.cardWidth`,
`radius.spotlight`, padding `space.spotlight`, and gap `space.row`.
Visible strings `Civilian word: <word>` and
`Undercover word: <word>` and accessibility labels
`Civilian word <word>` and `Undercover word <word>` shall remain.
Word values in those strings shall use font weight `700`.
Summary CTA hierarchy from Feature `005` stays: `Play again with same
players` primary; `New setup` secondary.

### Eliminated hero copy

Eliminated shall keep heading `Eliminated`. The hero shall show the
eliminated player's name in `type.hero`, centered, and exactly one
labeled `RoleChip` for that role, also centered (`alignSelf:
"center"` on that chip). The screen shall not also show a second
visible prose line that repeats the role beside or under the chip.

A node shall keep accessibility label `<Name> was <Role label>` so
Playwright `/ was (Civilian|Undercover|Mr\. White)$/u` and unit
`getByLabelText` asserts remain valid. IF a tagged unit test still
uses `getByText("<Name> was <Role label>")` after the visible prose
line is removed, THEN the same Implementation change set shall retarget
that assert to the locked accessibility label.

### Locked Home header and How to play

Home landing shall show visible heading text `Mr. White` using
`type.homeTitle` and `color.ink`, centered, with a decorative accent
bar `size.homeAccent` filled with `color.primary` under the title.
That bar is decorative only and shall not be an accessibility
element. The exported HTML on `/` shall still contain brand text
`Mr. White`.

`How to play` shall use secondary pill chrome matching `Scoreboard`
(`color.card` fill, `color.controlBorder`, `color.ink` label,
`radius.pill`, `size.tapMin`). It shall remain a link to `/rules`
with `accessibilityRole="link"` and accessible name `How to play` so
Playwright `linkVisible` and Maestro `tapOn: "How to play"` stay
valid. `Start setup` stays the primary pill. `Scoreboard` stays the
secondary pill with accessibility label `Open scoreboard`.

### Automation string surface

The **automation string surface** is every visible string and
accessibility label asserted by:

- `automation/maestro/smoke.yaml`,
- Playwright cases under `automation/cases/`,
- Playwright page objects under `automation/pages/`.

This feature prefers preserving that surface. Known same-change-set
updates for the Implementation PR:

- Clue Round unit asserts that pin visible `Name (upcoming)` /
  `Name (spoken)` (`tests/ux-clue-progress.test.tsx`,
  `tests/vis-privacy.test.tsx`) shall target the locked status pills
  and remaining accessibility labels. Visible `Current speaker: <Name>`
  and Maestro / Playwright `Current speaker` pins shall stay.
- Eliminated unit asserts that pin visible
  `<Name> was <Role label>` (`tests/ui-elimination.test.tsx`,
  `tests/ux-role-chips.test.tsx`) shall retarget to the locked
  accessibility label when that prose line is no longer visible.
- Home `How to play` shall stay a link named `How to play`. Maestro,
  Playwright `REQ-HRN-001` `linkVisible`, and tagged unit tests shall
  keep that pin.
- Summary unit or page-object asserts that pin visible
  `<Name>: <Role>` shall update in the same change set if any such
  pin exists. Current `tests/ui-summary.test.tsx` pins winner and
  words strings, not `<Name>: <Role>`.
- Reveal, Hand-off, Vote `Confirm vote`, Clue `Speaking order` /
  `Current speaker`, Summary words strings, and Eliminated heading
  pins shall stay.

Native visual confirmation shall use the opt-in native-preview
workflow. Default `ci.yml` shall not gain Maestro or native binary
steps.

### Traceability evidence

Each `REQ-POL-*` shall have at least one tagged unit test under
`tests/` whose name carries `[REQ-POL-…]`. Token exports, layout
style constants, label contracts, contrast pairs, and privacy string
checks are unit-testable. Live Simulator screenshots stay Validation
`unavailable` until a Maestro host runs them and are not part of
`pnpm check`.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area token is `POL`.

An ID is listed by this Spec when a heading under this Requirements
section begins with ``### `REQ-<AREA>-<NNN>` ``. A mention of an ID
outside such a heading does not list it.

### `REQ-POL-001`. Vertical balance on short play screens

WHILE a short thumb-zone play screen is shown, the system shall apply
Vertical balance layout so the focal card or hero is not pinned to
the top over a majority-empty cream band, primary CTAs stay in the
Feature `005` thumb-zone footer, and the shell remains scrollable.
WHILE Home landing is shown, the system shall apply the Home landing
centering rule without a thumb-zone footer.

WHEN a tagged unit test under `tests/` named with `[REQ-POL-001]`
runs, the system shall fail unless Hand-off, Reveal, Clue Round,
Vote, Revote, and Eliminated stage styles export `flexGrow: 1` with a centered
focal region and a trailing thumb-zone footer region, unless Home
landing column styles export centered vertical balance without a
thumb-zone footer, and unless shared shell styles keep a scrollable
`ScrollView`.

- Given Hand-off on a short phone-height viewport,
  When the screen renders with a compact pass card and a primary
  ready CTA,
  Then the focal pass content sits toward the vertical middle of the
  play column and the ready CTA stays in the lower thumb zone.
- Given Reveal on the same short viewport,
  When the spotlight card and Hide secret CTA render,
  Then the card is vertically balanced and the screen still scrolls
  if content exceeds the viewport.
- Given Clue round, Vote or Revote, and Eliminated on a short
  phone-height viewport,
  When each screen renders,
  Then each focal card or hero is vertically balanced and each
  primary CTA remains in the Feature `005` thumb-zone footer.
- Given the Home landing on a short phone-height viewport,
  When it renders,
  Then the entry card is vertically balanced and `Start setup`
  remains reachable without a new thumb-zone footer.

### `REQ-POL-002`. Hand-off and Eliminated focal heroes

WHEN Hand-off is shown, the system shall present the Locked Hand-off
hero. WHEN Eliminated is shown, the system shall present the
Eliminated hero copy pattern, with Continue still thumb-anchored.

WHEN a tagged unit test under `tests/` named with `[REQ-POL-002]`
runs, the system shall fail unless Hand-off for Ada renders
`Pass the device to Ada` with `type.hero`, keeps the Feature `005`
purpose line and `Player X of Y` cue, and omits words and role
labels; and unless Eliminated for Bea renders a `type.hero` name
treatment as the focal outcome.

- Given Hand-off before Ada's reveal,
  When the screen renders,
  Then `Pass the device to Ada` reads as the bold focal hero, the
  purpose line and Player X of Y progress cue are part of that
  composition, and no secret or role word appears.
- Given Bea is eliminated,
  When Eliminated renders,
  Then Bea's outcome reads as the bold focal hero of that screen.

### `REQ-POL-003`. Secret Reveal spotlight card

WHEN Reveal is shown, the system shall implement Locked Reveal
spotlight on web, Android, and iOS.

WHEN a tagged unit test under `tests/` named with `[REQ-POL-003]`
runs, the system shall fail unless covered Reveal for Ada shows
`Ada, your secret` on the `color.card` surface and `Secret covered`
in `color.inkMuted` inside a `color.chipCoral` spotlight panel;
unless `color.inkMuted` on `color.chipCoral` meets at least `4.5:1`;
unless primary `Hold to reveal` and secondary `Show secret` sit on
the `color.card` surface and not on `color.chipCoral`; unless
revealing Apple by hold or Show secret shows Apple in `type.secret`
on that panel with label `Your secret is Apple`; unless `Hide secret`
still advances; and unless Hand-off before Ada's reveal omits the
secret.

- Given Ada on Reveal with the secret covered,
  When the screen renders,
  Then the holder cue is visible on the card, the covered state sits
  in the tinted spotlight panel, and Hold to reveal and Show secret
  remain available on the card surface.
- Given Ada reveals word Apple by hold or Show secret,
  When the secret is visible,
  Then Apple appears large and bold on the tinted spotlight surface,
  and Hide secret still advances.
- Given Hand-off before Ada's reveal,
  When anyone views that screen,
  Then no secret text appears.

### `REQ-POL-004`. Clue Round speaker spotlight and order rows

WHILE Clue Round is visible, the system shall implement Locked Clue
Round hierarchy.

WHEN a tagged unit test under `tests/` named with `[REQ-POL-004]`
runs, the system shall fail unless a three-player order with Ada
current shows `Speaker 1 of 3`, visible `Current speaker: Ada`,
label `Current speaker Ada`, an amber spotlight panel with `→`,
`type.hero`, `space.spotlight`, and `radius.spotlight`, a Speaking
status pill for Ada using the locked pill tokens, Upcoming pills
for Bea and Cal using the locked pill tokens, and no word or role;
and unless after one advance Ada shows Spoken and Bea shows Speaking.

- Given speaking order Ada, Bea, Cal with Ada current,
  When Clue Round renders,
  Then Ada appears in a spotlight panel and as a Speaking row,
  Speaker 1 of 3 and `Current speaker: Ada` are visible, the Feature
  `005` current-speaker pins remain, and Bea and Cal appear as
  structured upcoming rows with Upcoming pills.
- Given Ada has advanced and Bea is current,
  When the list updates,
  Then Ada shows as Spoken, Bea is in the spotlight and Speaking
  row, and no word or role appears.

### `REQ-POL-005`. Vote selected coral highlight

WHEN Vote or Revote lists legal candidates, the system shall apply
Locked Vote selected highlight.

WHEN a tagged unit test under `tests/` named with `[REQ-POL-005]`
runs, the system shall fail unless selecting Bea applies
`color.chipCoral`, `border.selected`, and the existing selected
accessibility state, unless Cal stays unselected chrome, unless one
tap on Bea does not cast, unless `color.ink` on `color.chipCoral`
meets at least `4.5:1`, unless `color.controlBorder` on
`color.chipCoral` meets at least `3:1`, and unless Confirm vote after
selection casts.

- Given Ada's Vote screen with candidates Bea and Cal,
  When Ada taps Vote for Bea once,
  Then Bea's row shows the warm coral highlight and selected state,
  Cal does not, and no vote is cast yet.
- Given Bea is selected,
  When Ada taps Confirm vote,
  Then Ada's vote for Bea is cast.

### `REQ-POL-006`. Summary row and words-pair cleanup

WHEN Session Summary lists players and roles, the system shall apply
Locked Summary rows and words pair.

WHEN a tagged unit test under `tests/` named with `[REQ-POL-006]`
runs, the system shall fail unless Bea Civilian renders name `Bea`
and a Civilian role chip in one row without visible `Bea: Civilian`,
unless the row label remains `Bea Civilian`, unless `Players and
roles` remains, unless the words-pair panel exports `color.page`,
`color.border`, `border.cardWidth`, `radius.spotlight`,
`space.spotlight`, `space.row`, and word weight `700`, and unless
that panel still exposes `Civilian word: <word>` and
`Undercover word: <word>`.

- Given Summary after a win with Bea as Civilian,
  When the players-and-roles list renders,
  Then Bea's row shows Bea on the left and a Civilian role badge on
  the right without a second plain-text Civilian label in that row.
- Given the same Summary,
  When the words section renders,
  Then civilian and undercover words appear as a clean pair.

### `REQ-POL-007`. Eliminated cohesive hero

WHEN Eliminated shows, the system shall apply Eliminated hero copy.

WHEN a tagged unit test under `tests/` named with `[REQ-POL-007]`
runs, the system shall fail unless Bea Undercover shows name Bea in
`type.hero` centered, exactly one Undercover role chip with
`alignSelf: "center"`, no second visible Undercover prose line,
accessibility label `Bea was Undercover`, and Continue at
`size.tapMin` in the thumb zone.

- Given Bea is eliminated as Undercover,
  When Eliminated renders,
  Then Bea's name, outcome, and Undercover badge read as one hero
  without duplicate visual role chrome, and `Bea was Undercover`
  remains assertable as the accessibility label.
- Given the same Eliminated screen,
  When Continue renders,
  Then it remains in the thumb zone at ≥44×44.

### `REQ-POL-008`. Home title and How to play secondary action

WHEN the Home landing is shown, the system shall apply Locked Home
header and How to play.

WHEN a tagged unit test under `tests/` named with `[REQ-POL-008]`
runs, the system shall fail unless Home renders `Mr. White` at
`type.homeTitle` with the locked accent bar, unless How to play uses
secondary pill chrome and remains a link named `How to play`, unless
Start setup and Open scoreboard labels remain, and unless exported
or source home content still contains `Mr. White`.

- Given the Home landing,
  When it renders,
  Then the title reads as a cohesive playful treatment and How to
  play appears as a secondary pill that remains a link named
  `How to play`.
- Given the served web export with JavaScript turned off,
  When `/` opens,
  Then brand text `Mr. White` remains present for SEO.

### `REQ-POL-009`. Preserve Feature `002` / `004` / `005` and harness

The system shall keep Feature `002` game rules, seeded determinism,
offline word-list and scoreboard behavior, and SEO route contracts
unchanged. Feature `004` tokens and card chrome remain the
presentation base except for the Spec-locked `color.chipCoral` and
named type/spacing additions. Feature `005` usability contracts
named in the PRD stay in force. Privacy rules stay in force.

CI and local `pnpm check` shall continue to enforce 100% of lines,
branches, functions, and statements under `src/`, and shall fail on
any lint, type, format, or documentation warning.

WHEN a tagged unit test under `tests/` named with `[REQ-POL-009]`
runs, the system shall fail unless a fixed seed and setup produce the
same player order, roles, word pair, and first-round speaking order
as Feature `002` engine fixtures require.

- Given the same seed and the same valid setup twice after this
  polish,
  When both sessions are created,
  Then player order, roles, word pair, and first-round speaking order
  match across both sessions exactly as Feature `002` requires.
- Given a clean checkout with dependencies installed,
  When `pnpm check` runs after this feature lands,
  Then the command exits zero with zero warnings and with full `src/`
  coverage.

### `REQ-POL-010`. Maestro and Playwright compatibility

The system shall keep Feature `003` Maestro smoke and the Playwright
automation string surface able to target the polished UI per
Automation string surface.

WHEN a tagged unit test under `tests/` named with `[REQ-POL-010]`
runs, the system shall fail unless `automation/maestro/smoke.yaml`
still launches app id `org.uyil.mrwhite` and still reaches Home,
Rules, Setup, Hand-off, Reveal, and Clue Round using the locked
labels from this Spec after any required same-change-set suite
updates; and unless Playwright page objects still resolve Home
`How to play` as a link, Reveal `Show secret` / `Hide secret`, Clue
`Speaking order` / `Current speaker`, Vote `Vote for`, and Eliminated
`was <Role>` accessibility labels.

- Given Maestro smoke and Playwright page objects after the polish,
  When tagged unit tests read the flow YAML and page objects against
  live `src/` labels,
  Then the suites match the locked automation contracts in this Spec.
- Given the owner wants native screenshots of the polish,
  When the `native-preview` workflow runs,
  Then it remains the opt-in path for Simulator screenshots.

### `REQ-POL-011`. No unapproved packages

The system shall implement these polish changes with the approved
Expo, React Native, React Native Web, and
`react-native-safe-area-context` stack only. IF a proposed approach
needs a new direct npm dependency, THEN Implement shall not install
it until the owner approves an exact version in the tech stack at
Plan time.

This Spec expects no new packages.

WHEN a tagged unit test under `tests/` named with `[REQ-POL-011]`
runs, the system shall fail unless every direct dependency in
`package.json` is an exact pin already listed in the tech stack.

- Given `package.json` at the end of this feature,
  When its direct dependencies are compared with the tech stack,
  Then every direct dependency is an approved pin and no UI kit or
  animation package was added without owner approval.
- Given polished screens,
  When they render on web, Android, and iOS,
  Then they use React Native primitives and `StyleSheet`.

## Out of scope

- Changing Feature `002` engine rules, scoring math, or word-list
  contents.
- Replacing Feature `004` cream/white/coral tokens wholesale.
- Undoing Feature `005` Confirm vote, hold-to-reveal, Setup model, or
  remember-group behavior.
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
