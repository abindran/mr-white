import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: jest.fn((): Promise<void> => Promise.resolve()),
    validationError: null,
    goLanding: jest.fn(),
  }),
}));

const FIELD_LABELS = [
  "Players",
  "Player names (comma separated)",
  "Civilians",
  "Undercovers",
  "Mr. White",
] as const;

const FIELD_INPUT_LABELS = [
  "Player count",
  "Player names",
  "Civilian count",
  "Undercover count",
  "Mr White count",
] as const;

test("[REQ-UI-001] Setup field accessibility labels remain uniquely targetable", async () => {
  await render(<SetupScreen />);
  for (const label of FIELD_INPUT_LABELS) {
    expect(screen.getAllByLabelText(label)).toHaveLength(1);
  }
  expect(screen.getByRole("button", { name: "Start session" })).toBeTruthy();
  expect(screen.getByText("Players")).toBeTruthy();
});

test("[REQ-UI-001] Setup visible labels do not duplicate Maestro tap strings", async () => {
  await render(<SetupScreen />);
  for (const tapLabel of FIELD_INPUT_LABELS) {
    expect(screen.queryByText(tapLabel)).toBeNull();
  }
});

test("[REQ-UI-001] Setup keeps Maestro field labels without inventing testID", () => {
  const setupSource = readFileSync(
    join(process.cwd(), "src/screens/SetupScreen.tsx"),
    "utf8",
  );
  expect(setupSource).not.toContain("testID");
  for (const label of FIELD_INPUT_LABELS) {
    expect(setupSource).toContain(`accessibilityLabel="${label}"`);
  }
  const compactSource = setupSource.replaceAll(/\s+/gu, " ");
  const inaccessiblePrefix = "accessible={false}>";
  for (const label of FIELD_LABELS) {
    expect(compactSource).toContain(`${inaccessiblePrefix} ${label} </Text>`);
  }
  expect(compactSource).toContain(
    `${inaccessiblePrefix} Start session </Text>`,
  );
});
