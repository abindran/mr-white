import { fireEvent, render, waitFor } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { Pressable, Text } from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import type { SessionAction } from "../src/engine/session.ts";
import type { SessionState } from "../src/engine/types.ts";
import {
  SessionProvider,
  useSession,
} from "../src/session/SessionProvider.tsx";

const mockReduceSession = jest.fn(
  (state: SessionState, _action: SessionAction): SessionState => state,
);
const mockWriteLastPair = jest.fn();
const mockWriteScoreboard = jest.fn();

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-crypto", () => ({
  getRandomValues: (values: Uint32Array): Uint32Array => {
    values[0] = 99;
    return values;
  },
}));

jest.mock("../src/engine/index.ts", () => {
  const actual = jest.requireActual(
    "../src/engine/index.ts",
  ) as typeof import("../src/engine/index.ts");
  return {
    ...actual,
    reduceSession: (
      state: SessionState,
      action: SessionAction,
    ): SessionState => mockReduceSession(state, action),
  };
});

jest.mock("../src/persistence/last-pair.ts", () => {
  const actual = jest.requireActual(
    "../src/persistence/last-pair.ts",
  ) as typeof import("../src/persistence/last-pair.ts");
  return {
    ...actual,
    writeLastPair: (
      ...args: Parameters<typeof actual.writeLastPair>
    ): ReturnType<typeof actual.writeLastPair> => mockWriteLastPair(...args),
  };
});

jest.mock("../src/persistence/scoreboard.ts", () => {
  const actual = jest.requireActual(
    "../src/persistence/scoreboard.ts",
  ) as typeof import("../src/persistence/scoreboard.ts");
  return {
    ...actual,
    writeScoreboard: (
      ...args: Parameters<typeof actual.writeScoreboard>
    ): ReturnType<typeof actual.writeScoreboard> =>
      mockWriteScoreboard(...args),
  };
});

function Probe(): ReactElement {
  const session = useSession();
  return (
    <>
      <Text testID="view">{session.view}</Text>
      <Text testID="stage">{session.session?.stage ?? "none"}</Text>
      <Text testID="persist">{session.persistenceError ?? "none"}</Text>
      <Pressable
        testID="start"
        onPress={() => {
          void session.startSetup({
            playerCount: 5,
            names: ["Ada", "Bea", "Cal", "Deb", "Eve"],
            civilians: 3,
            undercovers: 1,
            mrWhites: 1,
          });
        }}
      >
        <Text>start</Text>
      </Pressable>
      <Pressable
        testID="to-summary"
        onPress={() => {
          session.dispatch({ type: "confirmHandOff" });
        }}
      >
        <Text>to summary</Text>
      </Pressable>
    </>
  );
}

beforeEach(async () => {
  await AsyncStorage.clear();
  const actualEngine = jest.requireActual(
    "../src/engine/index.ts",
  ) as typeof import("../src/engine/index.ts");
  const actualLast = jest.requireActual(
    "../src/persistence/last-pair.ts",
  ) as typeof import("../src/persistence/last-pair.ts");
  const actualScores = jest.requireActual(
    "../src/persistence/scoreboard.ts",
  ) as typeof import("../src/persistence/scoreboard.ts");
  mockReduceSession.mockReset();
  mockReduceSession.mockImplementation(actualEngine.reduceSession);
  mockWriteLastPair.mockReset();
  mockWriteLastPair.mockImplementation(actualLast.writeLastPair);
  mockWriteScoreboard.mockReset();
  mockWriteScoreboard.mockImplementation(actualScores.writeScoreboard);
  jest.spyOn(console, "error").mockImplementation(() => undefined);
});

test("[REQ-SCR-001] SessionProvider surfaces scoreboard write failure", async () => {
  mockWriteScoreboard.mockResolvedValue({
    ok: false,
    document: { version: 1, scores: {} },
    error: "score-write-failed",
  });
  mockWriteLastPair.mockResolvedValue({
    ok: true,
    pair: { civilianWord: "Sun", undercoverWord: "Moon" },
  });
  mockReduceSession.mockImplementation((state) => ({
    ...state,
    stage: "Summary",
    winningTeam: "Civilians",
    mrWhiteCorrectGuess: false,
  }));
  const view = await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  fireEvent.press(view.getByTestId("start"));
  await waitFor(() => {
    expect(view.getByTestId("stage").props.children).toBe("HandOffReveal");
  });
  fireEvent.press(view.getByTestId("to-summary"));
  await waitFor(() => {
    expect(view.getByTestId("persist").props.children).toBe(
      "score-write-failed",
    );
  });
  view.unmount();
});

test("[REQ-SCR-001] SessionProvider queues last-pair retry after write failure", async () => {
  mockWriteScoreboard.mockReturnValue(new Promise(() => undefined));
  mockWriteLastPair
    .mockResolvedValueOnce({
      ok: false,
      pair: { civilianWord: "Sun", undercoverWord: "Moon" },
      error: "pair-write-failed",
    })
    .mockResolvedValue({
      ok: true,
      pair: { civilianWord: "Sun", undercoverWord: "Moon" },
    });
  mockReduceSession.mockImplementation((state) => ({
    ...state,
    stage: "Summary",
    winningTeam: "Civilians",
    mrWhiteCorrectGuess: false,
    wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
  }));
  const view = await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  fireEvent.press(view.getByTestId("start"));
  await waitFor(() => {
    expect(view.getByTestId("stage").props.children).toBe("HandOffReveal");
  });
  fireEvent.press(view.getByTestId("to-summary"));
  await waitFor(() => {
    expect(view.getByTestId("persist").props.children).toBe("pair-write-failed");
  });
  mockReduceSession.mockImplementation(
    (
      jest.requireActual(
        "../src/engine/index.ts",
      ) as typeof import("../src/engine/index.ts")
    ).reduceSession,
  );
  fireEvent.press(view.getByTestId("start"));
  await waitFor(() => {
    expect(mockWriteLastPair.mock.calls.length).toBeGreaterThanOrEqual(2);
  });
  view.unmount();
});
