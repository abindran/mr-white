import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useSession } from "../session/SessionProvider.tsx";
import {
  destructivePillStyle,
  inkTextStyle,
  onDestructiveTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
  secondaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";

/**
 * Scoreboard screen with sorted rows and confirm-to-reset.
 * @returns Scoreboard screen element.
 */
export function ScoreboardScreen(): ReactElement {
  const {
    scoreRows,
    confirmResetScoreboard,
    goLanding,
    continueAfterSummary,
    persistenceError,
  } = useSession();
  const [confirming, setConfirming] = useState(false);
  const [resetFailed, setResetFailed] = useState(false);

  const onReset = (): void => {
    void (async (): Promise<void> => {
      const ok = await confirmResetScoreboard();
      setConfirming(false);
      setResetFailed(!ok);
    })();
  };

  return (
    <GameCard animateEnter>
      <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
        Scoreboard
      </Text>
      {scoreRows.length === 0 ? (
        <Text accessibilityLabel="No scores yet" style={inkTextStyle}>
          No scores yet
        </Text>
      ) : (
        scoreRows.map((row) => (
          <Text
            key={row.name}
            accessibilityLabel={`${row.name} ${String(row.score)}`}
            style={inkTextStyle}
          >
            {row.name}: {row.score}
          </Text>
        ))
      )}
      {resetFailed || persistenceError?.startsWith("reset:") ? (
        <Text accessibilityRole="alert" style={inkTextStyle}>
          Reset failed. Scores unchanged.
        </Text>
      ) : null}
      {resetFailed ||
      persistenceError == null ||
      persistenceError.startsWith("reset:") ? null : (
        <Text accessibilityRole="alert" style={inkTextStyle}>
          Could not save on this device. Scores shown may be in memory only.
        </Text>
      )}
      {confirming ? (
        <View style={styles.row}>
          <Text style={inkTextStyle}>This clears all scores.</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Confirm reset scoreboard"
            onPress={onReset}
            style={({ pressed }) => [
              destructivePillStyle,
              { opacity: primaryPressOpacity(pressed) },
            ]}
          >
            <Text style={onDestructiveTextStyle}>Confirm reset</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel reset scoreboard"
            onPress={() => {
              setConfirming(false);
            }}
            style={({ pressed }) => [
              secondaryPillStyle,
              { opacity: primaryPressOpacity(pressed) },
            ]}
          >
            <Text style={inkTextStyle}>Cancel</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reset scoreboard"
          onPress={() => {
            setConfirming(true);
            setResetFailed(false);
          }}
          style={({ pressed }) => [
            secondaryPillStyle,
            { opacity: primaryPressOpacity(pressed) },
          ]}
        >
          <Text style={inkTextStyle}>Reset scoreboard</Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to home"
        onPress={goLanding}
        style={({ pressed }) => [
          secondaryPillStyle,
          { opacity: primaryPressOpacity(pressed) },
        ]}
      >
        <Text style={inkTextStyle}>Back to home</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New setup"
        onPress={continueAfterSummary}
        style={({ pressed }) => [
          primaryPillStyle,
          { opacity: primaryPressOpacity(pressed) },
        ]}
      >
        <Text style={onPrimaryTextStyle}>New setup</Text>
      </Pressable>
    </GameCard>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 24,
    fontWeight: "800",
  },
  row: {
    gap: 8,
  },
});
