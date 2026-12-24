import { render, screen, fireEvent } from "@testing-library/react-native";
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
  const React = jest.requireActual<typeof import("react")>("react");
  const { Text } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    Stack: (): null => null,
    Link: ({
      children,
      asChild,
    }: {
      children?: ReactNode;
      asChild?: boolean;
    }): ReactElement =>
      asChild === true && React.isValidElement(children)
        ? children
        : React.createElement(Text, null, children),
  };
});

jest.mock("expo-status-bar", () => ({
  StatusBar: (): null => null,
}));

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual<
    typeof import("@react-native-async-storage/async-storage")
  >("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

jest.mock("../src/screens/PlayRouter.tsx", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Text } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    PlayRouter: (): ReactElement =>
      React.createElement(Text, null, "Play router"),
  };
});

jest.mock("../src/session/SessionProvider.tsx", () => {
  const actual = jest.requireActual<
    typeof import("../src/session/SessionProvider.tsx")
  >("../src/session/SessionProvider.tsx");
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

function resetTestState(): void {
  mockGoSetup.mockClear();
  mockGoScoreboard.mockClear();
}

test("[REQ-HRN-001] home screen renders brand Mr. White and play-entry controls", async () => {
  resetTestState();
  await render(<HomeScreen />);
  expect(screen.getByRole("header", { name: "Mr. White" })).toBeTruthy();
  expect(
    screen.getByText(
      "Pass one device around the table. Keep every secret hidden until the session ends.",
    ),
  ).toBeTruthy();
  expect(screen.getByRole("button", { name: "Start setup" })).toBeTruthy();
  expect(screen.getByText("How to play")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Open scoreboard" })).toBeTruthy();
});

test("[REQ-SEO-001] home start setup and scoreboard controls navigate", async () => {
  resetTestState();
  await render(<HomeScreen />);
  void fireEvent.press(screen.getByRole("button", { name: "Start setup" }));
  expect(mockGoSetup).toHaveBeenCalledWith(expect.anything());
  void fireEvent.press(screen.getByRole("button", { name: "Open scoreboard" }));
  expect(mockGoScoreboard).toHaveBeenCalledWith(expect.anything());
});

test("[REQ-HRN-001] root layout renders without throwing", async () => {
  resetTestState();
  await render(<RootLayout />);
  expect(RootLayout).toBeTruthy();
});
