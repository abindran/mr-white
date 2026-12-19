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
const mockWriteScoreboard = jest.fn();
const mockReadScoreboard = jest.fn();

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual<typeof import("@react-native-async-storage/async-storage")>("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-crypto", () => ({
  getRandomValues: (values: Uint32Array): Uint32Array => {
    values[0] = 11;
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

jest.mock("../src/persistence/scoreboard.ts", () => {
  const actual = jest.requireActual<typeof import("../src/persistence/scoreboard.ts")>(
    "../src/persistence/scoreboard.ts"
  );
  return {
    ...actual,
    readScoreboard: (
      ...args: Parameters<typeof actual.readScoreboard>
    ): ReturnType<typeof actual.readScoreboard> =>
      mockReadScoreboard(...args) as ReturnType<typeof actual.readScoreboard>,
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
      {session.scoreRows.map((row) => (
        <Text key={row.name} testID={`score-${row.name}`}>
          {row.name}:{row.score}
        </Text>
      ))}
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
      <Pressable testID="go-scoreboard" onPress={session.goScoreboard}>
        <Text>scoreboard</Text>
      </Pressable>
    </>
  );
}

async function resetTestState(): Promise<void> {
  await AsyncStorage.clear();
  const actualEngine = jest.requireActual<typeof import("../src/engine/index.ts")>(
    "../src/engine/index.ts"
  );
  const actualScores = jest.requireActual<typeof import("../src/persistence/scoreboard.ts")>(
    "../src/persistence/scoreboard.ts"
  );
  mockReduceSession.mockReset();
  mockReduceSession.mockImplementation(actualEngine.reduceSession);
  mockReadScoreboard.mockReset();
  mockReadScoreboard.mockResolvedValue({
    version: 1,
    scores: { Ada: 3 },
  });
  mockWriteScoreboard.mockReset();
  mockWriteScoreboard.mockImplementation(actualScores.writeScoreboard);
  jest.spyOn(console, "error").mockImplementation(() => {
    return;
  });
}

test("[REQ-SCR-001] dirty in-memory scores survive scoreboard navigation", async () => {
  await resetTestState();
  mockWriteScoreboard.mockResolvedValue({
    ok: false,
    document: { version: 1, scores: { Ada: 4 } },
    error: "score-write-failed",
  });
  mockReduceSession.mockImplementation((state) => ({
    ...state,
    stage: "Summary",
    winningTeam: "Civilians",
    mrWhiteCorrectGuess: false,
    players: [
      { name: "Ada", role: "Civilian", word: "Sun", alive: true },
      { name: "Bea", role: "Undercover", word: "Moon", alive: true },
      { name: "Cal", role: "MrWhite", word: null, alive: true },
      { name: "Deb", role: "Civilian", word: "Sun", alive: true },
      { name: "Eve", role: "Civilian", word: "Sun", alive: true },
    ],
  }));
  await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  await waitFor(() => {
    expect(testIdText("score-Ada")).toBe(
      "Ada:3",
    );
  });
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
  void fireEvent.press(screen.getByTestId("go-scoreboard"));
  await waitFor(() => {
    expect(testIdText("view")).toBe("scoreboard");
    expect(testIdText("score-Ada")).toBe(
      "Ada:4",
    );
  });
});
