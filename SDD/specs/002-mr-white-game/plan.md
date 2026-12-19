---
status: Approved
---

# Plan: Mr. White game (Full v1)

## Source spec

[spec](spec.md) for feature `002`. Status record: [status](status.md).
PRD: [prd](../../prd/002-mr-white-game/prd.md).

The Spec is approved. The approval row is in the status Approvals
table, from the owner's reply `Approved 002 spec` on 2026-12-19.
The Plan is approved. The approval row is in the status Approvals
table, from the owner's reply `Approved 002 Plan` on 2026-12-19.
Tools and versions live in [tech stack](../../project/tech-stack.md).
This plan names a path, a command, or a setting when the Spec says a
test reads it. It does not copy existing version pins into a second
list.

This change is documents only. It does not add production code, a
manifest, or a lockfile. The two new direct dependencies named below
were approved on 2026-12-19 and are listed in the tech stack. They
MUST NOT be installed into `package.json` or `pnpm-lock.yaml` in this
docs gate. Tasks and Implement install them after this plan is
squash-merged.

Feature `status` stays `Approved` in the PRD and in [status](status.md)
to match [`REQ-HRN-011`](../001-harness-and-ci/spec.md#req-hrn-011-required-files-and-status-agreement).
This plan's front matter `status` is `Approved`. Spec document front
matter stays `Ready`.

## Approach

Implement the live Feature `002` requirement IDs from the approved
PRD and Spec: `REQ-HRN-001`, `REQ-HRN-018`, `REQ-GAM-001` through
`REQ-GAM-007`, `REQ-WDL-001` through `REQ-WDL-002`, `REQ-UI-001`
through `REQ-UI-008`, `REQ-SCR-001` through `REQ-SCR-002`, and
`REQ-SEO-001` through `REQ-SEO-003`. Kept Feature `001` IDs
`REQ-HRN-002` through `REQ-HRN-017` and `REQ-HRN-019` stay live
through Feature `001`'s Delivered Spec until Feature `002` is
`Delivered`. This plan does not re-list those kept bodies.

Tests live in `tests/` or `automation/cases/`, in the same change as
the code they cover. A unit test name carries `[REQ-...]`. A case
`id` is the REQ ID, and the runner adds `[<id>]` to the Playwright
name and `@<id>` as the tag. Follow
[traceability](../../_shared/traceability.md).

Repository scripts stay TypeScript and run as
`node scripts/<file>.ts` on Node.js 22.23.5. No TypeScript runner.
`erasableSyntaxOnly` stays on: type aliases and interfaces only.

Game rules are pure TypeScript. Randomness is an input. React holds
session state and calls pure reducers. No state library. One codebase
serves web, Android, and iOS.

### Open question resolutions

#### 1. On-device persistence package

Checked on 2026-12-19 against Expo 58.1.1
`bundledNativeModules.json` (via `unpkg.com/expo@58.1.1`):

| Field                   | Value                                        |
| ----------------------- | -------------------------------------------- |
| Package                 | `@react-native-async-storage/async-storage`  |
| Expo 58.1.1 bundled pin | `2.2.0` (exact string, not a `~` range)      |
| Exact install pin       | `2.2.0`                                      |
| Peer `react-native`     | `^0.0.0-0 \|\| >=0.65 <1.0` (accepts 0.88.1) |
| Web backend             | `window.localStorage` (package web entry)    |
| Android / iOS backend   | Native AsyncStorage module                   |

Owner approved on 2026-12-19 with the words
`Approved @react-native-async-storage/async-storage 2.2.0`. The pin
is in [tech stack](../../project/tech-stack.md). Tasks and Implement
add it to `package.json` and refresh the lockfile. Do not install it
in this docs gate.

- Exact dependency:
  `@react-native-async-storage/async-storage` at `2.2.0`.
- Storage keys (logical, not SEO routes):
  - Scoreboard document: `@mrwhite/scoreboard`
  - Last-pair document: `@mrwhite/lastPair`
- Two separate JSON documents, each with `version: 1`, matching the
  Spec Shared contracts. Corrupt or missing reads fall back per Spec
  (empty scoreboard; no pair exclusion). Write failures keep
  in-memory state, show a non-blocking error banner, and retry on
  the next score change or next session-end pair write. Reset
  requires confirmation and only claims success after a successful
  write of `{ "version": 1, "scores": {} }`.

`2.2.1` exists on npm. Expo 58.1.1 pins `2.2.0` exactly, so this plan
does not use `2.2.1`. Major `3.x` is out of the Expo 58.1.1 bundled
pin and is not used.

#### 1b. Setup entropy package

`REQ-UI-001` requires cryptographic entropy once on Setup start,
reduced into the seed range, on web, Android, and iOS. Global
`crypto.getRandomValues` is not an approved tech-stack API and is
not guaranteed on React Native Android/iOS without a package.

Checked on 2026-12-19 against Expo 58.1.1
`bundledNativeModules.json`:

| Field                     | Value                     |
| ------------------------- | ------------------------- |
| Package                   | `expo-crypto`             |
| Expo 58.1.1 bundled range | `~58.0.9`                 |
| Newest in that range      | `58.0.9`                  |
| Exact install pin         | `58.0.9`                  |
| Peer `expo`               | `*` (accepts Expo 58.1.1) |
| Targets                   | web, Android, and iOS     |

Owner approved on 2026-12-19 with the words
`Approved expo-crypto 58.0.9`. The pin is in
[tech stack](../../project/tech-stack.md). Tasks and Implement add it
to `package.json` and refresh the lockfile. Do not install it in this
docs gate.

- Exact dependency: `expo-crypto` at `58.0.9`.
- Setup calls `expo-crypto`'s `getRandomValues` on a
  `Uint32Array(1)` once per session start, uses that `Uint32` as the
  session seed (already in range), and passes it into the pure
  engine. Determinism tests never call this path.

#### 2. Concrete PRNG

Lock mulberry32 over a `Uint32` state, with FNV-1a-32 mixing of the
purpose string and other inputs into the stream seed. Purpose
strings, seed range, and purity rules stay exactly as the Spec
Shared contracts define. Plan does not change them.

**FNV-1a-32** (seed derivation):

- Offset basis: `2166136261` (`0x811c9dc5`)
- Prime: `16777619` (`0x01000193`)
- Encode the canonical mix string to bytes with ECMAScript
  `TextEncoder` (UTF-8). Hash those bytes. Take the result as a
  `Uint32` (`>>> 0`). Do not hash UTF-16 code units.

Canonical mix string for a draw is the fields joined with a single
`U+0000` between each field and **no** trailing `U+0000`:

```text
join("\u0000", [purpose, sessionSeedDecimal, ...extraFields])
```

Examples that match the golden vectors:

- `player-order` + seed `0` → `player-order\u00000`
- `speaking-order` + seed `7` + `R = 2` + names `Ada,Bea,Cal` →
  `speaking-order\u00007\u00002\u0000Ada\u0000Bea\u0000Cal`

- `purpose` is exactly one of: `player-order`, `role-bag`,
  `word-pair`, `speaking-order`, `tie-break`.
- `sessionSeedDecimal` is the decimal ASCII of the `Uint32` seed
  (no leading zeros except for seed `0`).
- Extra fields, when the Spec names them:
  - `speaking-order`: decimal round number `R`, then each alive
    trimmed name in stable name order
    (`localeCompare(..., "en")` ascending).
  - `tie-break`: decimal round number `R`, then each still-tied
    trimmed name in stable name order.
  - `player-order`, `role-bag`, and `word-pair`: no extra fields.
    The arrays they shuffle or index are separate inputs to the
    shuffle / pick step, not part of the mix string.

**mulberry32** (stream):

Initialize state `a` to the derived `Uint32`. Each `nextUint32()`:

1. `a = (a + 0x6d2b79f5) >>> 0`
2. `t = Math.imul(a ^ (a >>> 15), 1 | a)`
3. `t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t`
4. Return `(t ^ (t >>> 14)) >>> 0`

**Fisher-Yates shuffle** of an array copy of length `n`:

For `i` from `n - 1` down to `1`, draw `u = nextUint32()`, set
`j = u % (i + 1)`, swap indices `i` and `j`. Modulo bias is accepted;
determinism is required.

For `speaking-order`, the array copied into Fisher-Yates is the alive
players already sorted into stable name order. For `tie-break`, the
array indexed after the draw is the still-tied players already sorted
into stable name order. For `player-order`, the array is the trimmed
names in setup `names` order before the shuffle. For `role-bag`, the
array is the role multiset built Civilian then Undercover then
MrWhite before the shuffle.

**Word-pair pick:**

1. Start from the bundled list in array order.
2. IF an excluded pair identity is present AND at least one other
   pair remains, THEN filter out every pair that matches the
   exclusion identity.
3. Derive the `word-pair` stream. Draw `u = nextUint32()`. Index is
   `u % filtered.length`. Return that pair.

**Tie-break pick:**

Derive the `tie-break` stream with the fields above. Draw
`u = nextUint32()`. Index is `u % tied.length` over the still-tied
players already in stable name order. Return that player.

**Golden vectors** (locked now; unit tests under `tests/` assert
these exact values):

| Case                     | Inputs                                                   | Expected                                          |
| ------------------------ | -------------------------------------------------------- | ------------------------------------------------- |
| FNV `player-order` / 0   | purpose `player-order`, seed `0`                         | derived `0xbaac3c01` (`3131849729`)               |
| FNV `role-bag` / 1       | purpose `role-bag`, seed `1`                             | derived `0xa56d1d05` (`2775391493`)               |
| mulberry32 first draw    | purpose `player-order`, seed `42` (derived `0xa82caded`) | first `nextUint32()` `0x6d83a6f7`                 |
| Shuffle four names       | purpose `player-order`, seed `1`, names Ada Bea Cal Deb  | `[Deb, Bea, Cal, Ada]`                            |
| Speaking order round 2   | seed `7`, `R = 2`, alive input Cal Ada Bea               | sort to Ada Bea Cal; shuffle to `[Ada, Cal, Bea]` |
| Word pair no exclusion   | seed `9`, fixture pairs Apple/Orange Cat/Dog Sun/Moon    | `{ Sun, Moon }` (index `2`)                       |
| Word pair with exclusion | seed `9`, same list, exclude Apple/Orange                | `{ Sun, Moon }` (index `1` of filtered)           |
| Tie-break                | seed `3`, `R = 1`, tied input Bea Ada                    | sort to Ada Bea; pick `Bea`                       |

Fixture pairs for the word-pair rows are exactly:

1. `{ civilianWord: "Apple", undercoverWord: "Orange" }`
2. `{ civilianWord: "Cat", undercoverWord: "Dog" }`
3. `{ civilianWord: "Sun", undercoverWord: "Moon" }`

Changing the PRNG, the mix string, or the shuffle rule MUST fail
these golden tests.

Setup UI does not expose a seed field. Production Setup obtains the
session seed through `expo-crypto` as section 1b defines.
Determinism tests call the engine with an explicit seed and never
rely on Setup entropy.

### Architecture and module layout

```text
src/
  app/
    _layout.tsx              # root layout (not a route)
    index.tsx                # `/` play-entry SEO route
    rules/index.tsx          # `/rules` how-to-play SEO route
  seo/
    constants.ts             # titles, descriptions, JSON-LD builders
  engine/                    # pure deterministic TypeScript
    types.ts                 # roles, stages, winning teams, setup
    validation.ts            # REQ-GAM-002 setup validation
    prng.ts                  # FNV-1a-32 + mulberry32
    shuffle.ts               # Fisher-Yates
    assign.ts                # player-order + role-bag + words
    speaking-order.ts
    vote.ts                  # legal targets, tally, revote, tie-break
    elimination.ts           # mark eliminated + public role
    guess.ts                 # trimmed case-insensitive compare
    win.ts                   # win priority
    session.ts               # 11-stage reducer / state machine
    index.ts                 # public engine exports
  words/
    schema.ts                # Zod: { civilianWord, undercoverWord }
    list.ts                  # bundled >= 40 English pairs
  persistence/
    keys.ts                  # AsyncStorage key constants
    schema.ts                # Zod scoreboard + lastPair documents
    storage.ts               # get/set JSON via AsyncStorage
    scoreboard.ts            # read / award / reset + retry
    last-pair.ts             # read exclusion / write on session end
  session/
    SessionProvider.tsx      # React state over engine reducer
    entropy.ts               # expo-crypto getRandomValues to Uint32
  screens/                   # shared in-app screens (all targets)
    SetupScreen.tsx
    HandOffScreen.tsx
    RevealScreen.tsx
    ClueRoundScreen.tsx
    VoteScreen.tsx
    EliminationScreen.tsx
    GuessScreen.tsx
    SummaryScreen.tsx
    ScoreboardScreen.tsx
  components/
    PersistenceErrorBanner.tsx
```

In-app screens are not Expo Router SEO routes. They are reached from
`/` (and from each other) through React session state on web,
Android, and iOS. Only `src/app/index.tsx` and
`src/app/rules/index.tsx` are route files for the sitemap.

### `REQ-HRN-001`. App on three targets

Keep one Expo codebase. `app.config.ts` already sets `name`
`Mr. White`, identifiers `org.uyil.mrwhite`, Android min API 24, iOS
16.4, and `web.output` `static`. Home becomes the play-entry landing
(`REQ-SEO-001`), not the Feature `001` shell-only heading.

Routes: `src/app/index.tsx` (`/`), `src/app/rules/index.tsx`
(`/rules`), and `src/app/_layout.tsx`. Configuration tests keep
reading the identifier and minimum fields. The Android and iOS launch
scenarios stay `unavailable` until owner credentials exist.

### `REQ-HRN-018`. Indexable website

Route list stays computed from `src/app/` by the Feature `001`
algorithm now inlined in Spec Shared contracts. After this feature,
the list is `/` and `/rules`.

`pnpm export:web` still writes `dist/sitemap.xml` from that list
(route-path order, no `lastmod`). `public/robots.txt` stays the
three-line allow + sitemap file.

`pnpm test:seo` serves `dist/`, runs cases tagged `seo`, JavaScript
disabled. Cases cover `/` and `/rules` with the exact title, meta,
canonical, Open Graph, and JSON-LD values in `REQ-SEO-001` and
`REQ-SEO-002`. Sitemap must list both canonical URLs. Missing
`dist/index.html` still fails before a browser starts.

Update the existing `REQ-HRN-018` SEO case so its sitemap expectation
includes both URLs, and add `REQ-SEO-*` cases as below. Home JSON-LD
`name` and `url` stay asserted in unit tests where the YAML schema
only checks `@context` and `@type`, matching Feature `001` wording.

### `REQ-GAM-001` through `REQ-GAM-007`. Engine

Pure module tree under `src/engine/`.

- Types: roles `Civilian` | `Undercover` | `MrWhite`; stages exactly
  the 11 Spec stages; winning teams `Civilians` | `Undercovers` |
  `MrWhite`; setup input shape from Shared contracts.
- Validation (`REQ-GAM-002`): all listed rules, including seed range.
  Reject returns a structured error the Setup screen can show.
- Session create (`REQ-GAM-003`): trim names; shuffle with
  `player-order`; build role bag Civilian×N then Undercover×N then
  MrWhite×N; shuffle with `role-bag`; select word pair with
  `REQ-WDL-002`; assign words (Mr. White absent).
- State machine (`REQ-GAM-004`): start at `HandOffReveal` for
  `playerOrder[0]`; initial reveal once; then rounds of clue → vote
  → optional revote → elimination → optional guess → win check;
  increment `round` while no winner; enter `Summary` on win.
- Voting (`REQ-GAM-005`): every alive player casts exactly one vote
  for exactly one other alive player (no self, no eliminated). On a
  first-vote tie, run exactly one revote among only the tied
  players. During revote, every alive player votes for exactly one
  tied player and not themselves; WHEN the voter is in the tied set,
  that voter's legal targets are the other tied players only. On a
  still-tied revote, select with purpose `tie-break`.
- Elimination and guess (`REQ-GAM-006`): public role on elimination;
  Mr. White gets one trimmed case-insensitive guess via
  `toLocaleLowerCase("en")`.
- Win priority (`REQ-GAM-007`): correct guess, then two-player
  Mr. White, then Undercovers, then Civilians.

### `REQ-WDL-001` and `REQ-WDL-002`. Word list and selection

Bundled static module `src/words/list.ts` exporting at least 40
pairs. Zod schema: strict object with exactly `civilianWord` and
`undercoverWord` (strings). Load rejects invalid pairs and blocks
session start. Selection is the pure function above. On session end,
write last-pair document; failures follow Spec retry rules.

### `REQ-UI-001` through `REQ-UI-008`. Screens

Shared screens under `src/screens/`, wired by session stage:

| Stage(s)                          | Screen              |
| --------------------------------- | ------------------- |
| (pre-session)                     | `SetupScreen`       |
| `HandOffReveal` / `HandOffVote` / | `HandOffScreen`     |
| `HandOffRevote` / `HandOffGuess`  |                     |
| `Reveal`                          | `RevealScreen`      |
| `ClueRound`                       | `ClueRoundScreen`   |
| `Vote` / `Revote`                 | `VoteScreen`        |
| `Elimination`                     | `EliminationScreen` |
| `Guess`                           | `GuessScreen`       |
| `Summary`                         | `SummaryScreen`     |
| (outside session)                 | `ScoreboardScreen`  |

`REQ-UI-001` Setup: reached from the play-entry control on `/` and
from Summary play-again. Collects player count, names, and role
distribution. Shows a validation error when `REQ-GAM-002` rejects.
Shows no word and no role. No seed field. On start, obtains entropy
via section 1b and enters `HandOffReveal` for the first player.

`REQ-UI-002` Hand-off: names the next player only; shows no word, no
role, and no other secret. Device holder must confirm before the
private step (`Reveal`, `Vote`, `Revote`, or `Guess`) is shown.
Constitution carve-out exceptions apply only at elimination and
Summary.

`REQ-UI-003` Reveal: shows only the holder's secret (civilian word,
undercover word, or explicit no-word for Mr. White). MUST NOT
display the strings `Civilian` or `Undercover` as role labels.
Mr. White reveal does not show either word of the pair. Dismiss
returns to the next `HandOffReveal` or to `ClueRound`.

