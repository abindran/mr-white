---
status: Ready
---

# Plan: Pass-and-play usability improvements

## Source spec

[spec](spec.md) for feature `005`. Status record: [status](status.md).
PRD: [prd](../../prd/005-usability-improvements/prd.md).

The Spec is approved. The approval row is in the status Approvals
table, from the owner's reply `Approved 005 Spec` on 2026-12-21.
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
matter stays `Ready`.

## Approach

Implement the live Feature `005` requirement IDs from the approved
PRD and Spec: `REQ-UX-001` through `REQ-UX-021`. Feature `002` stays
the live shipped game and harness source. Feature `003` stays the
native preview source. Feature `004` stays the visual token and card
chrome source. This feature does not supersede Feature `002`,
`003`, or `004`.

Engine outputs, seeded determinism, offline word-list and scoreboard
behavior, and SEO route contracts stay unchanged except for the UI
entry-model, reveal-presentation, and Vote two-step confirmation
amendments the Spec names. Feature `004` light playful tokens and
card chrome remain the presentation base. This plan only adds the
error, destructive, outlined-vote, role-chip, and safe-area /
thumb-zone layout pieces the Spec locks.

Tests live in `tests/`, in the same pull request as the files they
cover. A unit test name carries `[REQ-UX-…]`. Follow
[traceability](../../_shared/traceability.md). Live Maestro Simulator
runs stay Validation `unavailable` until a host with Maestro runs
them. They are not part of `pnpm check`. Native screenshots of the
usability work use the opt-in `native-preview` workflow.

### Plan decisions the Spec left open

