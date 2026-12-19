import { render } from "@testing-library/react-native";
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
  const React = require("react") as typeof import("react");
  const { Text } = require("react-native") as typeof import("react-native");
  return {
    Link: ({ children }: { children?: ReactNode }): ReactElement =>
      React.createElement(Text, null, children),
  };
});

test("[REQ-SEO-002] rules screen renders how-to-play content", async () => {
  const view = await render(<RulesScreen />);
  expect(view.getByRole("header", { name: "How to play" })).toBeTruthy();
  expect(view.getByText(/Civilians share one civilian word/u)).toBeTruthy();
  expect(view.getByText(/Mr\. White has no word/u)).toBeTruthy();
  expect(view.getByText(/Win conditions/u)).toBeTruthy();
  view.unmount();
});
