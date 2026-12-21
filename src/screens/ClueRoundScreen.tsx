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
import { ThumbZoneFooter } from "../ui/ThumbZoneFooter.tsx";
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
  const speakerNumber = session.speakerIndex + 1;
  const speakerTotal = session.speakingOrder.length;
  return (
    <View style={styles.stage}>
      <GameCard animateEnter>
        <Text accessibilityRole="header" style={[styles.header, inkTextStyle]}>
          Clue round {session.round}
        </Text>
        <Text style={inkTextStyle}>
          {`Speaker ${String(speakerNumber)} of ${String(speakerTotal)}`}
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
        {session.speakingOrder.map((name, index) => {
          const spoken = index < session.speakerIndex;
          const isCurrent = name === current;
          return (
            <Text
              key={name}
              accessibilityLabel={
                isCurrent
                  ? `${name} current speaker`
                  : spoken
                    ? `${name} already spoken`
                    : `${name} upcoming`
              }
              style={
                isCurrent
                  ? [
                      styles.current,
                      {
                        backgroundColor: tokens.color.chipAmber,
                        color: tokens.color.accentAmber,
                      },
                    ]
                  : inkTextStyle
              }
            >
              {isCurrent
                ? `→ ${name}`
                : spoken
                  ? `${name} (spoken)`
                  : `${name} (upcoming)`}
            </Text>
          );
        })}
      </GameCard>
      <ThumbZoneFooter>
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
      </ThumbZoneFooter>
    </View>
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
  stage: {
    flexGrow: 1,
    gap: 12,
    width: "100%",
  },
});