| Decision                    | Choice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Error / destructive tokens  | Extend `src/ui/tokens.ts` `tokens.color` with Spec values: `error`, `errorBorder`, `destructive`, `onDestructive`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Extra chrome styles         | Extend `src/ui/chrome.ts` with `destructivePillStyle`, `errorInputStyle` (input + `errorBorder`), `outlinedChoiceStyle` (card fill + `controlBorder` outline, not primary fill), and `roleChipStyle(role)` using locked chip fill/ink pairs.                                                                                                                                                                                                                                                                                                                                       |
| Setup helpers               | Pure helpers under `src/setup/`: `freshDefaults.ts` (names + `(3,1,0)`), `autoSuggestRoles.ts` (roster-length algorithm), `clampRoleStepper.ts` (compensation-order steppers). No engine rule changes.                                                                                                                                                                                                                                                                                                                                                                             |
| Remembered group key        | `REMEMBERED_GROUP_KEY = "@mrwhite/rememberedGroup"` in `src/persistence/keys.ts`. Schema + read/write in `src/persistence/remembered-group.ts` and `src/persistence/schema.ts`. Document shape: ordered `names`, `civilians`, `undercovers`, `mrWhites`. Never store seed. Corrupt → fresh defaults.                                                                                                                                                                                                                                                                               |
| Screen shell top inset      | Mount `<SafeAreaProvider initialMetrics={…}>` in `src/app/_layout.tsx` around the existing tree so static web export and JS-off SEO keep Feature `002` HTML (provide web `initialMetrics` with `insets.top: 0`). `ScreenShell` reads `useSafeAreaInsets().top` and sets `paddingTop: insetTop + tokens.space.shellTopFallback` where `shellTopFallback` is today's Feature `004` content padding (`16`). When inset is `0`, padding stays `16` (no fabricated inset). Jest tests that render `ScreenShell` wrap with `SafeAreaProvider` (or mock the hook) so insets do not throw. |
| Thumb-zone layout           | Give `ScreenShell`'s column `flexGrow: 1` / `minHeight: '100%'` so short play screens fill the viewport height. Add `src/ui/ThumbZoneFooter.tsx`: a `color.card` footer band with `marginTop: 'auto'` that anchors its child (primary CTA) in the lower third. Hand-off, Reveal, Clue Round, Vote/Revote, Guess, Elimination, and Summary wrap their primary CTA with it.                                                                                                                                                                                                          |
| Hand-off purpose / progress | `HandOffScreen` derives purpose + `Player X of Y` from `session.stage` and the current private-step index/total already available on the session (reveal/vote/revote/guess pass). Exact strings match Spec Locked Hand-off copy.                                                                                                                                                                                                                                                                                                                                                   |
| Reveal hold + Show secret   | One `Pressable` labeled `Hold to reveal` using press-in / press-out / press-cancel, pointer leave (`onHoverOut` / equivalent Pressable leave), and AppState background to cover/uncover. Separate visible `Show secret` toggle keeps that exact label while active (never renames to `Hide secret`). `Hide secret` remains the advance control. Same path on web and native.                                                                                                                                                                                                       |
| Vote select + Confirm       | `VoteScreen` keeps local `selected` state. Candidate rows use `outlinedChoiceStyle` (radius `12` matching `inputStyle`), a check-mark plus thicker border as the non-color selected cue, `accessibilityState.selected`, label text with `inkTextStyle` (not `onPrimaryTextStyle`), and visible `Vote for <Name>`. `Confirm vote` is the primary pill; disabled until selected; casts only on confirm.                                                                                                                                                                              |
| Rules footer disambiguation | Keep top `Back to Mr. White`. Add bottom actions whose accessibility labels are exactly `Back to Mr. White from rules footer` and `Start setup from rules footer`. Footer visible text MUST differ from the top control for Maestro (for example `Back home` / `Start setup`) so `tapOn: "Back to Mr. White"` in smoke stays unique; Playwright targets the footer a11y labels.                                                                                                                                                                                                    |
| Guess visible label         | Visible label or placeholder text `Civilian word` on the guess field; keep accessibility label in the Playwright `Civilian word` family (existing `Civilian word guess` is acceptable if visible text also shows `Civilian word`).                                                                                                                                                                                                                                                                                                                                                 |
| Setup error cue             | Setup validation alert prefixes a leading `!` glyph (non-color cue) and keeps `accessibilityRole="alert"`. Offending controls use `errorInputStyle`. Map live `validateSetup` codes: `playerCount` / `namesLength` → all name fields; `name` / `duplicateName` → the offending name field(s); `civilians` / `undercovers` / `mrWhites` → that role value + steppers; `rolesInteger` / `rolesSum` / `opposingRoles` / `civilianMajority` → all three role value + stepper groups; `seed` → Start session alert only (seed is not a Setup field).                                    |
| Add / Remove at bounds      | At `N = 10`, `Add player` sets `accessibilityState.disabled: true` (not hidden). At `N = 3`, `Remove player N` sets `accessibilityState.disabled: true` (not hidden).                                                                                                                                                                                                                                                                                                                                                                                                              |
| New setup visit flag        | `SessionProvider` (or Setup props) carries a one-shot `skipRememberedPrefill` flag set by Summary `New setup`, so Setup ignores async remembered-group hydration for that visit and shows fresh defaults.                                                                                                                                                                                                                                                                                                                                                                          |
| New packages                | None. Hold-to-reveal, steppers, and keyboard avoiding use built-in React Native (`Pressable`, `KeyboardAvoidingView`) plus existing `react-native-safe-area-context`.                                                                                                                                                                                                                                                                                                                                                                                                              |
| Automation string surface   | Same-change-set updates to Maestro, Playwright cases/page objects (`play.ts` and `rules.ts`), registry/schema if new steps or checks are added, Feature `003` unit pins, and Feature `004` `[REQ-VIS-007]` wherever old Setup / Reveal / Vote / Summary / Rules / Guess substrings disappear.                                                                                                                                                                                                                                                                                      |

### Token and chrome additions

`tokens.color` MUST gain:

- `error` `#B91C1C`
- `errorBorder` `#B91C1C`
- `destructive` `#B91C1C`
- `onDestructive` `#FFFFFF`

`tokens.space` MUST gain `shellTopFallback` `16` so
`[REQ-UX-008]` can assert the no-inset web path against an exported
constant rather than a magic number.

Contrast unit tests reuse the Feature `004` contrast helper pattern:

- `color.error` on `color.card` and `color.page` ≥ `4.5:1`
- `color.errorBorder` on `color.card` and `color.page` ≥ `3:1`
- `color.onDestructive` on `color.destructive` ≥ `4.5:1`
- `color.destructive` on `color.card` ≥ `3:1`

`destructivePillStyle` uses `color.destructive` fill,
`color.onDestructive` label, `radius.pill`, and `size.tapMin`.
`outlinedChoiceStyle` uses `color.card` fill, `color.controlBorder`
outline, radius `12` matching `inputStyle`, and `size.tapMin`.
Selected choice adds a check-mark plus thicker border and
`accessibilityState.selected: true`. Candidate row text uses
`inkTextStyle`. `errorInputStyle` is `inputStyle` with
`borderColor: color.errorBorder`. `roleChipStyle` maps Civilian →
indigo chip/ink, Undercover → teal, Mr. White → amber, and always
includes the role text label.

