import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useSession } from "../session/SessionProvider.tsx";
import {
  clueSpotlightStyle,
  inkTextStyle,
  mutedTextStyle,
  onPrimaryTextStyle,
  primaryPillStyle,
  speakingPillStyle,
  spokenPillStyle,
  spotlightPanelStyle,
  upcomingPillStyle,
} from "../ui/chrome.ts";
import { GameCard } from "../ui/GameCard.tsx";
import { primaryPressOpacity } from "../ui/motion.ts";
import { PlayStage } from "../ui/PlayStage.tsx";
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
    <PlayStage
      focal={
        <GameCard animateEnter>
          <Text
            accessibilityRole="header"
            style={[styles.header, inkTextStyle]}
          >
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
          <View style={[spotlightPanelStyle, clueSpotlightStyle]}>
            <Text style={[styles.hero, styles.amberInk]}>→ {current}</Text>
          </View>
          <Text accessibilityLabel="Speaking order" style={inkTextStyle}>
            Speaking order
          </Text>
          {session.speakingOrder.map((name, index) => {
            const spoken = index < session.speakerIndex;
            const isCurrent = name === current;
            const pillLabel = isCurrent
              ? "Speaking"
              : spoken
                ? "Spoken"
                : "Upcoming";
            return (
              <View
                key={name}
                accessibilityLabel={
                  isCurrent
                    ? `${name} current speaker`
                    : spoken
                      ? `${name} already spoken`
                      : `${name} upcoming`
                }
                style={styles.orderRow}
              >
                <Text style={inkTextStyle}>{name}</Text>
                <View
                  style={
                    isCurrent
                      ? speakingPillStyle
                      : spoken
                        ? spokenPillStyle
                        : upcomingPillStyle
                  }
                >
                  <Text
                    style={
                      isCurrent
                        ? styles.amberInk
                        : spoken
                          ? mutedTextStyle
                          : inkTextStyle
                    }
                  >
                    {pillLabel}
                  </Text>
                </View>
              </View>
            );
          })}
        </GameCard>
      }
      footer={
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
      }
    />
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: tokens.type.header.fontSize,
    fontWeight: tokens.type.header.fontWeight,
  },
  hero: {
    fontSize: tokens.type.hero.fontSize,
    fontWeight: tokens.type.hero.fontWeight,
  },
  orderRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: tokens.space.row,
    justifyContent: "space-between",
    minHeight: tokens.size.tapMin,
  },
  amberInk: {
    color: tokens.color.accentAmber,
  },
});
