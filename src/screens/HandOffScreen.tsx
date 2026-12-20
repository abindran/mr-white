import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { currentHolder } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";

/**
 * Hand-off screen that names the next player and shows no secrets.
 * @returns Hand-off screen element.
 */
export function HandOffScreen(): ReactElement {
  const { session, dispatch } = useSession();
  if (session === null) {
    return <View />;
  }
  const holder = currentHolder(session) ?? "Unknown";
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header">Pass the device</Text>
      <Text accessibilityLabel={`Pass the device to ${holder}`}>
        Pass the device to {holder}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${holder} is ready`}
        onPress={() => {
          dispatch({ type: "confirmHandOff" });
        }}
        style={styles.button}
      >
        <Text accessible={false}>{holder} is ready</Text>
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