`REQ-UI-004` Clue round: lists speaking order, highlights the
current speaker, requires no typed clue text, shows no word and no
role. Advance moves to the next speaker or to `HandOffVote`.

`REQ-UI-005` Vote / Revote: private flow through hand-off; lists
only legal targets for that voter (including the tied-set rule in
`REQ-GAM-005`); shows no word and no role.

`REQ-UI-006` Elimination: names the eliminated player and role with
labels `Civilian`, `Undercover`, or `Mr. White`. IF Mr. White, THEN
`HandOffGuess` then `Guess`; the Guess screen does not show the
civilian word. IF not Mr. White, THEN no guess screen.

`REQ-UI-007` Summary: names the winning team with display strings
`Civilians`, `Undercovers`, or `Mr. White`; lists every player with
their role; lists both words of the pair; offers paths to the
scoreboard and to a new Setup; does not start another round of the
ended session.

`REQ-UI-008`: same screens and engine behavior on web, Android, and
iOS. Persistent scores stay on-device per target device or browser
profile.

### `REQ-SCR-001` and `REQ-SCR-002`. Scoreboard

On `Summary`, award +1 keyed by trimmed name for every player whose
role is on the winning team (Civilians / Undercovers / MrWhite rules
in Spec). Persist via the approved AsyncStorage pin. Scoreboard
screen lists ascending `localeCompare(..., "en")`, offers
confirm-to-reset, reachable from play entry and summary.

