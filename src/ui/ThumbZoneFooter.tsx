import type { ReactElement, ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { tokens } from "./tokens.ts";

/**
 * Card-surface footer that anchors a primary CTA in the lower thumb zone.
 * @param props - Footer children, typically a primary pill.
 * @returns Thumb-zone footer element.
 */
export function ThumbZoneFooter(props: {
  readonly children: ReactNode;
}): ReactElement {
  return <View style={styles.footer}>{props.children}</View>;
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: tokens.color.card,
    borderRadius: tokens.radius.card,
    marginTop: "auto",
    padding: tokens.space.cardPadding,
    width: "100%",
  },
});
