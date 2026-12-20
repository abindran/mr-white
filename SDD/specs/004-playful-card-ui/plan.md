---
status: Approved
---

# Plan: Bright playful card UI

## Source spec

[spec](spec.md) for feature `004`. Status record: [status](status.md).
PRD: [prd](../../prd/004-playful-card-ui/prd.md).

The Spec is approved. The approval row is in the status Approvals
table, from the owner's reply `Approved 004 Spec` on 2026-12-20.
The Plan is approved. The approval row is in the status Approvals
table, from the owner's reply `Approved 004 Plan` on 2026-12-20.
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
This plan's front matter `status` is `Approved`. Spec document front
matter stays `Ready`.

## Approach

Implement the live Feature `004` requirement IDs from the approved
PRD and Spec: `REQ-VIS-001` through `REQ-VIS-008`. Feature `002`
stays the live shipped game and harness source. Feature `003` stays
the native preview source. This feature does not supersede Feature
`002` or Feature `003`.

This is a presentation-only redesign. Engine outputs, persistence,
session order, Feature `002` privacy, and SEO route contracts stay
unchanged. Setup visible caption `Players` with input
`accessibilityLabel` `Player count` shipped on `main` in PR `#21` and
MUST stay that way so Maestro `tapOn: "Player count"` uniquely hits
the input.

Tests live in `tests/`, in the same pull request as the files they
cover. A unit test name carries `[REQ-...]`. Follow
[traceability](../../_shared/traceability.md). Live Maestro Simulator
runs stay Validation `unavailable` until a host with Maestro runs
them. They are not part of `pnpm check`. Native screenshots of the
redesign use the opt-in `native-preview` workflow.

### Plan decisions the Spec left open

| Decision           | Choice                                                                                                                                                                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Token module path  | `src/ui/tokens.ts` exports one `tokens` object. Nested keys match Spec names: `tokens.color.page`, `tokens.radius.card`, `tokens.shadow.card`, and so on.                                                                     |
| Card chrome styles | `src/ui/chrome.ts` exports `gameCardStyle`, `primaryPillStyle`, `secondaryPillStyle`, and `inputStyle`, built only from `tokens`.                                                                                             |
| Game card          | `src/ui/GameCard.tsx` renders Spec Card chrome. Every redesigned screen puts primary content in `GameCard`. Every primary pill is a child of `GameCard`.                                                                      |
| Screen shell       | `src/ui/ScreenShell.tsx` paints `tokens.color.page`, uses a vertical `ScrollView`, stacks children, and keeps the main play path free of horizontal scrolling. On a wide viewport it stays one play surface, not a dashboard. |
| Motion             | Implement the three Spec-allowed motions in `src/ui/motion.ts` with built-in `Animated` and `Pressable` style functions. Honor reduced motion.                                                                                |
| New packages       | None.                                                                                                                                                                                                                         |
| Automation strings | Keep every current Maestro and Playwright pin. Do not rename asserted strings or accessibility labels.                                                                                                                        |
| Setup captions     | Keep visible `Players` with `accessible={false}` and `accessibilityLabel="Player count"`. Keep the same inaccessible-caption pattern for the other Setup captions.                                                            |

### Token and chrome contract

`tokens` MUST export every locked Spec value:

- colors: `page` `#FFF7ED`, `card` `#FFFFFF`, `ink` `#172033`,
  `inkMuted` `#4B5568`, `border` `#E7E0D6`, `controlBorder`
  `#6B7280`, `primary` `#FF5C3A`, `onPrimary` `#172033`,
  `accentIndigo` `#4338CA`, `accentTeal` `#0F766E`, `accentAmber`
  `#B45309`, `chipIndigo` `#EEF0FF`, `chipTeal` `#E6F7F4`,
  `chipAmber` `#FEF3C7`
- `radius.card` `20`, `radius.pill` `999`
- `space.cardPadding` `20`
- `border.cardWidth` `1.5`
- `shadow.card` offset `{ width: 0, height: 4 }`, radius `12`,
  opacity `0.12`, color `#172033`, Android `elevation` `4`
- `size.tapMin` `44`

