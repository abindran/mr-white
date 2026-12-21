---
status: Ready
---

# Spec: Pass-and-play usability improvements

This file holds shipped behavior only. Follow [workflow](../../_shared/workflow.md).

## Source PRD

[prd](../../prd/005-usability-improvements/prd.md). Feature `005`.
Status record: [status](status.md).

This PRD `supersedes` is empty. Feature `002` stays the live shipped
game and harness source. Feature `003` stays the native preview
source. Feature `004` stays the visual token and card chrome source.
This feature adds `REQ-UX-*` and amends Feature `002` `REQ-UI-001` /
`REQ-UI-003` and Feature `004` `REQ-VIS-005` as the PRD Changes list.
WHILE this feature `status` is not `Delivered`, live `REQ-UX-*` IDs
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

The owner approved this feature PRD on 2026-12-20 with the words
`Approved 005 PRD`, accepting all proposed defaults listed under
Inputs in [status](status.md). Implementation of `REQ-UX-001` through
`REQ-UX-021` waits for Spec and Plan approvals. This Spec locks those
answers under Shared contracts.

## Shared contracts

These contracts apply to every requirement below. Feature `004`
Shared contracts (visual tokens, contrast, card chrome, motion
budget, Rules card density) remain in force unless a requirement
below explicitly restyles a control.

### Error and destructive tokens

The system shall expose these additional tokens beside Feature `004`
tokens (exact module path is a Plan decision):

| Token                 | Value                                            |
| --------------------- | ------------------------------------------------ |
| `color.error`         | `#B91C1C` (error text and icon ink on card/page) |
| `color.errorBorder`   | `#B91C1C` (error field outline)                  |
| `color.destructive`   | `#B91C1C` (destructive CTA fill)                 |
| `color.onDestructive` | `#FFFFFF` (label on destructive CTA)             |

`color.error` on `color.card` and `color.page` shall meet at least
`4.5:1`. `color.errorBorder` on `color.card` and `color.page` shall
meet at least `3:1`. `color.onDestructive` on `color.destructive`
shall meet at least `4.5:1`. `color.destructive` on `color.card`
shall meet at least `3:1`.

### Fresh Setup defaults and auto-suggest

WHEN Setup opens with no remembered group, the system shall default
to four name fields with exact names `Ada`, `Bea`, `Cal`, `Deb` and
role counts **3 Civilians, 1 Undercover, 0 Mr. White**. That initial
state shall already pass Feature `002` `validateSetup` when paired
with a valid seed.

WHEN the roster length `N` changes via Add player or Remove player
(`3` through `10`), the system shall auto-suggest a valid role split
that satisfies Feature `002` `REQ-GAM-002` using this locked
algorithm (roster-length changes only; not every role stepper tap):

1. Set `mrWhites` to `0` when `N < 5`, else `1`.
2. Set `undercovers` to `1`.
3. Set `civilians` to `N - undercovers - mrWhites`.
4. IF that split fails `civilians > undercovers + mrWhites` or any
   other `REQ-GAM-002` rule, THEN raise `civilians` by lowering
   `undercovers` (never below `0`) until the split is valid, keeping
   `undercovers + mrWhites >= 1` and `mrWhites` in `{0, 1}`.

### Role stepper clamping

Role steppers adjust one role count at a time and shall **not** rerun
the roster-length auto-suggest algorithm. AFTER each stepper tap on
role `R` with delta `D` (`+1` or `-1`), the system shall keep the
three counts summing to roster length `N` and Feature `002`-valid:

1. Build a candidate by applying `D` to `R`.
2. Compensate by applying `-D` to exactly one other role `C`, trying
   candidates in this order until Feature `002` `validateSetup` would
   accept the split for current `N` (with valid names and seed):
   - IF `R` is civilians, THEN try `C` = undercovers, then mrWhites.
   - IF `R` is undercovers, THEN try `C` = civilians, then mrWhites.
   - IF `R` is mrWhites, THEN try `C` = civilians, then undercovers.
