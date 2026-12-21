import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";

import { SetupScreen } from "../src/screens/SetupScreen.tsx";
import { clampRoleStepper } from "../src/setup/clampRoleStepper.ts";

const mockStartSetup = jest.fn((): Promise<void> => Promise.resolve());

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    startSetup: mockStartSetup,
    validationError: null,
    validationCode: null,
    goLanding: jest.fn(),
    rememberedGroup: null,
    skipRememberedPrefill: false,
  }),
}));

test("[REQ-UX-003] Setup derives player count from the roster", async () => {
  const source = readFileSync(
    join(process.cwd(), "src/screens/SetupScreen.tsx"),
    "utf8",
  );
  expect(source).not.toContain('accessibilityLabel="Player count"');
  expect(source).not.toContain('accessibilityLabel="Player names"');
  await render(<SetupScreen />);
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Start session" })),
  );
  expect(mockStartSetup).toHaveBeenCalledWith(
    expect.objectContaining({ playerCount: 4 }),
  );
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Remove player 4" })),
  );
  await waitFor(() => {
    expect(screen.queryByLabelText("Player name 4")).toBeNull();
  });
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Start session" })),
  );
  expect(mockStartSetup).toHaveBeenLastCalledWith(
    expect.objectContaining({ playerCount: 3 }),
  );
});

test("[REQ-UX-012] Setup steppers, labels, and add/remove bounds", async () => {
  expect(
    clampRoleStepper(
      4,
      { civilians: 3, undercovers: 1, mrWhites: 0 },
      "mrWhites",
      1,
    ),
  ).toEqual({ civilians: 3, undercovers: 0, mrWhites: 1 });
  const source = readFileSync(
    join(process.cwd(), "src/screens/SetupScreen.tsx"),
    "utf8",
  );
  const decreaseAt = source.indexOf("accessibilityLabel={props.decreaseLabel}");
  const valueAt = source.indexOf("accessibilityLabel={props.valueLabel}");
  const increaseAt = source.indexOf("accessibilityLabel={props.increaseLabel}");
  expect(decreaseAt).toBeGreaterThan(-1);
  expect(valueAt).toBeGreaterThan(decreaseAt);
  expect(increaseAt).toBeGreaterThan(valueAt);
  await render(<SetupScreen />);
  expect(screen.getByLabelText("Player name 1")).toBeTruthy();
  expect(screen.getByLabelText("Increase Civilian count")).toBeTruthy();
  expect(screen.queryByLabelText("Player names")).toBeNull();
  await Promise.resolve(
    fireEvent.press(
      screen.getByRole("button", { name: "Increase Mr White count" }),
    ),
  );
  await waitFor(() => {
    expect(screen.getByLabelText("Mr White count").props["children"]).toBe("1");
  });
  expect(screen.getByLabelText("Undercover count").props["children"]).toBe("0");
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Remove player 4" })),
  );
  await waitFor(() => {
    expect(
      screen.getByRole("button", { name: "Remove player 3" }).props[
        "accessibilityState"
      ],
    ).toEqual(expect.objectContaining({ disabled: true }));
  });
  for (let count = 3; count < 10; count += 1) {
    await Promise.resolve(
      fireEvent.press(screen.getByRole("button", { name: "Add player" })),
    );
    await expect(
      screen.findByLabelText(`Player name ${String(count + 1)}`),
    ).resolves.toBeTruthy();
  }
  expect(
    screen.getByRole("button", { name: "Add player" }).props[
      "accessibilityState"
    ],
  ).toEqual(expect.objectContaining({ disabled: true }));
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Add player" })),
  );
  expect(screen.queryByLabelText("Player name 11")).toBeNull();
  await Promise.resolve(
    fireEvent.press(
      screen.getByRole("button", { name: "Decrease Civilian count" }),
    ),
  );
  await Promise.resolve(
    fireEvent.press(
      screen.getByRole("button", { name: "Decrease Undercover count" }),
    ),
  );
  await Promise.resolve(
    fireEvent.press(
      screen.getByRole("button", { name: "Decrease Mr White count" }),
    ),
  );
});

test("[REQ-UX-012] Add player picks an unused default name", async () => {
  await render(<SetupScreen />);
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Remove player 1" })),
  );
  await waitFor(() => {
    expect(screen.queryByDisplayValue("Ada")).toBeNull();
  });
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Add player" })),
  );
  await expect(screen.findByDisplayValue("Ada")).resolves.toBeTruthy();
  expect(screen.getAllByDisplayValue("Deb")).toHaveLength(1);
});

test("[REQ-UX-012] Remove stays inert at the three-player floor", async () => {
  await render(<SetupScreen />);
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Remove player 4" })),
  );
  await waitFor(() => {
    expect(
      screen.getByRole("button", { name: "Remove player 1" }).props[
        "accessibilityState"
      ],
    ).toEqual(expect.objectContaining({ disabled: true }));
  });
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Remove player 1" })),
  );
  expect(screen.getByLabelText("Player name 3")).toBeTruthy();
});
