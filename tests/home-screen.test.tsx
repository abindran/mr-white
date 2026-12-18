import { render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";

import HomeScreen from "../src/app/index.tsx";
import RootLayout from "../src/app/_layout.tsx";

jest.mock("expo-router/head", () => {
  return {
    __esModule: true,
    default: ({ children }: { children?: ReactNode }): null => {
      void children;
      return null;
    },
  };
});

jest.mock("expo-router", () => {
  return {
    Stack: (): null => null,
  };
});

jest.mock("expo-status-bar", () => {
  return {
    StatusBar: (): null => null,
  };
});

test("[REQ-HRN-001] home screen renders heading Mr. White and no game content", async () => {
  await render(<HomeScreen />);
  expect(screen.getByRole("header", { name: "Mr. White" })).toBeTruthy();
  expect(screen.queryByText(/vote/iu)).toBeNull();
  expect(screen.queryByText(/score/iu)).toBeNull();
  expect(screen.queryByText(/word pair/iu)).toBeNull();
  expect(screen.queryByText(/rule/iu)).toBeNull();
});

test("[REQ-HRN-001] root layout renders without throwing", async () => {
  await expect(render(<RootLayout />)).resolves.toBeDefined();
});
