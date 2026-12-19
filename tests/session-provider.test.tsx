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

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-crypto", () => ({
  getRandomValues: (values: Uint32Array): Uint32Array => {
    values[0] = 42;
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
      <Pressable testID="continue-summary" onPress={session.continueAfterSummary}>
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
  const setItem = AsyncStorage.setItem as unknown as jest.Mock;
  setItem.mockReset();
  setItem.mockImplementation(async (key: string, value: string) => {
    const storage = (
      AsyncStorage as unknown as {
        __INTERNAL_MOCK_STORAGE__: Record<string, string>;
      }
    ).__INTERNAL_MOCK_STORAGE__;
    storage[key] = value;
    return null;
  });
}

beforeEach(async () => {
  await AsyncStorage.clear();
  restoreStorageMock();
  const actualEngine = jest.requireActual(
    "../src/engine/index.ts",
  ) as typeof import("../src/engine/index.ts");
  const actualLast = jest.requireActual(
    "../src/persistence/last-pair.ts",
  ) as typeof import("../src/persistence/last-pair.ts");
  mockReduceSession.mockReset();
  mockReduceSession.mockImplementation(actualEngine.reduceSession);
  mockWriteLastPair.mockReset();
  mockWriteLastPair.mockImplementation(actualLast.writeLastPair);
  jest.spyOn(console, "error").mockImplementation(() => undefined);
});

test("[REQ-UI-008] SessionProvider navigates and starts a seeded session", async () => {
  const view = await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  expect(view.getByTestId("view").props.children).toBe("landing");
  fireEvent.press(view.getByTestId("go-setup"));
  await waitFor(() => {
    expect(view.getByTestId("view").props.children).toBe("setup");
  });
  fireEvent.press(view.getByTestId("start-valid"));
  await waitFor(() => {
    expect(view.getByTestId("view").props.children).toBe("play");
    expect(view.getByTestId("stage").props.children).toBe("HandOffReveal");
  });
  fireEvent.press(view.getByTestId("confirm-handoff"));
  await waitFor(() => {
    expect(view.getByTestId("stage").props.children).toBe("Reveal");
  });
  fireEvent.press(view.getByTestId("continue-summary"));
  await waitFor(() => {
    expect(view.getByTestId("view").props.children).toBe("setup");
  });
  view.unmount();
});

test("[REQ-GAM-002] SessionProvider surfaces validation errors", async () => {
  const view = await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  fireEvent.press(view.getByTestId("start-invalid"));
  await waitFor(() => {
    expect(String(view.getByTestId("error").props.children)).toMatch(
      /Player count/u,
    );
  });
  view.unmount();
});

test("[REQ-SCR-002] SessionProvider reset scoreboard success and failure", async () => {
  const view = await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  fireEvent.press(view.getByTestId("reset-scores"));
  await waitFor(() => {
    expect(view.getByTestId("persist").props.children).toBe("none");
  });
  const setItem = AsyncStorage.setItem as unknown as jest.Mock;
  setItem.mockRejectedValueOnce(new Error("denied"));
  fireEvent.press(view.getByTestId("reset-scores"));
  await waitFor(() => {
    expect(view.getByTestId("persist").props.children).toBe("reset:denied");
  });
  view.unmount();
});

test("[REQ-UI-008] useSession throws outside provider", async () => {
  function Broken(): ReactElement {
    useSession();
    return <Text>broken</Text>;
  }
  await expect(render(<Broken />)).rejects.toThrow(
    /useSession requires SessionProvider/u,
  );
});

test("[REQ-SCR-001] SessionProvider awards scores on Summary", async () => {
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
  fireEvent.press(view.getByTestId("start-valid"));
  await waitFor(() => {
    expect(view.getByTestId("stage").props.children).toBe("HandOffReveal");
  });
  fireEvent.press(view.getByTestId("confirm-handoff"));
  await waitFor(() => {
    expect(view.getByTestId("stage").props.children).toBe("Summary");
  });
  await waitFor(() => {
    expect(view.queryAllByTestId(/^score-/u).length).toBeGreaterThan(0);
  });
  view.unmount();
});


test("[REQ-UI-008] dispatch is a no-op when session is null", async () => {
  const view = await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  fireEvent.press(view.getByTestId("confirm-handoff"));
  expect(view.getByTestId("stage").props.children).toBe("none");
  view.unmount();
});
