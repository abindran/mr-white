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
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("../src/session/SessionProvider.tsx", () => ({
  SessionProvider: ({ children }: { children: ReactNode }) => children,
}));

test("[REQ-HRN-001] root layout function body executes", async () => {
  const view = await render(<RootLayout />);
  expect(view).toBeDefined();
  view.unmount();
});
