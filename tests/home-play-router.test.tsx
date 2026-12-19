import { render } from "@testing-library/react-native";
import type { ReactElement, ReactNode } from "react";

import HomeScreen from "../src/app/index.tsx";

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

jest.mock("../src/screens/PlayRouter.tsx", () => {
  const React = require("react") as typeof import("react");
  const { Text } = require("react-native") as typeof import("react-native");
  return {
    PlayRouter: (): ReactElement =>
      React.createElement(Text, null, "Play router"),
  };
});

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    view: "setup";
    goSetup: () => void;
    goScoreboard: () => void;
  } => ({
    view: "setup",
    goSetup: jest.fn(),
    goScoreboard: jest.fn(),
  }),
}));

test("[REQ-SEO-001] home non-landing view hosts PlayRouter", async () => {
  const view = await render(<HomeScreen />);
  expect(view.getByText("Play router")).toBeTruthy();
  view.unmount();
});