3. Reject the tap with no change when every candidate fails, including
   when `mrWhites` would leave `{0, 1}`, `undercovers < 0`,
   `civilians < 1`, `civilians <= undercovers + mrWhites`, or
   `undercovers + mrWhites < 1`.
4. From default `N=4` `(3,1,0)`, `Increase Mr White count` shall reach
   `(3,0,1)` by compensating from undercovers, and
   `Decrease Undercover count` shall also be able to reach `(3,0,1)`
   by compensating onto mrWhites. From `N=6` `(4,1,1)` after
   auto-suggest, steppers shall be able to reach `(4,2,0)`.

`Add player` shall be disabled or hidden at `N = 10`.
`Remove player N` shall be disabled or hidden at `N = 3`.

The device holder may still hit Start session after edits; Start
session shall re-validate with Feature `002` rules.

### Locked Hand-off copy

Hand-off screens shall keep a pass instruction that names the next
holder (Feature `002` form that begins with `Pass the device to`).
They shall also show:

| Private step | Purpose line (exact)  | Progress cue (exact) |
| ------------ | --------------------- | -------------------- |
| Reveal       | `to see your secret`  | `Player X of Y`      |
| Vote         | `to vote privately`   | `Player X of Y`      |
| Revote       | `to revote`           | `Player X of Y`      |
| Guess        | `for the final guess` | `Player X of Y`      |

`X` is the 1-based index of the current private-step pass within that
step's sequence (reveal pass, vote pass, revote pass, or guess pass).
`Y` is the total number of passes in that sequence. Purpose lines and
progress cues shall contain none of the role words `Civilian`,
`Undercover`, or `Mr. White`, and no secret.

### Locked Reveal copy and interaction

- Holder cue (exact pattern): `<Name>, your secret` where `<Name>` is
  the current device holder's setup name. Visible while covered and
  while revealed.
- Hold affordance label (exact): `Hold to reveal`.
- Visible non-hold control label (exact): `Show secret`.
- Advance control label (exact): `Hide secret` (Feature `002` /
  Maestro pin preserved).

On web, Android, and iOS, press-and-hold on `Hold to reveal` shows
the holder's Feature `002` secret only while pressed and re-covers on
release, press cancel, pointer leave, or app backgrounding, using
cross-platform `Pressable` press-in / press-out / press-cancel
semantics (no web-only fork). The visible `Show secret` control
toggles a non-hold reveal of that same secret and re-covers on a
second activation of `Show secret`, on `Hide secret` advance, or on
app backgrounding. `Show secret` shall keep that exact label while
active; it shall not rename itself to `Hide secret` (that label is
reserved for the advance control). Web shall match native hold and
the same visible `Show secret` fallback. An accessibility action may
mirror `Show secret`; it shall not be the only non-hold path.

### Locked Vote interaction

Candidate rows shall use outlined choice styling (card surface,
`color.controlBorder` outline, not `color.primary` fill). Each
candidate control's accessibility label shall begin with the words
`Vote for` then a space then the player name (Playwright pin
preserved). The selected
candidate shall set `accessibilityState.selected` to `true` and show
a non-color selected cue (check mark or thicker border) in addition
to any tint. Selecting a candidate alone shall not cast. A separate
primary pill `Confirm vote` shall cast the selected candidate.
`Confirm vote` shall set `accessibilityState.disabled` to `true`
until a candidate is selected; when disabled, it shall not cast.

### Locked Setup automation labels

Setup shall not expose a separate `Player count` text input or a
single comma-separated `Player names` field.

Locked labels:

- Per-player name input: `Player name N` for 1-based index `N`.
- Add player control: `Add player`.
- Remove player control for index `N`: `Remove player N`.
- Role value labels remain `Civilian count`, `Undercover count`,
  `Mr White count` (Maestro pins preserved on the displayed value).
- Stepper controls: `Increase Civilian count`,
  `Decrease Civilian count`, `Increase Undercover count`,
  `Decrease Undercover count`, `Increase Mr White count`,
  `Decrease Mr White count`.
- Primary start: `Start session`.

Player count passed to the engine shall equal the roster length.

### Locked Rules exit labels

