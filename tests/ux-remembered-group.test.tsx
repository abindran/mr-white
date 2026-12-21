import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { REMEMBERED_GROUP_KEY } from "../src/persistence/keys.ts";
import {
  readRememberedGroup,
  writeRememberedGroup,
} from "../src/persistence/remembered-group.ts";
import { ScoreboardScreen } from "../src/screens/ScoreboardScreen.tsx";
import { SetupScreen } from "../src/screens/SetupScreen.tsx";
import { SummaryScreen } from "../src/screens/SummaryScreen.tsx";
import type { SessionState } from "../src/engine/types.ts";

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual<
    typeof import("@react-native-async-storage/async-storage")
  >("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

const setupBox: {
  rememberedGroup: {
    names: string[];
    civilians: number;
    undercovers: number;
    mrWhites: number;
  } | null;
  skipRememberedPrefill: boolean;
} = {
  rememberedGroup: null,
  skipRememberedPrefill: false,
};

const mockContinueAfterSummary = jest.fn();

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: jest.fn((): Promise<void> => Promise.resolve()),
    validationError: null,
    validationCode: null,
    goLanding: jest.fn(),
    rememberedGroup: setupBox.rememberedGroup,
    skipRememberedPrefill: setupBox.skipRememberedPrefill,
    session: {
      seed: 1,
      stage: "Summary",
      players: [
        { name: "Ada", role: "Civilian", word: "Sun", alive: true },
        { name: "Bea", role: "Undercover", word: "Moon", alive: true },
        { name: "Cal", role: "Civilian", word: "Sun", alive: true },
        { name: "Deb", role: "Civilian", word: "Sun", alive: true },
      ],
      playerOrder: ["Ada", "Bea", "Cal", "Deb"],
      wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
      round: 1,
      speakingOrder: [],
      speakerIndex: 0,
      revealIndex: 0,
      voteOrder: [],
      voterIndex: 0,
      votes: {},
      revoteTargets: [],
      eliminatedName: null,
      eliminatedRole: null,
      winningTeam: "Civilians",
      mrWhiteCorrectGuess: false,
    } satisfies SessionState,
    continueAfterSummary: mockContinueAfterSummary,
    playAgainWithSamePlayers: jest.fn(),
    goScoreboard: jest.fn(),
    scoreRows: [],
    confirmResetScoreboard: jest.fn((): Promise<boolean> =>
      Promise.resolve(true),
    ),
    persistenceError: null,
  }),
}));

test("[REQ-UX-013] remembered group round-trips without a seed", async () => {
  await AsyncStorage.clear();
  await writeRememberedGroup({
    names: ["Ada", "Bea", "Cal", "Deb"],
    civilians: 3,
    undercovers: 1,
    mrWhites: 0,
  });
  const stored = await AsyncStorage.getItem(REMEMBERED_GROUP_KEY);
  expect(stored).not.toBeNull();
  expect(stored).not.toContain("seed");
  await expect(readRememberedGroup()).resolves.toEqual({
    names: ["Ada", "Bea", "Cal", "Deb"],
    civilians: 3,
    undercovers: 1,
    mrWhites: 0,
  });
  await AsyncStorage.setItem(REMEMBERED_GROUP_KEY, "{bad");
  await expect(readRememberedGroup()).resolves.toBeNull();
  await AsyncStorage.removeItem(REMEMBERED_GROUP_KEY);
  await expect(readRememberedGroup()).resolves.toBeNull();
  await AsyncStorage.setItem(
    REMEMBERED_GROUP_KEY,
    JSON.stringify({
      version: 1,
      names: ["Ada"],
      civilians: 1,
      undercovers: 0,
      mrWhites: 0,
    }),
  );
  await expect(readRememberedGroup()).resolves.toBeNull();
  await AsyncStorage.setItem(
    REMEMBERED_GROUP_KEY,
    JSON.stringify({
      version: 1,
      names: ["Ada", "Bea", "Cal"],
      civilians: 0,
      undercovers: 99,
      mrWhites: -5,
    }),
  );
  await expect(readRememberedGroup()).resolves.toBeNull();
  await AsyncStorage.setItem(
    REMEMBERED_GROUP_KEY,
    JSON.stringify({
      version: 1,
      names: ["Ada", "ada", "Cal"],
      civilians: 2,
      undercovers: 1,
      mrWhites: 0,
    }),
  );
  await expect(readRememberedGroup()).resolves.toBeNull();
});

test("[REQ-UX-013] Setup prefills remembered group and New setup skips it", async () => {
  setupBox.rememberedGroup = {
    names: ["Eve", "Fay", "Gus"],
    civilians: 2,
    undercovers: 1,
    mrWhites: 0,
  };
  setupBox.skipRememberedPrefill = false;
  const view = await render(<SetupScreen />);
  expect(screen.getByDisplayValue("Eve")).toBeTruthy();
  await view.unmount();
  setupBox.skipRememberedPrefill = true;
  await render(<SetupScreen />);
  expect(screen.getByDisplayValue("Ada")).toBeTruthy();
});

test("[REQ-UX-013] Setup keeps edits when remembered group hydrates late", async () => {
  setupBox.rememberedGroup = null;
  setupBox.skipRememberedPrefill = false;
  const view = await render(<SetupScreen />);
  await Promise.resolve(
    fireEvent.changeText(screen.getByLabelText("Player name 1"), "Zoe"),
  );
  setupBox.rememberedGroup = {
    names: ["Eve", "Fay", "Gus"],
    civilians: 2,
    undercovers: 1,
    mrWhites: 0,
  };
  await view.rerender(<SetupScreen />);
  expect(screen.getByDisplayValue("Zoe")).toBeTruthy();
});

test("[REQ-UX-013] Setup restores fresh defaults when remembered group clears", async () => {
  setupBox.rememberedGroup = {
    names: ["Eve", "Fay", "Gus"],
    civilians: 2,
    undercovers: 1,
    mrWhites: 0,
  };
  setupBox.skipRememberedPrefill = false;
  const view = await render(<SetupScreen />);
  expect(screen.getByDisplayValue("Eve")).toBeTruthy();
  setupBox.rememberedGroup = null;
  await view.rerender(<SetupScreen />);
  expect(screen.getByDisplayValue("Ada")).toBeTruthy();
});

test("[REQ-UX-013] Summary exposes Play again and New setup", async () => {
  await render(<SummaryScreen />);
  expect(
    screen.getByRole("button", { name: "Play again with same players" }),
  ).toBeTruthy();
  expect(screen.getByRole("button", { name: "New setup" })).toBeTruthy();
  void fireEvent.press(
    screen.getByRole("button", { name: "Play again with same players" }),
  );
});

test("[REQ-UX-013] Scoreboard New setup skips remembered prefill", async () => {
  await render(<ScoreboardScreen />);
  void fireEvent.press(screen.getByRole("button", { name: "New setup" }));
  expect(mockContinueAfterSummary).toHaveBeenCalledWith(expect.anything());
});
