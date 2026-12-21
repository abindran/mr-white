import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { roleDisplayLabel, type WinningTeam } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";
import {
  inkTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
  secondaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";

function winningTeamLabel(team: WinningTeam): string {
  if (team === "MrWhite") {
    return "Mr. White";
  }
  return team;
}

/**
 * Win and session summary screen.
 * @returns Summary screen element.
 */
export function SummaryScreen(): ReactElement {
  const { session, continueAfterSummary, goScoreboard } = useSession();
  if (session?.winningTeam == null) {
    return <View />;
  }
  const winner = winningTeamLabel(session.winningTeam);
  return (
    <GameCard animateEnter>
      <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
        Session summary
      </Text>
      <Text accessibilityLabel={`${winner} won`} style={inkTextStyle}>
        {winner} won
      </Text>
      <Text accessibilityLabel="Players and roles" style={inkTextStyle}>
        Players and roles
      </Text>
      {session.players.map((player) => (
        <Text
          key={player.name}
          accessibilityLabel={`${player.name} ${roleDisplayLabel(player.role)}`}
          style={inkTextStyle}
        >
          {player.name}: {roleDisplayLabel(player.role)}
        </Text>
      ))}
      <Text
        accessibilityLabel={`Civilian word ${session.wordPair.civilianWord}`}
        style={inkTextStyle}
      >
        Civilian word: {session.wordPair.civilianWord}
      </Text>
      <Text
        accessibilityLabel={`Undercover word ${session.wordPair.undercoverWord}`}
        style={inkTextStyle}
      >
        Undercover word: {session.wordPair.undercoverWord}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open scoreboard"
        onPress={goScoreboard}
        style={({ pressed }) => [
          primaryPillStyle,
          { opacity: primaryPressOpacity(pressed) },
        ]}
      >
        <Text style={onPrimaryTextStyle}>Scoreboard</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New setup"
        onPress={continueAfterSummary}
        style={({ pressed }) => [
          secondaryPillStyle,
          { opacity: primaryPressOpacity(pressed) },
        ]}
      >
        <Text style={inkTextStyle}>New setup</Text>
      </Pressable>
    </GameCard>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 24,
    fontWeight: "800",
  },
});