Rules shall keep the existing top `Back to Mr. White` control and add
bottom controls with exact accessibility labels:

- `Back to Mr. White from rules footer`
- `Start setup from rules footer`

Visible text may still read `Back to Mr. White` and `Start setup`.
Automation shall target the footer labels (or role+name pairs Plan
locks) so top and bottom controls are not ambiguous under Playwright
strict mode.

### Locked Summary and Scoreboard copy

- Summary primary CTA (exact): `Play again with same players`.
- Summary secondary CTA (exact): `New setup`.
- Scoreboard reset warning (exact): `This clears all scores.`
- Scoreboard confirm remains accessibility label
  `Confirm reset scoreboard` with visible text `Confirm reset`.
- Scoreboard cancel remains accessibility label
  `Cancel reset scoreboard`.

### Role chips

Elimination and Summary role chips shall use Feature `004` chip
fills with matching accent ink and a visible text label:

| Role       | Fill               | Ink                  |
| ---------- | ------------------ | -------------------- |
| Civilian   | `color.chipIndigo` | `color.accentIndigo` |
| Undercover | `color.chipTeal`   | `color.accentTeal`   |
| Mr. White  | `color.chipAmber`  | `color.accentAmber`  |

Role meaning shall never rely on color alone.

### Thumb zone

On phone-width viewports, the primary advance CTA on Hand-off, Reveal,
Clue Round, Vote, Revote, Guess, Elimination, and Summary shall sit
in the lower third of the visible screen shell (thumb zone), with
height and width at least `size.tapMin` (`44`). That primary CTA shall
remain on a `color.card` surface (inside the game card or a
`color.card` footer band) so Feature `004` primary-on-card contrast
stays met; it shall not sit as a coral fill directly on `color.page`.
Short cards may vertically center if that primary CTA still meets the
thumb-zone and card-surround rules.

### Safe-area top inset

The shared screen shell shall apply `react-native-safe-area-context`
top inset on iOS and Android. WHEN web exposes a safe-area top inset,
the system shall apply it the same way. WHEN web exposes no safe-area
top inset, the system shall keep Feature `004` screen-shell top
padding (no fabricated inset).

### Remembered group storage

The last successful Start session roster (ordered names) and role
split (`civilians`, `undercovers`, `mrWhites`) shall persist with the
existing offline-first storage approach (AsyncStorage / web local
storage already in the tech stack). Exact key names are a Plan
decision. Seed values shall not be persisted or shown.

`Play again with same players` shall open Setup prefilled with the
remembered roster and split. `New setup` shall open Setup with the
fresh defaults from Fresh Setup defaults and auto-suggest and shall
not apply the remembered prefill for that visit.

### Automation string surface

The **automation string surface** is every visible string and
accessibility label asserted by:

- `automation/maestro/smoke.yaml`,
- Playwright cases under `automation/cases/`,
- Playwright page objects under `automation/pages/`.

This feature intentionally changes parts of that surface (Setup field
model, Reveal interaction, Vote confirm, Hand-off purpose/progress,
Summary primary CTA, Rules bottom exit, Guess label). IF Implement
changes any pin on that surface, THEN the same change set shall update
Maestro, Playwright cases or page objects, tagged Feature `003` unit
tests, and Feature `004` `[REQ-VIS-007]` (or any Feature `002`) tests
that still pin the old substrings.

### Traceability evidence

Each `REQ-UX-*` shall have at least one tagged unit test under
`tests/` whose name carries `[REQ-UX-…]`. Copy constants, token
exports, default-split helpers, privacy string checks, and label
contracts are unit-testable. Interaction flows that need a browser
use Playwright `@REQ-UX-…` tags. Live Simulator screenshots stay
Validation `unavailable` until a Maestro host runs them and are not
part of `pnpm check`.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area token is `UX`.

An ID is listed by this Spec when a heading under this Requirements
section begins with ``### `REQ-<AREA>-<NNN>` ``. A mention of an ID
outside such a heading does not list it.

Research labels R1–R18 map one-to-one to `REQ-UX-001` through
`REQ-UX-018`.

