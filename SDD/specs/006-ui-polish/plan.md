---
status: Ready
---

# Plan: UI polish for key play screens

## Source spec

[spec](spec.md) for feature `006`. Status record: [status](status.md).
PRD: [prd](../../prd/006-ui-polish/prd.md).

The Spec is approved. The approval row is in the status Approvals
table, from the owner's reply that the owner approved the
`006-ui-polish` Spec on 2026-12-23 after PR `#30` squash-merged to
`main` as `7a3afbcc0665d63d74acb82ed18e3aa1ff583192`.
Tools and versions live in [tech stack](../../project/tech-stack.md).
This plan names a path, a command, or a setting when the Spec says a
test reads it. It does not copy existing version pins into a second
list.

This change is documents only for the Plan gate. It does not edit
`src/`, tests, Maestro YAML, Playwright cases, `package.json`, or
[tech stack](../../project/tech-stack.md). After the owner approves
this Plan, Tasks and Implement apply the file map below. No new npm
package is proposed.

Feature `status` stays `Approved` in the PRD and in [status](status.md)
to match
[`REQ-HRN-011`](../002-mr-white-game/spec.md#req-hrn-011-required-files-and-status-agreement).
This plan's front matter `status` is `Ready`. Spec document front
matter stays `Ready`. Spec document front matter MUST NEVER be
`Approved`.

## Approach

Implement the live Feature `006` requirement IDs from the approved
PRD and Spec: `REQ-POL-001` through `REQ-POL-011`. Feature `002` stays
the live shipped game and harness source. Feature `003` stays the
native preview source. Feature `004` stays the visual token and card
chrome source. Feature `005` stays the usability, privacy, and
accessibility source. This feature does not supersede Feature `002`,
`003`, `004`, or `005`.

This is a presentation polish on the live Feature `004` / `005`
screens. Engine outputs, seeded determinism, offline word-list and
scoreboard behavior, persistence, session order, Feature `005`
interaction contracts, and SEO route contracts stay unchanged except
for the Spec-locked restyles of named controls. Feature `004`
cream/white/coral tokens remain the presentation base. This plan adds
the Spec-locked `color.chipCoral` and named type, space, radius,
size, and border tokens.

Tests live in `tests/`, in the same pull request as the files they
cover. A unit test name carries `[REQ-POL-…]`. Follow
[traceability](../../_shared/traceability.md). Live Maestro Simulator
runs stay Validation `unavailable` until a host with Maestro runs
them. They are not part of `pnpm check`. Native screenshots of the
polish use the opt-in `native-preview` workflow.

### Plan decisions the Spec left open

| Decision                  | Choice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Token module path         | `src/ui/tokens.ts` remains the only hex and numeric token module. Nested keys match Spec names: `tokens.color.chipCoral`, `tokens.type.homeTitle`, `tokens.space.row`, `tokens.radius.spotlight`, `tokens.size.homeAccent`, `tokens.border.selected`.                                                                                                                                                                                                                                                                                                                                  |
| Type token shape          | `tokens.type.homeTitle`, `tokens.type.hero`, `tokens.type.secret`, and `tokens.type.header` each export `{ fontSize, fontWeight }` with the Spec values and weight `"800"`.                                                                                                                                                                                                                                                                                                                                                                                                            |
| Accent size shape         | `tokens.size.homeAccent` exports `{ width: 48, height: 4 }`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Extra chrome styles       | Extend `src/ui/chrome.ts` with `spotlightPanelStyle` (card-child panel using `space.spotlight` and `radius.spotlight`), `clueSpotlightStyle` (`chipAmber` fill + `accentAmber` ink), `revealSpotlightStyle` (`chipCoral` fill), `speakingPillStyle` / `spokenPillStyle` / `upcomingPillStyle` matching the locked pill table, `summaryWordsPairStyle`, and restyle `outlinedChoiceSelectedStyle` to `chipCoral` fill, `controlBorder` at `border.selected`, and `ink` labels.                                                                                                          |
| Vertical balance helper   | Add `src/ui/PlayStage.tsx` with props `focal` and `footer`. The root stage `View` uses `flexGrow: 1`. A focal region `View` wraps `focal` with `flexGrow: 1` and `justifyContent: "center"`. `PlayStage` then renders `ThumbZoneFooter` around `footer`, so the footer is always a sibling after the centered region. Hand-off, Reveal, Clue Round, Vote/Revote, and Eliminated pass their `GameCard` as `focal` and their primary CTA as `footer`, and those screens stop importing `ThumbZoneFooter` directly. Guess and Summary keep today's stage + `ThumbZoneFooter` composition. |
| Home centering            | `ScreenShell` gains optional `centerColumn`. Default stays today's `flexGrow: 1` column. Home landing passes `centerColumn` so the column also sets `justifyContent: "center"`. Home does not gain a `ThumbZoneFooter`. `PlayRouter` and Rules keep the default column.                                                                                                                                                                                                                                                                                                                |
| Role chip centering       | `RoleChip` gains optional `centered`. Default keeps `alignSelf: "flex-start"`. Eliminated passes `centered` so the chip uses `alignSelf: "center"`. Summary rows keep the default chip alignment on the right of a `flexDirection: "row"` entry.                                                                                                                                                                                                                                                                                                                                       |
| Eliminated hero node      | Visible text becomes the player name in `type.hero`, centered. The same `Text` keeps `accessibilityLabel={`${name} was ${roleLabel}`}` so Playwright `/ was (Civilian\|Undercover\|Mr\. White)$/u` stays valid. No second visible `was <Role>` prose line.                                                                                                                                                                                                                                                                                                                             |
| Summary player row        | One row: visible name on the left in `color.ink`, `RoleChip` on the right. Drop visible `${name}: ${roleDisplayLabel}`. Keep row `accessibilityLabel={`${name} ${roleDisplayLabel}`}`. Heading `Players and roles` stays.                                                                                                                                                                                                                                                                                                                                                              |
| Home How to play chrome   | Keep Expo Router `Link` `href="/rules"` with `accessibilityRole="link"` and accessible name `How to play`. Apply `secondaryPillStyle` plus `color.ink` label so the control matches Scoreboard while Playwright `linkVisible` and Maestro `tapOn: "How to play"` stay valid.                                                                                                                                                                                                                                                                                                           |
| Home title and accent     | Visible heading `Mr. White` uses `type.homeTitle` and `color.ink`, centered. A decorative `View` under the title uses `size.homeAccent` and `color.primary`, `accessible={false}`, and is not an accessibility element. `HOME_TITLE` in `src/seo/constants.ts` stays `Mr. White`.                                                                                                                                                                                                                                                                                                      |
| Reveal control chrome     | `Hold to reveal` switches from today's `secondaryPillStyle` to `primaryPillStyle` on the `color.card` surface below the spotlight. `Show secret` stays `secondaryPillStyle` on that same card surface. `Hide secret` stays the thumb-zone primary. Covered panel text `Secret covered` uses `color.inkMuted`. Revealed secret uses `type.secret` and `color.ink`. Holder cue uses `type.header`, centered, on `color.card`.                                                                                                                                                            |
| Clue Round row structure  | Keep visible `Current speaker: <Name>`, label `Current speaker <Name>`, heading `Clue round`, `Speaker X of Y`, and label `Speaking order`. Add an amber spotlight panel with prefix `→` and `type.hero` name. Replace visible `Name (upcoming)` / `Name (spoken)` with structured rows (`flexDirection: "row"`, `alignItems: "center"`, `justifyContent: "space-between"`, gap `space.row`, `minHeight: size.tapMin`) and pills `Speaking` / `Spoken` / `Upcoming`. Keep accessibility labels `<Name> current speaker`, `<Name> already spoken`, and `<Name> upcoming`.               |
| New packages              | None. Layout, tint, pills, and type use React Native `View`, `Text`, `Pressable`, `StyleSheet`, and existing Expo Router `Link`.                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Automation string surface | Preserve Maestro and Playwright pins listed in the Spec. Same-change-set unit updates: Clue `(upcoming)` / `(spoken)` asserts and Eliminated visible `Name was Role` asserts. No Maestro YAML, Playwright case, or page-object rename is required if those locked strings and labels stay.                                                                                                                                                                                                                                                                                             |

### Token and chrome additions

`tokens.color` MUST gain:

- `chipCoral` `#FFE4DC`

`tokens.type` MUST gain:

- `homeTitle` size `32`, weight `800`
- `hero` size `28`, weight `800`
- `secret` size `36`, weight `800`
- `header` size `24`, weight `800`

`tokens.space` MUST gain `row` `12` and `spotlight` `16`.

`tokens.radius` MUST gain `spotlight` `16`.

`tokens.size` MUST gain `homeAccent` `{ width: 48, height: 4 }`.

`tokens.border` MUST gain `selected` `3`.

Contrast unit tests reuse the Feature `004` contrast helper pattern
in `tests/vis-tokens.test.ts`:

- `color.ink` on `color.chipCoral` ≥ `4.5:1`
- `color.inkMuted` on `color.chipCoral` ≥ `4.5:1`
- `color.controlBorder` on `color.chipCoral` ≥ `3:1`
- existing Feature `004` / `005` pairs stay in force
- `color.primary` on `color.card` stays ≥ `3:1`

Primary pills remain on `color.card` (`GameCard` or
`ThumbZoneFooter`). Coral fill `#FF5C3A` MUST NOT sit on
`color.chipCoral` or directly on `color.page`.

`outlinedChoiceSelectedStyle` MUST use `color.chipCoral` fill,
`color.controlBorder` at `tokens.border.selected`, radius `12`,
`color.ink` labels, the existing check-mark selected cue, and
`accessibilityState.selected`. Unselected rows keep `outlinedChoiceStyle`
(`color.card` fill, `border.cardWidth`). Selected rows MUST NOT use
`color.primary` fill.

Status pills MUST use `radius.pill`, horizontal padding `12`,
vertical padding `6`, and the Spec fill / ink / border table.
Spoken and Upcoming pills use `color.controlBorder`. Speaking uses
no border.

### Screen behavior map

| Screen / module                     | REQ IDs       | Behavior delta                                                                                       |
| ----------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------- |
| `src/ui/tokens.ts`                  | 002–008       | `chipCoral` plus named type, space, radius, size, and selected-border tokens                         |
| `src/ui/chrome.ts`                  | 003–006       | Spotlight, status-pill, words-pair, and selected-vote chrome                                         |
| `src/ui/PlayStage.tsx` (new)        | 001           | Centered focal region plus trailing `ThumbZoneFooter`                                                |
| `src/ui/ScreenShell.tsx`            | 001           | Optional Home `centerColumn`; keep scrollable `ScrollView` and safe-area top inset                   |
| `src/ui/RoleChip.tsx`               | 007           | Optional `centered` `alignSelf`                                                                      |
| `src/app/index.tsx`                 | 001, 008      | Home title, accent bar, How to play secondary pill that stays a link, centered column                |
| `src/screens/HandOffScreen.tsx`     | 001, 002      | `PlayStage`; pass instruction `type.hero` centered; purpose and `Player X of Y` stay in the card     |
| `src/screens/RevealScreen.tsx`      | 001, 003      | `PlayStage`; chipCoral spotlight; Hold primary and Show secondary on `color.card`; Hide stays footer |
| `src/screens/ClueRoundScreen.tsx`   | 001, 004      | `PlayStage`; amber speaker spotlight; structured rows and Speaking/Spoken/Upcoming pills             |
| `src/screens/VoteScreen.tsx`        | 001, 005      | `PlayStage`; selected row `chipCoral` + `border.selected`; Confirm vote unchanged                    |
| `src/screens/EliminationScreen.tsx` | 001, 002, 007 | `PlayStage`; centered `type.hero` name; one centered chip; accessibility label `Name was Role`       |
| `src/screens/SummaryScreen.tsx`     | 006           | Name-left / chip-right rows; words-pair panel; CTA hierarchy unchanged                               |
| Maestro / Playwright / NPV pins     | 010           | Keep locked strings; retarget Clue and Eliminated unit asserts named below                           |
| Engine / SEO / scoreboard math      | 009           | Unchanged                                                                                            |
| `package.json` / tech stack         | 011           | No new direct dependencies                                                                           |

Guess, Setup, Scoreboard, and Rules keep Feature `005` behavior.
`PlayRouter` keeps wrapping play stages in `ScreenShell`.

### File map

Create:

- `src/ui/PlayStage.tsx`
- `tests/pol-balance.test.tsx` for `[REQ-POL-001]`
- `tests/pol-heroes.test.tsx` for `[REQ-POL-002]`
- `tests/pol-reveal-spotlight.test.tsx` for `[REQ-POL-003]`
- `tests/pol-clue-rows.test.tsx` for `[REQ-POL-004]`
- `tests/pol-vote-highlight.test.tsx` for `[REQ-POL-005]`
- `tests/pol-summary-rows.test.tsx` for `[REQ-POL-006]`
- `tests/pol-eliminated-hero.test.tsx` for `[REQ-POL-007]`
- `tests/pol-home-header.test.tsx` for `[REQ-POL-008]`
- `tests/pol-engine-stable.test.ts` for `[REQ-POL-009]`
- `tests/pol-automation-labels.test.ts` for `[REQ-POL-010]`
- `tests/pol-packages.test.ts` for `[REQ-POL-011]`

Edit:

- `src/ui/tokens.ts` — additive polish tokens listed above
- `src/ui/chrome.ts` — spotlight, pill, words-pair, selected-vote
  styles; `outlinedChoiceSelectedStyle` fill becomes `chipCoral`
- `src/ui/ScreenShell.tsx` — optional `centerColumn`
- `src/ui/RoleChip.tsx` — optional `centered`
- `src/app/index.tsx` — Home title, accent, How to play pill-link,
  `centerColumn`
- `src/screens/HandOffScreen.tsx`
- `src/screens/RevealScreen.tsx`
- `src/screens/ClueRoundScreen.tsx`
- `src/screens/VoteScreen.tsx`
- `src/screens/EliminationScreen.tsx`
- `src/screens/SummaryScreen.tsx`
- `tests/ux-clue-progress.test.tsx` — replace
  `getByText("Bea (upcoming)")` and `getByText("Ada (spoken)")` with
  Upcoming / Spoken pill text and the remaining accessibility labels;
  keep `Speaker 1 of 3`, `Current speaker Ada`, and privacy asserts;
  retarget today's `getByText("→ Ada").props.style` amber check so
  amber is asserted on the spotlight panel
- `tests/vis-privacy.test.tsx` — replace
  `getByText("Ada (upcoming)")` with the Upcoming pill or
  `Ada upcoming` label; keep privacy asserts and `→ Bea`
- `tests/ui-elimination.test.tsx` — replace
  `getByText("Bea was Undercover")` with
  `getByLabelText("Bea was Undercover")` after the visible prose
  line is removed
- `tests/ux-role-chips.test.tsx` — replace
  `getByText(`${entry.name} was ${entry.label}`)` with
  `getByLabelText` of that same accessibility label; keep chip
  label and fill asserts
- `tests/ux-thumb-zone.test.tsx` — live `[REQ-UX-014]` asserts each
  listed screen source contains `ThumbZoneFooter`. After `PlayStage`
  owns that import, Hand-off, Reveal, Clue Round, Vote, and
  Eliminated sources MUST contain `PlayStage`, Guess and Summary
  sources MUST still contain `ThumbZoneFooter`, and
  `src/ui/PlayStage.tsx` MUST contain `ThumbZoneFooter`
- `tests/vis-tokens.test.ts` — assert the additive polish tokens and
  the three `chipCoral` contrast pairs named above
- `tests/home-landing.test.tsx` — keep `Mr. White` header,
  `Start setup`, `How to play`, and `Open scoreboard`; add no
  `testID`
- existing `tests/ui-clue.test.tsx`, `tests/ui-clue-empty-speaker.test.tsx`,
  `tests/ui-handoff.test.tsx`, `tests/ui-handoff-unknown.test.tsx`,
  `tests/ui-reveal-*.tsx`, `tests/ux-reveal-holder.test.tsx`,
  `tests/ux-handoff-copy.test.tsx`, `tests/ux-vote-confirm.test.tsx`,
  `tests/ui-vote.test.tsx`, `tests/ui-revote.test.tsx`,
  `tests/ui-summary.test.tsx`, `tests/vis-screens.test.ts`,
  `tests/vis-chrome.test.ts`, `tests/vis-automation-labels.test.ts`,
  `tests/ux-automation-labels.test.ts`, `tests/maestro-flows.test.ts`
  — update only when a polish render changes a helper and the prior
  behavior assertion still holds. `tests/ui-summary.test.tsx`
  currently pins winner and words strings, not `<Name>: <Role>`.
  `tests/vis-screens.test.ts` already requires Reveal to import
  both `primaryPillStyle` and `secondaryPillStyle`, which stays
  true after Hold becomes primary

Do not edit:

- `src/engine/**` game rules, scoring math, or word-list contents
- `src/words/**`, `src/seo/**`, `src/persistence/**`,
  `src/session/**`, `src/setup/**`
- `src/screens/GuessScreen.tsx`, `src/screens/SetupScreen.tsx`,
  `src/screens/ScoreboardScreen.tsx`, `src/app/rules/index.tsx`
  unless a later required compile fix appears
- `src/screens/PlayRouter.tsx` unless `PlayStage` wiring needs a
  parent style; today's wrapper already uses `flexGrow: 1`
- `automation/maestro/smoke.yaml` while Home `How to play`, Reveal
  `Hold to reveal` / `Hide secret`, Clue `Speaking order` /
  `Current speaker.*`, and Hand-off pins stay
- Playwright cases under `automation/cases/` and page objects
  `automation/pages/play.ts`, `home.ts`, `shell.ts`, `rules.ts`
  while `linkVisible` `How to play`, Show/Hide secret, Speaking
  order / Current speaker, Vote for, Confirm vote, and Eliminated
  `was <Role>` labels stay
- `package.json` dependencies and
  [tech stack](../../project/tech-stack.md)
- `.github/workflows/ci.yml` (no Maestro or native binary steps)
- Feature `004` cream/white/coral token values beyond the additive
  keys above

Default CI MUST NOT gain Maestro or native binary steps.

### Exact unit, Playwright, and Maestro updates

Clue Round pill and label asserts:

- Implementation MUST remove visible `Name (upcoming)` and
  `Name (spoken)` from `src/screens/ClueRoundScreen.tsx`.
- `[REQ-UX-007]` in `tests/ux-clue-progress.test.tsx` MUST stop
  asserting those parenthetical strings. It MUST assert pill text
  `Upcoming` for Bea and Cal, `Speaking` for Ada, then `Spoken` for
  Ada and `Speaking` for Bea after advance. It MUST keep
  `getByLabelText("Current speaker Ada")`, the spotlight `→` plus
  Ada, amber on that panel, row `minHeight` `size.tapMin`, and
  privacy `queryByText("Sun")` / `Civilian`.
- `[REQ-VIS-004]` in `tests/vis-privacy.test.tsx` MUST stop
  asserting `Ada (upcoming)` and MUST still find
  `Current speaker: Bea` and `→ Bea`.
- `[REQ-POL-004]` MUST assert `Speaker 1 of 3`, visible
  `Current speaker: Ada`, label `Current speaker Ada`, amber
  spotlight tokens, Speaking / Upcoming / Spoken pills with locked
  fill, ink, and border, row `minHeight` `size.tapMin`, and no word
  or role.
- `[REQ-UI-004]` in `tests/ui-clue.test.tsx` keeps
  `Current speaker: Bea` and does not pin parenthetical suffixes.
- Maestro smoke keeps `assertVisible: "Speaking order"` and
  `assertVisible: "Current speaker.*"`. Playwright
  `advanceClueRoundToVote` keeps `getByLabel("Speaking order")` and
  `getByLabel(/^Current speaker /u)`.

Eliminated accessibility-label asserts:

- Visible prose `Bea was Undercover` leaves the screen. The node
  that shows `Bea` keeps accessibility label `Bea was Undercover`.
- `tests/ui-elimination.test.tsx` `[REQ-UI-006]` MUST use
  `getByLabelText("Bea was Undercover")`.
- `tests/ux-role-chips.test.tsx` `[REQ-UX-015]` MUST use
  `getByLabelText` for `Ada was Civilian`, `Bea was Undercover`,
  and `Cal was Mr. White`, and MUST still find one chip label per
  role.
- `[REQ-POL-007]` MUST assert centered `type.hero` name Bea, exactly
  one Undercover chip with `alignSelf: "center"`, no second visible
  Undercover prose line, label `Bea was Undercover`, and Continue
  at `size.tapMin` in the thumb zone.
- Playwright `expectEliminationRole` keeps
  `getByLabel(/ was (Civilian|Undercover|Mr\. White)$/u)` and needs
  no page-object edit if that label remains.

Summary single-row checks:

- `src/screens/SummaryScreen.tsx` MUST render each player as one
  row with visible name and one `RoleChip`, without visible
  `Bea: Civilian` or other `<Name>: <Role>` prose.
- `[REQ-POL-006]` MUST assert Bea Civilian shows name `Bea` and a
  Civilian chip in one row, `queryByText("Bea: Civilian")` is null,
  row label remains `Bea Civilian`, `Players and roles` remains,
  the words-pair panel uses `color.page`, `color.border`,
  `border.cardWidth`, `radius.spotlight`, `space.spotlight`,
  `space.row`, and word weight `700`, and visible
  `Civilian word: <word>` / `Undercover word: <word>` plus labels
  `Civilian word <word>` / `Undercover word <word>` remain.
- `tests/ui-summary.test.tsx` keeps winner and words string pins.
  Playwright `expectSummaryComplete` keeps heading
  `Session summary`, `Players and roles`, and the words labels.

Playwright and Maestro preserve path:

- `automation/cases/req-hrn-001-play-entry.yaml` keeps
  `linkVisible` name `How to play`.
- `automation/pages/shell.ts` `linkVisible` keeps
  `getByRole("link", { name })`.
- `automation/maestro/smoke.yaml` keeps `tapOn: "How to play"`,
  `Hold to reveal`, `Speaking order`, and `Current speaker.*`.
- `[REQ-POL-010]`, `[REQ-VIS-007]`, `[REQ-UX-020]`,
  `[REQ-NPV-001]`, and `[REQ-NPV-002]` MUST still find those pins
  in live `src/` and automation files.

Opt-in `native-preview` screenshot verification:

- Default `.github/workflows/ci.yml` stays free of Maestro and
  native binary steps.
- After Implement, the owner MAY dispatch or label
  `.github/workflows/native-preview.yml`. The job
  `ios-simulator-maestro` builds an unsigned Simulator `.app`,
  runs `automation/maestro/smoke.yaml`, and uploads screenshots
  `01-home`, `02-rules`, `03-setup`, `04-handoff`, `05-reveal`,
  and `06-clue-round`.
- Review of those artifacts checks Home title and How to play
  pill, Hand-off hero, Reveal spotlight, and Clue Round spotlight
  plus status pills. Vote, Eliminated, and Summary polish are
  covered by tagged unit tests and Playwright, because the live
  smoke flow stops at Clue Round.
- Live Simulator screenshots stay Validation `unavailable` on this
  docs host. They are not part of `pnpm check`. Pixel-diff gating
  stays out of scope.

### Phase order after Plan approval

1. **Tokens, chrome, stage helper** — extend `tokens.ts` and
   `chrome.ts`; add `PlayStage`; add ScreenShell `centerColumn` and
   RoleChip `centered`; land `[REQ-POL-001]` helper style exports,
   `[REQ-POL-009]`, and `[REQ-POL-011]`. Screen wiring of `PlayStage`
   and Home `centerColumn` completes in phases 2 and 3.
2. **Home, Hand-off, Reveal, Eliminated** — Home header and How to
   play link-pill; Hand-off hero; Reveal spotlight and Hold/Show
   chrome; Eliminated cohesive hero; land `[REQ-POL-002]`,
   `[REQ-POL-003]`, `[REQ-POL-007]`, `[REQ-POL-008]`, and the
   Eliminated unit retargets.
3. **Clue Round, Vote, Summary** — speaker spotlight and status
   pills; Vote selected coral highlight; Summary single rows and
   words-pair panel; land `[REQ-POL-004]`, `[REQ-POL-005]`,
   `[REQ-POL-006]`, the Clue unit retargets, and the remaining
   `[REQ-POL-001]` screen asserts after Clue Round and Vote adopt
   `PlayStage`.
4. **Automation surface** — confirm Maestro YAML, Playwright cases
   and page objects, `[REQ-VIS-007]`, `[REQ-UX-020]`, and NPV pins;
   land `[REQ-POL-010]`.
5. **Verify** — run `pnpm check` (100% `src/` coverage, zero
   warnings). Record live Maestro as Validation `unavailable`
   unless a Maestro host runs it. Native screenshots wait for
   owner `native-preview`.

### Verification

| Check                 | How                                                                                                                                                                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tokens and contrast   | `[REQ-POL-003]` / `[REQ-POL-005]` plus updated `tests/vis-tokens.test.ts` read `src/ui/tokens.ts` and assert `chipCoral` pairs plus the Feature `004` pairs already encoded in that file.                                              |
| Vertical balance      | `[REQ-POL-001]` asserts `PlayStage` `flexGrow: 1` plus centered focal region and trailing footer on Hand-off, Reveal, Clue Round, Vote, Revote, and Eliminated; Home `centerColumn` without a footer; `ScreenShell` scroll.            |
| Heroes                | `[REQ-POL-002]` asserts Hand-off `Pass the device to Ada` at `type.hero` with purpose and `Player X of Y`, no secrets; Eliminated Bea name at `type.hero`.                                                                             |
| Reveal spotlight      | `[REQ-POL-003]` asserts holder cue on `color.card`, `Secret covered` muted on `chipCoral`, Hold/Show on `color.card`, Apple at `type.secret`, Hide advance, Hand-off omits the secret, muted-on-coral ≥ `4.5:1`.                       |
| Clue Round rows       | `[REQ-POL-004]` plus retargeted `[REQ-UX-007]` / `[REQ-VIS-004]` assert spotlight panel amber, pills, row `minHeight` `size.tapMin`, remaining Current speaker pins, and privacy. No `(upcoming)` / `(spoken)` visible strings remain. |
| Vote highlight        | `[REQ-POL-005]` asserts Bea selected `chipCoral` + `border.selected` + selected state, Cal unselected, one tap does not cast, Confirm casts, ink/controlBorder contrast on `chipCoral`.                                                |
| Summary single rows   | `[REQ-POL-006]` asserts name + chip one row, no `Bea: Civilian`, label `Bea Civilian`, words-pair tokens, and remaining word strings.                                                                                                  |
| Eliminated hero       | `[REQ-POL-007]` plus retargeted `[REQ-UI-006]` / `[REQ-UX-015]` assert centered name and chip, accessibility label `Bea was Undercover`, no duplicate visible role prose, Continue tap minimum.                                        |
| Home header           | `[REQ-POL-008]` asserts `type.homeTitle`, accent bar, How to play secondary pill that stays a link, Start setup / Open scoreboard, and `Mr. White` in source or export.                                                                |
| Determinism / harness | `[REQ-POL-009]` plus existing `pnpm check` (100% `src/`, zero warnings).                                                                                                                                                               |
| Maestro / Playwright  | `[REQ-POL-010]`, e2e suite, Maestro YAML unit pins, `play.ts` Eliminated `was <Role>` and Clue Current speaker labels, Home `linkVisible`.                                                                                             |
| No new packages       | `[REQ-POL-011]` compares `package.json` direct dependencies with the tech stack.                                                                                                                                                       |
| Native screenshots    | Opt-in `native-preview` only; not default CI. Review `01-home`, `04-handoff`, `05-reveal`, and `06-clue-round` when the owner runs that workflow.                                                                                      |

### Owner-only steps

1. Approve this Plan. Example words: `Approved 006 Plan`.
2. Squash-merge this Plan pull request.
3. After later Implement, trigger or label `native-preview` when
   native screenshots of the polish are wanted.
4. Review and merge every pull request.
5. Approve any new direct dependency before install (recommendation:
   none).

## Risks

- Clue Round automation or unit breakage if `(upcoming)` /
  `(spoken)` strings disappear without same-set retargets.
  Mitigation: file map names `tests/ux-clue-progress.test.tsx` and
  `tests/vis-privacy.test.tsx`; `[REQ-POL-004]` and `[REQ-POL-010]`
  fail if pills or Current speaker pins are missing.
- Eliminated Playwright or unit breakage if the
  `Name was Role` accessibility label is dropped with the visible
  prose. Mitigation: keep the label on the name node; retarget
  `getByText` asserts; Playwright regex stays.
- Home `How to play` loses link role if rebuilt as a button.
  Mitigation: keep Expo Router `Link` and `accessibilityRole="link"`;
  `[REQ-POL-008]` and `REQ-HRN-001` `linkVisible` fail otherwise.
- Primary CTA contrast if Hold or Confirm sits on `chipCoral`.
  Mitigation: Hold, Show, and Confirm stay on `color.card`;
  contrast tests cover coral pairs.
- Vertical centering clips heading, secret, or CTA on short
  viewports. Mitigation: `ScreenShell` stays a `ScrollView`;
  `[REQ-POL-001]` asserts scroll plus footer.
- `[REQ-UX-014]` fails if PlayStage screens drop the
  `ThumbZoneFooter` source string without a same-set retarget.
  Mitigation: file map names `tests/ux-thumb-zone.test.tsx` as a
  required edit.
- RoleChip `alignSelf: "flex-start"` keeps the Eliminated chip
  left-aligned. Mitigation: `centered` prop; `[REQ-POL-007]`
  asserts `alignSelf: "center"`.
- Summary row still duplicates role text. Mitigation:
  `[REQ-POL-006]` fails on visible `Bea: Civilian`.
- Coverage gaps on `PlayStage`, `centerColumn`, `centered`, and
  new chrome branches. Mitigation: every new export is imported by
  a tagged test; `pnpm check` still requires 100% `src/` coverage.
- Accidental engine, SEO, persistence, or token-palette edits.
  Mitigation: File map forbids those directories and Feature `004`
  base hex changes.

`status` values and transitions: [workflow](../../_shared/workflow.md).
