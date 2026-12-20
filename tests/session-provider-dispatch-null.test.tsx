import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import type { ReactElement } from "react";
import { Pressable, Text } from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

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

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual<
    typeof import("@react-native-async-storage/async-storage")
  >("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-crypto", () => ({
  getRandomValues: (values: Uint32Array): Uint32Array => {
    values[0] = 1;
    return values;
  },
}));

function Probe(): ReactElement {
  const session = useSession();
  return (
    <>
      <Text testID="stage">{session.session?.stage ?? "none"}</Text>
      <Pressable
        testID="dispatch-null"
        onPress={() => {
          session.dispatch({ type: "confirmHandOff" });
        }}
      >
        <Text>dispatch</Text>
      </Pressable>
    </>
  );
}

async function resetTestState(): Promise<void> {
  await AsyncStorage.clear();
}

test("[REQ-UI-008] dispatch with null session returns current unchanged", async () => {
  await resetTestState();
  await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  expect(stageText()).toBe("none");
  void fireEvent.press(screen.getByTestId("dispatch-null"));
  await waitFor(() => {
    expect(stageText()).toBe("none");
  });
  void fireEvent.press(screen.getByTestId("dispatch-null"));
  await waitFor(() => {
    expect(stageText()).toBe("none");
  });
});