Primary pills remain on `color.card` (inside `GameCard` or the
`ThumbZoneFooter` card band). Coral fill MUST NOT sit directly on
`color.page`.

### Setup model

Replace the Feature `002`/`004` Setup entry model:

- Remove the editable `Player count` input and the single
  comma-separated `Player names` field.
- Render one `TextInput` per player with
  `accessibilityLabel={`Player name ${N}`}` for 1-based `N`.
- Fresh open with no remembered group: names `Ada`, `Bea`, `Cal`,
  `Deb`; counts `(civilians=3, undercovers=1, mrWhites=0)`.
- `Add player` / `Remove player N` adjust roster length within
  `3`–`10`. At `N = 10`, disable `Add player`
  (`accessibilityState.disabled: true`). At `N = 3`, disable
  `Remove player N` the same way. On roster-length change only, run
  `autoSuggestRoles(N)`.
- Role steppers expose locked increase/decrease labels. Displayed
  values keep accessibility labels `Civilian count`,
  `Undercover count`, `Mr White count`. Stepper taps call
  `clampRoleStepper` and MUST NOT rerun auto-suggest.
- Wrap roster + `Start session` in `KeyboardAvoidingView`.
- On successful Start session, persist remembered group (names +
  split, never seed) through the existing AsyncStorage /
  localStorage adapter.
- Setup validation failures show an alert with a leading `!` glyph
  and `accessibilityRole="alert"`, and outline offending controls
  with `errorInputStyle` per the Setup error cue Plan decision.

`[REQ-UX-001]` and `[REQ-UX-012]` unit-test the pure helpers and the
Setup screen labels. `[REQ-UX-003]` asserts no `Player count` editable
input and no comma-separated names field remain in Setup source.

### Screen behavior map

| Screen / module                    | REQ IDs                | Behavior delta                                                                                    |
| ---------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------- |
| `SetupScreen.tsx`                  | 001–003, 012, 013, 017 | Fresh defaults, steppers, per-player names, keyboard avoiding, remember/prefill, `#B91C1C` errors |
| `HandOffScreen.tsx`                | 004, 014, 018          | Purpose line + `Player X of Y`; no role words/secrets; thumb-zone primary                         |
| `RevealScreen.tsx`                 | 005, 011, 014          | `<Name>, your secret`; hold-to-reveal; visible `Show secret`; `Hide secret` advance; thumb zone   |
| `ClueRoundScreen.tsx`              | 007, 014               | `Speaker X of Y`; spoken vs upcoming; amber + `→`; keep `Current speaker…`; thumb zone            |
| `VoteScreen.tsx`                   | 006, 014               | Outlined select + `Confirm vote`; Vote and Revote                                                 |
| `EliminationScreen.tsx`            | 015, 014               | Large name + role chip for all three roles; thumb zone                                            |
| `GuessScreen.tsx`                  | 016, 014               | Visible `Civilian word`; thumb zone                                                               |
| `SummaryScreen.tsx`                | 013, 015, 014          | Primary `Play again with same players`; secondary `New setup`; optional roster chips; thumb zone  |
| `ScoreboardScreen.tsx`             | 009                    | Destructive `Confirm reset` + `This clears all scores.`; neutral Cancel                           |
| `src/app/rules/index.tsx`          | 010                    | Dedupe section-body lead-ins; footer a11y labels                                                  |
| `ScreenShell.tsx`                  | 008, 014               | Safe-area top inset; column `flexGrow` so thumb-zone footers can sink                             |
| `src/app/_layout.tsx`              | 008                    | Wrap with `SafeAreaProvider` + web `initialMetrics`                                               |
| `ThumbZoneFooter.tsx` (new)        | 014                    | Card-surface lower-third primary CTA band                                                         |
| Persistence remembered-group (new) | 013                    | Offline round-trip; corrupt → defaults                                                            |
| Maestro / Playwright / VIS-007     | 020                    | Same-change selector updates                                                                      |
| Engine / SEO / scoreboard math     | 019                    | Unchanged aside from UI entry amendments                                                          |
| `package.json` / tech stack        | 021                    | No new direct dependencies                                                                        |

### File map

Create:

