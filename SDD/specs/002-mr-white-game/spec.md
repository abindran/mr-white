---
status: Ready
---

# Spec: Mr. White game (Full v1)

This file holds shipped behavior only. Follow [workflow](../../_shared/workflow.md).

## Source PRD

[prd](../../prd/002-mr-white-game/prd.md). Feature `002`. Status
record: [status](status.md).

This PRD `supersedes` `SDD/prd/001-harness-and-ci/prd.md`. WHILE this
feature `status` is not `Delivered`, live requirement IDs for this
feature come from the PRD, as
[`REQ-HRN-009`](../001-harness-and-ci/spec.md#req-hrn-009-live-source-of-requirement-ids)
requires. WHEN this feature is `Delivered`, this Spec becomes the live
source and Feature `001`'s Spec is dropped from the live set because
of that `supersedes` entry.

Tools and versions live only in [tech stack](../../project/tech-stack.md).
Terms live in [glossary](../../project/glossary.md). Constitution
rules live in [constitution](../../project/constitution.md), including
the 2026-12-18 carve-out for public elimination role reveal and
end-of-session summary secrets.

The front matter `status` of this file is the Spec document state.
It is not the feature `status`. Feature `status` lives in the PRD and
in [status](status.md), and those two must match.
[`REQ-HRN-011`](../001-harness-and-ci/spec.md#req-hrn-011-required-files-and-status-agreement)
does not compare this file's front matter with the PRD. Spec document
`status` values are `Draft`, `Ready`, and `Delivered` (set only at the
Deliver gate). The owner sets feature `status` to `Approved`. This
file's front matter MUST NEVER be `Approved`.

### Preserved Feature `001` requirements

These Feature `001` IDs are kept with the shipped behavior in
[Feature `001` Spec](../001-harness-and-ci/spec.md). This Spec does
not widen or rewrite them:

- `REQ-HRN-002` Deterministic installs
- `REQ-HRN-003` Strict type checking
- `REQ-HRN-004` Lint and format with zero warnings
- `REQ-HRN-005` Pre-commit hook
- `REQ-HRN-006` Unit tests with enforced coverage
- `REQ-HRN-007` Web end-to-end tests
- `REQ-HRN-008` Traceability of tests
- `REQ-HRN-009` Live source of requirement IDs
- `REQ-HRN-010` Features a run checks
- `REQ-HRN-011` Required files and status agreement
- `REQ-HRN-012` API docs from exports
- `REQ-HRN-013` CI on every pull request
- `REQ-HRN-014` Deterministic web export
- `REQ-HRN-015` Deploy `main` to the web host
- `REQ-HRN-016` Native builds on demand
- `REQ-HRN-017` Local commands
- `REQ-HRN-019` YAML automation cases

WHEN this feature reaches `Delivered`, this Spec SHALL re-list each
kept ID above under Requirements with the Feature `001` Spec text for
that ID, unchanged except where a later approved PRD changes it.
Until then, those IDs remain live through Feature `001`'s Delivered
Spec. Changed IDs `REQ-HRN-001` and `REQ-HRN-018` are specified in
full below and replace the Feature `001` text for those IDs when this
feature is `Delivered`.

## Shared contracts

These contracts apply to every requirement below that names them.

### Seed and PRNG

A **seed** is an integer in the inclusive range `0` through
`4294967295` (`2^32 - 1`). A seed outside that range is rejected and
no session starts.

All randomness consumed by the game engine is a pure function of:

- the session seed,
- a fixed purpose string for that draw, and
- the other inputs that requirement names (setup, alive set, round
  number, word list, excluded pair identity).

Purpose strings used by this Spec are exactly:

- `player-order` — initial player shuffle at session start
- `role-bag` — shuffle of the role multiset at session start
- `word-pair` — word-pair selection
- `speaking-order` — per-round speaking order (also keyed by round
  number)
- `tie-break` — post-revote elimination choice (also keyed by round
  number)

The same seed and the same other inputs SHALL produce the same bytes
of engine output. Different seeds with the same other inputs SHALL
differ in at least one of: player order, role assignment, word pair,
or first-round speaking order, for any valid setup whose role
distribution and word list allow more than one distinct outcome.

The concrete PRNG algorithm is chosen at Plan time and locked by
golden tests. Plan MUST NOT change the purpose strings, the seed
range, or the purity rules above.

### Setup input

A **setup input** is an object with:

- `playerCount`: integer
- `names`: array of strings, length equal to `playerCount`
- `civilians`: integer
- `undercovers`: integer
- `mrWhites`: integer in `{0, 1}`
- `seed`: seed as defined above

**Trimmed name** means the string after removing leading and trailing
Unicode whitespace (ECMAScript `trim`). Stored names and scoreboard
keys use the trimmed form. Display uses the trimmed form.

### Word-pair identity

A **word pair** is an object `{ civilianWord: string, undercoverWord: string }`.
Both strings are non-empty after trim and differ from each other when
compared with ECMAScript strict equality after trim. The curated list
SHALL use English words; the machine-checked contract is non-empty
trimmed distinct strings only.

A **pair identity** for exclusion is the pair of trimmed strings
`(civilianWord, undercoverWord)`. Two pairs match for exclusion when
both trimmed civilian words are equal and both trimmed undercover
words are equal.

### Name order

Wherever this Spec sorts players by name, the order is ascending by
trimmed name using `localeCompare(other, "en")`. That order is the
**stable name order**.

### Last word-pair record

On-device storage for the previous session's pair identity uses a
single logical document, separate from the scoreboard document:

```json
{
  "version": 1,
  "lastPair": {
    "civilianWord": "<trimmed>",
    "undercoverWord": "<trimmed>"
  }
}
```

- `version` is the integer `1`.
- `lastPair` is either a word pair object or absent/`null` when no
  prior session completed on that device.
- IF a read fails, the payload is missing, `version` is not `1`, or
  `lastPair` is present and fails the word-pair contract, THEN the
  system shall treat exclusion as absent for that read.
- IF a write of `lastPair` fails after a session ends, THEN the system
  shall keep the identity in memory for the rest of the process, shall
  show a non-blocking error, and shall retry the write when the next
  session on that process ends. A later process shall read whatever
  durable document exists.

### Session stages

A session is always in exactly one of these stages:

| Stage           | Meaning                                                         |
| --------------- | --------------------------------------------------------------- |
| `HandOffReveal` | Hand-off before a private reveal in the initial reveal sequence |
| `Reveal`        | Private reveal for one player                                   |
| `ClueRound`     | Clue round; one alive player is the current speaker             |
| `HandOffVote`   | Hand-off before a private vote                                  |
| `Vote`          | Private vote for one alive player                               |
| `HandOffRevote` | Hand-off before a private revote                                |
| `Revote`        | Private revote for one alive player                             |
| `Elimination`   | Public elimination result                                       |
| `HandOffGuess`  | Hand-off before a Mr. White guess                               |
| `Guess`         | Mr. White civilian-word guess                                   |
| `Summary`       | Session ended; winning team and summary are shown               |

`Setup` is pre-session UI, not a session stage. Scoreboard view is
reachable outside an active session and does not change session stage.

### Winning teams

The only winning-team values are `Civilians`, `Undercovers`, and
`MrWhite`. Exactly one is set when the session enters `Summary`.

### Scoreboard record

On-device scoreboard storage uses a single logical document:

```json
{
  "version": 1,
  "scores": { "<trimmedName>": <nonNegativeInteger> }
}
```

- `version` is the integer `1`.
- `scores` maps trimmed player name to a non-negative integer point
  total.
- Persistence is local to one device or one browser profile. It does
  not sync across devices or profiles.
- The concrete storage package is named at Plan time (see Open
  questions). This Spec defines the logical contract only.

IF a read fails, the payload is missing, `version` is not `1`, or
`scores` is not a string-to-non-negative-integer map, THEN the system
shall treat the scoreboard as empty (`scores: {}`) for that read and
shall not crash the app.

IF a write fails after a session awards points, THEN the system shall
keep the in-memory scoreboard that includes those points for the rest
of the app process, shall show a non-blocking error that persistence
failed, and shall retry the write on the next score change in that
process. The in-memory document wins until a write succeeds or the
process ends. A later process that starts from a failed prior write
shall read whatever durable document exists, which may omit the
failed points.

WHEN the device holder confirms reset, the system shall write
`{ "version": 1, "scores": {} }`. IF that write fails, THEN the system
shall show an error and shall not claim the reset succeeded.

### Route files

A route file is a `.tsx` file under `src/app/`. After the `.tsx`
extension is removed, no remaining path segment may start with `_` or
`+`. A file with such a segment is not a route.

The route path of a route file is computed from its path relative to
`src/app/`, in this order:

1. Remove the `.tsx` extension. `src/app/index.tsx` leaves `index`.
   `src/app/rules/index.tsx` leaves `rules/index`.
   `src/app/(site)/about.tsx` leaves `(site)/about`.
2. Remove every segment wrapped in parentheses. `(site)/about` leaves
   `about`. `(site)/index` leaves `index`.
3. If the remaining path is `index`, or it ends with `/index`, remove
   that `index` suffix. `index` leaves an empty path. `rules/index`
   leaves `rules`.
4. Prefix `/`. An empty path becomes `/`. Any other remaining path
   becomes `/` plus that path.

This feature's SEO routes are `/` from `src/app/index.tsx` and
`/rules` from `src/app/rules/index.tsx`. The root layout remains
`src/app/_layout.tsx` and is not a route.

In-app screens required by `REQ-UI-*` and `REQ-SCR-002` are not
separate SEO marketing routes in this feature. They are reachable from
`/` (and from each other) on all three targets without adding a
sitemap entry.

### Accessibility names

Interactive controls SHALL expose an accessible name. Locators in
end-to-end tests SHALL prefer role and accessible name. The play-entry
brand on `/` is the accessible name of the primary heading and equals
`Mr. White`.

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area tokens are `HRN`, `GAM`, `WDL`, `UI`, `SCR`, and `SEO`.

An ID is listed by this Spec when a heading under this Requirements
section begins with ``### `REQ-<AREA>-<NNN>` ``. A mention of an ID
outside such a heading does not list it. The same rule is how a PRD
lists an ID.

### `REQ-HRN-001`. App on three targets

The system shall provide one app from one codebase for the web,
Android, and iOS targets. The app display name and the web document
title of `/` shall be `Mr. White`. The home screen shall be the
play-entry landing defined in
[`REQ-SEO-001`](#req-seo-001-play-entry-landing-route).

The Android application identifier and the iOS bundle identifier shall
both be `org.uyil.mrwhite`. The minimum Android version shall be API
level 24. The minimum iOS version shall be 16.4. Those are the
minimums named in the tech stack. The system shall not set a lower
minimum.

`app.config.ts` shall set `name` to `Mr. White`, `android.package` and
`ios.bundleIdentifier` to `org.uyil.mrwhite`, the Android minimum to
API level 24, and the iOS minimum to 16.4. The web document title of
`/` shall equal `name`.

The repository shall contain `src/app/index.tsx` as the `/` route
file, `src/app/rules/index.tsx` as the `/rules` route file, and
`src/app/_layout.tsx` as the root layout. The layout is not a route.
Additional route files are allowed only when
[`REQ-HRN-018`](#req-hrn-018-indexable-website) and
[`REQ-SEO-003`](#req-seo-003-indexable-seo-routes-in-the-site-pipeline)
include their computed paths. The route list is computed from
`src/app/` using the Route files algorithm in Shared contracts.

- Given a clean checkout with dependencies installed,
  When the web export runs,
  Then opening `/` shows the text `Mr. White` as brand content on the
  play-entry landing.
- Given the project's Android and iOS configuration files,
  When the configuration test reads `app.config.ts`,
  Then both identifiers equal `org.uyil.mrwhite`, the display name and
  the web page title equal `Mr. White`, and the minimum Android and
  iOS versions equal API level 24 and 16.4.
- Given the same checkout and the owner's credentials,
  When the Android build and the iOS build run,
  Then each build opens to the play-entry experience on that target.

### `REQ-HRN-018`. Indexable website

The system shall export every website route as its own HTML file whose
content is present before any script runs. The SEO command is
`pnpm test:seo`. It shall serve `dist/` and run Chromium with
JavaScript disabled.

The system shall give each route a unique title, a meta description, a
canonical URL on the canonical origin `https://mrwhite.uyil.org`, the
Open Graph tags `og:title`, `og:description`, `og:type`, and `og:url`,
and one JSON-LD block of schema.org structured data.

The route list shall be computed from `src/app/` by the repository
scripts, not from a handwritten URL list, using the Route files
algorithm in Shared contracts. The website shall include at least `/`
and `/rules`. Titles shall be unique across the route list.

The canonical URL of `/` is `https://mrwhite.uyil.org/`. The canonical
URL of any other route is the origin plus the route path, with no
trailing slash. For `/rules` that URL is
`https://mrwhite.uyil.org/rules`.

`pnpm export:web` shall write `dist/sitemap.xml` from the route list
after the static export. The sitemap shall use the `urlset` namespace
`http://www.sitemaps.org/schemas/sitemap/0.9`, shall list the
canonical URL of every route once, in route-path order, and shall
contain no `lastmod`, `changefreq`, `priority`, or other entry. It
shall not be a committed handwritten file.

`public/robots.txt` shall be the source of `dist/robots.txt`. It shall
contain `User-agent: *`, `Allow: /`, and
`Sitemap: https://mrwhite.uyil.org/sitemap.xml`, and it shall contain
no `Disallow` line.

`pnpm test:seo` shall run every case whose tags include `seo`, with
JavaScript disabled. IF `dist/index.html` does not exist, THEN
`pnpm test:seo` shall fail before it starts a browser, and the output
shall contain `missing export: dist/index.html`.

IF a route lacks any required tag, THEN the SEO check shall fail and
name that route.

IF two or more routes share a title, THEN the SEO check shall fail and
name each of those routes.

IF a route's canonical URL is missing from the sitemap, THEN the SEO
check shall fail and name that route.

IF a sitemap URL is not the canonical URL of a route, THEN the SEO
check shall fail and name that URL.

Exact title, description, Open Graph, and JSON-LD values for `/` and
`/rules` are fixed in
[`REQ-SEO-001`](#req-seo-001-play-entry-landing-route),
[`REQ-SEO-002`](#req-seo-002-rules-route), and
[`REQ-SEO-003`](#req-seo-003-indexable-seo-routes-in-the-site-pipeline).

- Given the served web export and a browser with JavaScript turned
  off,
  When the SEO test opens `/` and `/rules`,
  Then each route has its title, meta description, canonical URL, and
  each required Open Graph tag in the exported HTML.
- Given each exported route,
  When the SEO test parses its JSON-LD block,
  Then the block is valid JSON with `@context` `https://schema.org`
  and a `@type`.
- Given the export,
  When the SEO test reads `sitemap.xml` and the route list,
  Then each route's canonical URL is in the sitemap once, and the
  sitemap has no other entry.
- Given the export,
  When the SEO test reads `robots.txt`,
  Then it allows crawling and names the sitemap URL.

### `REQ-GAM-001`. Seeded deterministic engine inputs

The system shall implement game rules as pure TypeScript functions of
their inputs. Randomness shall be the session seed defined in Shared
contracts. The same seed, the same valid setup, and the same prior
session inputs shall produce the same player shuffle, the same role
assignment, the same word pair choice, and the same speaking order for
each round.

WHEN a session is created from a valid setup and seed, the system
shall derive the initial player order with purpose `player-order` and
shall derive the role assignment with purpose `role-bag`.

WHEN a clue round starts for round number `R`, where `R` is an integer
starting at `1` for the first clue round after the initial reveal
sequence, the system shall compute that round's speaking order as a
deterministic shuffle of the alive players with purpose
`speaking-order` and inputs `(seed, R, alive players sorted in stable
name order)`. The same seed, the same alive set, and the same `R`
shall always produce the same order.

- Given the same seed and the same valid setup twice,
  When the engine creates both sessions,
  Then the player order, role of each player, word pair, and
  first-round speaking order are identical in both sessions.
- Given two different seeds and the same valid setup whose role
  distribution and word list allow more than one distinct outcome,
  When the engine creates both sessions,
  Then at least one of player order, role assignment, word pair, or
  first-round speaking order differs.
- Given the same seed, the same alive players, and round number `2`,
  When speaking order is computed twice,
  Then both results are identical.

### `REQ-GAM-002`. Setup validation

WHEN a session is created from setup input, the system shall accept
the setup only when all of the following hold:

- `playerCount` is an integer from 3 through 10 inclusive.
- `names.length` equals `playerCount`.
- Every name, after trim, is non-empty and at most 20 characters.
- The trimmed names are unique when each is compared with
  `toLocaleLowerCase("en")` against every other trimmed name.
- `civilians + undercovers + mrWhites` equals `playerCount`.
- `civilians` is at least 1.
- `mrWhites` is 0 or 1.
- `undercovers` is at least 0.
- `undercovers + mrWhites` is at least 1.
- `civilians` is strictly greater than `undercovers + mrWhites`.
- `seed` is in the seed range.

IF any rule above fails, THEN the system shall reject the setup, shall
not start a session, and shall expose a validation error suitable for
[`REQ-UI-001`](#req-ui-001-setup-screen).

- Given 4 unique trimmed names and roles 2 Civilian, 1 Undercover,
  1 Mr. White, and a valid seed,
  When setup is submitted,
  Then the system accepts the setup.
- Given 2 player names,
  When setup is submitted,
  Then the system rejects the setup.
- Given two names that differ only by letter case,
  When setup is submitted,
  Then the system rejects the setup.
- Given roles that sum to a value other than the player count,
  When setup is submitted,
  Then the system rejects the setup.
- Given 4 players and roles 1 Civilian, 2 Undercover, 1 Mr. White,
  When setup is submitted,
  Then the system rejects the setup because Civilian count is not
  strictly greater than Undercover count plus Mr. White count.
- Given 3 players and roles 3 Civilian, 0 Undercover, 0 Mr. White,
  When setup is submitted,
  Then the system rejects the setup.
- Given a seed equal to `4294967296`,
  When setup is submitted,
  Then the system rejects the setup.

### `REQ-GAM-003`. Role and word assignment

WHEN a valid setup and a seed are accepted, the system shall:

1. Take the trimmed names in the order they appear in `names`, then
   shuffle that sequence into the session player order with purpose
   `player-order`.
2. Build a role array by appending exactly `civilians` copies of
   `Civilian`, then exactly `undercovers` copies of `Undercover`, then
   exactly `mrWhites` copies of `MrWhite`, in that construction order.
   Shuffle that array with purpose `role-bag`. Assign `role[i]` to
   `playerOrder[i]` for each index `i`.
3. Choose exactly one word pair from the word list with
   [`REQ-WDL-002`](#req-wdl-002-deterministic-pair-selection-without-immediate-repeat).
4. Give every Civilian the civilian word, every Undercover the
   undercover word, and every Mr. White no word.

Every player receives exactly one role. Mr. White's word value is the
absent word (no string).

- Given a valid setup with 1 Undercover and 1 Mr. White,
  When the session starts,
  Then exactly one player is Undercover, exactly one is Mr. White,
  every other player is Civilian, Civilians share one civilian word,
  the Undercover has the undercover word of the same pair, and
  Mr. White has no word.
- Given the same seed and setup twice,
  When both sessions start,
  Then each named player receives the same role and the same word
  outcome in both sessions.

### `REQ-GAM-004`. Session state machine

WHEN a session starts, the system shall set stage to `HandOffReveal`
for the first player in player order and shall run an initial reveal
sequence once: for each player in player order, `HandOffReveal` then
`Reveal`. The initial reveal sequence shall not run again in later
rounds.

WHEN the last player dismisses `Reveal`, the system shall set
`round` to `1`, compute speaking order for round `1`, and enter
`ClueRound` with the first speaker.

WHILE the session has no winning team, each round SHALL advance in
this order:

1. `ClueRound` for every alive player in that round's speaking order.
2. `HandOffVote` / `Vote` for every alive player until every alive
   player has cast one vote.
3. Tally. IF a tie, THEN `HandOffRevote` / `Revote` as
   [`REQ-GAM-005`](#req-gam-005-voting-ties-and-revotes) defines,
   including a deterministic `tie-break` when needed.
4. `Elimination` for the selected player, as
   [`REQ-GAM-006`](#req-gam-006-elimination-and-mr-white-guess)
   defines.
5. IF the eliminated player is Mr. White, THEN `HandOffGuess` then
   `Guess`.
6. Win check after elimination and after a Mr. White guess, as
   [`REQ-GAM-007`](#req-gam-007-win-conditions) defines.

WHILE a session has no winning team after a win check, the system
shall increment `round` by 1, recompute speaking order for the new
round from the remaining alive players, and enter `ClueRound`.

IF a winning team is set, THEN the system shall enter `Summary`, shall
end the session, and shall not start another round.

A hand-off stage SHALL show no word and no role.

- Given a new accepted session,
  When the state machine starts,
  Then the stage is `HandOffReveal` for the first player and that
  hand-off shows no word and no role.
- Given every player has completed reveal,
  When the first clue round starts,
  Then every alive player appears once in the speaking order and the
  stage is `ClueRound`.
- Given an elimination that does not meet a win condition,
  When the win check runs,
  Then a new clue round starts with the remaining alive players.
- Given a win condition is met,
  When the win check runs,
  Then the stage is `Summary` with that winning team and no further
  vote runs.

### `REQ-GAM-005`. Voting, ties, and revotes

WHEN a vote stage runs, every alive player shall cast exactly one vote
for exactly one other alive player. A player shall not vote for an
eliminated player and shall not vote for themselves.

WHEN every alive player has voted, the system shall tally votes as a
map from alive player to non-negative integer count.

IF exactly one alive player has the strict highest tally, THEN the
system shall select that player for elimination and shall not run a
revote.

IF two or more alive players share the strict highest tally, THEN the
system shall run exactly one revote among only those tied players.
During the revote, every alive player shall cast exactly one vote for
exactly one of the tied players, and shall not vote for themselves.
WHEN a voter is in the tied set, that voter's legal targets are the
other tied players only.

IF the revote produces a single strict highest tally among the tied
players, THEN the system shall select that player for elimination.

IF the revote is still a tie among two or more of the tied players,
THEN the system shall select one of the still-tied players for
elimination with purpose `tie-break` and inputs
`(seed, round number, still-tied players in stable name order)`. The
same inputs shall always select the same player.

- Given three alive players A, B, and C, and votes A→B, B→C, C→B,
  When the tally runs,
  Then B is selected for elimination and no revote runs.
- Given a tie between A and B on the first vote,
  When the revote runs,
  Then every alive player may vote only for A or B, and A may not vote
  for A, and B may not vote for B.
- Given a revote that remains tied between A and B,
  When the tie-break runs with a fixed seed and round number,
  Then the selected player is the same on every run with those
  inputs.

### `REQ-GAM-006`. Elimination and Mr. White guess

WHEN a player is selected for elimination, the system shall mark that
player eliminated, shall enter `Elimination`, and shall reveal that
player's role to the table. That public role reveal is permitted by
the constitution carve-out approved on 2026-12-18 and logged in the
status file.

IF the eliminated player is not Mr. White, THEN the system shall run
the win check with no guess stage.

IF the eliminated player is Mr. White, THEN the system shall enter
`HandOffGuess` then `Guess` and shall give that player exactly one
guess at the civilian word before the win check.

WHEN the guess is submitted, the system shall compare
`guess.trim().toLocaleLowerCase("en")` to
`civilianWord.trim().toLocaleLowerCase("en")`.

IF the guess matches, THEN the system shall set `MrWhite` as the
winning team and shall enter `Summary`.

IF the guess does not match, THEN the system shall run the win check
with Mr. White eliminated and no correct guess.

- Given an eliminated Civilian,
  When elimination resolves,
  Then that player's role is shown as Civilian and no guess stage
  runs.
- Given an eliminated Mr. White and a guess equal to the civilian
  word ignoring case and surrounding spaces,
  When the guess is submitted,
  Then the system sets `MrWhite` as the winning team and ends the
  session.
- Given an eliminated Mr. White and a wrong guess,
  When the guess is submitted,
  Then Mr. White does not win by guess, and the win check runs.

### `REQ-GAM-007`. Win conditions

The winning teams are `Civilians`, `Undercovers`, and `MrWhite`.

IF every Undercover and every Mr. White is eliminated, and no
Mr. White has won by guess, THEN the system shall set `Civilians` as
the winning team.

IF at least one Undercover is alive, and the number of alive
Undercovers is greater than or equal to the number of alive Civilians,
THEN the system shall set `Undercovers` as the winning team. Alive
Mr. White players do not count as Civilians or Undercovers for this
comparison.

IF an eliminated Mr. White submits a correct guess, THEN the system
shall set `MrWhite` as the winning team, as
[`REQ-GAM-006`](#req-gam-006-elimination-and-mr-white-guess) defines.

IF exactly two players are alive and one of them is Mr. White, and the
other is not Mr. White, THEN the system shall set `MrWhite` as the
winning team.

The system shall evaluate win conditions after every elimination and
after every Mr. White guess. WHEN more than one condition could apply
in the same check, the system shall prefer a Mr. White correct-guess
win, then a Mr. White two-player win, then an Undercover win, then a
Civilian win.

- Given all Undercovers and Mr. Whites are eliminated after a wrong
  Mr. White guess,
  When the win check runs,
  Then the system sets `Civilians` as the winning team.
- Given 2 alive Undercovers and 2 alive Civilians,
  When the win check runs,
  Then the system sets `Undercovers` as the winning team.
- Given alive players Mr. White and one Civilian only,
  When the win check runs,
  Then the system sets `MrWhite` as the winning team.
- Given a correct Mr. White guess in the same check where Undercovers
  would also meet their count rule,
  When the win check runs,
  Then the system sets `MrWhite` as the winning team.

### `REQ-WDL-001`. Bundled curated word list

The system shall ship a curated word list of at least 40 word pairs
inside the app bundle as a static module under `src/`. Each pair shall
match the word-pair contract in Shared contracts. The word list shall
need no network access.

The list schema is a JSON-compatible array of objects. Each object has
exactly the keys `civilianWord` and `undercoverWord`, both strings.
Unknown keys are forbidden. Loading the list SHALL reject a pair that
fails the word-pair contract and SHALL fail startup of a session that
would read an invalid list.

- Given a device with no network,
  When a session chooses a word pair,
  Then the pair comes from the bundled list and the choice succeeds.
- Given the bundled list,
  When it is loaded,
  Then it contains at least 40 pairs, and every pair has two different
  non-empty words.

### `REQ-WDL-002`. Deterministic pair selection without immediate repeat

WHEN the engine chooses a word pair, the choice shall be a pure
function of the seed (purpose `word-pair`), the word list in its
bundled array order, and an optional excluded pair identity from the
previous session on the same device.

The previous-session excluded pair identity is read from the Last
word-pair record. IF none is stored, THEN there is no exclusion.

IF the excluded pair is present and the list has at least one other
pair, THEN the chosen pair shall not match the excluded pair
identity.

IF the excluded pair is absent, or the list has only that pair, THEN
the chosen pair shall be the deterministic selection for the seed
against the full list.

WHEN a session ends, the system shall write that session's pair
identity to the Last word-pair record on that device. Persistence
failures follow the Last word-pair record write-failure rules.

- Given seed S, list L, and excluded pair P where L has another pair,
  When selection runs twice with those inputs,
  Then both runs return the same pair, and that pair is not P.
- Given seed S and no excluded pair,
  When selection runs twice,
  Then both runs return the same pair.

### `REQ-UI-001`. Setup screen

The system shall provide a Setup screen on web, Android, and iOS where
the device holder enters the player count, the player names, and the
role distribution, then starts a session. The screen shall show a
validation error when setup is rejected by
[`REQ-GAM-002`](#req-gam-002-setup-validation) and shall not reveal any
word or role.

The Setup screen is reached from the play-entry control on `/` and
from the play-again control on the Summary screen. The Setup screen
shall not expose a seed field. WHEN the device holder starts a
session from Setup, the system shall obtain a seed by reading
cryptographic entropy once, reduce it into the seed range, and pass
that seed into the pure engine as an input. Unit and property tests
that assert determinism SHALL call the engine with an explicit seed
and shall not rely on Setup entropy.

- Given the Setup screen,
  When the device holder enters a valid setup and starts,
  Then a session begins and the first hand-off screen is shown.
- Given duplicate names on the Setup screen,
  When the device holder tries to start,
  Then the screen shows a validation error and no session begins.

### `REQ-UI-002`. Hand-off screens

WHEN the device must pass from one player to another for a private
step, the system shall show a Hand-off screen (`HandOffReveal`,
`HandOffVote`, `HandOffRevote`, or `HandOffGuess`) that names the next
player and shows no word, no role, and no other secret. The device
holder shall confirm before the private step is shown.

A secret stays hidden. The system shall not show a player's word or
role to anyone but that player, except:

- the public role reveal at elimination defined in
  [`REQ-GAM-006`](#req-gam-006-elimination-and-mr-white-guess), and
- the session summary after the session ends, defined in
  [`REQ-UI-007`](#req-ui-007-win-and-session-summary-screen), which
  may list every player's role and both words of the word pair.

Those exceptions are permitted by the constitution carve-out approved
on 2026-12-18 and logged in the status file.

- Given the next player is Ada,
  When the Hand-off screen is shown,
  Then it tells the table to pass the device to Ada and shows no word
  and no role.
- Given a Hand-off screen before reveal,
  When anyone views it without confirming,
  Then Ada's word and role stay hidden.

### `REQ-UI-003`. Private Reveal screen

WHEN a player confirms the Hand-off screen for their reveal, the
system shall enter `Reveal` and shall show that player only their own
secret: the civilian word for a Civilian, the undercover word for an
Undercover, or an explicit no-word state for Mr. White. The screen
shall not display the strings `Undercover` or `Civilian` as a role
label. Mr. White's reveal shall state that they have no word and shall
not show the civilian word or the undercover word.

WHEN the player dismisses the reveal, the system shall return to
`HandOffReveal` for the next player, or to `ClueRound` when every
player has revealed.

- Given device holder Bea is a Civilian with word `Apple`,
  When Bea confirms hand-off and opens reveal,
  Then the screen shows `Apple` and does not show any other player's
  word.
- Given device holder Cal is Mr. White,
  When Cal opens reveal,
  Then the screen shows that Cal has no word and does not show the
  civilian word.
- Given the last player dismisses reveal,
  When the flow continues,
  Then the clue-round screen is shown and no reveal stays visible.

### `REQ-UI-004`. Clue-round speaking-order screen

The system shall provide a Clue-round screen at stage `ClueRound` that
lists the speaking order of alive players for the current round and
highlights whose turn it is to give a spoken clue. Clues are spoken at
the table. The screen shall not require typed clue text. The screen
shall show no word and no role.

WHEN the device holder advances after a player's turn, the system
shall move to the next player in speaking order, or to `HandOffVote`
for the first voter when every alive player has taken a turn.

- Given alive players in speaking order Ada, Bea, Cal,
  When the clue round starts,
  Then the screen shows that order and marks Ada as the current
  speaker.
- Given the last alive player has advanced,
  When the clue round completes,
  Then the Voting hand-off screen is shown.

### `REQ-UI-005`. Voting and Revote screens

The system shall provide Voting and Revote screens at stages `Vote`
and `Revote`. Each alive player shall cast their vote through a
private flow: a Hand-off screen, then a vote screen that lists only
legal vote targets for that player, then a return to hand-off or to
the tally. The vote screen shall show no word and no role.

WHILE a revote runs, the vote targets shall be only the tied players
named by [`REQ-GAM-005`](#req-gam-005-voting-ties-and-revotes), and a
player shall not be offered themselves as a target.

- Given alive players Ada, Bea, and Cal on the Voting screen for Ada,
  When Ada votes,
  Then Ada can select Bea or Cal and cannot select Ada.
- Given a tie between Bea and Cal,
  When the Revote screen opens for Ada,
  Then Ada can select only Bea or Cal.
- Given a tie between Ada and Bea, and it is Ada's revote turn,
  When the Revote screen opens,
  Then Ada can select only Bea.

### `REQ-UI-006`. Elimination and Mr. White Guess screens

WHEN elimination resolves, the system shall show an Elimination screen
at stage `Elimination` that names the eliminated player and that
player's role using the labels `Civilian`, `Undercover`, or
`Mr. White`.

IF the eliminated player is Mr. White, THEN the system shall show a
Mr. White Guess screen at stage `Guess` where only that player enters
a guess. The guess screen shall be reached through `HandOffGuess` and
shall not show the civilian word.

IF the eliminated player is not Mr. White, THEN the system shall not
show a guess screen.

- Given Bea is eliminated and Bea is Undercover,
  When the Elimination screen shows,
  Then it names Bea and the role Undercover, and no guess screen
  follows.
- Given Cal is eliminated and Cal is Mr. White,
  When the hand-off to Cal is confirmed,
  Then the Guess screen accepts one guess and does not display the
  civilian word.

### `REQ-UI-007`. Win and Session Summary screen

WHEN a session ends with a winning team, the system shall show a Win
and Session Summary screen at stage `Summary` that names the winning
team, lists each player with their role, lists the civilian word and
the undercover word, and offers a path to the scoreboard and a path to
start a new setup. The screen shall not start another round of the
ended session.

Winning-team display strings are `Civilians`, `Undercovers`, and
`Mr. White` for values `Civilians`, `Undercovers`, and `MrWhite`.

- Given Civilians win,
  When the summary screen shows,
  Then it states that Civilians won, lists every player's role, and
  shows both words of the word pair.
- Given the summary screen,
  When the device holder chooses to play again,
  Then the Setup screen is shown for a new session.

### `REQ-UI-008`. One codebase, three targets

The system shall provide every screen required by `REQ-UI-001` through
`REQ-UI-007`, and the scoreboard screens of `REQ-SCR-002`, from one
codebase for web, Android, and iOS. Session behavior shall not differ
by target unless this Spec says so. Persistent scores are on-device per
target device or browser profile, as
[`REQ-SCR-001`](#req-scr-001-persistent-on-device-scores) defines.

- Given a valid session played on the web target,
  When the same seeded setup is played on Android,
  Then role assignment, word pair, speaking order, and win resolution
  match for the same seed and inputs.
- Given the app on iOS,
  When the device holder walks setup through summary,
  Then each required screen is reachable in the same order as on web.

### `REQ-SCR-001`. Persistent on-device scores

WHEN a session ends with a winning team, the system shall add 1 point
on the on-device scoreboard for each player whose role is on that
winning team, keyed by trimmed name:

- `Civilians` → every alive or eliminated player whose role is
  `Civilian`
- `Undercovers` → every player whose role is `Undercover`
- `MrWhite` → every player whose role is `MrWhite`

Each such player shall receive exactly 1 point for that session.
Players not on the winning team gain 0 for that session. The
scoreboard shall persist on that device across sessions and app
restarts per the Scoreboard record contract. Scores shall not sync
across devices or across browser profiles.

IF a player name has no row yet, THEN the system shall create a row
at 0 and then apply the points.

- Given Ada and Bea are Civilians and Civilians win,
  When the session ends,
  Then Ada's score and Bea's score each increase by 1 on that device,
  and other players on the losing teams gain 0 for that session.
- Given a scoreboard with Ada at 3,
  When the app restarts on the same device and the scoreboard is read,
  Then Ada's score is 3.
- Given a persistence write failure after scoring,
  When the summary remains on screen,
  Then the in-memory scores include the new points and an error is
  shown.

### `REQ-SCR-002`. View and reset scoreboard

The system shall provide a Scoreboard screen that lists each stored
player name and score, reachable from the play entry and from the
session summary. Names are listed in ascending
`localeCompare(..., "en")` order of trimmed name. The screen shall
offer a reset action that requires confirmation. The scoreboard is an
in-app screen on all targets and is not a separate SEO marketing route
in this feature.

WHEN the device holder confirms reset, the system shall clear every
stored score on that device per the Scoreboard record contract.

- Given Ada at 2 and Bea at 1,
  When the Scoreboard screen opens,
  Then it lists Ada with 2 and Bea with 1.
- Given a non-empty scoreboard,
  When the device holder confirms reset and the write succeeds,
  Then the scoreboard has no player rows.
- Given a non-empty scoreboard,
  When the device holder confirms reset and the write fails,
  Then the system shows an error, does not claim reset succeeded, and
  the listed rows remain.

### `REQ-SEO-001`. Play-entry landing route

The system shall export `/` as the play-entry landing route from
`src/app/index.tsx`. The route shall present the brand name
`Mr. White`, a short description of the pass-and-play game, a control
that starts setup, and navigation to `/rules` and to the scoreboard.
The route's visible content shall be present in the exported HTML
before any script runs.

Exact SEO values for `/`:

| Field              | Value                         |
| ------------------ | ----------------------------- |
| document title     | `Mr. White`                   |
| meta description   | `A pass-and-play party game.` |
| canonical URL      | `https://mrwhite.uyil.org/`   |
| `og:title`         | `Mr. White`                   |
| `og:description`   | `A pass-and-play party game.` |
| `og:type`          | `website`                     |
| `og:url`           | `https://mrwhite.uyil.org/`   |
| JSON-LD `@context` | `https://schema.org`          |
| JSON-LD `@type`    | `WebSite`                     |
| JSON-LD `name`     | `Mr. White`                   |
| JSON-LD `url`      | `https://mrwhite.uyil.org/`   |

- Given the served web export and a browser with JavaScript turned
  off,
  When `/` is opened,
  Then the document holds the text `Mr. White`, a short description of
  the pass-and-play game, a path to start setup, a path to `/rules`,
  and a path to the scoreboard.
- Given the web app with JavaScript on,
  When the device holder chooses to play from `/`,
  Then the Setup screen is shown.
- Given the exported `/` HTML with JavaScript off,
  When SEO tags are read,
  Then they match the table above.

### `REQ-SEO-002`. Rules route

The system shall export `/rules` as a how-to-play route from
`src/app/rules/index.tsx`. The page shall explain setup, roles,
hand-off and reveal, clue rounds, voting, elimination, the Mr. White
guess, and the win conditions in English. The content shall be present
in the exported HTML before any script runs.

Exact SEO values for `/rules`:

| Field              | Value                                                            |
| ------------------ | ---------------------------------------------------------------- |
| document title     | `How to play \| Mr. White`                                       |
| meta description   | `Setup, roles, clues, voting, and win conditions for Mr. White.` |
| canonical URL      | `https://mrwhite.uyil.org/rules`                                 |
| `og:title`         | `How to play \| Mr. White`                                       |
| `og:description`   | `Setup, roles, clues, voting, and win conditions for Mr. White.` |
| `og:type`          | `website`                                                        |
| `og:url`           | `https://mrwhite.uyil.org/rules`                                 |
| JSON-LD `@context` | `https://schema.org`                                             |
| JSON-LD `@type`    | `WebPage`                                                        |
| JSON-LD `name`     | `How to play \| Mr. White`                                       |
| JSON-LD `url`      | `https://mrwhite.uyil.org/rules`                                 |

The title and meta description SHALL differ from those of `/`.

- Given the served web export and a browser with JavaScript turned
  off,
  When `/rules` is opened,
  Then the document holds how-to-play content that names Civilian,
  Undercover, and Mr. White.
- Given `/rules`,
  When its SEO tags are read,
  Then the title and meta description are specific to the rules page
  and differ from the home page title and description, matching the
  table above.

### `REQ-SEO-003`. Indexable SEO routes in the site pipeline

The system shall register `/` and `/rules` in the repository route
list used by the web export and the sitemap scripts by placing the
route files at `src/app/index.tsx` and `src/app/rules/index.tsx`. Each
of those routes shall carry the tags defined in
[`REQ-SEO-001`](#req-seo-001-play-entry-landing-route) and
[`REQ-SEO-002`](#req-seo-002-rules-route), satisfying
[`REQ-HRN-018`](#req-hrn-018-indexable-website).

IF either route is missing from the sitemap or lacks a required tag,
THEN the SEO check shall fail and name the route.

- Given the web export,
  When `sitemap.xml` is read,
  Then it lists `https://mrwhite.uyil.org/` and
  `https://mrwhite.uyil.org/rules`.
- Given the served export and JavaScript turned off,
  When the SEO tests open `/` and `/rules`,
  Then each page exposes its title, meta description, canonical URL,
  Open Graph tags, and a JSON-LD block matching this Spec.
- Given the route list from the app directory,
  When the export pipeline runs,
  Then both `/` and `/rules` are included without hand-editing
  `sitemap.xml`.

## Out of scope

- Online multiplayer, lobbies, and spectating over a network.
- Accounts, authentication, and cross-device score sync.
- Backend servers and hosted game state.
- Paid features, advertisements, analytics, and crash reporting.
- Third-party packages not approved at Plan time.
- Typed clue capture and clue history as scored content.
- Custom player-written word pairs.
- Role counts above one Mr. White.
- Setups with zero Undercovers and zero Mr. Whites.
- Player counts outside 3 through 10.
- Languages other than English.
- Native Android and iOS end-to-end tests.
- Open Graph images and brand artwork packs.
- Changing kept Feature `001` harness requirements beyond the
  `REQ-HRN-001` and `REQ-HRN-018` text in this Spec.
- Re-listing kept `REQ-HRN-002`–`017` and `REQ-HRN-019` bodies before
  this feature is `Delivered`.

## Open questions

1. **On-device persistence package.** Full v1 needs durable scores and
   last word-pair exclusion on web, Android, and iOS. Deferred to
   Gate 5 Plan. Recommendation: at Plan time, propose the exact
   Expo-supported package and version (likely
   `@react-native-async-storage/async-storage` at the version Expo 58
   pins), and do not install it until the owner approves that pin in
   the tech stack.
2. **Concrete PRNG algorithm.** Seed range and purpose strings are
   fixed above. The exact PRNG (for example mulberry32) is chosen at
   Plan time and locked with golden tests. Recommendation: mulberry32
   over a `Uint32` state initialized from the seed.

`status` values and transitions: [workflow](../../_shared/workflow.md).
