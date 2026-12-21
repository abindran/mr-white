import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import type { ReactElement } from "react";
import { Pressable, Text } from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import type { SessionAction } from "../src/engine/session.ts";
import type { SessionState } from "../src/engine/types.ts";
import * as rememberedGroup from "../src/persistence/remembered-group.ts";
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

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual<
    typeof import("@react-native-async-storage/async-storage")
  >("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-crypto", () => ({
  getRandomValues: (values: Uint32Array): Uint32Array => {
    values[0] = 42;
    return values;
  },
}));

jest.mock("../src/engine/index.ts", () => {
  const actual = jest.requireActual<typeof import("../src/engine/index.ts")>(
    "../src/engine/index.ts",
  );
  return {
    ...actual,
    reduceSession: (state: SessionState, action: SessionAction): SessionState =>
      mockReduceSession(state, action),
  };
});

jest.mock("../src/persistence/last-pair.ts", () => {
  const actual = jest.requireActual<
    typeof import("../src/persistence/last-pair.ts")
  >("../src/persistence/last-pair.ts");
  return {
    ...actual,
    writeLastPair: (
      ...args: Parameters<typeof actual.writeLastPair>
    ): ReturnType<typeof actual.writeLastPair> =>
      mockWriteLastPair(...args) as ReturnType<typeof actual.writeLastPair>,
  };
});

function Probe(): ReactElement {
  const session = useSession();
  return (
    <>
      <Text testID="view">{session.view}</Text>
      <Text testID="stage">{session.session?.stage ?? "none"}</Text>
      <Text testID="error">{session.validationError ?? "none"}</Text>
      <Text testID="persist">{session.persistenceError ?? "none"}</Text>
      <Pressable testID="go-setup" onPress={session.goSetup}>
        <Text>go setup</Text>
      </Pressable>
      <Pressable testID="go-landing" onPress={session.goLanding}>
        <Text>go landing</Text>
      </Pressable>
      <Pressable testID="go-scoreboard" onPress={session.goScoreboard}>
        <Text>go scoreboard</Text>
      </Pressable>
      <Pressable testID="play-again" onPress={session.playAgainWithSamePlayers}>
        <Text>play again</Text>
      </Pressable>
      <Text testID="skip">{session.skipRememberedPrefill ? "yes" : "no"}</Text>
      <Text testID="remembered">
        {session.rememberedGroup?.names.join(",") ?? "none"}
      </Text>
      <Pressable
        testID="start-valid"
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
        <Text>start valid</Text>
      </Pressable>
      <Pressable
        testID="start-invalid"
        onPress={() => {
          void session.startSetup({
            playerCount: 2,
            names: ["Ada", "Bea"],
            civilians: 1,
            undercovers: 1,
            mrWhites: 0,
          });
        }}
      >
        <Text>start invalid</Text>
      </Pressable>
      <Pressable
        testID="confirm-handoff"
        onPress={() => {
          session.dispatch({ type: "confirmHandOff" });
        }}
      >
        <Text>confirm handoff</Text>
      </Pressable>
      <Pressable
        testID="continue-summary"
        onPress={session.continueAfterSummary}
      >
        <Text>continue summary</Text>
      </Pressable>
      <Pressable
        testID="reset-scores"
        onPress={() => {
          void session.confirmResetScoreboard();
        }}
      >
        <Text>reset scores</Text>
      </Pressable>
      {session.scoreRows.map((row) => (
        <Text key={row.name} testID={`score-${row.name}`}>
          {row.name}:{row.score}
        </Text>
      ))}
    </>
  );
}

function restoreStorageMock(): void {
  const setItem = jest.mocked(AsyncStorage.setItem);
  setItem.mockReset();
  setItem.mockImplementation((key: string, value: string): Promise<void> => {
    const storage = (
      AsyncStorage as unknown as {
        __INTERNAL_MOCK_STORAGE__: Record<string, string>;
      }
    ).__INTERNAL_MOCK_STORAGE__;
    storage[key] = value;
    return Promise.resolve();
  });
}

async function resetTestState(): Promise<void> {
  await AsyncStorage.clear();
  restoreStorageMock();
  const actualEngine = jest.requireActual<
    typeof import("../src/engine/index.ts")
  >("../src/engine/index.ts");
  const actualLast = jest.requireActual<
    typeof import("../src/persistence/last-pair.ts")
  >("../src/persistence/last-pair.ts");
  mockReduceSession.mockReset();
  mockReduceSession.mockImplementation(actualEngine.reduceSession);
  mockWriteLastPair.mockReset();
  mockWriteLastPair.mockImplementation(actualLast.writeLastPair);
  jest.spyOn(console, "error").mockImplementation(() => {
    return;
  });
}

