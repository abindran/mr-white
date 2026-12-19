import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";



import type { ReactElement } from "react";
import { Pressable, Text } from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import type { SessionAction } from "../src/engine/session.ts";
import type { SessionState } from "../src/engine/types.ts";
import {
  SessionProvider,
  useSession,
} from "../src/session/SessionProvider.tsx";


function testIdText(testId: string): string {
  const node = screen.getByTestId(testId) as {
    props: { children?: unknown };
  };
  const value = node.props.children;
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number") {
    return value.toString();
  }
  if (Array.isArray(value)) {
    return value
      .map((part) => {
        if (typeof part === "string") {
          return part;
        }
        if (typeof part === "number") {
          return part.toString();
        }
        return "";
      })
      .join("");
  }
  return "";
}

const mockReduceSession = jest.fn(
  (state: SessionState, ..._args: [SessionAction]): SessionState => {
  void _args;
  return state;
},
);
const mockWriteLastPair = jest.fn();
const mockWriteScoreboard = jest.fn();

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual<typeof import("@react-native-async-storage/async-storage")>("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-crypto", () => ({
  getRandomValues: (values: Uint32Array): Uint32Array => {
    values[0] = 99;
    return values;
  },
}));

jest.mock("../src/engine/index.ts", () => {
  const actual = jest.requireActual<typeof import("../src/engine/index.ts")>(
    "../src/engine/index.ts"
  );
  return {
    ...actual,
    reduceSession: (
      state: SessionState,
      action: SessionAction,
    ): SessionState => mockReduceSession(state, action),
  };
});

jest.mock("../src/persistence/last-pair.ts", () => {
  const actual = jest.requireActual<typeof import("../src/persistence/last-pair.ts")>(
    "../src/persistence/last-pair.ts"
  );
  return {
    ...actual,
    writeLastPair: (
      ...args: Parameters<typeof actual.writeLastPair>
    ): ReturnType<typeof actual.writeLastPair> =>
      mockWriteLastPair(...args) as ReturnType<typeof actual.writeLastPair>,
  };
});

jest.mock("../src/persistence/scoreboard.ts", () => {
  const actual = jest.requireActual<typeof import("../src/persistence/scoreboard.ts")>(
    "../src/persistence/scoreboard.ts"
  );
  return {
    ...actual,
    writeScoreboard: (
      ...args: Parameters<typeof actual.writeScoreboard>
    ): ReturnType<typeof actual.writeScoreboard> =>
      mockWriteScoreboard(...args) as ReturnType<
        typeof actual.writeScoreboard
      >,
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

async function resetTestState(): Promise<void> {
  await AsyncStorage.clear();
  const actualEngine = jest.requireActual<typeof import("../src/engine/index.ts")>(
    "../src/engine/index.ts"
  );
  const actualLast = jest.requireActual<typeof import("../src/persistence/last-pair.ts")>(
    "../src/persistence/last-pair.ts"
  );
  const actualScores = jest.requireActual<typeof import("../src/persistence/scoreboard.ts")>(
    "../src/persistence/scoreboard.ts"
  );
  mockReduceSession.mockReset();
  mockReduceSession.mockImplementation(actualEngine.reduceSession);
  mockWriteLastPair.mockReset();
  mockWriteLastPair.mockImplementation(actualLast.writeLastPair);
  mockWriteScoreboard.mockReset();
  mockWriteScoreboard.mockImplementation(actualScores.writeScoreboard);
  jest.spyOn(console, "error").mockImplementation(() => {
    return;
  });
}

test("[REQ-SCR-001] SessionProvider surfaces scoreboard write failure", async () => {
  await resetTestState();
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
  await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  void fireEvent.press(screen.getByTestId("start"));
  await waitFor(() => {
    expect(testIdText("stage")).toBe("HandOffReveal");
  });
  void fireEvent.press(screen.getByTestId("to-summary"));
  await waitFor(() => {
    expect(testIdText("persist")).toBe(
      "score-write-failed",
    );
  });
});

test("[REQ-SCR-001] SessionProvider queues last-pair retry after write failure", async () => {
  await resetTestState();
  mockWriteScoreboard.mockReturnValue(
    new Promise(() => {
      return;
    }),
  );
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
  await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  void fireEvent.press(screen.getByTestId("start"));
  await waitFor(() => {
    expect(testIdText("stage")).toBe("HandOffReveal");
  });
  void fireEvent.press(screen.getByTestId("to-summary"));
  await waitFor(() => {
    expect(testIdText("persist")).toBe("pair-write-failed");
  });
  mockReduceSession.mockImplementation(
    (
      jest.requireActual<typeof import("../src/engine/index.ts")>(
        "../src/engine/index.ts"
      )
    ).reduceSession,
  );
  void fireEvent.press(screen.getByTestId("start"));
  await waitFor(() => {
    expect(mockWriteLastPair.mock.calls.length).toBeGreaterThanOrEqual(2);
  });
});
