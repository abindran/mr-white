import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { currentHolder, currentVoteTargets } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";

/**
 * Private vote or revote screen for the current voter.
 * @returns Vote screen element.
 */
export function VoteScreen(): ReactElement {
  const { session, dispatch } = useSession();
  if (session === null) {
    return <View />;
  }
  const voter = currentHolder(session) ?? "";
  const targets = currentVoteTargets(session);
  const title = session.stage === "Revote" ? "Revote" : "Vote";
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header">{title}</Text>
      <Text accessibilityLabel={`Voter ${voter}`}>{voter}, cast your vote</Text>
      {targets.map((target) => (
        <Pressable
          key={target}
          accessibilityRole="button"
          accessibilityLabel={`Vote for ${target}`}
          onPress={() => {
            dispatch({ type: "castVote", target });
          }}
          style={styles.button}
        >
          <Text>{target}</Text>
        </Pressable>
      ))}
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
    padding: 12,
    backgroundColor: "#ddd",
    alignItems: "center",
  },
});
