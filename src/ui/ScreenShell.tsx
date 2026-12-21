import type { ReactElement, ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { tokens } from "./tokens.ts";

/**
 * Page shell with cream surface, vertical scroll, and a single play column.
 * @param props - Screen children.
 * @returns Screen shell element.
 */
export function ScreenShell(props: {
  readonly children: ReactNode;
}): ReactElement {
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      style={styles.page}
    >
      <View style={styles.column}>{props.children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: tokens.color.page,
    flex: 1,
  },
  content: {
    alignItems: "center",
    flexGrow: 1,
    padding: 16,
  },
  column: {
    gap: 12,
    maxWidth: 560,
    width: "100%",
  },
});
