import type { ReactElement } from "react";
import { View } from "react-native";

import { PersistenceErrorBanner } from "../components/PersistenceErrorBanner.tsx";
import { useSession } from "../session/SessionProvider.tsx";
import { ScreenShell } from "../ui/ScreenShell.tsx";
import { tokens } from "../ui/tokens.ts";
import { ClueRoundScreen } from "./ClueRoundScreen.tsx";
import { EliminationScreen } from "./EliminationScreen.tsx";
import { GuessScreen } from "./GuessScreen.tsx";
import { HandOffScreen } from "./HandOffScreen.tsx";
import { RevealScreen } from "./RevealScreen.tsx";
import { ScoreboardScreen } from "./ScoreboardScreen.tsx";
import { SetupScreen } from "./SetupScreen.tsx";
import { SummaryScreen } from "./SummaryScreen.tsx";
import { VoteScreen } from "./VoteScreen.tsx";

/**
 * Routes the active in-app view and session stage to a shared screen.
 * @returns Active screen element.
 */
export function PlayRouter(): ReactElement {
  const { view, session, persistenceError } = useSession();
  let screen: ReactElement = <View />;
  if (view === "setup") {
    screen = <SetupScreen />;
  } else if (view === "scoreboard") {
    screen = <ScoreboardScreen />;
  } else if (view === "play" && session !== null) {
    switch (session.stage) {
      case "HandOffReveal":
      case "HandOffVote":
      case "HandOffRevote":
      case "HandOffGuess": {
        screen = <HandOffScreen />;
        break;
      }
      case "Reveal": {
        screen = <RevealScreen />;
        break;
      }
      case "ClueRound": {
        screen = <ClueRoundScreen />;
        break;
      }
      case "Vote":
      case "Revote": {
        screen = (
          <VoteScreen key={`${session.stage}-${String(session.voterIndex)}`} />
        );
        break;
      }
      case "Elimination": {
        screen = <EliminationScreen />;
        break;
      }
      case "Guess": {
        screen = <GuessScreen />;
        break;
      }
      case "Summary": {
        screen = <SummaryScreen />;
        break;
      }
    }
  }
  const bannerMessage = persistenceError?.startsWith("reset:")
    ? null
    : persistenceError;
  return (
    <ScreenShell>
      <View style={{ backgroundColor: tokens.color.page, flexGrow: 1 }}>
        <PersistenceErrorBanner message={bannerMessage} />
        {screen}
      </View>
    </ScreenShell>
  );
}