### `REQ-UX-001`. Valid Setup defaults (R1)

WHEN the Setup screen first opens with no remembered group, the
system shall present the Fresh Setup defaults and auto-suggest
values. WHEN roster length changes, the system shall apply that
auto-suggest algorithm.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-001]`
runs, the system shall fail unless the fresh default names are
`Ada`, `Bea`, `Cal`, `Deb` with `civilians=3`, `undercovers=1`,
`mrWhites=0`, unless that initial state passes `validateSetup` with a
valid seed, and unless auto-suggest for each `N` from `3` through
`10` returns a split that passes `validateSetup` when paired with `N`
distinct valid names and a valid seed.

- Given a fresh Setup screen with no remembered group,
  When the device holder taps Start session without editing names or
  role counts,
  Then setup validation accepts the defaults and a session can begin.
- Given Setup with roster length changed to 5,
  When auto-suggest runs,
  Then the suggested split satisfies
  `Civilians > Undercovers + Mr. White` and sums to 5.

### `REQ-UX-002`. Distinct Setup error styling (R2)

WHEN Setup validation fails, the system shall present the error with
`color.error` text, a non-color error cue (leading `!` or an
equivalent icon glyph that is not color-only), and `color.errorBorder`
outline on the offending control(s), while keeping
`accessibilityRole="alert"`.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-002]`
runs, the system shall fail unless error styles export locked hex
`#B91C1C` for `color.error` and `color.errorBorder`, unless
`color.error` on `color.card` meets at least `4.5:1` and
`color.errorBorder` on `color.card` meets at least `3:1`, unless the
alert node includes a non-color error cue, and unless the alert role
remains on the validation message node.

- Given an invalid Setup,
  When the device holder taps Start session,
  Then the alert message uses error styling distinct from body text
  and the related fields show an error outline.
- Given the same invalid Setup with a screen reader,
  When the error appears,
  Then the alert role still announces the validation message.

### `REQ-UX-003`. Roster-derived player count (R3)

The system shall derive player count from the roster of `Player name N`
fields. There shall be no separate `Player count` input and no
comma-separated `Player names` field.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-003]`
runs, the system shall fail unless Setup source and accessibility
labels omit `Player count` as an editable input and omit a single
comma-separated names field, and unless starting a session passes
`playerCount` equal to roster length.

- Given four filled name fields on Setup,
  When the device holder starts a session,
  Then the engine receives player count 4 from the roster.
- Given the device holder removes one name field,
  When the roster updates,
  Then the effective player count becomes the roster length.

### `REQ-UX-004`. Hand-off purpose line (R4)

WHEN a Hand-off screen is shown for Reveal, Vote, Revote, or Guess,
the system shall show the Locked Hand-off copy purpose line for that
step in addition to the pass instruction.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-004]`
runs, the system shall fail unless each Hand-off variant renders its
locked purpose line and unless Hand-off render output, accessibility
labels, and placeholders for a fixed fixture contain none of that
fixture's civilian word, undercover word, or the role labels
`Civilian`, `Undercover`, and `Mr. White`, beyond the next-player
name already required by Feature `002`.

- Given Hand-off before Ada's reveal,
  When the screen renders,
  Then it names Ada, shows `to see your secret`, and shows no word
  and no role word.
- Given Hand-off before a vote,
  When the screen renders,
  Then it shows `to vote privately` and still shows no word and no
  role.

### `REQ-UX-005`. Reveal holder name (R5)

