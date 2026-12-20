import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { currentHolder } from "../engine/index.ts";
import { useSession } from "../session/SessionProvider.tsx";
import { inkTextStyle, secondaryPillStyle } from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";

/**
 * Private reveal screen for the device holder only.
 * @returns Reveal screen element.
 */
export function RevealScreen(): ReactElement {
  const { session, dispatch } = useSession();
  if (session === null) {
    return <View />;
  }
  const holder = currentHolder(session);
  const player = session.players.find((entry) => entry.name === holder);
  const secret =
    player === undefined ? "No word" : (player.word ?? "You have no word");
  return (
    <GameCard animateEnter>
      <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
        Your secret
      </Text>
      <Text
        accessibilityLabel={`Your secret is ${secret}`}
        style={[styles.secret, inkTextStyle]}
      >
        {secret}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Hide secret"
        onPress={() => {
          dispatch({ type: "dismissReveal" });
        }}
        style={({ pressed }) => [
          secondaryPillStyle,
          { opacity: primaryPressOpacity(pressed) },
        ]}
      >
        <Text accessible={false} style={inkTextStyle}>
          Hide secret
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
  secret: {
    fontSize: 22,
    fontWeight: "700",
  },
});