`gameCardStyle` uses `color.card`, `color.border`,
`border.cardWidth`, `radius.card`, padding at least
`space.cardPadding`, and `shadow.card`. `primaryPillStyle` uses
`color.primary`, label color `color.onPrimary`, `radius.pill`, and
minimum height and width `size.tapMin`. `secondaryPillStyle` uses
`radius.pill`, minimum height and width `size.tapMin`, and
`color.controlBorder`. `inputStyle` also sets minimum height and
width `size.tapMin` and uses `color.controlBorder` as the essential
boundary. Primary pills MUST render inside `GameCard`, never
directly on `color.page`. Body text uses `color.ink` or
`color.inkMuted`. Chip labels, if chips render, use the matching
accent ink on the matching chip fill.

After the restyle, the listed screen modules, `PlayRouter`,
`PersistenceErrorBanner`, and `src/ui/**` MUST NOT keep one-off
grays such as `#ddd` or `#333`. Hex values live in `tokens.ts`.
Each listed screen MUST import `GameCard` or `gameCardStyle` and
MUST apply `primaryPillStyle` to its primary action. Setup and
Guess inputs MUST use `inputStyle`. Secondary actions such as
`Back to home`, `Hide secret`, and scoreboard reset controls MUST
use `secondaryPillStyle`.

`[REQ-VIS-001]` computes WCAG 2.2 contrast from the exported hex
values. It fails unless the Spec locked pairs pass: normal text
`4.5:1`, large text and essential UI `3:1`.

### Screen restyle rules

Each redesigned module MUST import `src/ui/tokens.ts` or
`src/ui/chrome.ts` so `[REQ-VIS-003]` can read that import:

1. `src/app/index.tsx` Home landing
2. `src/app/rules/index.tsx` Rules
3. `src/screens/SetupScreen.tsx`
4. `src/screens/HandOffScreen.tsx`
5. `src/screens/RevealScreen.tsx`
6. `src/screens/ClueRoundScreen.tsx`
7. `src/screens/VoteScreen.tsx` (Vote and Revote)
8. `src/screens/EliminationScreen.tsx`
9. `src/screens/GuessScreen.tsx`
10. `src/screens/SummaryScreen.tsx`
11. `src/screens/ScoreboardScreen.tsx`

Every redesigned screen, including Setup, Hand-off, Reveal, and Clue
Round, places primary content in `GameCard`. Home places
`Start setup` on a `GameCard`. Rules uses:

1. one intro card whose heading is `How to play`
   (`accessibilityRole="header"`) and whose body is a short overview
   that still names Civilian, Undercover, and Mr. White;
2. eight section cards, each with `accessibilityRole="header"` and
   the locked heading text `Setup`, `Roles`, `Hand-off and reveal`,
   `Clue rounds`, `Voting`, `Elimination`, `Mr. White guess`, and
   `Win conditions`.

The intro heading is the page title. The eight section headings
sit under it as the next heading level in the card stack. Section
cards use padding at least `space.cardPadding`. Feature
`002` how-to-play sentences stay in the Rules source so static
export still holds them before any script runs. Keep
`Back to Mr. White`. Rules is not a marketing collage.

`[REQ-VIS-003]` MUST fail unless the Rules source contains the
intro heading `How to play` with `accessibilityRole="header"`, an
intro overview that names Civilian, Undercover, and Mr. White, and
the eight locked section headings each with
`accessibilityRole="header"`. Matching paragraph prefixes alone is
not enough.

Setup keeps the live source pairing that
`tests/ui-setup-a11y-targets.test.tsx` already pins:

- visible captions `Players`, `Player names (comma separated)`,
  `Civilians`, `Undercovers`, and `Mr. White`, each after
  `accessible={false}>`
- inputs `accessibilityLabel="Player count"`,
  `accessibilityLabel="Player names"`,
  `accessibilityLabel="Civilian count"`,
  `accessibilityLabel="Undercover count"`, and
  `accessibilityLabel="Mr White count"`
- no `testID`

Hand-off stays secret-free: no word, role, or secret in titles,
helper text, decorations, accessibility labels, placeholders, or
motion. Hand-off does not play card-enter motion. Reveal may play
reveal-enter only after hand-off confirm, and shows only that
player's secret. Clue Round shows speaking order and current
speaker, keeps the live current-speaker highlight (the `→` prefix
on the current name), and shows no word or role. Vote and Revote
keep private ballots. Guess keeps the guess private and does not
show the civilian word. Elimination and Summary keep the Feature
`002` public role and result carve-out. The redesign adds no extra
confirmation step beyond Feature `002` hand-off and private-step
confirms.

