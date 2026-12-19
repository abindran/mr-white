import { fireEvent, render } from "@testing-library/react-native";
import type { ReactElement, ReactNode } from "react";

import HomeScreen from "../src/app/index.tsx";
import RootLayout from "../src/app/_layout.tsx";

const mockGoSetup = jest.fn();
const mockGoScoreboard = jest.fn();

jest.mock("expo-router/head", () => ({
  __esModule: true,
  default: ({ children }: { children?: ReactNode }): null => {
    void children;
    return null;
  },
}));

jest.mock("expo-router", () => {
  const React = require("react") as typeof import("react");
  const { Text } = require("react-native") as typeof import("react-native");
  return {
    Stack: (): null => null,
    Link: ({ children }: { children?: ReactNode }): ReactElement =>
      React.createElement(Text, null, children),
  };
});

jest.mock("expo-status-bar", () => ({
  StatusBar: (): null => null,
}));

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("../src/screens/PlayRouter.tsx", () => {
  const React = require("react") as typeof import("react");
  const { Text } = require("react-native") as typeof import("react-native");
  return {
    PlayRouter: (): ReactElement =>
      React.createElement(Text, null, "Play router"),
  };
});

jest.mock("../src/session/SessionProvider.tsx", () => {
  const actual = jest.requireActual(
    "../src/session/SessionProvider.tsx",
  ) as typeof import("../src/session/SessionProvider.tsx");
  return {
    SessionProvider: actual.SessionProvider,
    useSession: (): {
      view: "landing";
      goSetup: () => void;
      goScoreboard: () => void;
    } => ({
      view: "landing",
      goSetup: mockGoSetup,
      goScoreboard: mockGoScoreboard,
    }),
  };
});

beforeEach(() => {
  mockGoSetup.mockClear();
  mockGoScoreboard.mockClear();
});

test("[REQ-HRN-001] home screen renders brand Mr. White and play-entry controls", async () => {
  const view = await render(<HomeScreen />);
  expect(view.getByRole("header", { name: "Mr. White" })).toBeTruthy();
  expect(
    view.getByText(
      "Pass one device around the table. Keep every secret hidden until the session ends.",
    ),
  ).toBeTruthy();
  expect(view.getByRole("button", { name: "Start setup" })).toBeTruthy();
  expect(view.getByText("How to play")).toBeTruthy();
  expect(view.getByRole("button", { name: "Open scoreboard" })).toBeTruthy();
  view.unmount();
});

test("[REQ-SEO-001] home start setup and scoreboard controls navigate", async () => {
  const view = await render(<HomeScreen />);
  fireEvent.press(view.getByRole("button", { name: "Start setup" }));
  expect(mockGoSetup).toHaveBeenCalled();
  fireEvent.press(view.getByRole("button", { name: "Open scoreboard" }));
  expect(mockGoScoreboard).toHaveBeenCalled();
  view.unmount();
});

test("[REQ-HRN-001] root layout renders without throwing", async () => {
  const view = await render(<RootLayout />);
  expect(view).toBeDefined();
  view.unmount();
});
