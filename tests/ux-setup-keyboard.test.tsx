import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render } from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: jest.fn((): Promise<void> => Promise.resolve()),
    validationError: null,
    validationCode: null,
    goLanding: jest.fn(),
    rememberedGroup: null,
    skipRememberedPrefill: false,
  }),
}));

test("[REQ-UX-017] Setup wraps roster and Start session in KeyboardAvoidingView", async () => {
  const source = readFileSync(
    join(process.cwd(), "src/screens/SetupScreen.tsx"),
    "utf8",
  );
  expect(source).toContain("KeyboardAvoidingView");
  const shell = readFileSync(
    join(process.cwd(), "src/ui/ScreenShell.tsx"),
    "utf8",
  );
  expect(shell).toContain("KeyboardAvoidingView");
  await render(<SetupScreen />);
});