`src/app/index.tsx` Home, `src/app/rules/index.tsx` Rules, and
`src/screens/PlayRouter.tsx` for every in-app stage MUST wrap
content in `ScreenShell`. `_layout.tsx` MAY also set
`tokens.color.page`. `ScreenShell` keeps primary actions reachable
on a narrow phone viewport by vertical scrolling, without covering
a secret or the pass instruction. `src/components/PersistenceErrorBanner.tsx`
restyles with tokens and keeps its alert role and
`Persistence error: …` label. Lock the banner pair to fill
`color.chipAmber` and text `color.ink`, which MUST meet `4.5:1`.

Keep existing accessibility labels and visible automation strings,
including Maestro pins `Mr. White`, `Start setup`, `How to play`,
`Back to Mr. White`, `Setup`, `Player count`, `Player names`,
`Civilian count`, `Undercover count`, `Mr White count`,
`Start session`, `Pass the device`, labels ending with `is ready`,
`Your secret`, `Hide secret`, headings beginning with `Clue round`,
`Speaking order`, and labels beginning with `Current speaker`, plus
Playwright pins such as `Open scoreboard`, `Next speaker`, `Vote`,
`Revote`, `Voter`, `Vote for`, `Eliminated`,
`Continue after elimination`, `Mr. White guess`,
`Civilian word guess`, `Submit guess`, `Session summary`,
`Scoreboard`, `No scores yet`, `Reset scoreboard`,
`Confirm reset scoreboard`, `Cancel reset scoreboard`, `New setup`,
`Players and roles`, labels that begin with `Pass the device to`,
labels that begin with `Civilian word`, labels that begin with
`Undercover word`, eliminated-player role-reveal labels such as
`was Civilian`, and labels that end with `won`.

IF Implement later must change any of those strings, THEN that same
change set MUST update Maestro smoke, Playwright cases or page
objects, and tagged Feature `003` unit tests. This Plan does not
propose any rename.

### Motion

`src/ui/motion.ts` may apply at most:

1. card enter: opacity `0` to `1` and translateY `8` to `0` in at
   most `220` ms
2. primary press: opacity `0.85` while pressed
3. reveal enter: the same enter as (1), only after hand-off confirm

WHILE reduced motion is reported, skip enter translations and
opacity fades and keep press opacity only. Detect reduced motion
with built-in React Native accessibility APIs and, on web,
`prefers-reduced-motion: reduce`. Cover both the reduced and
unreduced branches in unit tests so `src/ui/motion.ts` keeps 100%
`src/` coverage.

### File map

Create:

- `src/ui/tokens.ts`
- `src/ui/chrome.ts`
- `src/ui/GameCard.tsx`
- `src/ui/ScreenShell.tsx`
- `src/ui/motion.ts`
- `tests/vis-tokens.test.ts` for `[REQ-VIS-001]`
- `tests/vis-chrome.test.ts` for `[REQ-VIS-002]`
- `tests/vis-screens.test.ts` for `[REQ-VIS-003]`
- `tests/vis-privacy.test.tsx` for `[REQ-VIS-004]`
- `tests/vis-tap-targets.test.ts` for `[REQ-VIS-005]`
- `tests/vis-engine-stable.test.ts` for `[REQ-VIS-006]`
- `tests/vis-automation-labels.test.ts` for `[REQ-VIS-007]`
- `tests/vis-packages.test.ts` for `[REQ-VIS-008]`

Edit, presentation only:

- `src/app/_layout.tsx`
- `src/app/index.tsx`
- `src/app/rules/index.tsx`
- `src/screens/SetupScreen.tsx`
- `src/screens/HandOffScreen.tsx`
- `src/screens/RevealScreen.tsx`
- `src/screens/ClueRoundScreen.tsx`
- `src/screens/VoteScreen.tsx`
- `src/screens/EliminationScreen.tsx`
- `src/screens/GuessScreen.tsx`
- `src/screens/SummaryScreen.tsx`
- `src/screens/ScoreboardScreen.tsx`
- `src/screens/PlayRouter.tsx`
- `src/components/PersistenceErrorBanner.tsx`
- existing UI tests only when a restyle changes a render helper and
  the Feature `002` behavior assertion still holds

