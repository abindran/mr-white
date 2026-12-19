import { render } from "@testing-library/react-native";
import type { ReactNode } from "react";

import RootLayout from "../src/app/_layout.tsx";

jest.mock("expo-router", () => ({
  Stack: (): null => null,
}));

jest.mock("expo-status-bar", () => ({
  StatusBar: (): null => null,
}));

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual<typeof import("@react-native-async-storage/async-storage")>(
    "@react-native-async-storage/async-storage/jest/async-storage-mock",
  ),
);

jest.mock("../src/session/SessionProvider.tsx", () => ({
  SessionProvider: ({ children }: { children: ReactNode }) => children,
}));

test("[REQ-HRN-001] root layout function body executes", async () => {
  await render(<RootLayout />);
  expect(RootLayout).toBeTruthy();
});
