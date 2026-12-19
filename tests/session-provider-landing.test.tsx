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

function viewText(): string {
  const node = screen.getByTestId("view") as {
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
    values[0] = 7;
    return values;
  },
}));

function Probe(): ReactElement {
  const session = useSession();
  return (
    <>
      <Text testID="view">{session.view}</Text>
      <Pressable testID="go-setup" onPress={session.goSetup}>
        <Text>setup</Text>
      </Pressable>
      <Pressable testID="go-landing" onPress={session.goLanding}>
        <Text>landing</Text>
      </Pressable>
      <Pressable testID="go-scoreboard" onPress={session.goScoreboard}>
        <Text>scoreboard</Text>
      </Pressable>
    </>
  );
}

async function resetTestState(): Promise<void> {
  await AsyncStorage.clear();
}

test("[REQ-UI-008] SessionProvider goLanding and goScoreboard", async () => {
  await resetTestState();
  await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  void fireEvent.press(screen.getByTestId("go-setup"));
  await waitFor(() => {
    expect(viewText()).toBe("setup");
  });
  void fireEvent.press(screen.getByTestId("go-landing"));
  await waitFor(() => {
    expect(viewText()).toBe("landing");
  });
  void fireEvent.press(screen.getByTestId("go-scoreboard"));
  await waitFor(() => {
    expect(viewText()).toBe("scoreboard");
  });
});