Do not edit:

- `src/engine/**`, `src/persistence/**`, `src/words/**`,
  `src/session/**`, `src/seo/**`
- `automation/maestro/smoke.yaml`
- Playwright cases and page objects, unless a later required string
  change forces a same-change update
- `package.json` dependencies and [tech stack](../../project/tech-stack.md)
- `.github/workflows/ci.yml`

Default CI MUST NOT gain Maestro or native binary steps.

### Phase order after Plan approval

1. Add `tokens`, `chrome`, `GameCard`, `ScreenShell`, and `motion`,
   with `[REQ-VIS-001]`, `[REQ-VIS-002]`, `[REQ-VIS-005]`, and
   `[REQ-VIS-008]` tests, including reduced-motion branches.
2. Restyle Home, Setup, and Rules. Keep SEO export content and the
   Setup `Players` / `Player count` pairing.
3. Restyle Hand-off, Reveal, Clue Round, Vote, Elimination, Guess,
   Summary, Scoreboard, PlayRouter, and the persistence banner.
4. Add `[REQ-VIS-003]`, `[REQ-VIS-004]`, `[REQ-VIS-006]`, and
   `[REQ-VIS-007]` tests. `[REQ-VIS-007]` reads live `src/` and
   Playwright page objects, and MUST still find `Player count`.
5. Run `pnpm check`. Record live Maestro as Validation
   `unavailable` unless a Maestro host runs it.

### Verification

| Check                       | How                                                                                                                                                                                                        |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tokens and contrast         | `[REQ-VIS-001]` reads `src/ui/tokens.ts` and asserts Spec WCAG pairs.                                                                                                                                      |
| Card chrome and tap targets | `[REQ-VIS-002]` and `[REQ-VIS-005]` read shared chrome styles and `size.tapMin` for primary and secondary pills and inputs. Implement also asserts listed screens apply `GameCard` and `primaryPillStyle`. |
| Screen adoption and Rules   | `[REQ-VIS-003]` asserts token or chrome imports on each listed module, the intro `How to play` header and overview, and the eight locked section headers.                                                  |
| Privacy                     | `[REQ-VIS-004]` renders Hand-off and Clue Round fixtures with no words or role labels, while still allowing the next-player name and speaking-order names.                                                 |
| Determinism and harness     | `[REQ-VIS-006]` plus existing `pnpm check`, including 100% `src/` coverage.                                                                                                                                |
| Maestro and Playwright      | `[REQ-VIS-007]`, existing Playwright e2e, and Maestro YAML unit pins; keep `Player count`.                                                                                                                 |
| No new packages             | `[REQ-VIS-008]` compares `package.json` direct dependencies with the tech stack.                                                                                                                           |
| Native screenshots          | Opt-in `native-preview` only; not default CI.                                                                                                                                                              |

### Owner-only steps

1. Approve this Plan. Example words: `Approved 004 Plan`.
2. Squash-merge this Plan pull request.
3. After later Implement, trigger or label `native-preview` when
   native screenshots of the redesign are wanted.
4. Review and merge every pull request.

## Risks

- Setup caption regression: restoring visible text `Player count`
  would make Maestro tap the label instead of the input. Mitigation:
  keep the PR `#21` pairing and the `[REQ-UI-001]` source asserts.
- Contrast miss if a primary CTA sits on `color.page`, where
  `#FF5C3A` is below `3:1`. Mitigation: primary pills render on
  `GameCard`; `[REQ-VIS-001]` checks `color.primary` on
  `color.card`.
- Secret leak through card decoration or motion on Hand-off.
  Mitigation: Hand-off has no enter motion; privacy tests fail on
  words and role labels.
- Coverage gaps on new `src/ui/**` files, especially reduced-motion
  branches. Mitigation: every new file is imported by a test;
  `pnpm check` still requires 100% `src/` coverage.
- Accidental engine, SEO, or string edits. Mitigation: the File map
  forbids those directories and string renames.

`status` values and transitions: [workflow](../../_shared/workflow.md).