### `REQ-SEO-001` through `REQ-SEO-003`. SEO routes

`/` from `src/app/index.tsx`: brand `Mr. White`, short pass-and-play
description, start-setup control, links to `/rules` and scoreboard,
exact SEO table from Spec. Visible content in static HTML before
scripts.

`/rules` from `src/app/rules/index.tsx`: English how-to-play covering
setup, roles, hand-off/reveal, clues, voting, elimination, guess, and
wins; exact SEO table from Spec; titles differ from `/`.

Sitemap and route discovery include both paths automatically from
`src/app/`.

### Verification and test strategy

#### Unit, property, and golden (`tests/`, Jest 30 + fast-check)

100% lines, branches, functions, and statements on every executable
file under `src/`, including files no test imports, via existing
`pnpm test` coverage gate.

| Area                           | Style         | REQ IDs                                     |
| ------------------------------ | ------------- | ------------------------------------------- |
| FNV-1a + mulberry32 goldens    | golden        | `REQ-GAM-001`                               |
| Same-seed / different-seeds    | unit+property | `REQ-GAM-001`                               |
| Shuffle / speaking / tie       | unit+golden   | `REQ-GAM-001`, `REQ-GAM-005`                |
| Setup validation               | unit+property | `REQ-GAM-002`                               |
| Role and word assignment       | unit+property | `REQ-GAM-003`, `REQ-WDL-002`                |
| State machine transitions      | unit          | `REQ-GAM-004`                               |
| Vote / revote / tie-break      | unit+property | `REQ-GAM-005`                               |
| Elimination + guess            | unit          | `REQ-GAM-006`                               |
| Win priority                   | unit+property | `REQ-GAM-007`                               |
| Word list schema + size        | unit          | `REQ-WDL-001`                               |
| Persistence schemas + fallback | unit          | `REQ-SCR-001`, `REQ-SCR-002`, `REQ-WDL-002` |
| SEO constants / JSON-LD        | unit          | `REQ-HRN-018`, `REQ-SEO-001`, `REQ-SEO-002` |
| `app.config.ts` identifiers    | unit          | `REQ-HRN-001`                               |
| Screen secret invariants       | component     | `REQ-UI-001` through `REQ-UI-006`           |

