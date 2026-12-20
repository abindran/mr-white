import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useSession } from "../session/SessionProvider.tsx";
import {
  inkTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";
import { tokens } from "../ui/tokens.ts";

/**
 * Clue-round screen listing speaking order and current speaker.
 * @returns Clue round screen element.
 */
export function ClueRoundScreen(): ReactElement {
  const { session, dispatch } = useSession();
  if (session === null) {
    return <View />;
  }
  const current = session.speakingOrder[session.speakerIndex] ?? "";
  return (
    <GameCard animateEnter>
      <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
        Clue round {session.round}
      </Text>
      <Text
        accessibilityLabel={`Current speaker ${current}`}
        style={inkTextStyle}
      >
        Current speaker: {current}
      </Text>
      <Text accessibilityLabel="Speaking order" style={inkTextStyle}>
        Speaking order
      </Text>
      {session.speakingOrder.map((name) => (
        <Text
          key={name}
          accessibilityLabel={
            name === current ? `${name} current speaker` : name
          }
          style={
            name === current
              ? [styles.current, { color: tokens.color.accentTeal }]
              : inkTextStyle
          }
        >
          {name === current ? `→ ${name}` : name}
        </Text>
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next speaker"
        onPress={() => {
          dispatch({ type: "advanceClue" });
        }}
        style={({ pressed }) => [
          primaryPillStyle,
          { opacity: primaryPressOpacity(pressed) },
        ]}
      >
        <Text accessible={false} style={onPrimaryTextStyle}>
          Next speaker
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
  current: {
    fontWeight: "800",
  },
});
