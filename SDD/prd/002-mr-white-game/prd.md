---
status: Delivered
supersedes:
  - SDD/prd/001-harness-and-ci/prd.md
---

# PRD: Mr. White game (Full v1)

Feature `002`. Status record:
[status](../../specs/002-mr-white-game/status.md).

## Problem

Feature `001` delivered the harness, the shell app, and the CI gate.
Players still cannot play Mr. White. There is no game engine, no word
list, no pass-and-play session flow, no on-device scoreboard, and no
rules content for the website. Without Full v1, the three targets only
show a shell title.

## Users

- Players at one table. They share one device, pass it between turns,
  and need every secret to stay hidden from everyone but its owner.
- The device holder. The player who currently holds the shared device.
- Website visitors. They land on the site, read how to play, and start
  a session in the browser.
- The owner. Approves the PRD, the spec, and the plan, and merges.

## Goals

- A pure deterministic TypeScript game engine: seeded randomness is an
  input; the same seed yields the same shuffle, role assignment, word
  pair choice, and speaking order.
- Setup validation for player count, unique trimmed names, and role
  distribution.
- A session state machine for hand-off, secret reveal, clue rounds,
  voting, ties and revotes, elimination, an eliminated Mr. White's
  civilian-word guess, and win conditions for Civilians, Undercovers,
  and Mr. White.
- A bundled curated word list that works offline with deterministic
  selection and no immediate repeat of the previous pair.
- A full pass-and-play UI from one codebase for web, Android, and iOS.
- A persistent on-device scoreboard that survives across sessions, with
  view and reset.
- Static-exported SEO routes for the play entry and the rules, with
  meta, Open Graph, JSON-LD, sitemap integration, and JS-disabled
  crawlability.

## Non-goals

- Online or network multiplayer.
- User accounts, authentication, or cloud sync.
- Backend servers.
- Paid features, ads, analytics, or crash reporting.
- Translations. The app stays English only.
- Native Android and iOS end-to-end tests. Still deferred until the UI
  is confirmed, as in Feature `001`.
- An Open Graph image. Still deferred until brand artwork exists.
- Store listing copy and store submission.
- Installing any new third-party package in this docs gate. Any new
  dependency needed for persistence is named under Open questions and
  waits for Plan-time owner approval.

Tools and versions live only in
[tech stack](../../project/tech-stack.md). This PRD does not restate
them. Terms are in [glossary](../../project/glossary.md). Constitution
rules are in [constitution](../../project/constitution.md).

## Changes

- `REQ-HRN-001` changed. The three-target app is the Full v1 game app
  with a play-entry home screen, not a shell with no game content. The
  single-route-file rule is removed.
- `REQ-HRN-018` changed. The website has indexable routes `/` and
  `/rules`. The single-route limit of Feature `001` is removed.