Property tests (fast-check) cover: same seed → same outputs;
different seeds with the same valid setup whose role distribution
and word list allow more than one distinct outcome → at least one of
player order, role assignment, word pair, or first-round speaking
order differs (`REQ-GAM-001`); valid setup acceptance edges;
win-priority exclusivity; tally + tie-break invariants. Component
tests use RNTL 14.1.1.

#### Playwright Chromium (`automation/`)

Page objects under `automation/pages/` (extend beyond `shell`),
strict Zod YAML cases, role + accessible-name locators first.
Cases:

| Case id       | Focus                                                               |
| ------------- | ------------------------------------------------------------------- |
| `REQ-HRN-001` | `/` brand / play entry (replace shell-only heading check)           |
| `REQ-HRN-007` | smoke open `/` still green                                          |
| `REQ-HRN-018` | SEO home + sitemap both URLs + robots (JS off via `test:seo`)       |
| `REQ-SEO-001` | `/` JS-off content + SEO table; JS-on start setup                   |
| `REQ-SEO-002` | `/rules` JS-off content + SEO table                                 |
| `REQ-SEO-003` | sitemap lists both; both routes have required tags                  |
| `REQ-UI-001`  | setup validation error; valid start → hand-off                      |
| `REQ-UI-002`  | hand-off names next player; no word/role before confirm             |
| `REQ-UI-003`  | reveal shows holder secret only; no Civilian/Undercover labels      |
| `REQ-UI-004`  | clue order + current speaker; advance to vote hand-off              |
| `REQ-UI-005`  | vote legal targets; revote tied-only targets                        |
| `REQ-UI-006`  | elimination role label; Mr. White guess without civilian word       |
| `REQ-UI-007`  | summary winning team, roles, both words; play-again → Setup         |
| `REQ-SCR-001` | score persists across reload (web profile) after a finished session |
| `REQ-SCR-002` | scoreboard view + confirm reset                                     |

