import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import type { ReactElement } from "react";
import { Pressable, Text } from "react-native";

import type { SessionAction } from "../src/engine/session.ts";
import type { SessionState } from "../src/engine/types.ts";
import {
  SessionProvider,
  useSession,
} from "../src/session/SessionProvider.tsx";

function readyText(): string {
  const node = screen.getByTestId("ready") as {
    props: { children?: unknown };
  };
  const value = node.props.children;
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number") {
    return value.toString();
  }
  return "";
}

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
  return "";
}

type ScoreboardDoc = { version: 1; scores: Record<string, number> };

const readGate: {
  resolve: ((value: ScoreboardDoc) => void) | null;
} = { resolve: null };

const mockReduceSession = jest.fn(
  (state: SessionState, ..._args: [SessionAction]): SessionState => {
    void _args;
    return state;
  },
);

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual<typeof import("@react-native-async-storage/async-storage")>(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);

jest.mock("expo-crypto", () => ({
  getRandomValues: (values: Uint32Array): Uint32Array => {
    values[0] = 3;
    return values;
  },
}));

jest.mock("../src/engine/index.ts", () => {
  const actual = jest.requireActual<typeof import("../src/engine/index.ts")>(
    "../src/engine/index.ts",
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
  const actual = jest.requireActual<
    typeof import("../src/persistence/scoreboard.ts")
  >("../src/persistence/scoreboard.ts");
  return {
    ...actual,
    readScoreboard: (): Promise<ScoreboardDoc> =>
      new Promise((resolve) => {
        readGate.resolve = resolve;
      }),
  };
});

function Probe(): ReactElement {
  const session = useSession();
  return (
    <>
      <Text testID="ready">{String(session.scoreboardReady)}</Text>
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
    </>
  );
}

test("[REQ-SCR-001] SessionProvider ignores scoreboard read after unmount", async () => {
  readGate.resolve = null;
  const { unmount } = await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  expect(readyText()).toBe("false");
  await waitFor(() => {
    expect(readGate.resolve).not.toBeNull();
  });
  await Promise.resolve(unmount());
  const resolveRead = readGate.resolve;
  expect(resolveRead).not.toBeNull();
  if (resolveRead === null) {
    throw new Error("missing resolve");
  }
  resolveRead({ version: 1, scores: {} });
  await Promise.resolve();
  await Promise.resolve();
});

test("[REQ-SCR-001] Summary award waits until scoreboard is ready", async () => {
  readGate.resolve = null;
  const actualEngine = jest.requireActual<
    typeof import("../src/engine/index.ts")
  >("../src/engine/index.ts");
  mockReduceSession.mockReset();
  mockReduceSession.mockImplementation(actualEngine.reduceSession);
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
  await waitFor(() => {
    expect(readGate.resolve).not.toBeNull();
  });
  expect(readyText()).toBe("false");
  void fireEvent.press(screen.getByTestId("start"));
  await waitFor(() => {
    expect(stageText()).toBe("HandOffReveal");
  });
  void fireEvent.press(screen.getByTestId("to-summary"));
  await waitFor(() => {
    expect(stageText()).toBe("Summary");
  });
  expect(readyText()).toBe("false");
  const resolveRead = readGate.resolve;
  expect(resolveRead).not.toBeNull();
  if (resolveRead === null) {
    throw new Error("missing resolve");
  }
  resolveRead({ version: 1, scores: {} });
  await waitFor(() => {
    expect(readyText()).toBe("true");
  });
});
