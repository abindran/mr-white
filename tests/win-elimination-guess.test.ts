import * as fc from "fast-check";

import {
  evaluateWin,
  guessMatchesCivilian,
  markEliminated,
  roleDisplayLabel,
} from "../src/engine/index.ts";
import type { PlayerState } from "../src/engine/types.ts";

function players(
  entries: {
    name: string;
    role: PlayerState["role"];
    alive?: boolean;
  }[],
): PlayerState[] {
  return entries.map((entry) => ({
    name: entry.name,
    role: entry.role,
    word:
      entry.role === "Civilian"
        ? "Sun"
        : entry.role === "Undercover"
          ? "Moon"
          : null,
    alive: entry.alive ?? true,
  }));
}

test("[REQ-GAM-006] markEliminated sets alive false and returns role", () => {
  const result = markEliminated(
    players([
      { name: "Ada", role: "Civilian" },
      { name: "Bea", role: "Undercover" },
    ]),
    "Bea",
  );
  expect(result.role).toBe("Undercover");
  expect(result.players.find((p) => p.name === "Bea")?.alive).toBe(false);
});

test("[REQ-GAM-006] markEliminated rejects unknown player", () => {
  expect(() =>
    markEliminated(players([{ name: "Ada", role: "Civilian" }]), "Zed"),
  ).toThrow(/unknown player/u);
});

test("[REQ-GAM-006] roleDisplayLabel maps MrWhite to Mr. White", () => {
  expect(roleDisplayLabel("MrWhite")).toBe("Mr. White");
  expect(roleDisplayLabel("Civilian")).toBe("Civilian");
  expect(roleDisplayLabel("Undercover")).toBe("Undercover");
});

test("[REQ-GAM-006] guessMatchesCivilian trims and lowercases with en locale", () => {
  expect(guessMatchesCivilian("  SUN ", "Sun")).toBe(true);
  expect(guessMatchesCivilian("moon", "Sun")).toBe(false);
});

test("[REQ-GAM-007] correct Mr White guess wins first", () => {
  expect(
    evaluateWin(
      players([
        { name: "Ada", role: "Civilian" },
        { name: "Bea", role: "MrWhite" },
      ]),
      true,
    ),
  ).toBe("MrWhite");
});

test("[REQ-GAM-007] two alive with Mr White wins for Mr White", () => {
  expect(
    evaluateWin(
      players([
        { name: "Ada", role: "Civilian" },
        { name: "Bea", role: "MrWhite" },
        { name: "Cal", role: "Undercover", alive: false },
      ]),
      false,
    ),
  ).toBe("MrWhite");
});

test("[REQ-GAM-007] undercovers win when count meets or beats civilians", () => {
  expect(
    evaluateWin(
      players([
        { name: "Ada", role: "Civilian" },
        { name: "Bea", role: "Undercover" },
        { name: "Cal", role: "Undercover" },
      ]),
      false,
    ),
  ).toBe("Undercovers");
});

test("[REQ-GAM-007] civilians win when no undercover or Mr White remains", () => {
  expect(
    evaluateWin(
      players([
        { name: "Ada", role: "Civilian" },
        { name: "Bea", role: "Civilian" },
        { name: "Cal", role: "Undercover", alive: false },
        { name: "Deb", role: "MrWhite", alive: false },
      ]),
      false,
    ),
  ).toBe("Civilians");
});

test("[REQ-GAM-007] no winner while opposition remains with civilian majority", () => {
  expect(
    evaluateWin(
      players([
        { name: "Ada", role: "Civilian" },
        { name: "Bea", role: "Civilian" },
        { name: "Cal", role: "Undercover" },
      ]),
      false,
    ),
  ).toBeNull();
});

test("[REQ-GAM-007] property win priority is exclusive", () => {
  expect(() => {
    fc.assert(
      fc.property(fc.boolean(), (correctGuess) => {
        const team = evaluateWin(
          players([
            { name: "Ada", role: "Civilian" },
            { name: "Bea", role: "MrWhite" },
          ]),
          correctGuess,
        );
        return team === "MrWhite";
      }),
      { numRuns: 10 },
    );
  }).not.toThrow();
});
