import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { roleDisplayLabel, type WinningTeam } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";
import {
  inkTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
  secondaryPillStyle,
  summaryWordsPairStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";
import { RoleChip } from "../ui/RoleChip.tsx";
import { ThumbZoneFooter } from "../ui/ThumbZoneFooter.tsx";
import { tokens } from "../ui/tokens.ts";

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
  const {
    session,
    continueAfterSummary,
    playAgainWithSamePlayers,
    goScoreboard,
  } = useSession();
  if (session?.winningTeam == null) {
    return <View />;
  }
  const winner = winningTeamLabel(session.winningTeam);
  return (
    <View style={styles.stage}>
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
          <View
            key={player.name}
            accessibilityLabel={`${player.name} ${roleDisplayLabel(player.role)}`}
            style={styles.playerRow}
          >
            <Text style={inkTextStyle}>{player.name}</Text>
            <RoleChip role={player.role} />
          </View>
        ))}
        <View style={summaryWordsPairStyle}>
          <Text
            accessibilityLabel={`Civilian word ${session.wordPair.civilianWord}`}
            style={inkTextStyle}
          >
            Civilian word:{" "}
            <Text style={styles.word}>{session.wordPair.civilianWord}</Text>
          </Text>
          <Text
            accessibilityLabel={`Undercover word ${session.wordPair.undercoverWord}`}
            style={inkTextStyle}
          >
            Undercover word:{" "}
            <Text style={styles.word}>{session.wordPair.undercoverWord}</Text>
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open scoreboard"
          onPress={goScoreboard}
          style={({ pressed }) => [
            secondaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text style={inkTextStyle}>Scoreboard</Text>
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
      <ThumbZoneFooter>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Play again with same players"
          onPress={playAgainWithSamePlayers}
          style={({ pressed }) => [
            primaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text style={onPrimaryTextStyle}>Play again with same players</Text>
        </Pressable>
      </ThumbZoneFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: tokens.type.header.fontSize,
    fontWeight: tokens.type.header.fontWeight,
  },
  playerRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: tokens.space.row,
    justifyContent: "space-between",
  },
  word: {
    fontWeight: "700",
  },
  stage: {
    flexGrow: 1,
    gap: 12,
    width: "100%",
  },
});
