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

beforeEach(async () => {
  await AsyncStorage.clear();
});

test("[REQ-UI-008] dispatch with null session returns current unchanged", async () => {
  const view = await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  expect(view.getByTestId("stage").props.children).toBe("none");
  fireEvent.press(view.getByTestId("dispatch-null"));
  await waitFor(() => {
    expect(view.getByTestId("stage").props.children).toBe("none");
  });
  fireEvent.press(view.getByTestId("dispatch-null"));
  await waitFor(() => {
    expect(view.getByTestId("stage").props.children).toBe("none");
  });
  view.unmount();
});
