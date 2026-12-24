import { render, screen } from "@testing-library/react-native";

import type { SessionState } from "../src/engine/types.ts";
import { ClueRoundScreen } from "../src/screens/ClueRoundScreen.tsx";
import { speakingPillStyle, upcomingPillStyle } from "../src/ui/chrome.ts";
import { tokens } from "../src/ui/tokens.ts";

const sessionBox: { session: SessionState } = {
  session: {
    seed: 1,
    stage: "ClueRound",
    players: [
      { name: "Ada", role: "Civilian", word: "Sun", alive: true },
      { name: "Bea", role: "Undercover", word: "Moon", alive: true },
      { name: "Cal", role: "MrWhite", word: null, alive: true },
    ],
    playerOrder: ["Ada", "Bea", "Cal"],
    wordPair: { civilianWord: "Sun", undercoverWord: "Moon" },
    round: 1,
    speakingOrder: ["Ada", "Bea", "Cal"],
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
};

jest.mock("../src/session/SessionProvider.tsx", () => ({
  useSession: () => ({
    session: sessionBox.session,
    dispatch: jest.fn(),
  }),
}));

test("[REQ-POL-004] Clue Round shows amber spotlight and status pills", async () => {
  sessionBox.session = { ...sessionBox.session, speakerIndex: 0 };
  const view = await render(<ClueRoundScreen />);
  expect(screen.getByText("Speaker 1 of 3")).toBeTruthy();
  expect(screen.getByText("Current speaker: Ada")).toBeTruthy();
  expect(screen.getByLabelText("Current speaker Ada")).toBeTruthy();
  const spotlight = screen.getByText("→ Ada");
  expect(JSON.stringify(spotlight.props["style"])).toContain(
    String(tokens.type.hero.fontSize),
  );
  expect(JSON.stringify(spotlight.props["style"])).toContain(
    tokens.color.accentAmber,
  );
  const panel = JSON.stringify(spotlight.parent?.props["style"]);
  expect(panel).toContain(tokens.color.chipAmber);
  expect(panel).toContain(String(tokens.space.spotlight));
  expect(panel).toContain(String(tokens.radius.spotlight));
  const speaking = screen.getByText("Speaking");
  expect(JSON.stringify(speaking.props["style"])).toContain(
    tokens.color.accentAmber,
  );
  expect(JSON.stringify(speaking.parent?.props["style"])).toContain(
    tokens.color.chipAmber,
  );
  expect(JSON.stringify(speaking.parent?.props["style"])).toContain(
    String(tokens.radius.pill),
  );
  expect(JSON.stringify(speaking.parent?.props["style"])).toContain(
    '"paddingHorizontal":12',
  );
  expect(JSON.stringify(speaking.parent?.props["style"])).toContain(
    '"paddingVertical":6',
  );
  expect(JSON.stringify(speaking.parent?.props["style"])).not.toContain(
    "borderWidth",
  );
  expect(screen.getAllByText("Upcoming")).toHaveLength(2);
  const upcoming = screen.getAllByText("Upcoming")[0];
  expect(JSON.stringify(upcoming?.props["style"])).toContain(tokens.color.ink);
  expect(JSON.stringify(upcoming?.parent?.props["style"])).toContain(
    tokens.color.card,
  );
  expect(JSON.stringify(upcoming?.parent?.props["style"])).toContain(
    tokens.color.controlBorder,
  );
  expect(JSON.stringify(upcoming?.parent?.props["style"])).toContain(
    String(tokens.radius.pill),
  );
  expect(JSON.stringify(upcoming?.parent?.props["style"])).toContain(
    '"paddingHorizontal":12',
  );
  expect(JSON.stringify(upcoming?.parent?.props["style"])).toContain(
    '"paddingVertical":6',
  );
  expect(JSON.stringify(speakingPillStyle)).toContain(tokens.color.chipAmber);
  expect(JSON.stringify(upcomingPillStyle)).toContain(tokens.color.card);
  expect(screen.getByLabelText("Ada current speaker")).toBeTruthy();
  expect(screen.getByLabelText("Bea upcoming")).toBeTruthy();
  expect(screen.getByLabelText("Cal upcoming")).toBeTruthy();
  expect(
    JSON.stringify(screen.getByLabelText("Bea upcoming").props["style"]),
  ).toContain(`"minHeight":${String(tokens.size.tapMin)}`);
  expect(screen.queryByText("Sun")).toBeNull();
  expect(screen.queryByText("Civilian")).toBeNull();
  expect(screen.queryByText("Bea (upcoming)")).toBeNull();
  await view.unmount();

  sessionBox.session = { ...sessionBox.session, speakerIndex: 1 };
  await render(<ClueRoundScreen />);
  const spoken = screen.getByText("Spoken");
  expect(JSON.stringify(spoken.props["style"])).toContain(
    tokens.color.inkMuted,
  );
  expect(JSON.stringify(spoken.parent?.props["style"])).toContain(
    tokens.color.card,
  );
  expect(JSON.stringify(spoken.parent?.props["style"])).toContain(
    tokens.color.controlBorder,
  );
  expect(JSON.stringify(spoken.parent?.props["style"])).toContain(
    String(tokens.radius.pill),
  );
  expect(JSON.stringify(spoken.parent?.props["style"])).toContain(
    '"paddingHorizontal":12',
  );
  expect(JSON.stringify(spoken.parent?.props["style"])).toContain(
    '"paddingVertical":6',
  );
  expect(screen.getByText("Speaking")).toBeTruthy();
  expect(screen.getByText("→ Bea")).toBeTruthy();
  expect(screen.getByLabelText("Ada already spoken")).toBeTruthy();
  expect(screen.queryByText("Moon")).toBeNull();
  expect(screen.queryByText("Undercover")).toBeNull();
});
