import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: jest.fn((): Promise<void> => Promise.resolve()),
    validationError: null,
    validationCode: null,
    rememberedGroup: null,
    skipRememberedPrefill: false,
    goLanding: jest.fn(),
  }),
}));

test("[REQ-UI-001] Setup field accessibility labels remain uniquely targetable", async () => {
  await render(<SetupScreen />);
  expect(screen.getByLabelText("Player name 1")).toBeTruthy();
  expect(screen.getByLabelText("Civilian count")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Start session" })).toBeTruthy();
});

test("[REQ-UI-001] Setup visible labels do not duplicate Maestro tap strings", async () => {
  await render(<SetupScreen />);
  expect(screen.queryByText("Player name 1")).toBeNull();
  expect(screen.queryByText("Civilian count")).toBeNull();
});

test("[REQ-UI-001] Setup keeps Maestro field labels without inventing testID", () => {
  const setupSource = readFileSync(
    join(process.cwd(), "src/screens/SetupScreen.tsx"),
    "utf8",
  );
  expect(setupSource).not.toContain("testID");
  expect(setupSource).toContain("Player name");
  expect(setupSource).toContain('valueLabel="Civilian count"');
  expect(setupSource).toContain("accessibilityLabel={props.valueLabel}");
  expect(setupSource).toContain("accessible={false}");
});
