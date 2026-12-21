import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { currentHolder } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";
import {
  inkTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";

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
    <GameCard>
      <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
        Pass the device
      </Text>
      <Text
        accessibilityLabel={`Pass the device to ${holder}`}
        style={inkTextStyle}
      >
        Pass the device to {holder}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${holder} is ready`}
        onPress={() => {
          dispatch({ type: "confirmHandOff" });
        }}
        style={({ pressed }) => [
          primaryPillStyle,
          { opacity: primaryPressOpacity(pressed) },
        ]}
      >
        <Text accessible={false} style={onPrimaryTextStyle}>
          {holder} is ready
        </Text>
      </Pressable>
    </GameCard>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 24,
    fontWeight: "800",
  },
});
