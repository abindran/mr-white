import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen } from "@testing-library/react-native";
import type { ReactElement, ReactNode } from "react";

import HomeScreen from "../src/app/index.tsx";
import { secondaryPillStyle } from "../src/ui/chrome.ts";
import { tokens } from "../src/ui/tokens.ts";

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
      goSetup: jest.fn(),
      goScoreboard: jest.fn(),
    }),
  };
});

test("[REQ-POL-008] Home title, accent bar, and How to play stay a link pill", async () => {
  await render(<HomeScreen />);
  const title = screen.getByRole("header", { name: "Mr. White" });
  expect(JSON.stringify(title.props["style"])).toContain(
    String(tokens.type.homeTitle.fontSize),
  );
  expect(JSON.stringify(title.props["style"])).toContain(
    tokens.type.homeTitle.fontWeight,
  );
  const tree = JSON.stringify(screen.toJSON());
  expect(tree).toContain(`"width":${String(tokens.size.homeAccent.width)}`);
  expect(tree).toContain(`"height":${String(tokens.size.homeAccent.height)}`);
  expect(tree).toContain(tokens.color.primary);
  expect(screen.getByRole("link", { name: "How to play" })).toBeTruthy();
  expect(
    JSON.stringify(
      screen.getByRole("link", { name: "How to play" }).props["style"],
    ),
  ).toContain(secondaryPillStyle.backgroundColor);
  expect(screen.getByRole("button", { name: "Start setup" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Open scoreboard" })).toBeTruthy();
  const home = readFileSync(join(process.cwd(), "src/app/index.tsx"), "utf8");
  expect(home).toContain('accessibilityRole="link"');
  expect(home).toContain("secondaryPillStyle");
  expect(home).toContain("asChild");
  expect(home).toContain("How to play");
  expect(home).toContain("HOME_TITLE");
  expect(
    readFileSync(join(process.cwd(), "src/seo/constants.ts"), "utf8"),
  ).toContain("Mr. White");
  expect(home).toContain("accessible={false}");
  expect(secondaryPillStyle.backgroundColor).toBe(tokens.color.card);
  expect(secondaryPillStyle.borderColor).toBe(tokens.color.controlBorder);
  expect(secondaryPillStyle.minHeight).toBe(tokens.size.tapMin);
});
