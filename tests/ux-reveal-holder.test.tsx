import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { AppState } from "react-native";

import type { SessionState } from "../src/engine/types.ts";
import { RevealScreen } from "../src/screens/RevealScreen.tsx";

const mockDispatch = jest.fn();

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): { session: SessionState; dispatch: typeof mockDispatch } => ({
    session: {
      seed: 1,
      stage: "Reveal",
      players: [
        { name: "Ada", role: "Civilian", word: "Apple", alive: true },
        { name: "Bea", role: "Undercover", word: "Moon", alive: true },
      ],
      playerOrder: ["Ada", "Bea"],
      wordPair: { civilianWord: "Apple", undercoverWord: "Moon" },
      round: 1,
      speakingOrder: [],
      speakerIndex: 0,
      revealIndex: 0,
      voteOrder: [],
      voterIndex: 0,
      votes: {},
      revoteTargets: [],
      eliminatedName: null,
      eliminatedRole: null,
      winningTeam: null,
      mrWhiteCorrectGuess: false,
    },
    dispatch: mockDispatch,
  }),
}));

test("[REQ-UX-005] Reveal shows holder cue while covered and revealed", async () => {
  await render(<RevealScreen />);
  expect(screen.getByText("Ada, your secret")).toBeTruthy();
  expect(screen.queryByText("Apple")).toBeNull();
  expect(screen.queryByText("Civilian")).toBeNull();
  expect(screen.queryByText("Undercover")).toBeNull();
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Show secret" })),
  );
  expect(screen.getByText("Ada, your secret")).toBeTruthy();
  await expect(screen.findByText("Apple")).resolves.toBeTruthy();
});

test("[REQ-UX-011] Hold, Show secret, leave, background, and Hide secret", async () => {
  const listeners: ((state: string) => void)[] = [];
  const spy = jest
    .spyOn(AppState, "addEventListener")
    .mockImplementation((_event, handler) => {
      listeners.push(handler as (state: string) => void);
      return { remove: jest.fn() };
    });
  await render(<RevealScreen />);
  expect(screen.getByRole("button", { name: "Hold to reveal" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Show secret" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Hide secret" })).toBeTruthy();
  expect(screen.queryByText("You have no word")).toBeNull();
  const hold = screen.getByRole("button", { name: "Hold to reveal" });
  await Promise.resolve(fireEvent(hold, "pressIn"));
  await expect(screen.findByText("Apple")).resolves.toBeTruthy();
  await Promise.resolve(fireEvent(hold, "pressOut"));
  await waitFor(() => {
    expect(screen.queryByText("Apple")).toBeNull();
  });
  await Promise.resolve(fireEvent(hold, "pressIn"));
  await Promise.resolve(fireEvent(hold, "touchCancel"));
  await waitFor(() => {
    expect(screen.queryByText("Apple")).toBeNull();
  });
  await Promise.resolve(fireEvent(hold, "pressIn"));
  await Promise.resolve(fireEvent(hold, "hoverOut"));
  await waitFor(() => {
    expect(screen.queryByText("Apple")).toBeNull();
  });
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Show secret" })),
  );
  await expect(screen.findByText("Apple")).resolves.toBeTruthy();
  expect(screen.getByRole("button", { name: "Show secret" })).toBeTruthy();
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Show secret" })),
  );
  await waitFor(() => {
    expect(screen.queryByText("Apple")).toBeNull();
  });
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Show secret" })),
  );
  await expect(screen.findByText("Apple")).resolves.toBeTruthy();
  await act(() => {
    for (const listener of listeners) {
      listener("background");
    }
  });
  expect(screen.queryByText("Apple")).toBeNull();
  await act(() => {
    for (const listener of listeners) {
      listener("active");
    }
  });
  expect(screen.queryByText("Apple")).toBeNull();
  await Promise.resolve(
    fireEvent.press(screen.getByRole("button", { name: "Hide secret" })),
  );
  expect(mockDispatch).toHaveBeenCalledWith({ type: "dismissReveal" });
  spy.mockRestore();
});
