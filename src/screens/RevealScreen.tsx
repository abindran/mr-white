import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { currentHolder } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";

/**
 * Private reveal screen for the device holder only.
 * @returns Reveal screen element.
 */
export function RevealScreen(): ReactElement {
  const { session, dispatch } = useSession();
  if (session === null) {
    return <View />;
  }
  const holder = currentHolder(session);
  const player = session.players.find((entry) => entry.name === holder);
  const secret =
    player === undefined
      ? "No word"
      : player.word === null
        ? "You have no word"
        : player.word;
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header">Your secret</Text>
      <Text accessibilityLabel={`Your secret is ${secret}`}>{secret}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Hide secret"
        onPress={() => {
          dispatch({ type: "dismissReveal" });
        }}
        style={styles.button}
      >
        <Text>Hide secret</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    padding: 12,
    backgroundColor: "#ddd",
  },
});