WHEN the Reveal screen is shown, the system shall show the locked
holder cue `<Name>, your secret` while the secret is covered and
while it is shown. The screen shall omit role labels `Civilian` and
`Undercover` as Feature `002` `REQ-UI-003` requires.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-005]`
runs, the system shall fail unless the covered and revealed Reveal
renders for holder Ada include `Ada, your secret`, omit role labels
`Civilian` and `Undercover`, and omit the secret word until hold or
Show secret is active.

- Given device holder Ada on Reveal with word Apple and the secret
  still covered,
  When the screen renders,
  Then `Ada, your secret` is visible before the word appears.
- Given device holder Ada on Reveal with word Apple,
  When the reveal content is visible through hold or Show secret,
  Then the screen still shows `Ada, your secret` and shows Apple, and
  does not show another player's word or a Civilian/Undercover role
  label.

### `REQ-UX-006`. Confirm vote before cast (R6)

WHEN Vote or Revote lists legal candidates, the system shall use the
Locked Vote interaction. This amends Feature `004` `REQ-VIS-005` for
Vote/Revote only.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-006]`
runs, the system shall fail unless Vote and Revote candidate styles
are not primary-filled pills, unless selected state and a non-color
selected cue exist, unless `Confirm vote` starts with
`accessibilityState.disabled` true and does not cast until a
candidate is selected, and unless confirming after selection invokes
the cast callback for Vote and for Revote.

- Given Ada's Vote screen with candidates Bea and Cal,
  When Ada taps Vote for Bea once,
  Then Bea is selected and no vote is cast yet.
- Given Bea is selected,
  When Ada taps Confirm vote,
  Then Ada's vote for Bea is cast and the flow continues.
- Given a Revote screen for Ada with tied candidates Bea and Cal,
  When Ada selects Cal and taps Confirm vote,
  Then Ada's revote for Cal is cast and one tap on Cal alone did not
  cast.

### `REQ-UX-007`. Clue Round speaker progress (R7)

WHILE Clue Round is visible, the system shall show `Speaker X of Y`
where `X` is the 1-based current speaker index among alive speakers
and `Y` is the alive speaker count, distinguish already-spoken from
upcoming players, and highlight the current speaker with both a tint
using Feature `004` `color.chipAmber` (or `color.accentAmber` ink on
card) and a non-color cue (prefix `→`). Labels that begin with
`Current speaker` remain part of the automation string surface. The
screen shall show no word and no role.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-007]`
runs, the system shall fail unless Clue Round render for a three-
player speaking order includes `Speaker 1 of 3` at start and
`Speaker 2 of 3` after one advance, includes the `→` current-speaker
cue and amber tint tokens, includes a label beginning with
`Current speaker`, distinguishes already-spoken from upcoming
structure, and contains none of the fixture words or role labels.

- Given speaking order Ada, Bea, Cal with Ada current,
  When Clue Round renders,
  Then it shows Speaker 1 of 3, marks Ada as current with amber tint
  and `→`, and shows Bea and Cal as upcoming.
- Given Ada has advanced and Bea is current,
  When the list updates,
  Then it shows Speaker 2 of 3, Ada appears as already spoken, Bea is
  current, and no word or role appears.

### `REQ-UX-008`. Safe-area top inset (R8)

The system shall pad the top of the shared screen shell per Safe-area
top inset using `react-native-safe-area-context`.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-008]`
runs, the system shall fail unless the screen shell reads a top safe-
area inset (mocked) and applies it as padding or margin greater than
or equal to that inset, and unless the no-inset web path keeps a
non-zero Feature `004` top padding fallback.

- Given an iOS Simulator status bar overlapping the prior layout,
  When a play screen renders after this change,
  Then the top card or heading sits below the safe-area inset rather
  than under the clock.
- Given web with no safe-area top inset,
  When the screen shell renders,
  Then Feature `004` top padding remains and no fabricated inset is
  invented.

### `REQ-UX-009`. Destructive Scoreboard reset hierarchy (R9)

WHEN Scoreboard shows the reset confirmation, the system shall style
`Confirm reset` with `color.destructive` / `color.onDestructive`,
show warning `This clears all scores.`, and keep Cancel visually
neutral (secondary / control border, not destructive fill). Tap
targets shall remain at least `size.tapMin`.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-009]`
runs, the system shall fail unless confirm uses locked destructive
hex values with `color.onDestructive` on `color.destructive` at least
`4.5:1`, unless warning `This clears all scores.` is present, unless
confirm and cancel keep accessibility labels
`Confirm reset scoreboard` and `Cancel reset scoreboard`, unless both
meet `size.tapMin`, and unless Cancel does not use
`color.destructive` fill.

- Given Scoreboard reset confirmation is open,
  When the controls render,
  Then Confirm reset reads as destructive with `This clears all
