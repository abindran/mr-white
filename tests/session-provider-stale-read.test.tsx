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

const boardReads = {
  count: 0,
  resolveSecond:
    null as null | ((value: { version: 1; scores: Record<string, number> }) => void),
};

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual<typeof import("@react-native-async-storage/async-storage")>("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-crypto", () => ({
  getRandomValues: (values: Uint32Array): Uint32Array => {
    values[0] = 17;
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
    readScoreboard: async (): Promise<{
      version: 1;
      scores: Record<string, number>;
    }> => {
      boardReads.count += 1;
      if (boardReads.count < 2) {
        return { version: 1, scores: { Ada: 1 } };
      }
      return new Promise((resolve) => {
        boardReads.resolveSecond = resolve;
      });
    },
    writeScoreboard: async (document: {
      version: 1;
      scores: Record<string, number>;
    }): Promise<{
      ok: false;
      document: { version: 1; scores: Record<string, number> };
      error: string;
    }> =>
      new Promise(() => {
        void document;
      }),
  };
});

function Probe(): ReactElement {
  const session = useSession();
  return (
    <>
      <Text testID="view">{session.view}</Text>
      <Text testID="ready">{String(session.scoreboardReady)}</Text>
      <Text testID="stage">{session.session?.stage ?? "none"}</Text>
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
  boardReads.count = 0;
  boardReads.resolveSecond = null;
  const actualEngine = jest.requireActual<typeof import("../src/engine/index.ts")>(
    "../src/engine/index.ts"
  );
  mockReduceSession.mockReset();
  mockReduceSession.mockImplementation(actualEngine.reduceSession);
}

test("[REQ-SCR-001] goScoreboard ignores stale disk while write is pending", async () => {
  await resetTestState();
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
    expect(testIdText("ready")).toBe("true");
    expect(testIdText("score-Ada")).toBe(
      "Ada:1",
    );
  });
  void fireEvent.press(screen.getByTestId("go-scoreboard"));
  await waitFor(() => {
    expect(boardReads.resolveSecond).not.toBeNull();
  });
  void fireEvent.press(screen.getByTestId("start"));
  await waitFor(() => {
    expect(testIdText("stage")).toBe("HandOffReveal");
  });
  void fireEvent.press(screen.getByTestId("to-summary"));
  await waitFor(() => {
    expect(testIdText("stage")).toBe("Summary");
    expect(testIdText("score-Ada")).toBe(
      "Ada:2",
    );
  });
  boardReads.resolveSecond?.({ version: 1, scores: { Ada: 1 } });
  await waitFor(() => {
    expect(testIdText("view")).toBe("scoreboard");
    expect(testIdText("score-Ada")).toBe(
      "Ada:2",
    );
  });
});
