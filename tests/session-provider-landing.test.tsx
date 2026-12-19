import { fireEvent, render, waitFor } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { Pressable, Text } from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  SessionProvider,
  useSession,
} from "../src/session/SessionProvider.tsx";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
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

beforeEach(async () => {
  await AsyncStorage.clear();
});

test("[REQ-UI-008] SessionProvider goLanding and goScoreboard", async () => {
  const view = await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  fireEvent.press(view.getByTestId("go-setup"));
  await waitFor(() => {
    expect(view.getByTestId("view").props.children).toBe("setup");
  });
  fireEvent.press(view.getByTestId("go-landing"));
  await waitFor(() => {
    expect(view.getByTestId("view").props.children).toBe("landing");
  });
  fireEvent.press(view.getByTestId("go-scoreboard"));
  await waitFor(() => {
    expect(view.getByTestId("view").props.children).toBe("scoreboard");
  });
  view.unmount();
});
