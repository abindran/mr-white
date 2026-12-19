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


function stageText(): string {
  const node = screen.getByTestId("stage") as {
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

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual<typeof import("@react-native-async-storage/async-storage")>("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-crypto", () => ({
  getRandomValues: (values: Uint32Array): Uint32Array => {
    values[0] = 5;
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
      <Text testID="stage">{session.session?.stage ?? "none"}</Text>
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
      <Pressable
        testID="noop-dispatch"
        onPress={() => {
          session.dispatch({ type: "advanceClue" });
        }}
      >
        <Text>noop</Text>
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
  mockWriteScoreboard.mockReset();
  mockWriteScoreboard.mockImplementation(actualScores.writeScoreboard);
}

test("[REQ-SCR-001] SessionProvider awards Summary scores only once per key", async () => {
  await resetTestState();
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
    expect(stageText()).toBe("HandOffReveal");
  });
  void fireEvent.press(screen.getByTestId("to-summary"));
  await waitFor(() => {
    expect(stageText()).toBe("Summary");
  });
  await waitFor(() => {
    expect(mockWriteScoreboard).toHaveBeenCalledTimes(1);
  });
  mockReduceSession.mockImplementation((state) => ({
    ...state,
    stage: "Summary",
    winningTeam: "Civilians",
    mrWhiteCorrectGuess: false,
  }));
  void fireEvent.press(screen.getByTestId("noop-dispatch"));
  await waitFor(() => {
    expect(stageText()).toBe("Summary");
    expect(mockWriteScoreboard).toHaveBeenCalledTimes(1);
  });
});
