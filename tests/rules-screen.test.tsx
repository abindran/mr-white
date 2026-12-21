import { render, screen } from "@testing-library/react-native";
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
    Link: ({ children }: { children?: ReactNode }): ReactElement =>
      React.createElement(Text, null, children),
    router: { replace: jest.fn() },
  };
});

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    goSetup: jest.fn(),
  }),
}));

test("[REQ-SEO-002] rules screen renders how-to-play content", async () => {
  await render(<RulesScreen />);
  expect(screen.getByRole("header", { name: "How to play" })).toBeTruthy();
  expect(screen.getByText(/Civilians share one civilian word/u)).toBeTruthy();
  expect(screen.getByText(/Mr\. White has no word/u)).toBeTruthy();
  expect(screen.getAllByText(/Win conditions/u).length).toBeGreaterThan(0);
});