scores.`, and Cancel does not use the destructive style.
- Given the device holder taps Cancel,
  When the confirmation dismisses,
  Then scores remain unchanged.

### `REQ-UX-010`. Rules dedupe and bottom exit (R10)

The system shall remove repeated heading prefixes inside each Rules
section card body while preserving SEO keywords `Civilian`,
`Undercover`, and `Mr. White` in the static HTML. The Rules page shall
add bottom actions per Locked Rules exit labels while keeping the
existing top link(s).

WHEN a tagged unit test under `tests/` named with `[REQ-UX-010]`
runs, the system shall fail unless each section card body does not
open with the same text as its heading prefix, unless footer
accessibility labels `Back to Mr. White from rules footer` and
`Start setup from rules footer` exist, and unless exported or source
HTML still names Civilian, Undercover, and Mr. White.

- Given a Rules section card whose heading already names the topic,
  When the card body renders,
  Then it does not repeat the same heading prefix as redundant lead-in
  copy, and SEO role keywords remain present.
- Given a reader at the bottom of Rules,
  When they want to leave,
  Then bottom Back to Mr. White and Start setup actions are available
  in addition to the top link.

### `REQ-UX-011`. Hold to reveal (R11)

WHEN Reveal is shown, the system shall implement Locked Reveal copy
and interaction on web, Android, and iOS. This amends Feature `002`
`REQ-UI-003` presentation of the secret (covered by default).

WHEN a tagged unit test under `tests/` named with `[REQ-UX-011]`
runs, the system shall fail unless covered Reveal omits the secret
word and Mr. White no-word content until active, unless
`Hold to reveal`, `Show secret`, and `Hide secret` labels exist with
`Show secret` keeping that label while active, unless press-lifecycle
tests show re-cover on release, cancel, pointer leave, and
background, and unless Show secret toggle reveals, re-covers on
second activation and background, and Hide secret advances.

- Given Ada on Reveal,
  When Ada is not pressing Hold to reveal and has not activated Show
  secret,
  Then the secret stays covered and Hold to reveal is visible.
- Given Ada presses and holds Hold to reveal,
  When the press is active,
  Then Ada's secret is visible; when Ada releases or the app
  backgrounds, the secret re-covers.
- Given Ada cannot press-and-hold,
  When Ada taps Show secret,
  Then Ada's own secret becomes visible and still re-covers on
  dismiss or backgrounding.
- Given Ada viewed by hold or by Show secret,
  When Ada taps Hide secret,
  Then the flow advances and the secret is no longer shown.

### `REQ-UX-012`. Setup steppers and per-player inputs (R12)

The system shall implement Locked Setup automation labels: role-count
steppers and one name input per player with add/remove. Role steppers
shall follow Role stepper clamping. Roster length changes shall follow
Fresh Setup defaults and auto-suggest. `Add player` and
`Remove player N` shall respect the `3`–`10` bounds.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-012]`
runs, the system shall fail unless Setup exposes the locked stepper
and per-player labels, does not expose number-pad role fields or a
comma-separated names field, unless stepper taps update counts under
Role stepper clamping (including reaching `(3,0,1)` at `N=4`), and
unless Add/Remove update roster length and disable at `10` / `3`.

- Given Setup at four players with `(3,1,0)`,
  When the device holder taps Increase Mr White count,
  Then the split becomes `(3,0,1)` by compensating from undercovers,
  without a number-pad field.
- Given three name fields,
  When the device holder adds a fourth player field and types Deb,
  Then the roster has four names and player count is 4.

### `REQ-UX-013`. Remember group and fast replay (R13)

