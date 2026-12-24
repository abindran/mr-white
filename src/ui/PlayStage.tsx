import type { ReactElement, ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { ThumbZoneFooter } from "./ThumbZoneFooter.tsx";
import { tokens } from "./tokens.ts";

/**
 * Vertically balanced play stage with a centered focal region and thumb-zone footer.
 * @param props - Focal card or hero and the trailing primary CTA.
 * @returns Play stage element.
 */
export function PlayStage(props: {
  readonly focal: ReactNode;
  readonly footer: ReactNode;
}): ReactElement {
  return (
    <View style={styles.stage}>
      <View style={styles.focal}>{props.focal}</View>
      <ThumbZoneFooter>{props.footer}</ThumbZoneFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  focal: {
    flexGrow: 1,
    justifyContent: "center",
    width: "100%",
  },
  stage: {
    flexGrow: 1,
    gap: tokens.space.row,
    width: "100%",
  },
});
