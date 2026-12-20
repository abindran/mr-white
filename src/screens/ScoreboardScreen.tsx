import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useSession } from "../session/SessionProvider.tsx";

/**
 * Scoreboard screen with sorted rows and confirm-to-reset.
 * @returns Scoreboard screen element.
 */
export function ScoreboardScreen(): ReactElement {
  const {
    scoreRows,
    confirmResetScoreboard,
    goLanding,
    goSetup,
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
    <View style={styles.container}>
      <Text accessibilityRole="header">Scoreboard</Text>
      {scoreRows.length === 0 ? (
        <Text accessibilityLabel="No scores yet">No scores yet</Text>
      ) : (
        scoreRows.map((row) => (
          <Text
            key={row.name}
            accessibilityLabel={`${row.name} ${String(row.score)}`}
          >
            {row.name}: {row.score}
          </Text>
        ))
      )}
      {resetFailed || persistenceError?.startsWith("reset:") ? (
        <Text accessibilityRole="alert">Reset failed. Scores unchanged.</Text>
      ) : null}
      {resetFailed ||
      persistenceError == null ||
      persistenceError.startsWith("reset:") ? null : (
        <Text accessibilityRole="alert">
          Could not save on this device. Scores shown may be in memory only.
        </Text>
      )}
      {confirming ? (
        <View style={styles.row}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Confirm reset scoreboard"
            onPress={onReset}
            style={styles.button}
          >
            <Text>Confirm reset</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel reset scoreboard"
            onPress={() => {
              setConfirming(false);
            }}
            style={styles.button}
          >
            <Text>Cancel</Text>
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
          style={styles.button}
        >
          <Text>Reset scoreboard</Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to home"
        onPress={goLanding}
        style={styles.button}
      >
        <Text>Back to home</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="New setup"
        onPress={goSetup}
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
  row: {
    gap: 8,
  },
  button: {
    padding: 12,
    backgroundColor: "#ddd",
    alignItems: "center",
  },
});
