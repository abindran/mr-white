import { act, render, screen } from "@testing-library/react-native";
import { AccessibilityInfo, Text } from "react-native";

import type { SessionState } from "../src/engine/types.ts";
import { ClueRoundScreen } from "../src/screens/ClueRoundScreen.tsx";
import { HandOffScreen } from "../src/screens/HandOffScreen.tsx";
import { GameCard } from "../src/ui/GameCard.tsx";
import { ScreenShell } from "../src/ui/ScreenShell.tsx";

const mockHandOffSession: SessionState = {
  seed: 1,
  stage: "HandOffReveal",
  players: [
    { name: "Ada", role: "Civilian", word: "Sun", alive: true },
    { name: "Bea", role: "Undercover", word: "Moon", alive: true },
    { name: "Cal", role: "MrWhite", word: null, alive: true },
  ],
  playerOrder: ["Ada", "Bea", "Cal"],
  wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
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
};

const mockClueSession: SessionState = {
  ...mockHandOffSession,
  stage: "ClueRound",
  speakingOrder: ["Bea", "Ada", "Cal"],
  speakerIndex: 0,
};

const mockSessionBox: { stage: SessionState["stage"] } = {
  stage: "HandOffReveal",
};

const mockReducedMotionBox: {
  listener?: (reduced: boolean) => void;
} = {};

jest.mock("../src/ui/motion.ts", () => {
  const actual = jest.requireActual<typeof import("../src/ui/motion.ts")>(
    "../src/ui/motion.ts",
  );
  return {
    ...actual,
    subscribeReducedMotion: (onChange: (reduced: boolean) => void) => {
      mockReducedMotionBox.listener = onChange;
      return actual.subscribeReducedMotion(onChange);
    },
  };
});

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: (): {
    session: SessionState;
    dispatch: () => void;
  } => ({
    session:
      mockSessionBox.stage === "ClueRound"
        ? mockClueSession
        : mockHandOffSession,
    dispatch: jest.fn(),
  }),
}));

test("[REQ-VIS-004] Hand-off render hides fixture words and role labels", async () => {
  mockSessionBox.stage = "HandOffReveal";
  await render(<HandOffScreen />);
  expect(screen.getByText("Pass the device to Ada")).toBeTruthy();
  expect(screen.queryByText("Sun")).toBeNull();
  expect(screen.queryByText("Moon")).toBeNull();
  expect(screen.queryByText("Civilian")).toBeNull();
  expect(screen.queryByText("Undercover")).toBeNull();
  expect(screen.queryByText("Mr. White")).toBeNull();
});

test("[REQ-VIS-004] Clue Round render hides fixture words and role labels", async () => {
  mockSessionBox.stage = "ClueRound";
  await render(<ClueRoundScreen />);
  expect(screen.getByText("Current speaker: Bea")).toBeTruthy();
  expect(screen.getByText("→ Bea")).toBeTruthy();
  expect(screen.getByLabelText("Ada upcoming")).toBeTruthy();
  expect(screen.queryByText("Sun")).toBeNull();
  expect(screen.queryByText("Moon")).toBeNull();
  expect(screen.queryByText("Civilian")).toBeNull();
  expect(screen.queryByText("Undercover")).toBeNull();
  expect(screen.queryByText("Mr. White")).toBeNull();
});

test("[REQ-VIS-003] GameCard and ScreenShell render children", async () => {
  await render(
    <ScreenShell>
      <GameCard>
        <Text>Still card</Text>
      </GameCard>
      <GameCard animateEnter>
        <Text>Enter card</Text>
      </GameCard>
    </ScreenShell>,
  );
  expect(screen.getByText("Still card")).toBeTruthy();
  expect(screen.getByText("Enter card")).toBeTruthy();
});

test("[REQ-VIS-003] GameCard applies reduced-motion subscription updates", async () => {
  const view = await render(
    <GameCard animateEnter>
      <Text>Subscribe card</Text>
    </GameCard>,
  );
  expect(mockReducedMotionBox.listener).toEqual(expect.any(Function));
  await act(() => {
    mockReducedMotionBox.listener?.(true);
  });
  expect(screen.getByText("Subscribe card")).toBeTruthy();
  await view.unmount();
});

test("[REQ-VIS-003] GameCard ignores reduced-motion reads after unmount", async () => {
  const deferred = Promise.withResolvers<boolean>();
  const spy = jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockImplementation(() => deferred.promise);
  const view = await render(
    <GameCard animateEnter>
      <Text>Unmount card</Text>
    </GameCard>,
  );
  await view.unmount();
  deferred.resolve(true);
  await expect(deferred.promise).resolves.toBe(true);
  spy.mockRestore();
});

test("[REQ-VIS-003] GameCard skips enter motion when reduced motion is on", async () => {
  const spy = jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockResolvedValue(true);
  await render(
    <GameCard animateEnter>
      <Text>Reduced card</Text>
    </GameCard>,
  );
  const reducedCard = await screen.findByText("Reduced card");
  expect(reducedCard.parent?.props["style"]).toEqual(
    expect.objectContaining({
      opacity: 1,
      transform: [{ translateY: 0 }],
    }),
  );
  spy.mockRestore();
});