The system shall persist and prefill per Remembered group storage.
Summary shall offer `Play again with same players` next to
`New setup`.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-013]`
runs, the system shall fail unless a persistence helper round-trips
roster and role split without storing a seed, unless Play again with
same players prefills Setup, unless New setup opens fresh defaults
and ignores prefill for that visit, unless corrupt stored data falls
back to fresh defaults, and unless Summary exposes the locked primary
and secondary CTA labels.

- Given a completed session for Ada, Bea, Cal, Deb with a valid split,
  When Summary offers Play again with same players and the holder
  chooses it,
  Then Setup shows that roster and split ready to start.
- Given the app relaunches after a prior valid Setup,
  When Setup opens,
  Then the last roster and role split are prefilled.
- Given Summary,
  When the holder chooses New setup,
  Then Setup opens with fresh defaults, not the remembered prefill.
- Given corrupt or invalid remembered group data in storage,
  When Setup opens,
  Then Setup falls back to fresh defaults.

### `REQ-UX-014`. Thumb-zone primary action (R14)

On play screens listed under Thumb zone, the system shall anchor the
primary CTA per that contract while preserving `size.tapMin`.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-014]`
runs, the system shall fail unless shared primary CTA styles keep
`size.tapMin`, unless primary pills remain on `color.card` (not
directly on `color.page`), and unless the listed play stages place
the primary CTA in a bottom-anchored layout region (style constant or
layout wrapper asserted in unit tests).

- Given Hand-off on a phone-width viewport,
  When the screen renders,
  Then the primary confirm control sits in the lower thumb zone and
  meets the 44 by 44 minimum.
- Given a short Reveal card,
  When vertical space remains,
  Then the primary CTA stays thumb-reachable without covering the
  holder cue.

### `REQ-UX-015`. Glanceable Elimination and Summary (R15)

WHEN Elimination shows, the system shall present the eliminated
player name and role in large type with a Role chips labeled chip.
On Summary, `Play again with same players` shall be the single
primary-styled CTA and `New setup` shall be secondary. There shall be
no separate equal-weight `Play again` control beside the same-players
action. Summary may also show role chips for the full roster using
the same Role chips mapping.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-015]`
runs, the system shall fail unless Elimination renders for Civilian,
Undercover, and Mr. White eliminations include the name, the role
text, and the matching indigo/teal/amber chip tokens; unless Summary
marks Play again with same players as the primary pill and New setup
as secondary; and unless no separate equal-weight `Play again`
control exists.

- Given Bea is eliminated as Undercover,
  When Elimination renders,
  Then Bea's name and Undercover appear in large type with a labeled
  teal role chip, not color alone.
- Given Summary after a win,
  When primary actions render,
  Then Play again with same players is the primary-styled CTA, New
  setup is secondary, and no separate equal-weight Play again control
  exists.

### `REQ-UX-016`. Mr. White guess field label (R16)

WHEN the Mr. White Guess screen is shown, the system shall show a
visible label or placeholder `Civilian word` on the guess field, and
shall keep an accessibility label in the Playwright `Civilian word`
family. The true civilian word shall remain hidden.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-016]`
runs, the system shall fail unless Guess renders a visible
`Civilian word` label or placeholder (not accessibility-only), and
unless the fixture civilian word is absent from the Guess render.

- Given Cal on the Guess screen,
  When the guess field renders,
  Then a visible Civilian word label or placeholder is shown and the
  true civilian word is not shown.

### `REQ-UX-017`. Keyboard-avoiding Setup (R17)

WHILE Setup is on screen with the keyboard open on a small phone, the
system shall use React Native `KeyboardAvoidingView` (or an equivalent
already-approved stack primitive) so `Start session` and validation
alerts remain reachable above the keyboard.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-017]`
runs, the system shall fail unless Setup renders a
`KeyboardAvoidingView` (or approved-stack equivalent) around the
roster and Start session controls.

- Given Setup on a small phone-width viewport with a per-player name
  field focused,
  When the keyboard opens,
  Then Start session and any validation alert stay reachable above
  the keyboard.

### `REQ-UX-018`. Hand-off progress cue (R18)

WHEN a Hand-off screen is shown, the system shall show the Locked
Hand-off copy progress cue `Player X of Y` for that private-step
sequence.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-018]`
runs, the system shall fail unless the second of four reveal
hand-offs renders `Player 2 of 4`, unless the first of three vote
hand-offs renders `Player 1 of 3`, and unless those renders omit
words and role labels.