- `src/setup/freshDefaults.ts`
- `src/setup/autoSuggestRoles.ts`
- `src/setup/clampRoleStepper.ts`
- `src/persistence/remembered-group.ts`
- `src/ui/ThumbZoneFooter.tsx`
- `tests/ux-setup-defaults.test.ts` for `[REQ-UX-001]`
- `tests/ux-setup-errors.test.tsx` for `[REQ-UX-002]`
- `tests/ux-setup-roster.test.tsx` for `[REQ-UX-003]` / `[REQ-UX-012]`
- `tests/ux-handoff-copy.test.tsx` for `[REQ-UX-004]` / `[REQ-UX-018]`
- `tests/ux-reveal-holder.test.tsx` for `[REQ-UX-005]` / `[REQ-UX-011]`
- `tests/ux-vote-confirm.test.tsx` for `[REQ-UX-006]`
- `tests/ux-clue-progress.test.tsx` for `[REQ-UX-007]`
- `tests/ux-safe-area.test.tsx` for `[REQ-UX-008]`
- `tests/ux-scoreboard-destructive.test.tsx` for `[REQ-UX-009]`
- `tests/ux-rules-exit.test.tsx` for `[REQ-UX-010]`
- `tests/ux-remembered-group.test.tsx` for `[REQ-UX-013]`
  (persistence helper + Summary/Setup prefill, New setup skip flag,
  corrupt fallback)
- `tests/ux-thumb-zone.test.tsx` for `[REQ-UX-014]`
- `tests/ux-role-chips.test.tsx` for `[REQ-UX-015]`
- `tests/ux-guess-label.test.tsx` for `[REQ-UX-016]`
- `tests/ux-setup-keyboard.test.tsx` for `[REQ-UX-017]`
- `tests/ux-engine-stable.test.ts` for `[REQ-UX-019]`
- `tests/ux-automation-labels.test.ts` for `[REQ-UX-020]`
- `tests/ux-packages.test.ts` for `[REQ-UX-021]`

Edit:

- `src/ui/tokens.ts` — error/destructive colors + `shellTopFallback`
- `src/ui/chrome.ts` — destructive, error input, outlined choice,
  role chip styles
- `src/ui/ScreenShell.tsx` — safe-area top inset + column flexGrow
  for thumb-zone layout
- `src/app/_layout.tsx` — `SafeAreaProvider` with web
  `initialMetrics`
- `src/persistence/keys.ts` — `REMEMBERED_GROUP_KEY`
- `src/persistence/schema.ts` — remembered-group Zod schema
- `src/screens/SetupScreen.tsx`
- `src/screens/HandOffScreen.tsx`
- `src/screens/RevealScreen.tsx`
- `src/screens/ClueRoundScreen.tsx`
- `src/screens/VoteScreen.tsx`
- `src/screens/EliminationScreen.tsx`
- `src/screens/GuessScreen.tsx`
- `src/screens/SummaryScreen.tsx`
- `src/screens/ScoreboardScreen.tsx`
- `src/screens/PlayRouter.tsx` — only if remember-group load or
  Summary replay wiring needs a session hook
- `src/session/SessionProvider.tsx` — load/save remembered group on
  Start session / Play again / New setup; one-shot
  `skipRememberedPrefill`; no seed persistence
- `src/app/rules/index.tsx`
- `automation/maestro/smoke.yaml` — replace Player count / Player
  names number-pad flow with steppers + `Player name N`; update
  Reveal asserts from `Your secret` to holder cue / Hold to reveal /
  Show secret; keep four-player default flow or pad names so reveal
  pass count matches; keep top Rules `Back to Mr. White` unique
- `automation/pages/play.ts` — Setup fill via `Player name N` +
  steppers, Reveal hold/Show secret, Confirm vote, Summary
  `Play again with same players` / `New setup`, Guess visible
  `Civilian word`
- `automation/pages/rules.ts` — Rules footer a11y labels
- `automation/cases/*.yaml` — Setup, Reveal, Vote, Summary, Rules,
  Guess cases that pin old strings
- `automation/registry/steps.ts`, `automation/registry/checks.ts`,
  and `automation/schema/case.ts` only when a new or renamed
  Playwright step/check is required for the locked labels
- `tests/vis-automation-labels.test.ts` (`[REQ-VIS-007]`) and any
  Feature `002`/`003` UI tests that still pin `Player count`,
  comma-separated names, one-tap Vote cast, `Your secret` alone, or
  Summary `Play again` without `with same players`