Shared YAML `extends` may factor common setup steps. Each case file
still has its own `id` equal to exactly one REQ ID so traceability
tags each requirement. `REQ-UI-008` is covered by engine parity unit
tests plus the web pass-and-play cases above; native launch stays
`unavailable`. Native Android / iOS E2E stays out of scope.

#### Traceability matrix

| REQ ID        | Unit / property / golden     | Component         | E2E / SEO                            |
| ------------- | ---------------------------- | ----------------- | ------------------------------------ |
| `REQ-HRN-001` | config test                  | —                 | case `REQ-HRN-001`                   |
| `REQ-HRN-018` | JSON-LD name/url unit        | —                 | SEO case `REQ-HRN-018`               |
| `REQ-GAM-001` | PRNG goldens; same/diff seed | —                 | — (engine; UI uses engine)           |
| `REQ-GAM-002` | validation unit+property     | Setup error       | case `REQ-UI-001`                    |
| `REQ-GAM-003` | assign unit+property         | —                 | covered in pass-and-play E2E         |
| `REQ-GAM-004` | session reducer unit         | stage screens     | pass-and-play E2E                    |
| `REQ-GAM-005` | vote unit+property           | VoteScreen        | vote/revote E2E                      |
| `REQ-GAM-006` | elimination+guess unit       | Elimination/Guess | elimination E2E                      |
| `REQ-GAM-007` | win unit+property            | Summary           | summary E2E                          |
| `REQ-WDL-001` | list load unit               | —                 | —                                    |
| `REQ-WDL-002` | selection goldens            | —                 | persistence of last pair unit        |
| `REQ-UI-001`  | —                            | SetupScreen       | case `REQ-UI-001`                    |
| `REQ-UI-002`  | —                            | HandOffScreen     | case `REQ-UI-002`                    |
| `REQ-UI-003`  | —                            | RevealScreen      | case `REQ-UI-003`                    |
| `REQ-UI-004`  | —                            | ClueRoundScreen   | case `REQ-UI-004`                    |
| `REQ-UI-005`  | —                            | VoteScreen        | case `REQ-UI-005`                    |
| `REQ-UI-006`  | —                            | Elimination/Guess | case `REQ-UI-006`                    |
| `REQ-UI-007`  | —                            | SummaryScreen     | case `REQ-UI-007`                    |
| `REQ-UI-008`  | engine parity unit           | —                 | web cases; native launch unavailable |
| `REQ-SCR-001` | scoreboard persistence unit  | —                 | reload persistence E2E               |
| `REQ-SCR-002` | reset failure unit           | ScoreboardScreen  | case `REQ-SCR-002`                   |
| `REQ-SEO-001` | constants unit               | —                 | SEO + content cases                  |
| `REQ-SEO-002` | constants unit               | —                 | SEO + content cases                  |
| `REQ-SEO-003` | route-list unit              | —                 | SEO sitemap/tags cases               |

