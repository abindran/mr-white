import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { roleDisplayLabel } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";

/**
 * Public elimination screen naming the eliminated player and role.
 * @returns Elimination screen element.
 */
export function EliminationScreen(): ReactElement {
  const { session, dispatch } = useSession();
  if (session === null || session.eliminatedName === null || session.eliminatedRole === null) {
    return <View />;
  }
  const roleLabel = roleDisplayLabel(session.eliminatedRole);
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header">Eliminated</Text>
      <Text
        accessibilityLabel={`${session.eliminatedName} was ${roleLabel}`}
      >
        {session.eliminatedName} was {roleLabel}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Continue after elimination"
        onPress={() => {
          dispatch({ type: "continueElimination" });
        }}
        style={styles.button}
      >
        <Text>Continue</Text>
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
