---
status: Ready
supersedes: []
---

# PRD: UI polish for key play screens

Feature `006`. Status record:
[status](../../specs/006-ui-polish/status.md).

## Problem

Feature `004` shipped the bright cream/white/coral card language.
Feature `005` (merged as PR #28 on `main`) shipped pass-and-play
usability: thumb-zone primary CTAs, hold-to-reveal with Show secret,
Confirm vote on outlined rows, Clue Round speaker progress, glanceable
Elimination/Summary role chips, safe-area insets, and Home still using
the Feature `004` card shell. A post-`005` visual audit of the live
screens still finds five polish gaps that keep short and key screens
from feeling finished:

1. **Vertical balance.** On short thumb-zone play stages
   (`Hand-off`, `Reveal`, `Clue round`, `Vote`, `Eliminated`), the
   focal `GameCard` stays pinned near the top while
   `ThumbZoneFooter` sinks to the bottom, leaving a large empty cream
   band. On `Home` landing, the single entry card similarly sits high
   on short viewports even without a thumb-zone footer. Key moments
   such as Hand-off "Pass the device to \<Name\>" and Eliminated
   "\<Name\> was \<Role\>" still lack a bold focal hero composition;
   Hand-off already ships Feature `005` purpose and Player X of Y
   progress, but those cues are not yet part of a bold hero layout.
2. **Secret Reveal card.** Reveal still shows left-aligned secret
   text (or "Secret covered") above two stacked outline pills
   (`Hold to reveal`, `Show secret`). The secret never reads as a
   centered spotlight reveal on a tinted surface.
3. **Clue round and Vote hierarchy.** Clue Round already shows
   `Speaker X of Y` and marks the current speaker with amber tint
   plus `→`, but upcoming/spoken players remain plain
   `Name (upcoming)` / `Name (spoken)` text lines without structured
   speaking-order rows or status pills, and the current speaker has
   no dedicated spotlight card. Vote selection uses a thicker border
   and check mark on a white outlined row; the picked candidate still
   lacks a warm coral tint/highlight that makes selection unmistakable
   before Confirm vote.
4. **Summary and Eliminated cleanup.** Session Summary stacks
   `Bea: Civilian` text above a separate `Civilian` role chip, so the
   role is duplicated. Eliminated shows `\<Name\> was \<Role\>` in
   large type and then repeats the role on a chip below, so the hero
   card feels redundant instead of one cohesive outcome.
5. **Home screen polish.** Home title treatment is a plain bold
   header inside the card. "How to play" remains a bare indigo text
   link sandwiched between the primary `Start setup` pill and the
   secondary `Scoreboard` pill, so the secondary action hierarchy is
   uneven.

Without a focused polish feature on top of Features `004` and `005`,
the game stays usable but visually unbalanced on phones.

## Users

- Players at one table. They share one device, need fast pass-and-play,
  and must never see another player's word or role on a hand-off
  screen.
- The device holder. The player who currently holds the shared device
  and needs large, obvious thumb-zone controls, clear focal heroes on
  short screens, and unmistakable vote selection before confirm.
- Website visitors. They land on `/`, read `/rules`, and start a
  session in the browser, including on short phone viewports.
- The owner. Approves the PRD, the spec, and the plan, and merges.
- Developers and LLMs. They need Feature `003` Maestro flows and
  Playwright cases to keep working, or to be updated in lockstep when
  a visible string, control model, or selector must change.

## Goals

- Ship the five polish upgrades above on web, Android, and iOS on top
  of Feature `004` tokens/card chrome and Feature `005` usability
  behavior.
- Center short-screen focal cards/heroes comfortably in the viewport
  while keeping primary CTAs anchored in the thumb zone and preserving
  scrollability on small screens.
- Upgrade Reveal into a centered spotlight/reveal card with a large
  bold secret on a subtle tinted surface and a cleaner reveal control,
  while keeping hold-to-reveal and the accessible tap Show/Hide path
  and never leaking secrets on Hand-off.
- Give Clue Round a current-speaker spotlight card and structured
  speaking-order rows with clean done/speaking/upcoming status
  indicators; give Vote a warm coral selected highlight so the picked
  row is unmistakable before Confirm vote.
- Clean Summary player rows (name left, colored role badge right, no
  duplicate role text) and present the words pair cleanly; tighten
  Eliminated into one cohesive hero (name, outcome, role badge)
  without redundancy.
- Add a cohesive playful Home title/header treatment and style
  "How to play" as a clean secondary action instead of a bare link
  between two buttons.
- Preserve every Feature `005` usability, privacy, and accessibility
  guarantee: no role/secret words on Hand-off; hold-to-reveal plus
  Show secret; Confirm vote; ≥44×44 tap targets; safe-area insets;
  100% `src/` coverage; zero-warning `pnpm check`.
- Keep Feature `002` game rules, seeded determinism, offline-first
  word list and scoreboard behavior, and SEO content rules.
- Stay compatible with Feature `003` Maestro and Playwright. Prefer
  preserving asserted strings and labels. IF a change must rename a
  string, change a control model, or drop a selector those suites
  assert, THEN the same change set shall update Maestro, Playwright
  cases or page objects, and tagged Feature `003` unit tests. Native
  visual confirmation uses opt-in `native-preview`.
- Stay inside [tech stack](../../project/tech-stack.md). No new npm
  packages unless the owner approves an exact pin at Plan time.

## Non-goals

- Changing Feature `002` game rules, win conditions, voting math,
  scoring, word-list selection, or session state-machine order.
- Replacing Feature `004` cream/white/coral tokens or the shared card
  chrome system as a whole (local tint/highlight tokens for reveal
  surface and vote selection are allowed when Spec-locked).
- Undoing Feature `005` interaction contracts (Confirm vote,
  hold-to-reveal + Show secret, thumb-zone footer, Setup steppers,
  remember-group, safe-area).
- Online multiplayer, accounts, backends, ads, analytics, or
  translations.
- Dark-mode theming, user-selectable themes, or brand illustration
  packs.
- New SEO routes, Open Graph images, or store listing work.
- Replacing Playwright with Maestro, or making Maestro part of
  `pnpm check`.
- Pixel-diff screenshot baselines in CI.
- Full native win-path Maestro coverage beyond Feature `003` smoke.

Tools and versions live only in
[tech stack](../../project/tech-stack.md). This PRD does not restate
them. Terms are in [glossary](../../project/glossary.md). Constitution
rules are in [constitution](../../project/constitution.md).

## Changes

- `REQ-POL-001` added. Short thumb-zone play screens vertically
  balance the focal card/hero in the viewport while Feature `005`
  thumb-zone primary CTAs stay anchored and content remains
  scrollable on small screens. Home landing balances its entry card
  without inventing a thumb-zone footer or moving `Start setup` out
  of reach.
- `REQ-POL-002` added. Hand-off and Eliminated key moments use a bold
  focal hero layout that incorporates Feature `005` Hand-off purpose
  and Player X of Y progress into that composition.
- `REQ-POL-003` added. Reveal uses a centered spotlight/reveal card
  with a large bold secret on a subtle tinted surface and a cleaner
  reveal control, preserving hold-to-reveal and accessible Show/Hide.
- `REQ-POL-004` added. Clue Round gives the current speaker a
  spotlight card and structured speaking-order rows with done /
  speaking / upcoming status indicators (non-color cue required).
- `REQ-POL-005` added. Vote selected candidate rows use a warm coral
  tint/highlight plus a clear selected visual state before Confirm
  vote.
- `REQ-POL-006` added. Summary player rows place the name on the left
  and the colored role badge on the right without duplicate role
  text, and present the civilian/undercover words pair cleanly.
- `REQ-POL-007` added. Eliminated presents name, outcome, and role
  badge as one cohesive hero card without redundant role text.
- `REQ-POL-008` added. Home gains a cohesive playful title/header
  treatment and styles "How to play" as a clean secondary action.
- `REQ-POL-009` added. Feature `002` / `004` / `005` behavior,
  privacy, a11y floors, harness gates, and tokens stay required
  unless a requirement in this PRD explicitly restyles a named
  control.
- `REQ-POL-010` added. Maestro and Playwright stay compatible, or
  update in the same change set; native checks use `native-preview`.
- `REQ-POL-011` added. No unapproved packages; styling stays on
  approved React Native and Expo primitives.
- Feature `005` `REQ-UX-007` changed. Clue Round speaking-order
  presentation upgrades from plain tinted text lines to structured
  rows with status indicators and a current-speaker spotlight card;
  progress string, privacy, and non-color current-speaker cue stay.
  Feature `005` Spec pins (`Speaker X of Y`, amber current tint,
  `→` mark, `Current speaker` label) stay unless the same change set
  updates automation under `REQ-POL-010`.
- Feature `005` `REQ-UX-006` changed. Vote selected chrome gains a
  warm coral tint/highlight; select-then-Confirm vote interaction
  stays.
- Feature `005` `REQ-UX-011` / `REQ-UX-005` kept for reveal
  interaction and holder cue; presentation upgrades per
  `REQ-POL-003`.
- Feature `005` `REQ-UX-015` changed. Summary and Eliminated drop
  duplicate visual role text next to role chips while keeping labeled
  chips that are never color-only, and while preserving (or
  same-change-set updating) the live eliminated-player accessibility
  pin that matches `\<Name\> was \<Role\>` (unit and any Playwright
  asserts).
- Feature `005` `REQ-UX-014` changed. Short-card vertical centering
  becomes an explicit balanced hero+footer composition on the named
  thumb-zone short screens; Home landing is balanced separately
  without relocating `Start setup` into a new footer.
- Feature `002` `REQ-UI-*` / `REQ-SCR-*` / `REQ-SEO-*`, Feature `003`
  `REQ-NPV-*`, Feature `004` other `REQ-VIS-*`, and Feature `005`
  other `REQ-UX-*` kept. This feature does not supersede Features
  `002`, `003`, `004`, or `005` as wholes.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area token is `POL`.

An ID is listed by this PRD when a heading under this Requirements
section begins with ``### `REQ-<AREA>-<NNN>` ``. A mention of an ID
outside such a heading does not list it.

### `REQ-POL-001`. Vertical balance on short play screens

WHILE a short thumb-zone play screen is shown (`Hand-off`, `Reveal`,
`Clue round`, `Vote` / `Revote`, or `Eliminated`), the system shall
vertically compose the focal card or hero so it does not sit as a
compact block pinned to the top over a majority-empty cream
background.

On those screens, primary CTAs shall remain anchored in the Feature
`005` thumb-zone footer (or equivalent bottom thumb reach). The
composition shall remain vertically scrollable on small screens so
content and CTAs are never clipped behind system UI. Safe-area top
inset from Feature `005` shall stay in force.

WHILE the `Home` landing is shown, the system shall vertically
balance the entry card on short viewports without introducing a
thumb-zone footer and without moving `Start setup` out of comfortable
reach on a phone-width viewport.

- Given Hand-off on a short phone-height viewport,
  When the screen renders with a compact pass card and a primary
  ready CTA,
  Then the focal pass content sits comfortably toward the vertical
  middle of the available play column rather than flush to the top
  above a large empty band, and the ready CTA stays in the lower
  thumb zone.
- Given Reveal on the same short viewport,
  When the spotlight card and Hide secret CTA render,
  Then the card is vertically balanced and the screen still scrolls
  if content exceeds the viewport.
- Given Clue round, Vote or Revote, and Eliminated on a short
  phone-height viewport,
  When each screen renders,
  Then each focal card/hero is vertically balanced and each primary
  CTA remains in the Feature `005` thumb-zone footer.
- Given the Home landing on a short phone-height viewport,
  When it renders,
  Then the entry card is vertically balanced and `Start setup`
  remains reachable without a new thumb-zone footer.

### `REQ-POL-002`. Hand-off and Eliminated focal heroes

WHEN Hand-off is shown, the system shall present a bold focal hero
built around the Feature `005` pass instruction that names the next
holder (`Pass the device to \<Name\>` or the locked equivalent),
incorporate the Feature `005` neutral purpose line and Player X of Y
progress cue into that hero composition, and shall show no word and
no role.

WHEN Eliminated is shown, the system shall present a bold focal hero
for the eliminated player outcome per
[`REQ-POL-007`](#req-pol-007-eliminated-cohesive-hero), with the
Continue CTA still thumb-anchored.

- Given Hand-off before Ada's reveal,
  When the screen renders,
  Then `Pass the device to Ada` (or the locked equivalent) reads as
  the bold focal hero, the purpose line and Player X of Y progress
  cue are part of that composition, and no secret or role word
  appears.
- Given Bea is eliminated,
  When Eliminated renders,
  Then Bea's outcome reads as the bold focal hero of that screen.

### `REQ-POL-003`. Secret Reveal spotlight card

WHEN Reveal is shown, the system shall present a centered
spotlight/reveal card. WHILE the holder's secret is visible through
hold-to-reveal or the accessible Show secret path, the system shall
show the secret word in large bold type on a subtle tinted surface
inside that card. WHILE the secret is covered, the covered state shall
remain clear inside the same spotlight card.

The Feature `005` holder cue (`\<Name\>, your secret`), hold-to-reveal,
visible Show secret / Hide secret path, re-cover on release or
backgrounding, and omission of Civilian/Undercover role labels shall
stay in force. Reveal controls shall follow the Spec-locked
arrangement from Open question 1 so Hold to reveal and Show secret
are not two equal-weight stacked outline pills competing with the
secret. Hand-off shall still never show the secret.

- Given Ada on Reveal with the secret covered,
  When the screen renders,
  Then a centered spotlight card shows the holder cue and covered
  state, with hold-to-reveal and Show secret still available.
- Given Ada reveals word Apple by hold or Show secret,
  When the secret is visible,
  Then Apple appears large and bold on a subtle tinted surface inside
  the spotlight card, and Hide secret still advances.
- Given Hand-off before Ada's reveal,
  When anyone views that screen,
  Then no secret text appears.

### `REQ-POL-004`. Clue Round speaker spotlight and order rows

WHILE Clue Round is visible, the system shall give the current
speaker a clear spotlight card, keep `Speaker X of Y` (or the Feature
`005` Spec-locked progress string), and replace plain
`Name (upcoming)` / `Name (spoken)` text with structured
speaking-order rows that use clean status pills or equivalent
indicators for done (spoken), speaking (current), and upcoming.

The current-speaker highlight shall keep a non-color cue in addition
to any tint. Feature `005` Spec pins for amber current tint, the `→`
mark, and the `Current speaker` accessibility label shall remain
unless the same change set updates Maestro/Playwright and tagged
tests under
[`REQ-POL-010`](#req-pol-010-maestro-and-playwright-compatibility).
The screen shall show no word and no role.

- Given speaking order Ada, Bea, Cal with Ada current,
  When Clue Round renders,
  Then Ada appears in a spotlight card, Speaker 1 of 3 is visible,
  the Feature `005` current-speaker pins (amber tint, `→` mark, and
  `Current speaker` label) remain unless same-set automation updates
  under `REQ-POL-010` apply, and Bea and Cal appear as structured
  upcoming rows with status indicators.
- Given Ada has advanced and Bea is current,
  When the list updates,
  Then Ada shows as done/spoken, Bea is the spotlight speaking row,
  and no word or role appears.

### `REQ-POL-005`. Vote selected coral highlight

WHEN Vote or Revote lists legal candidates, the system shall keep
Feature `005` outlined choice rows and select-then-Confirm vote. WHEN
a candidate is selected, the system shall apply a warm coral
tint/highlight and a clear selected visual state (in addition to the
existing selected accessibility state and non-color selected cue) so
the pick is unmistakable before Confirm vote.

One tap on a candidate alone shall not cast. Unselected rows shall
remain visually quieter than the selected row. Contrast shall meet
Spec Shared contracts thresholds.

- Given Ada's Vote screen with candidates Bea and Cal,
  When Ada taps Vote for Bea once,
  Then Bea's row shows a warm coral tint/highlight and selected
  state, Cal does not, and no vote is cast yet.
- Given Bea is selected,
  When Ada taps Confirm vote,
  Then Ada's vote for Bea is cast.

### `REQ-POL-006`. Summary row and words-pair cleanup

WHEN Session Summary lists players and roles, the system shall place
each player name on the left and the colored Feature `005` role badge
on the right in one scannable row, without duplicating the role as
plain text beside or above the badge (no `Bea: Civilian` stacked on a
`Civilian` chip).

The civilian and undercover words shall present as a clean words pair
(Spec may lock layout). Feature `005` Summary CTA hierarchy stays:
Play again with same players primary; New setup secondary. Role
meaning shall never rely on color alone.

- Given Summary after a win with Bea as Civilian,
  When the players-and-roles list renders,
  Then Bea's row shows Bea on the left and a Civilian role badge on
  the right without a second plain-text Civilian label in that row.
- Given the same Summary,
  When the words section renders,
  Then civilian and undercover words appear as a clean pair.

### `REQ-POL-007`. Eliminated cohesive hero

WHEN Eliminated shows, the system shall present the eliminated player
name, outcome, and labeled role badge as one cohesive hero card
without redundant visual role chrome (the role shall not appear both
as unstructured prose and again as a separate chip that only repeats
the same role). The live eliminated-player accessibility pin matching
`\<Name\> was \<Role\>` (unit tests and any Playwright asserts) shall
be preserved, or updated in the same change set under
[`REQ-POL-010`](#req-pol-010-maestro-and-playwright-compatibility).
Spec locks the exact hero copy pattern that satisfies that pin while
removing visual duplication.

Role meaning shall never rely on color alone. Continue stays
thumb-anchored.

- Given Bea is eliminated as Undercover,
  When Eliminated renders,
  Then Bea's name, outcome, and Undercover badge read as one hero
  without duplicate visual role chrome, and the
  `Bea was Undercover` accessibility pin (or same-set updated
  equivalent) remains assertable.
- Given the same Eliminated screen,
  When Continue renders,
  Then it remains in the thumb zone at ≥44×44.

### `REQ-POL-008`. Home title and How to play secondary action

WHEN the Home landing is shown, the system shall present a cohesive
playful title/header treatment for the brand/title that fits Feature
`004` tokens, and shall style "How to play" as a clean secondary
action consistent with other secondary controls rather than a bare
indigo text link sandwiched between `Start setup` and `Scoreboard`.

Feature `002` SEO brand text `Mr. White` on `/` shall remain present
in the exported HTML. Asserted labels `Start setup`, `How to play`,
and `Open scoreboard` / Scoreboard shall be preserved or updated in
the same change set per
[`REQ-POL-010`](#req-pol-010-maestro-and-playwright-compatibility).

- Given the Home landing,
  When it renders,
  Then the title/header reads as a cohesive playful treatment and
  How to play appears as a secondary action, not a bare link between
  two pills.
- Given the served web export with JavaScript turned off,
  When `/` opens,
  Then brand text `Mr. White` remains present for SEO.

### `REQ-POL-009`. Preserve Feature `002` / `004` / `005` and harness

The system shall keep Feature `002` game rules, seeded determinism,
offline word-list and scoreboard behavior, and SEO route contracts
unchanged. The system shall keep Feature `004` light playful tokens
and card chrome as the presentation base unless a requirement in this
PRD explicitly adds a Spec-locked tint or highlight for reveal
surface or vote selection. The system shall keep Feature `005`
usability contracts: Hand-off purpose/progress with no secret or role
leak; Reveal hold-to-reveal plus Show secret; Confirm vote;
≥44×44 tap targets; safe-area insets; Setup steppers and remember-
group; Summary Play again with same players primary.

Privacy rules stay in force: Hand-off and Clue Round show no word and
no role; private steps show only Feature `002` secrets.

CI and local `pnpm check` shall continue to enforce 100% of lines,
branches, functions, and statements under `src/`, and shall fail on
any lint, type, format, or documentation warning.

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

The system shall keep Feature `003` Maestro smoke under
`automation/maestro/smoke.yaml` and the Playwright cases and page
objects under `automation/` able to target the polished UI.

The feature shall prefer preserving every live visible string and
accessibility label those suites already assert. Known high-churn
surfaces for this feature include Reveal covered/shown chrome,
Clue Round speaking-order row labels, Vote selected styling (not
interaction), Summary player-row copy, Eliminated hero copy, and
Home How to play control chrome.

IF the feature must change any string, accessibility label, or
control interaction those suites assert, THEN the same change set
shall update those automation files and any tagged Feature `003`
unit tests that pin the old substrings, so `pnpm check` stays green.

Native visual confirmation shall use the opt-in
`.github/workflows/native-preview.yml` path. Default `ci.yml` shall
not gain Maestro or native binary steps.

- Given `automation/maestro/smoke.yaml` after the polish,
  When a tagged unit test reads the flow YAML,
  Then every launch still uses app id `org.uyil.mrwhite`, and the flow
  still reaches Home, Rules, Setup, Hand-off, Reveal, and Clue Round
  with updated selectors where this feature changed controls.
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

This docs gate installs no packages. Layout, tint, and control polish
shall use built-in React Native capabilities already available
through the approved stack, or shall be omitted until an
owner-approved pin exists.

- Given `package.json` at the end of this feature,
  When its direct dependencies are compared with the tech stack,
  Then every direct dependency is an approved pin and no UI kit or
  animation package was added without owner approval.
- Given polished screens,
  When they render on web, Android, and iOS,
  Then they use React Native primitives and `StyleSheet` (or an
  owner-approved Plan equivalent already in the tech stack).

## Out of scope

- Changing Feature `002` engine rules, scoring math, or word-list
  contents.
- Replacing Feature `004` cream/white/coral token set wholesale.
- Undoing Feature `005` Confirm vote, hold-to-reveal, Setup model, or
  remember-group behavior.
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
   polish are wanted.

## Decisions

These are proposed defaults. The PRD approval accepts or replaces
them. Answers to open questions are logged in the status file under
Inputs.

| Topic                | Decision                                                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supersedes           | Empty. Adds `REQ-POL-*`. Amends Feature `005` `REQ-UX-006`, `REQ-UX-007`, `REQ-UX-014`, and `REQ-UX-015` as listed in Changes. Features `002`/`003`/`004`/`005` remain the shipped sources. |
| Visual base          | Build on Feature `004` cream page, white cards, coral primary, indigo/teal/amber accents. Add Spec-locked local tints for reveal surface and vote selection only.                           |
| Vertical balance     | Thumb-zone short screens: focal card/hero centers; Feature `005` ThumbZoneFooter keeps primary CTAs bottom-anchored; scroll preserved. Home balances the entry card without a new footer.   |
| Reveal controls      | Keep hold-to-reveal + Show secret + Hide secret contracts; polish into a spotlight card with bold tinted secret; Spec locks exact control arrangement.                                      |
| Clue hierarchy       | Current speaker spotlight card + structured rows with done/speaking/upcoming indicators; keep Speaker X of Y and non-color current cue.                                                     |
| Vote selected        | Warm coral tint/highlight on selected outlined row; Confirm vote unchanged.                                                                                                                 |
| Summary / Eliminated | Name + role badge row without duplicate role text; Eliminated one cohesive hero; chips never color-only.                                                                                    |
| Home secondary       | How to play becomes a secondary action chrome consistent with other secondary controls; SEO `Mr. White` preserved.                                                                          |
| Packages             | No new packages expected.                                                                                                                                                                   |
| Automation           | Prefer preserving Maestro and Playwright strings. Rename or rewire only with same-PR suite updates.                                                                                         |
| Native verification  | Opt-in `native-preview` workflow; not default CI.                                                                                                                                           |
| Traceability         | Each `REQ-POL-*` gets tagged tests at Implement. Live Simulator screenshots stay Validation `unavailable` until a Maestro host runs.                                                        |

## Open questions

Proposed defaults above. Owner may confirm or replace at PRD
approval. Spec will lock hex values, exact copy, and control
arrangement after approval.

1. **Reveal control arrangement.** Keep both Hold to reveal and Show
   secret visible inside the spotlight card, or collapse Show secret
   into a single cleaner control chrome while preserving both
   interaction paths? Recommendation: keep both paths visible; Spec
   locks hierarchy so Hold is primary reveal affordance and Show is
   secondary.
2. **Eliminated hero copy.** Prefer "`\<Name\>`" as hero with role
   badge + short "Eliminated" outcome, or keep "`\<Name\> was
\<Role\>`" accessibility string while visually promoting name +
   badge only once? Recommendation: keep the live accessibility pin
   "`\<Name\> was \<Role\>`" and visually structure name + badge
   without a second chip that only repeats the role.
3. **Home How to play chrome.** Secondary pill matching Scoreboard,
   or text-button secondary style distinct from Scoreboard?
   Recommendation: secondary pill consistent with Scoreboard so Home
   actions share one control family.
4. **Vote coral tint token.** Reuse `color.primary` coral at a light
   translucent fill, or add a Spec-locked `chipCoral` / selection
   fill? Recommendation: Spec-lock a light coral selection fill that
   meets contrast with ink on the selected row.
