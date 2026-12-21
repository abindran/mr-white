import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";

import { tokens } from "../ui/tokens.ts";

/**
 * Non-blocking banner for persistence write failures.
 * @param props - Error message, or null to hide.
 * @returns Banner element or null.
 */
export function PersistenceErrorBanner(props: {
  readonly message: string | null;
}): ReactElement | null {
  if (props.message === null) {
    return null;
  }
  return (
    <View
      accessibilityRole="alert"
      accessibilityLabel={`Persistence error: ${props.message}`}
      style={styles.banner}
    >
      <Text style={styles.text}>
        Could not save on this device. Will retry.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: tokens.color.chipAmber,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  text: {
    color: tokens.color.ink,
    textAlign: "center",
  },
});
