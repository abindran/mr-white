import { render, waitFor } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { Text } from "react-native";

import {
  SessionProvider,
  useSession,
} from "../src/session/SessionProvider.tsx";

let resolveRead: ((value: { version: 1; scores: Record<string, number> }) => void) | null =
  null;

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("expo-crypto", () => ({
  getRandomValues: (values: Uint32Array): Uint32Array => {
    values[0] = 3;
    return values;
  },
}));

jest.mock("../src/persistence/scoreboard.ts", () => {
  const actual = jest.requireActual(
    "../src/persistence/scoreboard.ts",
  ) as typeof import("../src/persistence/scoreboard.ts");
  return {
    ...actual,
    readScoreboard: async (): Promise<{
      version: 1;
      scores: Record<string, number>;
    }> =>
      new Promise((resolve) => {
        resolveRead = resolve;
      }),
  };
});

function Probe(): ReactElement {
  const session = useSession();
  return <Text testID="ready">{String(session.scoreboardReady)}</Text>;
}

test("[REQ-SCR-001] SessionProvider ignores scoreboard read after unmount", async () => {
  const view = await render(
    <SessionProvider>
      <Probe />
    </SessionProvider>,
  );
  expect(view.getByTestId("ready").props.children).toBe("false");
  view.unmount();
  resolveRead?.({ version: 1, scores: {} });
  await waitFor(() => {
    expect(resolveRead).not.toBeNull();
  });
});