- existing `tests/ui-setup*.tsx`, `tests/ui-vote*.tsx`,
  `tests/ui-reveal*.tsx`, `tests/ui-handoff*.tsx`,
  `tests/ui-guess*.tsx`, `tests/ui-scoreboard*.tsx`,
  `tests/ui-clue*.tsx`, `tests/ui-elimination*.tsx`,
  `tests/ui-summary*.tsx`, `tests/rules-screen.test.tsx`,
  `tests/play-router-*.tsx`, `tests/maestro-flows.test.ts` —
  update assertions to the locked 005 surface in the same change
  set

Do not edit:

- `src/engine/**` game rules, scoring math, or word-list contents
- `src/words/**`, `src/seo/**`
- `package.json` dependencies and [tech stack](../../project/tech-stack.md)
- `.github/workflows/ci.yml` (no Maestro or native binary steps)
- Feature `004` cream/white/coral token values beyond the additive
  error/destructive keys above

Default CI MUST NOT gain Maestro or native binary steps.

### Phase order after Plan approval

1. **Tokens, chrome, shell, helpers** — extend tokens/chrome; add
   setup helpers, remembered-group persistence, `ThumbZoneFooter`,
   `SafeAreaProvider` in `_layout.tsx`, ScreenShell safe-area +
   flexGrow; land `[REQ-UX-001]`, `[REQ-UX-008]`, `[REQ-UX-013]`
   persistence helper tests, `[REQ-UX-014]` style asserts,
   `[REQ-UX-019]`, `[REQ-UX-021]`.
2. **Setup + Scoreboard + Rules** — steppers, per-player names,
   keyboard avoiding, `#B91C1C` errors with `!` cue, destructive
   reset, Rules dedupe + footer labels; land `[REQ-UX-002]`,
   `[REQ-UX-003]`, `[REQ-UX-009]`, `[REQ-UX-010]`, `[REQ-UX-012]`,
   `[REQ-UX-017]`.
3. **Private-step screens** — Hand-off purpose/progress, Reveal hold
   (including pointer leave) + Show secret label lock, Vote select
   - Confirm, Clue Round speaker progress, Guess visible label,
     Elimination/Summary chips and Summary primary CTA + remember
     replay / New setup skip flag; land `[REQ-UX-004]`–
     `[REQ-UX-007]`, `[REQ-UX-011]`, `[REQ-UX-015]`, `[REQ-UX-016]`,
     `[REQ-UX-018]`, remaining `[REQ-UX-013]` / `[REQ-UX-014]` screen
     asserts.
4. **Automation surface** — update Maestro smoke (Setup + Reveal
   asserts + four-player pass count), Playwright `play.ts` /
   `rules.ts` / cases / registry as needed, Feature `003` pins,
   and `[REQ-VIS-007]`; land `[REQ-UX-020]`.
5. **Verify** — run `pnpm check` (100% `src/` coverage, zero
   warnings). Record live Maestro as Validation `unavailable`
   unless a Maestro host runs it.

### Verification

