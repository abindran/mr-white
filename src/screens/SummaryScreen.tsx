import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { roleDisplayLabel, type WinningTeam } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";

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
  if (session === null || session.winningTeam === null) {
    return <View />;
  }
  const winner = winningTeamLabel(session.winningTeam);
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header">Session summary</Text>
      <Text accessibilityLabel={`${winner} won`}>{winner} won</Text>
      <Text accessibilityLabel="Players and roles">Players and roles</Text>
      {session.players.map((player) => (
        <Text
          key={player.name}
          accessibilityLabel={`${player.name} ${roleDisplayLabel(player.role)}`}
        >
          {player.name}: {roleDisplayLabel(player.role)}
        </Text>
      ))}
      <Text
        accessibilityLabel={`Civilian word ${session.wordPair.civilianWord}`}
      >
        Civilian word: {session.wordPair.civilianWord}
      </Text>
      <Text
        accessibilityLabel={`Undercover word ${session.wordPair.undercoverWord}`}
      >
        Undercover word: {session.wordPair.undercoverWord}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open scoreboard"
        onPress={goScoreboard}
        style={styles.button}
      >
        <Text>Scoreboard</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New setup"
        onPress={continueAfterSummary}
        style={styles.button}
      >
        <Text>New setup</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 8,
  },
  button: {
    marginTop: 8,
    padding: 12,
    backgroundColor: "#ddd",
    alignItems: "center",
  },
});
