import { readFileSync } from "node:fs";
import { join } from "node:path";

import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactElement, ReactNode } from "react";

import RulesScreen from "../src/app/rules/index.tsx";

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
    Link: ({
      children,
      accessibilityLabel,
    }: {
      children?: ReactNode;
      accessibilityLabel?: string;
    }): ReactElement =>
      React.createElement(Text, { accessibilityLabel }, children),
    router: { replace: jest.fn() },
  };
});

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    goSetup: jest.fn(),
  }),
}));

test("[REQ-UX-010] Rules bodies drop heading prefixes and add footer exits", async () => {
  const source = readFileSync(
    join(process.cwd(), "src/app/rules/index.tsx"),
    "utf8",
  );
  expect(source).toContain("Civilian");
  expect(source).toContain("Undercover");
  expect(source).toContain("Mr. White");
  expect(source).not.toContain("Setup: enter");
  await render(<RulesScreen />);
  expect(
    screen.getByLabelText("Back to Mr. White from rules footer"),
  ).toBeTruthy();
  expect(screen.getByLabelText("Start setup from rules footer")).toBeTruthy();
  void fireEvent.press(
    screen.getByRole("button", { name: "Start setup from rules footer" }),
  );
});
