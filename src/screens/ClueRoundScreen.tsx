import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useSession } from "../session/SessionProvider.tsx";

/**
 * Clue-round screen listing speaking order and current speaker.
 * @returns Clue round screen element.
 */
export function ClueRoundScreen(): ReactElement {
  const { session, dispatch } = useSession();
  if (session === null) {
    return <View />;
  }
  const current = session.speakingOrder[session.speakerIndex] ?? "";
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header">Clue round {session.round}</Text>
      <Text accessibilityLabel={`Current speaker ${current}`}>
        Current speaker: {current}
      </Text>
      <Text accessibilityLabel="Speaking order">Speaking order</Text>
      {session.speakingOrder.map((name) => (
        <Text
          key={name}
          accessibilityLabel={
            name === current ? `${name} current speaker` : name
          }
        >
          {name === current ? `→ ${name}` : name}
        </Text>
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next speaker"
        onPress={() => {
          dispatch({ type: "advanceClue" });
        }}
        style={styles.button}
      >
        <Text accessible={false}>Next speaker</Text>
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
    marginTop: 12,
    padding: 12,
    backgroundColor: "#ddd",
    alignItems: "center",
  },
});