| Check                         | How                                                                                                                                                                                                   |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fresh defaults / auto-suggest | `[REQ-UX-001]` against `freshDefaults` + `autoSuggestRoles` for `N` `3`–`10` and `validateSetup`.                                                                                                     |
| Setup entry model             | `[REQ-UX-003]` / `[REQ-UX-012]` assert locked labels, stepper clamping including `(3,0,1)`, Add/Remove `accessibilityState.disabled` at `10` / `3`.                                                   |
| Errors / destructive          | `[REQ-UX-002]` reads token hex + contrast, leading `!` cue, alert role, and `errorInputStyle` on offending controls; `[REQ-UX-009]` destructive confirm + warning + neutral Cancel.                   |
| Hand-off privacy + progress   | `[REQ-UX-004]` / `[REQ-UX-018]` render fixtures; no words or role labels.                                                                                                                             |
| Reveal hold / Show secret     | `[REQ-UX-005]` / `[REQ-UX-011]` cover press lifecycle (release, cancel, pointer leave, background), Show secret label lock while active, Hide secret advance.                                         |
| Vote two-step                 | `[REQ-UX-006]` asserts outlined choice, check-mark/thicker-border cue, disabled Confirm, cast only on confirm for Vote and Revote.                                                                    |
| Clue Round progress           | `[REQ-UX-007]` asserts `Speaker X of Y`, amber/`→`, `Current speaker`, spoken vs upcoming, privacy.                                                                                                   |
| Safe area / thumb zone        | `[REQ-UX-008]` mocked inset under `SafeAreaProvider` / hook mock, plus `insetTop + shellTopFallback` and zero-inset fallback; `[REQ-UX-014]` card-surface bottom anchor + `size.tapMin`.              |
| Rules / Guess / chips         | `[REQ-UX-010]`, `[REQ-UX-016]`, `[REQ-UX-015]` source and render asserts.                                                                                                                             |
| Remembered group              | `[REQ-UX-013]` round-trip, Play again prefill, New setup skip flag + fresh defaults, corrupt fallback, Summary CTA labels.                                                                            |
| Keyboard-avoiding Setup       | `[REQ-UX-017]` via `tests/ux-setup-keyboard.test.tsx` asserts `KeyboardAvoidingView` around roster and Start session.                                                                                 |
| Determinism / harness         | `[REQ-UX-019]` plus existing `pnpm check` (100% `src/`, zero warnings).                                                                                                                               |
| Maestro / Playwright          | `[REQ-UX-020]`, e2e suite, Maestro YAML unit pins (Setup + Reveal + Rules uniqueness) against locked labels; `play.ts` Confirm vote / Summary CTAs / Guess `Civilian word`; `rules.ts` footer labels. |
| No new packages               | `[REQ-UX-021]` compares `package.json` direct dependencies with the tech stack.                                                                                                                       |
| Native screenshots            | Opt-in `native-preview` only; not default CI.                                                                                                                                                         |

### Owner-only steps

1. Approve this Plan. Example words: `Approved 005 Plan`.
2. Squash-merge this Plan pull request.
3. After later Implement, trigger or label `native-preview` when
   native screenshots of the usability work are wanted.
4. Review and merge every pull request.
5. Approve any new direct dependency before install (recommendation:
   none).

## Risks

- Setup / Reveal / Vote automation breakage: Maestro and Playwright
  still pin `Player count` / `Player names`, smoke still asserts
  `Your secret`, and `play.ts` `castPreferring` still one-tap casts.
  Mitigation: same-change-set updates to smoke YAML (Setup + Reveal
  - pass count), `play.ts` (select then Confirm vote, Summary CTAs,
    Guess label) / `rules.ts` / cases / registry as needed, and
    `[REQ-VIS-007]`; `[REQ-UX-020]` fails if locked labels are missing.
- `useSafeAreaInsets` without provider or static-web blank HTML.
  Mitigation: `SafeAreaProvider` with web `initialMetrics` in
  `_layout.tsx`; Jest wraps or mocks insets; SEO JS-off checks stay
  in `pnpm check`.
- Thumb-zone CTA stuck at top of short screens. Mitigation:
  `ScreenShell` column `flexGrow` + `ThumbZoneFooter`
  `marginTop: 'auto'`; `[REQ-UX-014]` asserts bottom anchor.
- Stepper clamping regressions that make `(3,0,1)` or `(4,2,0)`
  unreachable. Mitigation: pure `clampRoleStepper` unit tests for
  those paths before wiring UI.
- Primary CTA contrast regression if thumb-zone coral sits on
  `color.page`. Mitigation: `ThumbZoneFooter` uses `color.card`;
  `[REQ-UX-014]` asserts card surround.
- Reveal secret leak on web-only press forks, missed pointer leave,
  or Show secret renaming to Hide secret. Mitigation: one Pressable
  path including leave; label contract tests; privacy renders.
- Remembered-group corruption, seed persistence, or New setup
  overwritten by async hydrate. Mitigation: Zod parse with
  fresh-default fallback; schema omits seed; one-shot
  `skipRememberedPrefill`; unit tests cover corrupt payloads and
  New setup.
- Rules Maestro ambiguity if footer visible text duplicates top
  `Back to Mr. White`. Mitigation: distinct footer visible text;
  Playwright uses footer a11y labels.
- Coverage gaps on new `src/setup/**`, persistence, and press /
  AppState / leave branches. Mitigation: every new file imported by
  a tagged test; `pnpm check` still requires 100% `src/` coverage.
- Accidental engine, SEO, or token-palette edits. Mitigation: File
  map forbids those directories and Feature `004` base hex changes.

`status` values and transitions: [workflow](../../_shared/workflow.md).