#### Lint, types, docs

Zero-warning: `pnpm lint`, `pnpm format:check`, `pnpm typecheck`,
markdownlint, `pnpm run docs` (TypeDoc). Same `pnpm check` chain as
Feature `001`.

### Deliver (later gate)

When Feature `002` is `Delivered`, re-list kept
`REQ-HRN-002`–`017` and `REQ-HRN-019` under this Spec with Feature
`001` text, set feature `status` to `Delivered` on the PRD and status
file, and leave Spec front matter `Delivered`. Not part of this Plan
gate.

## Risks

Both dependency pins were approved on 2026-12-19 and are listed in
the tech stack:

1. `@react-native-async-storage/async-storage` `2.2.0` — owner words
   `Approved @react-native-async-storage/async-storage 2.2.0`.
2. `expo-crypto` `58.0.9` — owner words `Approved expo-crypto 58.0.9`.

This docs gate MUST NOT install either package into `package.json` or
`pnpm-lock.yaml`. Tasks and Implement install them after this plan is
squash-merged.

Private Reveal must not leak role labels `Civilian` / `Undercover`.
Guess must not show the civilian word. Component and E2E tests assert
those invariants.

Static export must keep play-entry and rules copy in HTML with JS
off. Interactive session screens after Setup may be client-only; SEO
cases only require the Spec's JS-off content on `/` and `/rules`.

No new ADR is warranted at Plan time. Both new packages follow the
same tech-stack pin pattern as expo-build-properties in Feature
`001`. PRNG choice is locked here with golden tests. If Implement
finds an export or native storage constraint that cannot meet the
Spec, stop for an ADR and the owner.

`status` values and transitions: [workflow](../../_shared/workflow.md).
