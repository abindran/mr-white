import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";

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
    backgroundColor: "#5c3317",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  text: {
    color: "#fff8f0",
    textAlign: "center",
  },
});