test("[REQ-UI-008] SessionProvider navigates and starts a seeded session", async () => {
  await resetTestState();
  await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  expect(testIdText("view")).toBe("landing");
  void fireEvent.press(screen.getByTestId("go-setup"));
  await waitFor(() => {
    expect(testIdText("view")).toBe("setup");
  });
  void fireEvent.press(screen.getByTestId("start-valid"));
  await waitFor(() => {
    expect(testIdText("view")).toBe("play");
    expect(testIdText("stage")).toBe("HandOffReveal");
  });
  void fireEvent.press(screen.getByTestId("confirm-handoff"));
  await waitFor(() => {
    expect(testIdText("stage")).toBe("Reveal");
  });
  void fireEvent.press(screen.getByTestId("continue-summary"));
  await waitFor(() => {
    expect(testIdText("view")).toBe("setup");
  });
});

test("[REQ-GAM-002] SessionProvider surfaces validation errors", async () => {
  await resetTestState();
  await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  void fireEvent.press(screen.getByTestId("start-invalid"));
  await waitFor(() => {
    expect(testIdText("error")).toMatch(/Player count/u);
  });
});

test("[REQ-SCR-002] SessionProvider reset scoreboard success and failure", async () => {
  await resetTestState();
  await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  void fireEvent.press(screen.getByTestId("reset-scores"));
  await waitFor(() => {
    expect(testIdText("persist")).toBe("none");
  });
  const setItem = jest.mocked(AsyncStorage.setItem);
  setItem.mockRejectedValueOnce(new Error("denied"));
  void fireEvent.press(screen.getByTestId("reset-scores"));
  await waitFor(() => {
    expect(testIdText("persist")).toBe("reset:denied");
  });
});

test("[REQ-UI-008] SessionProvider ignores remembered-group reads after unmount", async () => {
  await resetTestState();
  const deferred =
    Promise.withResolvers<rememberedGroup.RememberedGroup | null>();
  const spy = jest
    .spyOn(rememberedGroup, "readRememberedGroup")
    .mockImplementation(() => deferred.promise);
  const view = await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  await view.unmount();
  deferred.resolve(null);
  await deferred.promise;
  expect(spy).toHaveBeenCalledWith();
  spy.mockRestore();
});

function BrokenSessionConsumer(): ReactElement {
  useSession();
  return <Text>broken</Text>;
}

test("[REQ-UI-008] useSession throws outside provider", async () => {
  await resetTestState();
  await expect(render(<BrokenSessionConsumer />)).rejects.toThrow(
    /useSession requires SessionProvider/u,
  );
});

test("[REQ-SCR-001] SessionProvider awards scores on Summary", async () => {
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
  void fireEvent.press(screen.getByTestId("start-valid"));
  await waitFor(() => {
    expect(testIdText("stage")).toBe("HandOffReveal");
  });
  void fireEvent.press(screen.getByTestId("confirm-handoff"));
  await waitFor(() => {
    expect(testIdText("stage")).toBe("Summary");
  });
  await waitFor(() => {
    expect(screen.queryAllByTestId(/^score-/u).length).toBeGreaterThan(0);
  });
});

test("[REQ-UX-013] SessionProvider remembers the group and supports play again", async () => {
  await resetTestState();
  await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  void fireEvent.press(screen.getByTestId("start-valid"));
  await waitFor(() => {
    expect(testIdText("remembered")).toBe("Ada,Bea,Cal,Deb,Eve");
  });
  void fireEvent.press(screen.getByTestId("continue-summary"));
  await waitFor(() => {
    expect(testIdText("skip")).toBe("yes");
  });
  void fireEvent.press(screen.getByTestId("play-again"));
  await waitFor(() => {
    expect(testIdText("view")).toBe("setup");
    expect(testIdText("skip")).toBe("no");
  });
});

test("[REQ-UX-013] SessionProvider keeps playing when remembered-group write fails", async () => {
  await resetTestState();
  const setItem = jest.mocked(AsyncStorage.setItem);
  setItem.mockImplementation((key: string, value: string): Promise<void> => {
    if (key === "@mrwhite/rememberedGroup") {
      return Promise.reject(new Error("denied"));
    }
    const storage = (
      AsyncStorage as unknown as {
        __INTERNAL_MOCK_STORAGE__: Record<string, string>;
      }
    ).__INTERNAL_MOCK_STORAGE__;
    storage[key] = value;
    return Promise.resolve();
  });
  await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  void fireEvent.press(screen.getByTestId("start-valid"));
  await waitFor(() => {
    expect(testIdText("view")).toBe("play");
    expect(testIdText("persist")).toBe("remembered group write failed");
  });
});

test("[REQ-UI-008] dispatch is a no-op when session is null", async () => {
  await resetTestState();
  await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  void fireEvent.press(screen.getByTestId("confirm-handoff"));
  expect(testIdText("stage")).toBe("none");
});
