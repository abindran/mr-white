import AsyncStorage from "@react-native-async-storage/async-storage";

import { LAST_PAIR_KEY, SCOREBOARD_KEY } from "../src/persistence/keys.ts";
import {
  readLastPair,
  writeLastPair,
} from "../src/persistence/last-pair.ts";
import {
  EMPTY_SCOREBOARD,
  lastPairDocumentSchema,
  scoreboardDocumentSchema,
} from "../src/persistence/schema.ts";
import {
  awardPoints,
  listScoreRows,
  readScoreboard,
  resetScoreboard,
  writeScoreboard,
} from "../src/persistence/scoreboard.ts";
import { readRaw, writeRaw } from "../src/persistence/storage.ts";

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual<
    typeof import("@react-native-async-storage/async-storage")
  >("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

function setItemMock(): jest.Mock {
  return jest.mocked(AsyncStorage.setItem);
}

async function resetPersistenceMocks(): Promise<void> {
  await AsyncStorage.clear();
  setItemMock().mockImplementation(async (key: string, value: string) => {
    const storage = (
      AsyncStorage as unknown as {
        __INTERNAL_MOCK_STORAGE__: Record<string, string>;
      }
    ).__INTERNAL_MOCK_STORAGE__;
    storage[key] = value;
    await Promise.resolve();
  });
}

test("[REQ-SCR-001] scoreboard schema accepts version 1 scores map", () => {
  expect(
    scoreboardDocumentSchema.safeParse({
      version: 1,
      scores: { Ada: 2 },
    }).success,
  ).toBe(true);
  expect(
    scoreboardDocumentSchema.safeParse({
      version: 2,
      scores: {},
    }).success,
  ).toBe(false);
});

test("[REQ-SCR-001] readScoreboard falls back to empty on missing corrupt or invalid", async () => {
  await resetPersistenceMocks();
  await expect(readScoreboard()).resolves.toEqual(EMPTY_SCOREBOARD);
  await AsyncStorage.setItem(SCOREBOARD_KEY, "{not-json");
  await expect(readScoreboard()).resolves.toEqual(EMPTY_SCOREBOARD);
  await AsyncStorage.setItem(
    SCOREBOARD_KEY,
    JSON.stringify({ version: 1, scores: { Ada: -1 } }),
  );
  await expect(readScoreboard()).resolves.toEqual(EMPTY_SCOREBOARD);
});

test("[REQ-SCR-001] writeScoreboard persists and awardPoints increments winners", async () => {
  await resetPersistenceMocks();
  const awarded = awardPoints(
    EMPTY_SCOREBOARD,
    [
      { name: " Ada ", role: "Civilian" },
      { name: "Bea", role: "Undercover" },
      { name: "Cal", role: "MrWhite" },
    ],
    "Civilians",
  );
  expect(awarded.scores).toEqual({ Ada: 1 });
  const under = awardPoints(
    awarded,
    [{ name: "Bea", role: "Undercover" }],
    "Undercovers",
  );
  expect(under.scores.Bea).toBe(1);
  const mr = awardPoints(under, [{ name: "Cal", role: "MrWhite" }], "MrWhite");
  expect(mr.scores.Cal).toBe(1);
  const written = await writeScoreboard(mr);
  expect(written.ok).toBe(true);
  await expect(readScoreboard()).resolves.toEqual(mr);
});

test("[REQ-SCR-001] writeScoreboard failure keeps document and reports error", async () => {
  await resetPersistenceMocks();
  setItemMock().mockRejectedValueOnce(new Error("disk full"));
  const result = await writeScoreboard({
    version: 1,
    scores: { Ada: 3 },
  });
  expect(result.ok).toBe(false);
  expect(result.ok).toBe(false);
  expect(
    result.ok ? undefined : result.document.scores["Ada"],
  ).toBe(3);
  expect(result.ok ? undefined : result.error).toContain("disk full");
});

test("[REQ-SCR-001] writeScoreboard failure with non-Error uses fallback message", async () => {
  await resetPersistenceMocks();
  setItemMock().mockRejectedValueOnce("boom");
  const result = await writeScoreboard(EMPTY_SCOREBOARD);
  expect(result).toEqual(
    expect.objectContaining({ ok: false, error: "write failed" }),
  );
});

test("[REQ-SCR-002] resetScoreboard writes empty document", async () => {
  await resetPersistenceMocks();
  await writeScoreboard({ version: 1, scores: { Ada: 4 } });
  const result = await resetScoreboard();
  expect(result.ok).toBe(true);
  expect(result.document).toEqual(EMPTY_SCOREBOARD);
  await expect(readScoreboard()).resolves.toEqual(EMPTY_SCOREBOARD);
});

test("[REQ-SCR-002] resetScoreboard failure does not claim success", async () => {
  await resetPersistenceMocks();
  setItemMock().mockRejectedValueOnce(new Error("denied"));
  const result = await resetScoreboard();
  expect(result.ok).toBe(false);
});

test("[REQ-SCR-002] listScoreRows sorts by localeCompare en", () => {
  expect(
    listScoreRows({ version: 1, scores: { Cal: 1, Ada: 2, Bea: 3 } }),
  ).toEqual([
    { name: "Ada", score: 2 },
    { name: "Bea", score: 3 },
    { name: "Cal", score: 1 },
  ]);
});

test("[REQ-WDL-002] lastPair schema and read fallbacks", async () => {
  await resetPersistenceMocks();
  expect(
    lastPairDocumentSchema.safeParse({
      version: 1,
      lastPair: { civilianWord: "Sun", undercoverWord: "Moon" },
    }).success,
  ).toBe(true);
  await expect(readLastPair()).resolves.toBeNull();
  await AsyncStorage.setItem(LAST_PAIR_KEY, "{bad");
  await expect(readLastPair()).resolves.toBeNull();
  await AsyncStorage.setItem(
    LAST_PAIR_KEY,
    JSON.stringify({ version: 2, lastPair: { civilianWord: "A", undercoverWord: "B" } }),
  );
  await expect(readLastPair()).resolves.toBeNull();
  await AsyncStorage.setItem(
    LAST_PAIR_KEY,
    JSON.stringify({ version: 1, lastPair: null }),
  );
  await expect(readLastPair()).resolves.toBeNull();
  await AsyncStorage.setItem(
    LAST_PAIR_KEY,
    JSON.stringify({
      version: 1,
      lastPair: { civilianWord: "Sun", undercoverWord: "Sun" },
    }),
  );
  await expect(readLastPair()).resolves.toBeNull();
});

test("[REQ-WDL-002] writeLastPair persists and write failure keeps pair in result", async () => {
  await resetPersistenceMocks();
  const ok = await writeLastPair({
    civilianWord: " Sun ",
    undercoverWord: " Moon ",
  });
  expect(ok.ok).toBe(true);
  await expect(readLastPair()).resolves.toEqual({
    civilianWord: "Sun",
    undercoverWord: "Moon",
  });
  setItemMock().mockRejectedValueOnce(new Error("offline"));
  const failed = await writeLastPair({
    civilianWord: "Cat",
    undercoverWord: "Dog",
  });
  expect(failed).toEqual(
    expect.objectContaining({
      ok: false,
      pair: { civilianWord: "Cat", undercoverWord: "Dog" },
    }),
  );
});

test("[REQ-WDL-002] writeLastPair non-Error failure message", async () => {
  await resetPersistenceMocks();
  setItemMock().mockRejectedValueOnce(123);
  const failed = await writeLastPair({
    civilianWord: "A",
    undercoverWord: "B",
  });
  expect(failed).toEqual(
    expect.objectContaining({ ok: false, error: "write failed" }),
  );
});

test("[REQ-SCR-001] storage readRaw and writeRaw round-trip", async () => {
  await resetPersistenceMocks();
  await writeRaw("k", "v");
  await expect(readRaw("k")).resolves.toBe("v");
  await expect(readRaw("missing")).resolves.toBeNull();
});

test("[REQ-WDL-002] readLastPair treats absent lastPair field as null", async () => {
  await resetPersistenceMocks();
  await AsyncStorage.setItem(
    LAST_PAIR_KEY,
    JSON.stringify({ version: 1 }),
  );
  await expect(readLastPair()).resolves.toBeNull();
});