- `REQ-HRN-002` through `REQ-HRN-017` and `REQ-HRN-019` kept. When
  this feature is `Delivered`, the shipped spec shall re-list every
  kept ID with the Feature `001` behavior, as
  [`REQ-HRN-009`](../001-harness-and-ci/prd.md#req-hrn-009-live-source-of-requirement-ids)
  requires for a superseding feature.
- `REQ-GAM-001` added. Seeded randomness drives shuffle, roles, word
  pair, and speaking order.
- `REQ-GAM-002` added. Setup validates player count, names, and role
  distribution.
- `REQ-GAM-003` added. Session assigns roles and a word pair from the
  seed and the word list.
- `REQ-GAM-004` added. Session state machine covers hand-off, reveal,
  clue rounds, voting, revotes, elimination, Mr. White guess, and
  win checks.
- `REQ-GAM-005` added. Voting, ties, and revotes have defined
  outcomes.
- `REQ-GAM-006` added. Elimination and the Mr. White guess have
  defined outcomes.
- `REQ-GAM-007` added. Win conditions for Civilians, Undercovers, and
  Mr. White.
- `REQ-WDL-001` added. Bundled offline curated word list.
- `REQ-WDL-002` added. Deterministic word-pair selection without an
  immediate repeat.
- `REQ-UI-001` added. Setup screen on all three targets.
- `REQ-UI-002` added. Hand-off screens show no secret.
- `REQ-UI-003` added. Private Reveal screen for the device holder.
- `REQ-UI-004` added. Clue-round speaking-order screen.
- `REQ-UI-005` added. Voting and Revote screens.
- `REQ-UI-006` added. Elimination and Mr. White Guess screens.
- `REQ-UI-007` added. Win and Session Summary screen.
- `REQ-UI-008` added. One codebase serves web, Android, and iOS with
  the same session behavior.
- `REQ-SCR-001` added. Scores persist on the device across sessions.
- `REQ-SCR-002` added. Players can view and reset the scoreboard.
- `REQ-SEO-001` added. `/` is the play-entry landing route.
- `REQ-SEO-002` added. `/rules` is the how-to-play route.
- `REQ-SEO-003` added. SEO routes meet the indexable-site rules and
  appear in the route list and sitemap.

Status, shipped specs, and append-only PRDs:
[workflow](../../_shared/workflow.md).

## Requirements

Follow [requirements format](../../_shared/requirements-format.md).
The area tokens are `HRN`, `GAM`, `WDL`, `UI`, `SCR`, and `SEO`.
`supersedes` lists the Feature `001` PRD because this feature changes
shipped shell and route behavior. Kept Feature `001` requirement IDs
are named in Changes and are re-listed in the Spec at Deliver. This
PRD states the changed `REQ-HRN-001` and `REQ-HRN-018` text in full.

An ID is listed by a PRD or a spec when a heading under that
document's Requirements section begins with ``### `REQ-<AREA>-<NNN>` ``.
An ID that a PRD marks `removed` in Changes has no such heading.

### `REQ-HRN-001`. App on three targets

The system shall provide one app from one codebase for the web,
Android, and iOS targets. The app display name and the web document
title shall be "Mr. White". The home screen shall be the play-entry
landing defined in
[`REQ-SEO-001`](#req-seo-001-play-entry-landing-route).

The Android application identifier and the iOS bundle identifier shall
both be `org.uyil.mrwhite`. The minimum Android and iOS versions shall
be the minimums named in the tech stack.

The repository shall contain `src/app/index.tsx` as the `/` route file
and `src/app/_layout.tsx` as the root layout. The layout is not a
route. Additional route files are allowed as
[`REQ-HRN-018`](#req-hrn-018-indexable-website) and
[`REQ-SEO-003`](#req-seo-003-indexable-seo-routes-in-the-site-pipeline)
define. The route list is computed from `src/app/` as Feature `001`
shipped.

- Given a clean checkout with dependencies installed,
  When the web export runs,
  Then opening `/` shows the text "Mr. White" as brand content on the
  play-entry landing.
- Given the project's Android and iOS configuration files,
  When the configuration test reads them,
  Then both identifiers equal `org.uyil.mrwhite`, the display name and
  the web page title equal "Mr. White", and the minimum Android and iOS
  versions equal those in the tech stack.
- Given the same checkout and the owner's credentials,
  When the Android build and the iOS build run,
  Then each build opens to the play-entry experience on that target.

### `REQ-HRN-018`. Indexable website

The system shall export every website route as its own HTML file whose
content is present before any script runs.

The system shall give each route a unique title, a meta description, a
canonical URL on the domain in the tech stack, the Open Graph tags
`og:title`, `og:description`, `og:type`, and `og:url`, and one JSON-LD
block of schema.org structured data.

The route list shall be computed from `src/app/` by the repository
scripts, not from a handwritten URL list. The website shall include at
least `/` and `/rules`.

The system shall export a `sitemap.xml` that lists the canonical URL of
every route and nothing else, and a `robots.txt` that allows crawling
and names the sitemap.

The system shall provide an SEO check that runs the SEO tests below.

IF a route lacks any of these tags, or the sitemap and the routes
disagree, THEN the SEO check shall fail and name the route.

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
their inputs. Randomness shall be an input seed. The same seed, the
same setup, and the same prior session inputs shall produce the same
player shuffle, the same role assignment, the same word pair choice,
and the same speaking order for each round.

WHEN a clue round starts, the system shall compute that round's
speaking order as a deterministic shuffle of the alive players from
the session seed and the round number. Round number 1 is the first
clue round. The same seed, alive set, and round number shall always
produce the same order.

- Given the same seed and the same valid setup twice,
  When the engine creates both sessions,
  Then the player order, role of each player, word pair, and first-round
  speaking order are identical in both sessions.
- Given two different seeds and the same valid setup,
  When the engine creates both sessions,
  Then at least one of player order, role assignment, word pair, or
  first-round speaking order differs.
- Given the same seed, the same alive players, and round number 2,
  When speaking order is computed twice,
  Then both results are identical.

### `REQ-GAM-002`. Setup validation

WHEN a session is created from setup input, the system shall accept
the setup only when all of the following hold:

- The player count is an integer from 3 through 10 inclusive.
- The number of player names equals the player count.
- Every name, after trimming leading and trailing whitespace, is
  non-empty and at most 20 characters.
- The trimmed names are unique when compared case-insensitively.
- The role distribution sums to the player count.
- Civilian count is at least 1.
- Mr. White count is 0 or 1.
- Undercover count is at least 0.
- Undercover count plus Mr. White count is at least 1.
- Civilian count is strictly greater than Undercover count plus
  Mr. White count.

IF any rule above fails, THEN the system shall reject the setup and
shall not start a session.

- Given 4 unique trimmed names and roles 2 Civilian, 1 Undercover,
  1 Mr. White,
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

### `REQ-GAM-003`. Role and word assignment

WHEN a valid setup and a seed are accepted, the system shall assign
every player exactly one role from the role distribution, shall choose
exactly one word pair from the word list, shall give every Civilian
the civilian word, shall give every Undercover the undercover word,
and shall give every Mr. White no word.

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

WHEN a session starts, the system shall run an initial reveal sequence
once: a hand-off before each private reveal, then a reveal for each
player. The initial reveal sequence shall not run again in later
rounds.

WHEN the initial reveal sequence is complete, and WHILE the session
has no winning team, the system shall advance each round through these
stages in order until a win condition ends the session:

1. Clue round for every alive player in the round's speaking order.
2. Vote by every alive player.
3. Revote when the vote is a tie, as
   [`REQ-GAM-005`](#req-gam-005-voting-ties-and-revotes) defines.
4. Elimination of one player, as
   [`REQ-GAM-006`](#req-gam-006-elimination-and-mr-white-guess)
   defines.
5. Mr. White guess when the eliminated player is Mr. White.
6. Win check after elimination and after a Mr. White guess.

WHILE a session has no winning team after a win check, the system
shall start the next round at the clue-round stage with only alive
players.

IF a winning team is set, THEN the system shall end the session and
shall not start another round.

- Given a new accepted session,
  When the state machine starts,
  Then it requires a hand-off before the first reveal and does not
  show any word or role on that hand-off.
- Given every player has completed reveal,
  When the first clue round starts,
  Then every alive player appears once in the speaking order.
- Given an elimination that does not meet a win condition,
  When the win check runs,
  Then a new clue round starts with the remaining alive players.
- Given a win condition is met,
  When the win check runs,
  Then the session ends with that winning team and no further vote
  runs.

### `REQ-GAM-005`. Voting, ties, and revotes

WHEN a vote stage runs, every alive player shall cast exactly one vote
for exactly one other alive player. A player shall not vote for an
eliminated player and shall not vote for themselves.

WHEN every alive player has voted, the system shall tally votes.

IF exactly one alive player has the strict highest tally, THEN the
system shall select that player for elimination.

IF two or more alive players share the strict highest tally, THEN the
system shall run exactly one revote among only those tied players.
During the revote, every alive player shall cast exactly one vote for
exactly one of the tied players, and shall not vote for themselves.

IF the revote produces a single strict highest tally among the tied
players, THEN the system shall select that player for elimination.

IF the revote is still a tie, THEN the system shall select one of the
still-tied players for elimination by a deterministic choice derived
from the session seed and the round number.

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
player eliminated and shall reveal that player's role to the table.
That public role reveal is permitted by the constitution carve-out
approved on 2026-12-18 and logged in the status file.

IF the eliminated player is not Mr. White, THEN the system shall run
the win check with no guess stage.

IF the eliminated player is Mr. White, THEN the system shall give that
player exactly one guess at the civilian word before the win check.

WHEN the guess is submitted, the system shall compare the trimmed
guess to the civilian word case-insensitively.

IF the guess matches, THEN the system shall set Mr. White as the
winning team and shall end the session.

IF the guess does not match, THEN the system shall run the win check
with Mr. White eliminated and no correct guess.

- Given an eliminated Civilian,
  When elimination resolves,
  Then that player's role is shown as Civilian and no guess stage
  runs.
- Given an eliminated Mr. White and a guess equal to the civilian
  word ignoring case and surrounding spaces,
  When the guess is submitted,
  Then the system sets Mr. White as the winning team and ends the
  session.
- Given an eliminated Mr. White and a wrong guess,
  When the guess is submitted,
  Then Mr. White does not win by guess, and the win check runs.

### `REQ-GAM-007`. Win conditions

The winning teams are Civilians, Undercovers, and Mr. White.

IF every Undercover and every Mr. White is eliminated, and no
Mr. White has won by guess, THEN the system shall set Civilians as the
winning team.

IF at least one Undercover is alive, and the number of alive
Undercovers is greater than or equal to the number of alive Civilians,
THEN the system shall set Undercovers as the winning team. Alive
Mr. White players do not count as Civilians or Undercovers for this
comparison.

IF an eliminated Mr. White submits a correct guess, THEN the system
shall set Mr. White as the winning team, as
[`REQ-GAM-006`](#req-gam-006-elimination-and-mr-white-guess) defines.

IF exactly two players are alive and one of them is Mr. White, and the
other is not Mr. White, THEN the system shall set Mr. White as the
winning team.

The system shall evaluate win conditions after every elimination and
after every Mr. White guess. WHEN more than one condition could apply
in the same check, the system shall prefer a Mr. White correct-guess
win, then a Mr. White two-player win, then an Undercover win, then a
Civilian win.

- Given all Undercovers and Mr. Whites are eliminated after a wrong
  Mr. White guess,
  When the win check runs,
  Then the system sets Civilians as the winning team.
- Given 2 alive Undercovers and 2 alive Civilians,
  When the win check runs,
  Then the system sets Undercovers as the winning team.
- Given alive players Mr. White and one Civilian only,
  When the win check runs,
  Then the system sets Mr. White as the winning team.
- Given a correct Mr. White guess in the same check where Undercovers
  would also meet their count rule,
  When the win check runs,
  Then the system sets Mr. White as the winning team.

### `REQ-WDL-001`. Bundled curated word list

The system shall ship a curated word list of at least 40 word pairs
inside the app bundle. Each pair shall have one civilian word and one
undercover word. Both words shall be non-empty English terms and shall
differ from each other. The word list shall need no network access.

- Given a device with no network,
  When a session chooses a word pair,
  Then the pair comes from the bundled list and the choice succeeds.
- Given the bundled list,
  When it is loaded,
  Then it contains at least 40 pairs, and every pair has two different
  non-empty words.

### `REQ-WDL-002`. Deterministic pair selection without immediate repeat

WHEN the engine chooses a word pair, the choice shall be a pure
function of the seed, the word list, and an optional excluded pair
identity from the previous session on the same device.

IF the excluded pair is present and the list has at least one other
pair, THEN the chosen pair shall not be the excluded pair.

IF the excluded pair is absent, or the list has only that pair, THEN
the chosen pair shall be the deterministic selection for the seed.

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

- Given the Setup screen,
  When the device holder enters a valid setup and starts,
  Then a session begins and the first hand-off screen is shown.
- Given duplicate names on the Setup screen,
  When the device holder tries to start,
  Then the screen shows a validation error and no session begins.

### `REQ-UI-002`. Hand-off screens

WHEN the device must pass from one player to another for a private
step, the system shall show a Hand-off screen that names the next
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
system shall show that player only their own secret: the civilian word
for a Civilian, the undercover word for an Undercover, or an explicit
no-word state for Mr. White. The screen shall not name the role as
"Undercover" or "Civilian" in a way that tells an Undercover that their
word differs. Mr. White's reveal shall state that they have no word.

WHEN the player dismisses the reveal, the system shall return to a
Hand-off screen for the next player, or to the clue round when every
player has revealed.

- Given device holder Bea is a Civilian with word "Apple",
  When Bea confirms hand-off and opens reveal,
  Then the screen shows "Apple" and does not show any other player's
  word.
- Given device holder Cal is Mr. White,
  When Cal opens reveal,
  Then the screen shows that Cal has no word and does not show the
  civilian word.
- Given the last player dismisses reveal,
  When the flow continues,
  Then the clue-round screen is shown and no reveal stays visible.

### `REQ-UI-004`. Clue-round speaking-order screen

The system shall provide a Clue-round screen that lists the speaking
order of alive players for the current round and highlights whose turn
it is to give a spoken clue. Clues are spoken at the table. The screen
shall not require typed clue text. The screen shall show no word and
no role.

WHEN the device holder advances after a player's turn, the system
shall move to the next player in speaking order, or to the voting
stage when every alive player has taken a turn.

- Given alive players in speaking order Ada, Bea, Cal,
  When the clue round starts,
  Then the screen shows that order and marks Ada as the current
  speaker.
- Given the last alive player has advanced,
  When the clue round completes,
  Then the Voting screen is shown.

### `REQ-UI-005`. Voting and Revote screens

The system shall provide Voting and Revote screens. Each alive player
shall cast their vote through a private flow: a Hand-off screen, then
a vote screen that lists only legal vote targets for that player, then
a return to hand-off or to the tally. The vote screen shall show no
word and no role.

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
that names the eliminated player and that player's role.

IF the eliminated player is Mr. White, THEN the system shall show a
Mr. White Guess screen where only that player enters a guess. The
guess screen shall be reached through a Hand-off screen and shall not
show the civilian word.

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
and Session Summary screen that names the winning team, lists each
player with their role, lists the civilian word and the undercover
word, and offers a path to the scoreboard and a path to start a new
setup. The screen shall not start another round of the ended session.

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
by target unless this PRD says so. Persistent scores are on-device per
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

WHEN a session ends with a winning team, the system shall add points
to the on-device scoreboard for each player on the winning team. Each
such player shall receive 1 point under their trimmed name. The
scoreboard shall persist on that device across sessions and app
restarts. Scores shall not sync across devices or across browser
profiles.

IF a player name has no row yet, THEN the system shall create a row
at 0 and then apply the points.

- Given Ada and Bea are Civilians and Civilians win,
  When the session ends,
  Then Ada's score and Bea's score each increase by 1 on that device,
  and other players on the losing teams gain 0 for that session.
- Given a scoreboard with Ada at 3,
  When the app restarts on the same device and the scoreboard is read,
  Then Ada's score is 3.

### `REQ-SCR-002`. View and reset scoreboard

The system shall provide a Scoreboard screen that lists each stored
player name and score, reachable from the play entry and from the
session summary. The screen shall offer a reset action. The scoreboard
is an in-app screen on all targets and is not a separate SEO marketing
route in this feature.

WHEN the device holder confirms reset, the system shall clear every
stored score on that device.

- Given Ada at 2 and Bea at 1,
  When the Scoreboard screen opens,
  Then it lists Ada with 2 and Bea with 1.
- Given a non-empty scoreboard,
  When the device holder confirms reset,
  Then the scoreboard has no player rows.

### `REQ-SEO-001`. Play-entry landing route

The system shall export `/` as the play-entry landing route. The route
shall present the brand name "Mr. White", a short description of the
pass-and-play game, a control that starts setup, and navigation to
`/rules` and to the scoreboard. The route's visible content shall be
present in the exported HTML before any script runs.

- Given the served web export and a browser with JavaScript turned
  off,
  When `/` is opened,
  Then the document holds the text "Mr. White", a short description of
  the pass-and-play game, a path to start setup, a path to `/rules`,
  and a path to the scoreboard.
- Given the web app with JavaScript on,
  When the device holder chooses to play from `/`,
  Then the Setup screen is shown.

### `REQ-SEO-002`. Rules route

The system shall export `/rules` as a how-to-play route. The page shall
explain setup, roles, hand-off and reveal, clue rounds, voting,
elimination, the Mr. White guess, and the win conditions in English.
The content shall be present in the exported HTML before any script
runs.

- Given the served web export and a browser with JavaScript turned
  off,
  When `/rules` is opened,
  Then the document holds how-to-play content that names Civilian,
  Undercover, and Mr. White.
- Given `/rules`,
  When its SEO tags are read,
  Then the title and meta description are specific to the rules page
  and differ from the home page title and description.

### `REQ-SEO-003`. Indexable SEO routes in the site pipeline

The system shall register `/` and `/rules` in the repository route
list used by the web export and the sitemap scripts. Each of those
routes shall carry a unique title, a meta description, a canonical URL
on the domain in the tech stack, Open Graph tags `og:title`,
`og:description`, `og:type`, and `og:url`, and one JSON-LD block of
schema.org structured data, as
[`REQ-HRN-018`](#req-hrn-018-indexable-website) requires.

IF either route is missing from the sitemap or lacks a required tag,
THEN the SEO check shall fail and name the route.

- Given the web export,
  When `sitemap.xml` is read,
  Then it lists the canonical URLs for `/` and for `/rules`.
- Given the served export and JavaScript turned off,
  When the SEO tests open `/` and `/rules`,
  Then each page exposes its title, meta description, canonical URL,
  Open Graph tags, and a JSON-LD block.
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
  `REQ-HRN-001` and `REQ-HRN-018` text in this PRD.

## Owner-only steps

The agent MUST list these in the Summary section of each pull request
of this feature and NEVER work around them. The agent cannot perform
them.

1. Approve the PRD, the spec, and the plan. Each approval is the
   owner's exact words, logged in the status file. The owner approved
   this PRD on 2026-12-18. The owner approved the constitution
   carve-out on 2026-12-18.
2. Approve any new direct dependency named at Plan time before it is
   installed, including on-device persistence if a package is required.
3. Squash-only merge of each pull request of this feature.
4. Review and merge every pull request.

## Decisions

These are proposed defaults for Full v1. The PRD approval accepts or
replaces them. Answers to open questions are logged in the status file
under Inputs.

| Topic               | Decision                                                                                                                                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supersedes          | This PRD supersedes `SDD/prd/001-harness-and-ci/prd.md`. Kept `REQ-HRN-002`–`017` and `REQ-HRN-019` are re-listed in the Spec at Deliver.                                                                             |
| Player count        | 3 through 10 inclusive.                                                                                                                                                                                               |
| Name rules          | Trimmed, non-empty, max 20 characters, unique case-insensitively.                                                                                                                                                     |
| Role distribution   | Sum equals player count; Civilians >= 1; Mr. White in {0,1}; Undercovers >= 0; Undercovers + Mr. White >= 1; Civilians > Undercovers + Mr. White.                                                                     |
| Speaking order      | Each clue round reshuffles alive players from seed and round number.                                                                                                                                                  |
| Clues               | Spoken at the table. No typed clue requirement in v1.                                                                                                                                                                 |
| Voting              | Private per player through hand-off. No self-votes on vote or revote. One revote on ties, then seeded deterministic tie-break.                                                                                        |
| Undercover reveal   | Show the undercover word only; do not label the role "Undercover". Mr. White is told they have no word.                                                                                                               |
| Mr. White guess     | One trimmed case-insensitive attempt at the civilian word when Mr. White is eliminated.                                                                                                                               |
| Win priority        | Correct guess, then Mr. White two-alive win, then Undercovers, then Civilians.                                                                                                                                        |
| Scoring             | +1 to each player on the winning team, keyed by trimmed name, local to the device.                                                                                                                                    |
| Scoreboard          | In-app screen on all targets; not a separate SEO marketing route in v1.                                                                                                                                               |
| Word list           | Bundled, curated, English, at least 40 pairs, offline.                                                                                                                                                                |
| SEO routes          | `/` play entry, `/rules` how to play.                                                                                                                                                                                 |
| Targets             | One codebase; same session rules on web, Android, and iOS.                                                                                                                                                            |
| Persistence package | Named at Plan time; not installed in this docs gate.                                                                                                                                                                  |
| Constitution        | Carve-out approved on 2026-12-18: public role on vote-out; all roles and both words on the end-of-session summary. Secrets stay hidden on hand-off, private reveal (except the holder's own), clue, and vote screens. |

## Open questions

Each has a recommendation. The owner decides. Answers are logged in
the status file under Inputs.

1. **Constitution carve-out for public role and end-of-session
   summary.** Closed on 2026-12-18. The owner approved the carve-out;
   the exact words are logged in the status file under Inputs. The
   constitution was amended to match.
2. **On-device persistence package.** Full v1 needs durable scores on
   web, Android, and iOS. Deferred to Gate 5 Plan. Recommendation: at
   Plan time, propose the exact Expo-supported package and version
   (likely `@react-native-async-storage/async-storage` at the version
   Expo 58 pins), and do not install it until the owner approves that
   pin in the tech stack.
