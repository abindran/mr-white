# Constitution

- Output is deterministic. The same inputs produce the same bytes.
- Lint is strict. Zero warnings.
- Every lint, type, format, and documentation check runs at its
  strictest setting. A warning is an error.
- One React Native codebase serves the website, the Android app, and
  the iOS app. A behavior MUST NOT exist on one target only unless its
  PRD says so.
- Game rules are pure TypeScript functions of their inputs. Randomness
  is an input. The same seed produces the same shuffle, the same role
  assignment, and the same word pair choice.
- A secret stays hidden during active play. The UI MUST NOT show a
  player's word or role to anyone but that player on hand-off screens,
  private reveals (except that player's own secret), clue rounds, or
  voting screens. A device hand-off MUST pass through a screen that
  shows no secret. The UI MAY reveal an eliminated player's role to the
  table on vote-out. Once a session has ended, the UI MAY show every
  player's role and both words of the word pair on the session summary.
