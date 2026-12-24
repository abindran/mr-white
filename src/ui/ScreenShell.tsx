import type { ReactElement, ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { tokens } from "./tokens.ts";

/**
 * Page shell with cream surface, vertical scroll, and a single play column.
 * @param props - Screen children and optional Home column centering.
 * @returns Screen shell element.
 */
export function ScreenShell(props: {
  readonly children: ReactNode;
  readonly centerColumn?: boolean;
}): ReactElement {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={insets.top}
      style={styles.page}
    >
      <ScrollView
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + tokens.space.shellTopFallback,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        style={styles.page}
      >
        <View
          style={[
            styles.column,
            props.centerColumn === true ? styles.centered : null,
          ]}
        >
          {props.children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  column: {
    flexGrow: 1,
    gap: 12,
    maxWidth: 560,
    width: "100%",
  },
  centered: {
    justifyContent: "center",
  },
});