- Given the second of four reveal hand-offs,
  When the Hand-off screen renders,
  Then `Player 2 of 4` is visible and no word or role appears.
- Given the first of three vote hand-offs,
  When the Hand-off screen renders,
  Then `Player 1 of 3` is visible and no word or role appears.

### `REQ-UX-019`. Preserve Feature `002` / `004` behavior and harness

The system shall keep Feature `002` game rules, seeded determinism,
offline word-list and scoreboard behavior, and SEO route contracts
unchanged except for the UI entry-model, reveal-presentation, and
Vote two-step confirmation amendments this Spec names. Feature `004` light playful tokens and
card chrome remain the presentation base except where this Spec
adds error, destructive, outlined vote, or role-chip styling.

Privacy rules stay in force: Hand-off and Clue Round show no word and
no role; purpose lines and progress cues never leak secrets or role
words; private steps show only Feature `002` secrets.

CI and local `pnpm check` shall continue to enforce 100% of lines,
branches, functions, and statements under `src/`, and shall fail on
any lint, type, format, or documentation warning.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-019]`
runs, the system shall fail unless a fixed seed and setup produce the
same player order, roles, word pair, and first-round speaking order
as Feature `002` engine fixtures require.

- Given the same seed and the same valid setup twice after these
  usability changes,
  When both sessions are created,
  Then player order, roles, word pair, and first-round speaking order
  match across both sessions exactly as Feature `002` requires.
- Given a clean checkout with dependencies installed,
  When `pnpm check` runs after this feature lands,
  Then the command exits zero with zero warnings and with full `src/`
  coverage.

### `REQ-UX-020`. Maestro and Playwright compatibility

The system shall keep Feature `003` Maestro smoke and the Playwright
automation string surface able to target the updated UI per
Automation string surface and the locked labels in this Spec.

Native visual confirmation shall use the opt-in native-preview
workflow. Default `ci.yml` shall not gain Maestro or native binary
steps.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-020]`
runs, the system shall fail unless `automation/maestro/smoke.yaml`
still launches app id `org.uyil.mrwhite` and, after this feature's
same-change-set suite updates, still reaches Home, Rules, Setup,
Hand-off, Reveal, and Clue Round using the locked labels from this
Spec; unless Playwright page objects resolve against locked Setup,
Reveal, Vote `Confirm vote`, Summary `Play again with same players` /
`New setup`, Rules footer, and Guess `Civilian word` labels; and
unless Feature `004` `[REQ-VIS-007]` pins are updated in the same
change set when old substrings disappear.

- Given Maestro smoke and Playwright page objects after the usability
  changes,
  When tagged unit tests read the flow YAML and page objects against
  live `src/` labels,
  Then the suites match the locked automation contracts in this Spec.
- Given the owner wants native screenshots of the usability work,
  When the `native-preview` workflow runs,
  Then it remains the opt-in path for Simulator screenshots.

### `REQ-UX-021`. No unapproved packages

The system shall implement these usability changes with the approved
Expo, React Native, React Native Web, and
`react-native-safe-area-context` stack only. IF a proposed approach
needs a new direct npm dependency, THEN Implement shall not install
it until the owner approves an exact version in the tech stack at
Plan time.

This Spec expects no new packages. Hold-to-reveal, steppers, and
keyboard avoiding shall use built-in React Native capabilities
already available through the approved stack.

WHEN a tagged unit test under `tests/` named with `[REQ-UX-021]`
runs, the system shall fail unless every direct dependency in
`package.json` is an exact pin already listed in the tech stack.

- Given `package.json` at the end of this feature,
  When its direct dependencies are compared with the tech stack,
  Then every direct dependency is an approved pin and no UI kit or
  gesture package was added without owner approval.
- Given play screens after this feature,
  When they render on web, Android, and iOS,
  Then top inset uses the existing safe-area package.

## Out of scope

- Changing Feature `002` engine rules, scoring math, or word-list
  contents.
- Replacing Feature `004` cream/white/coral tokens or card chrome
  beyond the error, destructive, vote-outline, and role-chip additions
  locked here.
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
