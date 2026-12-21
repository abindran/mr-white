import { render, screen } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { HandOffScreen } from "../src/screens/HandOffScreen.tsx";

const sessionBox: { session: SessionState } = {
  session: {
    seed: 1,
    stage: "HandOffReveal",
    players: [
      { name: "Ada", role: "Civilian", word: "Sun", alive: true },
      { name: "Bea", role: "Undercover", word: "Moon", alive: true },
      { name: "Cal", role: "MrWhite", word: null, alive: true },
      { name: "Deb", role: "Civilian", word: "Sun", alive: true },
    ],
    playerOrder: ["Ada", "Bea", "Cal", "Deb"],
    wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
    round: 1,
    speakingOrder: [],
    speakerIndex: 0,
    revealIndex: 1,
    voteOrder: ["Ada", "Bea", "Cal"],
    voterIndex: 0,
    votes: {},
    revoteTargets: [],
    eliminatedName: null,
    eliminatedRole: null,
    winningTeam: null,
    mrWhiteCorrectGuess: false,
  },
};

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    session: sessionBox.session,
    dispatch: jest.fn(),
  }),
}));

function expectHandOffPrivacy(): void {
  expect(screen.queryByText("Sun")).toBeNull();
  expect(screen.queryByText("Moon")).toBeNull();
  expect(screen.queryByText("Civilian")).toBeNull();
  expect(screen.queryByText("Undercover")).toBeNull();
  expect(screen.queryByText("Mr. White")).toBeNull();
}

test("[REQ-UX-004] Hand-off purpose lines stay secret-free", async () => {
  const variants: {
    stage: SessionState["stage"];
    purpose: string;
  }[] = [
    { stage: "HandOffReveal", purpose: "to see your secret" },
    { stage: "HandOffVote", purpose: "to vote privately" },
    { stage: "HandOffRevote", purpose: "to revote" },
    { stage: "HandOffGuess", purpose: "for the final guess" },
  ];
  for (const variant of variants) {
    sessionBox.session = { ...sessionBox.session, stage: variant.stage };
    const view = await render(<HandOffScreen />);
    expect(screen.getByText(variant.purpose)).toBeTruthy();
    expect(screen.getByText(/Pass the device to /u)).toBeTruthy();
    expectHandOffPrivacy();
    await view.unmount();
  }
});

test("[REQ-UX-018] Hand-off progress cues match the private-step sequence", async () => {
  sessionBox.session = {
    ...sessionBox.session,
    stage: "HandOffReveal",
    revealIndex: 1,
  };
  let view = await render(<HandOffScreen />);
  expect(screen.getByText("Player 2 of 4")).toBeTruthy();
  expectHandOffPrivacy();
  await view.unmount();
  sessionBox.session = {
    ...sessionBox.session,
    stage: "HandOffVote",
    voterIndex: 0,
    voteOrder: ["Ada", "Bea", "Cal"],
  };
  view = await render(<HandOffScreen />);
  expect(screen.getByText("Player 1 of 3")).toBeTruthy();
  expect(screen.getByText("to vote privately")).toBeTruthy();
  expectHandOffPrivacy();
  await view.unmount();
  sessionBox.session = {
    ...sessionBox.session,
    stage: "HandOffRevote",
    voterIndex: 1,
    voteOrder: ["Ada", "Bea", "Cal"],
  };
  view = await render(<HandOffScreen />);
  expect(screen.getByText("to revote")).toBeTruthy();
  expect(screen.getByText("Player 2 of 3")).toBeTruthy();
  expectHandOffPrivacy();
  await view.unmount();
  sessionBox.session = {
    ...sessionBox.session,
    stage: "HandOffGuess",
  };
  await render(<HandOffScreen />);
  expect(screen.getByText("for the final guess")).toBeTruthy();
  expect(screen.getByText("Player 1 of 1")).toBeTruthy();
  expectHandOffPrivacy();
});
