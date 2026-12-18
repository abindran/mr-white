# Glossary

Domain terms for Mr. White. A term here has one meaning in every PRD,
spec, plan, and test. Game rules that use a term live in the specs,
not here.

## People and roles

| Term              | Meaning                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------- |
| Player            | A person sitting at the table who takes part in a session. The app knows a player by a name entered at setup.   |
| Role              | The part a player has for a session: Civilian, Undercover, or Mr. White. A role is secret.                      |
| Civilian          | A role. The player receives the civilian word.                                                                  |
| Undercover        | A role. The player receives the undercover word. The player is not told that it differs from the civilian word. |
| Mr. White         | A role, and the game's title character. The player receives no word and bluffs from the clues of others.        |
| Alive player      | A player who has not been eliminated in the current session.                                                    |
| Eliminated player | A player voted out in an earlier round.                                                                         |
| Device holder     | The player who currently holds the one shared device.                                                           |

## Words

| Term            | Meaning                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------- |
| Word            | One secret term shown to a player: the civilian word or the undercover word.                                  |
| Word pair       | Two similar but different words: one civilian word and one undercover word. The pair is chosen for a session. |
| Civilian word   | The word of a word pair that every Civilian receives. It is the word Mr. White guesses.                       |
| Undercover word | The word of a word pair that every Undercover receives.                                                       |
| Word list       | The bundled collection of word pairs the app draws from.                                                      |

## Session flow

| Term              | Meaning                                                                                                                |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Pass-and-play     | One device, passed from player to player around a table. There is no network play.                                     |
| Session           | One game, from setup until a team wins. A session has several rounds.                                                  |
| Setup             | The step before a session: enter player names, set the player count, and set how many of each role.                    |
| Role distribution | The number of Civilians, Undercovers, and Mr. Whites in a session.                                                     |
| Reveal            | The private moment when the device holder looks at their own word, or sees that they have none.                        |
| Hand-off screen   | A screen between two players that shows no secret. It tells the device holder to pass the device to the next player.   |
| Round             | One cycle of a clue round, then a vote, then an elimination.                                                           |
| Clue round        | The part of a round where each alive player, in turn, gives one clue about their word.                                 |
| Clue              | One short hint about a word. A clue MUST NOT be the word.                                                              |
| Speaking order    | The order in which alive players give clues in a clue round.                                                           |
| Vote              | The part of a round where every alive player names the player they suspect.                                            |
| Tie               | A vote in which two or more players have the highest number of votes.                                                  |
| Revote            | A repeat of the vote among the tied players after a tie.                                                               |
| Elimination       | The removal of the player with the most votes from the session.                                                        |
| Guess             | The one attempt an eliminated Mr. White gets to name the civilian word.                                                |
| Correct guess     | A guess that matches the civilian word. Mr. White wins.                                                                |
| Win condition     | The state of a session that ends it and names the winning team.                                                        |
| Winning team      | The side that meets a win condition. The specs define the sides.                                                       |
| Score             | The points a player earns for a session result. A score is kept across sessions on the same device, as a spec defines. |
| Scoreboard        | The list of players with their scores.                                                                                 |

## Project

| Term      | Meaning                                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------ |
| Owner     | The human who decides, approves, and merges.                                                                             |
| Target    | One of the three platforms the app ships on: web, Android, iOS.                                                          |
| Harness   | Feature `001`: the toolchain, lint, tests, traceability check, CI, and deploy hook named in [tech stack](tech-stack.md). |
| Shell app | A minimal app with no game content, built by the harness to prove all three targets build and run.                       |
| Route     | One URL path of the website, such as `/`. Each route is exported as its own HTML file.                                   |
| SEO       | Search engine optimization: the HTML, tags, sitemap, and structured data that let search engines index the website.      |
