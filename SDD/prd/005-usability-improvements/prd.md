---
status: Ready
supersedes: []
---

# PRD: Pass-and-play usability improvements

Feature `005`. Status record:
[status](../../specs/005-usability-improvements/status.md).

## Problem

Feature `002` shipped a complete pass-and-play Mr. White game. Feature
`004` (`004-playful-card-ui`, open as PR #23 at PRD draft time) adds a
bright playful cream/white/coral card language across every screen.
A full-flow UI audit of that redesign on iOS Simulator screenshots and
a mobile-viewport playthrough still finds critical pass-and-play
friction: Setup defaults fail validation on the first Start session
tap; validation errors look like body text; separate Players count and
comma-separated names drift out of sync; Hand-off copy is identical
for every private step; Reveal omits the holder name; Vote casts on
one tap with every candidate styled as a primary pill; Clue Round
progress is weak; play screens sit under the status bar; Scoreboard
reset hierarchy is unclear; and Rules repeats heading prefixes with no
bottom exit. High-impact upgrades (hold-to-reveal, steppers and
per-player names, remember-group replay, thumb-zone CTAs, glanceable
elimination/summary) and polish (guess field label, keyboard-avoiding
Setup, Hand-off progress cue) remain missing. Without a focused
usability feature on top of the `004` visual system, the game stays
pretty but hard to run at a real table.

## Users

- Players at one table. They share one device, need fast pass-and-play,
  and must never see another player's word or role on a hand-off
  screen.
- The device holder. The player who currently holds the shared device
  and needs large, obvious controls under thumbs, clear who the
  private step is for, and hard-to-misfire voting.
- Website visitors. They land on `/`, read `/rules`, and start a
  session in the browser, including on small phones with the keyboard
  open.
- The owner. Approves the PRD, the spec, and the plan, and merges.
- Developers and LLMs. They need Feature `003` Maestro flows and
  Playwright cases to keep working, or to be updated in lockstep when
  a visible string, control model, or selector must change.

## Goals

- Ship P0 critical usability fixes (R1–R10) on web, Android, and iOS
  on top of Feature `004` bright playful cards, cream/white/coral
  palette, and shared card chrome.
- Ship P1 high-impact pass-and-play upgrades (R11–R15), including
  hold-to-reveal, Setup steppers with per-player name fields,
  remember-group / Play again with same players, thumb-zone primary
  actions, and glanceable Elimination and Summary results.
- Ship P2 polish (R16–R18) in the same feature unless the owner
  defers a named item at this PRD gate: Mr. White guess field label,
  keyboard-avoiding Setup, and Hand-off progress cue.
- Keep Feature `002` game rules, seeded determinism, offline-first
  word list and scoreboard behavior, SEO content rules, 100% `src/`
  coverage, and zero-warning `pnpm check`.
- Keep Feature `004` visual tokens and card chrome as the presentation
  base. This feature changes interaction and layout clarity, not the
  locked cream/white/coral palette.
- Stay compatible with Feature `003` Maestro flows and Playwright
  cases. Prefer preserving asserted strings and labels. IF a change
  must rename a string, change a control model, or drop a selector
  those suites assert, THEN the same change set shall update Maestro,
  Playwright cases or page objects, and tagged Feature `003` unit
  tests. Native visual confirmation uses opt-in `native-preview`.
- Stay inside [tech stack](../../project/tech-stack.md). No new npm
  packages unless the owner approves an exact pin at Plan time. Prefer
  existing `react-native-safe-area-context` for top safe-area inset.

## Non-goals

- Changing Feature `002` game rules, win conditions, voting math,
  scoring, word-list selection, or session state-machine order.
- Online multiplayer, accounts, backends, ads, analytics, or
  translations.
- Dark-mode theming, user-selectable themes, or brand illustration
  packs.
- New SEO routes, Open Graph images, or store listing work.
- Replacing Playwright with Maestro, or making Maestro part of
  `pnpm check`.
- Pixel-diff screenshot baselines in CI.
- Full native win-path Maestro coverage beyond Feature `003` smoke.
- Redesigning the Feature `004` color tokens or replacing the card
  chrome system.

Tools and versions live only in
[tech stack](../../project/tech-stack.md). This PRD does not restate
them. Terms are in [glossary](../../project/glossary.md). Constitution
rules are in [constitution](../../project/constitution.md).

## Changes

- `REQ-UX-001` added. Setup defaults to a valid role split and
  re-suggests a valid split when player count changes (R1).
- `REQ-UX-002` added. Setup validation errors use distinct error
  color, icon, and field outline while keeping the alert role (R2).
- `REQ-UX-003` added. Player count is derived from the roster (or
  coupled with per-player fields in `REQ-UX-012`) so separate count
  and names cannot mismatch (R3).
- `REQ-UX-004` added. Hand-off screens add a neutral purpose line that
  never names roles or secrets (R4).
- `REQ-UX-005` added. Reveal shows the holder name with the secret
  cue (R5).
- `REQ-UX-006` added. Vote candidates are outlined choice rows with a
  Vote for cue; casting requires a separate Confirm vote action (R6).
- `REQ-UX-007` added. Clue Round shows Speaker X of Y, distinguishes
  spoken vs upcoming players, and highlights the current speaker with
  tint plus a non-color cue (R7).
- `REQ-UX-008` added. Play screens pad the top of the screen shell
  with the existing safe-area inset package (R8).
- `REQ-UX-009` added. Scoreboard Confirm reset uses destructive
  styling and a short warning; Cancel stays neutral (R9).
- `REQ-UX-010` added. Rules drops repeated heading prefixes inside
  card bodies and adds a bottom Back to Mr. White / Start setup
  action while keeping the top link (R10).
- `REQ-UX-011` added. Reveal uses hold-to-reveal with re-cover on
  release or app backgrounding, plus Done / Hide secret to advance
  (R11).
- `REQ-UX-012` added. Setup uses role-count steppers and one name
  input per player with add/remove (R12).
- `REQ-UX-013` added. Last roster and role split persist for prefill;
  Summary offers Play again with same players next to New setup (R13).
- `REQ-UX-014` added. Primary CTAs sit in the thumb zone (or short
  cards are vertically centered) with ≥44×44 tap targets (R14).
- `REQ-UX-015` added. Elimination and Summary show glanceable results
  with role chips that are never color-only; Play again with same
  players is the primary Summary CTA (R15).
- `REQ-UX-016` added. Mr. White guess field has a visible
  Civilian word label/placeholder (R16).
- `REQ-UX-017` added. Setup uses keyboard-avoiding layout so Start
  session and errors stay visible above the keyboard (R17).
- `REQ-UX-018` added. Hand-off shows a neutral Player X of Y progress
  cue with no secret or role leak (R18).
- `REQ-UX-019` added. Feature `002` behavior, Feature `004` visual
  base, harness gates, and privacy rules stay required.
- `REQ-UX-020` added. Maestro and Playwright stay compatible, or
  update in the same change set; native checks use `native-preview`.
- `REQ-UX-021` added. No unapproved packages; prefer existing
  safe-area and React Native primitives.
- Feature `002` `REQ-UI-001` changed. Setup no longer uses a separate
  player-count entry paired with comma-separated names; roster length
  and steppers replace that model per `REQ-UX-003` and `REQ-UX-012`.
  Validation, entropy seed, and no seed field stay as Feature `002`.
- Feature `002` `REQ-UI-003` changed. Reveal still shows only the
  holder's Feature `002` secret and omits Civilian/Undercover role
  labels, but the secret is covered by default and shown only through
  the hold-to-reveal control or the required visible non-hold path in
  `REQ-UX-011`, with Done / Hide secret to advance.
- Feature `004` `REQ-VIS-005` changed. The general ban on extra
  confirmation steps no longer applies to Vote/Revote candidate cast;
  `REQ-UX-006` requires select then Confirm vote. Other play screens
  keep Feature `004` no-extra-confirm preference unless this PRD names
  them.
- Feature `002` other `REQ-UI-*`, `REQ-SCR-*`, `REQ-SEO-*`, and Feature
  `004` other `REQ-VIS-*` kept. This feature does not supersede
  Feature `002` or Feature `004` as wholes.
- Feature `003` `REQ-NPV-*` kept.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area token is `UX`.

An ID is listed by this PRD when a heading under this Requirements
section begins with ``### `REQ-<AREA>-<NNN>` ``. A mention of an ID
outside such a heading does not list it.

Research labels R1–R18 map one-to-one to `REQ-UX-001` through
`REQ-UX-018`.

### `REQ-UX-001`. Valid Setup defaults (R1)

WHEN the Setup screen first opens with no remembered group, the
system shall present a default player count and role split that
already satisfies Feature `002` setup validation, including
`Civilians > Undercovers + Mr. White`.

The proposed default for a fresh four-player Setup is 3 Civilians,
1 Undercover, and 0 Mr. White. WHEN the player count changes, the
system shall auto-suggest a valid role split for that count so the
device holder is not blocked on the first Start session tap by an
invalid default.

- Given a fresh Setup screen with no remembered group,
  When the device holder taps Start session without editing role
  counts,
  Then setup validation accepts the defaults and a session can begin.
- Given Setup with player count changed to 5,
  When the role counts update,
  Then the suggested split still satisfies
  `Civilians > Undercovers + Mr. White`.

### `REQ-UX-002`. Distinct Setup error styling (R2)

WHEN Setup validation fails, the system shall present the error with
distinct error color, an error icon or equivalent non-color cue, and
a field outline on the offending control(s), while keeping
`accessibilityRole="alert"` (or the Feature `002` equivalent alert
announcement) so assistive technology still hears the failure.

Error styling shall use Feature `004` tokens or a Spec-locked error
token pair that meets Spec Shared contracts contrast thresholds.

- Given an invalid Setup,
  When the device holder taps Start session,
  Then the alert message is visually distinct from body text and the
  related fields show an error outline.
- Given the same invalid Setup with a screen reader,
  When the error appears,
  Then the alert role still announces the validation message.

### `REQ-UX-003`. Roster-derived player count (R3)

The system shall eliminate the redundant mismatch between a separate
Players / Player count control and a comma-separated names string.
Player count shall be derived from the roster of name fields (see
[`REQ-UX-012`](#req-ux-012-setup-steppers-and-per-player-inputs-r12)),
or otherwise coupled so count and names cannot disagree.

IF Maestro smoke or Playwright cases assert a separate
`Player count` control, THEN the same change set shall update those
selectors and any tagged Feature `003` unit tests.

- Given four filled name fields on Setup,
  When the device holder starts a session,
  Then the engine receives player count 4 from the roster and no
  count-vs-names mismatch error is possible from divergent controls.
- Given the device holder removes one name field,
  When the roster updates,
  Then the effective player count becomes the roster length.

### `REQ-UX-004`. Hand-off purpose line (R4)

WHEN a Hand-off screen is shown for Reveal, Vote, Revote, or
Mr. White guess, the system shall keep the pass instruction that
names the next holder and shall add a neutral purpose line that
states why the device is being passed.

The purpose line shall use copy that strictly excludes the role words
`Civilian`, `Undercover`, and `Mr. White`, and shall exclude every
secret (civilian word, undercover word, and no-word reveal content).
Proposed purpose cues: "to see your secret", "to vote privately",
"to revote", and "for the final guess". Spec may lock exact strings.

- Given Hand-off before Ada's reveal,
  When the screen renders,
  Then it names Ada, includes a purpose line about seeing a secret,
  and shows no word and no role word.
- Given Hand-off before a vote,
  When the screen renders,
  Then the purpose line indicates private voting and still shows no
  word and no role.

### `REQ-UX-005`. Reveal holder name (R5)

WHEN the Reveal screen is shown, the system shall show the current
device holder's name with the secret cue so a wrong-person peek is
caught immediately. Proposed form: "`<Name>`, your secret" (or an
equivalent Spec-locked string). The named holder cue shall remain
visible while the secret is covered and while it is shown. The secret
content Feature `002` already permits for that holder appears only
through [`REQ-UX-011`](#req-ux-011-hold-to-reveal-r11).

The screen shall still omit role labels `Civilian` and `Undercover`
as Feature `002` `REQ-UI-003` requires.

- Given device holder Ada on Reveal with word Apple and the secret
  still covered,
  When the screen renders,
  Then Ada's name with the secret cue is visible before the word
  appears.
- Given device holder Ada on Reveal with word Apple,
  When the reveal content is visible through hold or the non-hold
  path,
  Then the screen still shows Ada's name with the secret cue and
  shows Apple, and does not show another player's word.
- Given a wrong person holds the device on Reveal,
  When they read the covered card,
  Then the named holder makes the mismatch obvious before the secret
  is treated as theirs.

### `REQ-UX-006`. Confirm vote before cast (R6)

WHEN Vote or Revote lists legal candidates, the system shall style
each candidate as an outlined choice row with a clear "Vote for"
cue, not as a coral primary-filled pill that looks identical to the
primary CTA.

Casting a vote shall require two steps: select a candidate, then tap
a separate `Confirm vote` control. One tap on a candidate alone shall
not cast. This intentionally adds a confirmation step for mis-tap
prevention; it overrides Feature `004`'s general preference against
extra confirms for this control only.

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

WHILE Clue Round is visible, the system shall show "Speaker X of Y"
(or an equivalent Spec-locked progress string), visually distinguish
players who have already spoken from upcoming players, and highlight
the current speaker with both a tint and a non-color cue (shape,
icon, or prefix mark). The screen shall show no word and no role.

- Given speaking order Ada, Bea, Cal with Ada current,
  When Clue Round renders,
  Then it shows Speaker 1 of 3, marks Ada as current with tint and a
  non-color cue, and shows Bea and Cal as upcoming.
- Given Ada has advanced and Bea is current,
  When the list updates,
  Then Ada appears as already spoken, Bea is current, and no word or
  role appears.

### `REQ-UX-008`. Safe-area top inset (R8)

The system shall pad the top of the shared screen shell using the
existing `react-native-safe-area-context` package so headings and top
cards clear the status bar / clock on iOS and equivalent system UI on
Android and notched devices. WHEN a web environment exposes a
safe-area top inset value, the system shall apply that inset the same
way as on native. WHEN web exposes no safe-area top inset, the system
shall keep the Feature `004` screen-shell top padding already used on
web (explicit web carve-out: no fabricated inset).

- Given an iOS Simulator status bar overlapping the prior layout,
  When a play screen renders after this change,
  Then the top card or heading sits below the safe-area inset rather
  than under the clock.
- Given the shared screen shell on Android and web,
  When those targets render the same stage,
  Then top content respects the available safe-area top inset.

### `REQ-UX-009`. Destructive Scoreboard reset hierarchy (R9)

WHEN Scoreboard shows the reset confirmation, the system shall give
`Confirm reset` distinct destructive styling and a short warning such
as "This clears all scores.", while `Cancel` stays visually neutral.
Tap targets shall remain at least 44 by 44 density-independent pixels.

- Given Scoreboard reset confirmation is open,
  When the controls render,
  Then Confirm reset reads as destructive with the warning text, and
  Cancel does not use the destructive style.
- Given the device holder taps Cancel,
  When the confirmation dismisses,
  Then scores remain unchanged.

### `REQ-UX-010`. Rules dedupe and bottom exit (R10)

The system shall remove repeated heading prefixes inside each Rules
card body while preserving SEO keywords `Civilian`, `Undercover`, and
`Mr. White` in the static HTML Feature `002` requires. The Rules page
shall add a bottom `Back to Mr. White` / `Start setup` action while
keeping the existing top link.

- Given a Rules section card whose heading already names the topic,
  When the card body renders,
  Then it does not repeat the same heading prefix as redundant lead-in
  copy, and SEO role keywords remain present in the exported HTML.
- Given a reader at the bottom of Rules,
  When they want to leave,
  Then a bottom Back to Mr. White or Start setup action is available
  in addition to the top link.

### `REQ-UX-011`. Hold to reveal (R11)

WHEN Reveal is shown, the system shall present a covered card with a
"Hold to reveal" affordance. WHILE the holder uses the hold control,
the system shall show that holder's Feature `002` secret only for the
duration of the press, and shall re-cover on release or when the app
backgrounds.

The system shall also provide a visible on-screen non-hold control so
a holder who cannot press-and-hold can still view their own secret
before advancing. That control shall reveal only that holder's
Feature `002` secret, shall re-cover on dismiss or backgrounding, and
shall never show another player's secret. An accessibility action may
mirror the visible non-hold control; it shall not be the only non-hold
path. Outside an active hold press and outside an active non-hold
reveal, the secret shall stay covered.

A Done / Hide secret action shall advance the flow after either
viewing path, matching Feature `002` dismissal.

IF Maestro or Playwright asserts immediate visible secret text or the
old reveal interaction, THEN the same change set shall update those
suites.

- Given Ada on Reveal,
  When Ada is not pressing the hold control and has not activated the
  visible non-hold reveal control,
  Then the secret stays covered and the hold affordance is visible.
- Given Ada presses and holds,
  When the press is active,
  Then Ada's secret is visible; when Ada releases or the app
  backgrounds, the secret re-covers.
- Given Ada cannot press-and-hold,
  When Ada uses the visible on-screen non-hold reveal control,
  Then Ada's own secret becomes visible and still re-covers on
  dismiss or backgrounding.
- Given Ada viewed by hold or by the non-hold control,
  When Ada taps Done or Hide secret,
  Then the flow advances and the secret is no longer shown.

### `REQ-UX-012`. Setup steppers and per-player inputs (R12)

The system shall replace the four number-pad role/count fields and
the single comma-separated names field with minus/plus steppers for
role counts (auto-suggesting valid splits per
[`REQ-UX-001`](#req-ux-001-valid-setup-defaults-r1)) and one name
input per player with add/remove controls that drive roster length
per [`REQ-UX-003`](#req-ux-003-roster-derived-player-count-r3).

IF Maestro or Playwright asserts the old number-pad or comma-separated
names controls, THEN the same change set shall update those suites.

- Given Setup,
  When the device holder increments Undercover count with a stepper,
  Then the count updates without a number-pad field and the split
  remains valid or is auto-corrected to a valid split.
- Given three name fields,
  When the device holder adds a fourth player field and types Deb,
  Then the roster has four names and player count is 4.

### `REQ-UX-013`. Remember group and fast replay (R13)

The system shall persist the last player roster and role split on
device using the existing offline-first storage approach so Setup can
prefill them on a later visit. On Summary, the system shall offer
"Play again with same players" next to "New setup".

Play again with same players shall return to a Setup (or equivalent
start path) prefilled with the remembered roster and role split, and
shall not expose a seed field. New setup shall clear or ignore the
prefill per Spec lock.

- Given a completed session for Ada, Bea, Cal, Deb with a valid split,
  When Summary offers Play again with same players and the holder
  chooses it,
  Then Setup (or the start path) shows that roster and split ready to
  start.
- Given the app relaunches after a prior valid Setup,
  When Setup opens,
  Then the last roster and role split are prefilled.

### `REQ-UX-014`. Thumb-zone primary action (R14)

On play screens, the system shall anchor primary CTAs near the bottom
thumb zone, or vertically center short cards, while preserving
primary tap targets of at least 44 by 44 density-independent pixels.
Secondary links may remain higher when they are not the primary
advance action.

- Given Hand-off on a phone-width viewport,
  When the screen renders,
  Then the primary confirm control sits in the lower thumb zone and
  meets the 44 by 44 minimum.
- Given a short Reveal or Vote card,
  When vertical space remains,
  Then the card/CTA composition stays reachable without covering the
  secret or pass instruction.

### `REQ-UX-015`. Glanceable Elimination and Summary (R15)

WHEN Elimination shows, the system shall present the eliminated
player name and role in large type with a role chip that uses the
Feature `004` indigo/teal/amber palette plus a text label. Role
meaning shall never rely on color alone.

On Summary, "Play again with same players" from
[`REQ-UX-013`](#req-ux-013-remember-group-and-fast-replay-r13) shall
be the single primary-styled CTA. "New setup" shall be secondary.
There is no separate equal-weight "Play again" control beside the
same-players action unless Open question 3 replaces this default.

- Given Bea is eliminated as Undercover,
  When Elimination renders,
  Then Bea's name and Undercover appear in large type with a labeled
  role chip, not color alone.
- Given Summary after a win,
  When primary actions render,
  Then Play again with same players is the primary-styled CTA and
  New setup is secondary.

### `REQ-UX-016`. Mr. White guess field label (R16)

WHEN the Mr. White Guess screen is shown, the system shall show a
visible label or placeholder such as "Civilian word" on the guess
field so the holder knows what to type. The civilian word itself shall
remain hidden.

- Given Cal on the Guess screen,
  When the guess field renders,
  Then a Civilian word label or placeholder is visible and the true
  civilian word is not shown.

### `REQ-UX-017`. Keyboard-avoiding Setup (R17)

WHILE Setup is on screen with the keyboard open on a small phone, the
system shall use keyboard-avoiding layout so `Start session` and
validation errors remain visible above the keyboard without covering
the alert.

- Given Setup on a small phone-width viewport with a per-player name
  field focused,
  When the keyboard opens,
  Then Start session and any validation alert stay reachable above
  the keyboard.

### `REQ-UX-018`. Hand-off progress cue (R18)

WHEN a Hand-off screen is shown, the system shall add a neutral
progress cue such as "Player 2 of 4" that does not reveal a word or
role. The cue may count within the current private-step sequence
(reveal pass, vote pass, or guess pass) as Spec locks.

- Given the second of four reveal hand-offs,
  When the Hand-off screen renders,
  Then a Player 2 of 4 (or Spec-locked equivalent) cue is visible and
  no word or role appears.

### `REQ-UX-019`. Preserve Feature `002` / `004` behavior and harness

The system shall keep Feature `002` game rules, seeded determinism,
offline word-list and scoreboard behavior, and SEO route contracts
unchanged. The system shall keep Feature `004` light playful tokens
and card chrome as the presentation base unless a requirement in this
PRD explicitly restyles a control (error, destructive, outlined vote
row, role chip).

Privacy rules stay in force: Hand-off and Clue Round show no word and
no role; private steps show only Feature `002` secrets; purpose lines
and progress cues never leak secrets or role words.

CI and local `pnpm check` shall continue to enforce 100% of lines,
branches, functions, and statements under `src/`, and shall fail on
any lint, type, format, or documentation warning.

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

The system shall keep Feature `003` Maestro smoke under
`automation/maestro/smoke.yaml` and the Playwright cases and page
objects under `automation/` able to target the updated UI.

The feature shall prefer preserving every live visible string and
accessibility label those suites already assert. Known high-churn
surfaces for this feature include Setup field model (`Player count`,
comma-separated `Player names`, role count inputs), Reveal
(`Your secret`, immediate secret text, `Hide secret`), Vote
(`Vote for …` one-tap cast), Hand-off purpose/progress copy,
Scoreboard reset labels, Rules bottom actions, Summary Play again
with same players, and Guess field labeling.

IF the feature must change any string, accessibility label, or
control interaction those suites assert, THEN the same change set
shall update those automation files and any tagged Feature `003` unit
tests that pin the old substrings, so `pnpm check` stays green.

Native visual confirmation shall use the opt-in
`.github/workflows/native-preview.yml` path. Default `ci.yml` shall
not gain Maestro or native binary steps.

- Given `automation/maestro/smoke.yaml` after the usability changes,
  When a tagged unit test reads the flow YAML,
  Then every launch still uses app id `org.uyil.mrwhite`, and the flow
  still reaches Home, Rules, Setup, Hand-off, Reveal, and Clue Round
  with updated selectors where this feature changed controls.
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

This docs gate installs no packages. Hold-to-reveal, steppers, and
keyboard avoiding shall use built-in React Native capabilities already
available through the approved stack, or shall be omitted until an
owner-approved pin exists.

- Given `package.json` at the end of this feature,
  When its direct dependencies are compared with the tech stack,
  Then every direct dependency is an approved pin and no UI kit or
  gesture package was added without owner approval.
- Given play screens after this feature,
  When they render on web, Android, and iOS,
  Then top inset uses the existing safe-area package (or an
  owner-approved Plan equivalent already in the tech stack).

## Out of scope

- Changing Feature `002` engine rules, scoring math, or word-list
  contents.
- Replacing Feature `004` cream/white/coral tokens or card chrome.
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
   usability work are wanted.
6. Merge or keep Feature `004` Implementation (PR #23) coordinated
   with this feature's base; this agent does not merge that PR.

## Decisions

These are proposed defaults. The PRD approval accepts or replaces
them. Answers to open questions are logged in the status file under
Inputs.

| Topic               | Decision                                                                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Supersedes          | Empty. Adds `REQ-UX-*`. Amends Feature `002` `REQ-UI-001` / `REQ-UI-003` and Feature `004` `REQ-VIS-005` as listed in Changes. Feature `002`/`003`/`004` remain the shipped sources. |
| Visual base         | Build on Feature `004` cream page, white cards, coral primary, indigo/teal/amber accents. Do not retokenize the palette.                                                             |
| Default split (R1)  | Fresh four-player Setup: 3 Civilians, 1 Undercover, 0 Mr. White; auto-suggest valid splits when count changes.                                                                       |
| Confirm vote (R6)   | Adds a confirm step for mis-tap prevention; amends Feature `004` `REQ-VIS-005` for Vote/Revote only.                                                                                 |
| Hold to reveal      | Hold shows secret while pressed; visible non-hold control also required; both re-cover on dismiss/background; Done advances either path. Same-PR automation updates.                 |
| Setup model         | Roster-derived count, role steppers, one name field per player. Amends Feature `002` `REQ-UI-001` entry model.                                                                       |
| Summary CTA         | Single primary: Play again with same players. New setup secondary. Open question 3 may replace this default.                                                                         |
| Thumb zone (R14)    | Prefer bottom-anchored primary CTA on phone-width play screens; short cards may center if the CTA stays thumb-reachable and >=44x44.                                                 |
| Remember group      | Persist last roster and role split with existing offline storage; Summary primary is Play again with same players.                                                                   |
| Priority bundle     | P0 (R1-R10), P1 (R11-R15), and P2 (R16-R18) are all in this feature unless the owner defers a named P2 item at approval.                                                             |
| Packages            | No new packages expected. Use existing `react-native-safe-area-context` for R8.                                                                                                      |
| Automation          | Prefer preserving Maestro and Playwright strings. Rename or rewire only with same-PR suite updates.                                                                                  |
| Native verification | Opt-in `native-preview` workflow; not default CI.                                                                                                                                    |
| Traceability        | Each `REQ-UX-*` gets tagged tests at Implement. Live Simulator screenshots stay Validation `unavailable` until a Maestro host runs.                                                  |

## Open questions

Answer at the PRD gate or Spec gate. Locked values live in Spec Shared
contracts after Spec approval. Owner words are logged in
[status](../../specs/005-usability-improvements/status.md) under
Inputs.

1. **P2 deferrals.** Keep R16–R18 in this feature, or defer any named
   item to a later PRD?
2. **Default Mr. White count.** Confirm fresh default of 0 Mr. White
   for four players (3 Civilians, 1 Undercover), or prefer a valid
   split that still includes 1 Mr. White (which needs at least 5
   players under current validation)?
3. **Play again primary.** Proposed default (also in Decisions and
   `REQ-UX-015`): "Play again with same players" is the single
   primary CTA; "New setup" is secondary. Confirm or replace with
   equal-weight actions.
4. **Hold-to-reveal on web.** Should web use the same press-and-hold
   behavior (pointer down/up), or may Spec allow a web-only tap
   toggle that still re-covers on blur/navigation?
