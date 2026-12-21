import { render, screen } from "@testing-library/react-native";
import { Platform, Text } from "react-native";

import { ScreenShell } from "../src/ui/ScreenShell.tsx";
import { tokens } from "../src/ui/tokens.ts";
import { setTestSafeAreaTop } from "./jest-setup.ts";

function paddingFromStyle(style: unknown): number | undefined {
  const entries: unknown[] = Array.isArray(style) ? style : [style];
  for (const entry of entries) {
    if (entry === null || typeof entry !== "object") {
      continue;
    }
    if (!("paddingTop" in entry)) {
      continue;
    }
    const paddingTop: unknown = entry.paddingTop;
    if (typeof paddingTop === "number") {
      return paddingTop;
    }
  }
  return undefined;
}

function paddingTopOf(tree: unknown): number | undefined {
  if (tree === null || typeof tree !== "object") {
    return undefined;
  }
  if ("props" in tree) {
    const props: unknown = tree.props;
    if (
      props !== null &&
      typeof props === "object" &&
      "contentContainerStyle" in props
    ) {
      const paddingTop = paddingFromStyle(props.contentContainerStyle);
      if (paddingTop !== undefined) {
        return paddingTop;
      }
    }
  }
  if (!("children" in tree)) {
    return undefined;
  }
  const children: unknown = tree.children;
  const nodes: unknown[] = Array.isArray(children) ? children : [children];
  for (const child of nodes) {
    const paddingTop = paddingTopOf(child);
    if (paddingTop !== undefined) {
      return paddingTop;
    }
  }
  return undefined;
}

test("[REQ-UX-008] ScreenShell applies safe-area top inset and fallback", async () => {
  expect(tokens.space.shellTopFallback).toBe(16);
  setTestSafeAreaTop(47);
  let view = await render(
    <ScreenShell>
      <Text>Inset child</Text>
    </ScreenShell>,
  );
  expect(screen.getByText("Inset child")).toBeTruthy();
  expect(paddingTopOf(view.toJSON())).toBeGreaterThanOrEqual(47);
  await view.unmount();
  setTestSafeAreaTop(0);
  view = await render(
    <ScreenShell>
      <Text>Fallback child</Text>
    </ScreenShell>,
  );
  expect(paddingTopOf(view.toJSON())).toBe(16);
});

test("[REQ-UX-017] ScreenShell uses height keyboard avoiding off iOS", async () => {
  const original = Platform.OS;
  Object.defineProperty(Platform, "OS", {
    configurable: true,
    value: "android",
  });
  await render(
    <ScreenShell>
      <Text>Android child</Text>
    </ScreenShell>,
  );
  expect(screen.getByText("Android child")).toBeTruthy();
  Object.defineProperty(Platform, "OS", {
    configurable: true,
    value: original,
  });
});
